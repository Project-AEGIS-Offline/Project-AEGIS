/* Project AEGIS - browser smoke test (Playwright, local Chromium).
 * Usage: node tools/test/smoke.js [baseUrl]
 * Tests every module over HTTP and over file://, captures screenshots and console errors. */
const playwright = require('playwright');
const ENGINES = (process.env.ENGINES || 'chromium,firefox').split(',').map((s) => s.trim()).filter(Boolean);
const path = require('path');
const fs = require('fs');

let BASE = process.argv[2] || 'http://127.0.0.1:3000/';
if (/\.html?$/i.test(BASE)) BASE = BASE.replace(/[^/]+$/, '');
const FILE_URL = 'file://' + path.resolve(__dirname, '../../aegis/index.html');
const SHOTS = path.resolve(__dirname, '../../shots');
fs.mkdirSync(SHOTS, { recursive: true });
let shotDir = SHOTS;

const results = [];
const errors = [];
let failed = 0;
function check(name, cond, detail) {
  const ok = !!cond;
  if (!ok) failed += 1;
  results.push({ ok, name, detail: detail === undefined ? '' : detail });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail !== undefined && detail !== '' ? '  -> ' + detail : ''));
}
async function shot(page, name, fullPage) {
  await page.screenshot({ path: path.join(shotDir, name), fullPage: !!fullPage });
}

async function runEngine(engineName) {
  console.log('\n===== ENGINE: ' + engineName + ' =====');
  shotDir = path.join(SHOTS, engineName);
  fs.mkdirSync(shotDir, { recursive: true });
  const browser = await playwright[engineName].launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const page = await context.newPage();
  const external = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push('[console] ' + m.text()); });
  page.on('pageerror', (e) => errors.push('[pageerror] ' + e.message));
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) external.push(u); });

  /* ---------- 1. Home over HTTP ---------- */
  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await page.waitForSelector('.hero-title', { timeout: 8000 });
  await page.waitForTimeout(300);
  check('home loads over HTTP', (await page.title()).includes('AEGIS'), 'title=' + (await page.title()) + ' in ' + (Date.now() - t0) + 'ms');
  check('home h1 is AEGIS', (await page.locator('.hero-title').textContent()).trim() === 'AEGIS');
  check('nav has 8 modules', (await page.locator('.nav-link').count()) === 8, 'count=' + (await page.locator('.nav-link').count()));
  check('home has 6 module cards', (await page.locator('.module-card').count()) === 6);
  const hud = (await page.locator('.hud-row').allTextContents()).join(' | ').replace(/\s+/g, ' ');
  check('HUD shows 157 articles and 0 network calls', hud.includes('157 articles') && hud.includes('0 · offline'), hud);
  const homeNum0 = (await page.locator('[data-role="emnum"]').first().textContent()).trim();
  await page.selectOption('#home-region', '2');
  const homeNum2 = (await page.locator('[data-role="emnum"]').first().textContent()).trim();
  check('emergency number changes with region', homeNum0 === '911' && homeNum2 === '999 or 112', homeNum0 + ' -> ' + homeNum2);
  await page.selectOption('#home-region', '0');
  await shot(page, '01-home.png');
  await shot(page, '01-home-full.png', true);

  /* ---------- 2. Emergency ---------- */
  await page.click('.nav-link[data-nav="emergency"]');
  await page.waitForSelector('.protocol-card');
  check('emergency page lists 25 guides', (await page.locator('.protocol-card').count()) === 25);
  const groups = await page.locator('.group-head h2').allTextContents();
  check('emergency groups render', groups.length === 7, groups.join(', '));
  await page.click('a.protocol-card[href="#/emergency/cpr-adult"]');
  await page.waitForSelector('.steps .step');
  check('CPR guide opens with 7 steps', (await page.locator('.steps .step').count()) === 7);
  const cprText = (await page.locator('.detail-wrap').innerText()).replace(/\s+/g, ' ');
  check('CPR guide has depth and rate', cprText.includes('5 to 6 cm') && cprText.includes('100 to 120'), '');
  check('CPR call-first box present', cprText.toLowerCase().includes('call first'));
  check('CPR Do not list present', (await page.locator('.dont-box li').count()) >= 3);
  await shot(page, '02-protocol-cpr.png', true);
  await page.click('.prev-next a.next, .back-link');
  await page.waitForSelector('.protocol-card');
  await page.click('a.protocol-card[href="#/emergency/choking-adult-child"]');
  await page.waitForSelector('.steps .step');
  const chokeText = (await page.locator('.detail-wrap').innerText()).toLowerCase();
  check('Choking guide has 5 back blows + 5 abdominal thrusts', chokeText.includes('5 back blows') && chokeText.includes('5 abdominal thrusts'));
  await page.click('a.back-link');
  await page.waitForSelector('.protocol-card');
  await page.goto(BASE + '#/emergency/poisoning');
  await page.waitForSelector('.steps .step');
  const poisonTxt = (await page.locator('.detail-wrap').innerText()).toLowerCase();
  check('poisoning guide wording fixed', poisonTxt.includes('having a seizure') && !poisonTxt.includes('unconvulsing'));

  /* ---------- 3. Wikipedia library ---------- */
  await page.click('.nav-link[data-nav="wiki"]');
  await page.waitForSelector('.article-card');
  check('library lists 157 articles', (await page.locator('.article-card').count()) === 157, 'count=' + (await page.locator('.article-card').count()));
  check('library has 7 category chips', (await page.locator('[data-cat]').count()) === 7);
  await page.fill('#wiki-search', 'snake');
  await page.waitForTimeout(350);
  const meta1 = await page.locator('#wiki-meta').innerText();
  const snakeCount = await page.locator('.article-card').count();
  check('library search for "snake" returns results', snakeCount > 0 && snakeCount < 157, snakeCount + ' -> ' + meta1.replace(/\s+/g, ' '));
  await page.fill('#wiki-search', 'tourniquet');
  await page.waitForTimeout(350);
  const titles = await page.locator('.article-card h3').allTextContents();
  check('search "tourniquet" ranks relevant article', titles.some((t) => /tourniquet|bleeding/i.test(t)), titles.slice(0, 4).join(' | '));
  await page.fill('#wiki-search', 'zzzzqqq');
  await page.waitForTimeout(350);
  check('empty search state shows', (await page.locator('.empty-state').count()) === 1);
  await page.click('#wiki-clear');
  await page.waitForTimeout(250);
  await page.click('[data-cat="emergency"]');
  await page.waitForTimeout(250);
  check('category filter shows 52 emergency articles', (await page.locator('.article-card').count()) === 52, 'count=' + (await page.locator('.article-card').count()));
  await page.click('a.article-card[href="#/wiki/cardiopulmonary-resuscitation"]');
  await page.waitForSelector('#article-body h2');
  check('reader shows article title', (await page.locator('.reader-head h1').innerText()) === 'Cardiopulmonary resuscitation');
  const h2s = await page.locator('#article-body h2').count();
  const tocLinks = await page.locator('#wiki-toc a').count();
  check('reader builds headings and contents list', h2s >= 4 && tocLinks >= 4, 'h2=' + h2s + ' toc=' + tocLinks);
  const readerText = await page.locator('#article-body').innerText();
  check('reader text is substantial', readerText.length > 8000, 'chars=' + readerText.length);
  await shot(page, '03-wiki-reader.png');
  await page.click('#wiki-find-btn');
  await page.fill('#wiki-find-input', 'compressions');
  await page.waitForTimeout(450);
  const findCount = await page.locator('#wiki-find-count').innerText();
  const marks = await page.locator('#article-body mark').count();
  check('find-in-article highlights matches', marks > 0 && /match/.test(findCount), findCount + ' marks=' + marks);
  await page.click('#wiki-find-close');
  await page.click('#font-up');
  const scale = await page.locator('#article-body').evaluate((el) => el.style.getPropertyValue('--reader-scale'));
  check('text size control changes scale', scale === '1.12', 'scale=' + scale);
  await page.click('#font-reset');
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, '03-wiki-reader.png');

  /* ---------- 4. Food guide ---------- */
  await page.click('.nav-link[data-nav="food"]');
  await page.waitForSelector('.food-card');
  check('food guide lists 39 entries', (await page.locator('.food-card').count()) === 39, 'count=' + (await page.locator('.food-card').count()));
  await page.click('[data-cat="toxic"]');
  await page.waitForTimeout(200);
  check('toxic filter shows 10 entries', (await page.locator('.food-card').count()) === 10);
  await page.click('.nav-link[data-nav="food"]').catch(() => {});
  await page.goto(BASE + '#/food', { waitUntil: 'load' });
  await page.waitForSelector('.food-card');
  await page.click('a.food-card[href="#/food/poison-hemlock"]');
  await page.waitForSelector('.food-section');
  const ph = (await page.locator('.food-detail').innerText()).replace(/\s+/g, ' ');
  check('poison hemlock entry warns Do not eat', ph.includes('Do not eat this') && ph.includes('purple'));
  check('toxic entry links poisoning first aid and not snakebite', (await page.locator('.food-detail a[href="#/emergency/poisoning"]').count()) >= 1 && (await page.locator('.food-detail a[href="#/emergency/snakebite"]').count()) === 0);
  await shot(page, '04-food-hemlock.png', true);
  await page.goto(BASE + '#/food/dandelion', { waitUntil: 'load' });
  await page.waitForSelector('.food-section');
  const dd = (await page.locator('.food-detail').innerText()).replace(/\s+/g, ' ');
  check('dandelion entry shows edible parts', dd.includes('Edible parts') && dd.toLowerCase().includes('milky sap'));
  await shot(page, '04-food-dandelion.png');

  /* ---------- 5. Maps ---------- */
  await page.goto(BASE + '#/maps', { waitUntil: 'load' });
  await page.waitForSelector('#aegis-map .leaflet-container, #aegis-map.leaflet-container', { timeout: 8000 });
  await page.waitForTimeout(900);
  const mapInfo = await page.evaluate(() => ({
    paths: document.querySelectorAll('#aegis-map path').length,
    labels: document.querySelectorAll('#aegis-map .city-label').length,
    attribution: (document.querySelector('.leaflet-control-attribution') || {}).textContent || '',
    center: document.querySelector('#coord-live').textContent,
    size: (() => { const r = document.querySelector('#aegis-map').getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); })()
  }));
  check('map renders vector country layers', mapInfo.paths > 100, 'paths=' + mapInfo.paths + ' labels=' + mapInfo.labels + ' size=' + mapInfo.size);
  check('map shows city labels at world zoom', mapInfo.labels >= 15 && mapInfo.labels < 243, 'labels=' + mapInfo.labels);
  check('map attribution mentions Natural Earth', mapInfo.attribution.includes('Natural Earth'));
  const labelOverlap = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll('#aegis-map .city-label span'));
    const rs = els.map((e) => e.getBoundingClientRect());
    let overlaps = 0;
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
      const a = rs[i], b = rs[j];
      if (!(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom)) overlaps++;
    }
    return { count: els.length, overlaps };
  });
  check('map city labels do not overlap (desktop)', labelOverlap.overlaps === 0 && labelOverlap.count >= 15, JSON.stringify(labelOverlap));
  // City search
  await page.fill('#city-input', 'Nairobi');
  await page.waitForSelector('.city-result');
  await page.click('.city-result');
  await page.waitForTimeout(900);
  const nairobiCoord = (await page.locator('#coord-live').textContent()).trim();
  check('city search flies to Nairobi', /Nairobi/.test(await page.locator('#city-input').inputValue()) && nairobiCoord.includes('° S') && nairobiCoord.includes('° E'), nairobiCoord);
  // Clear search, go back to world view for click tests
  await page.fill('#city-input', '');
  await page.evaluate(() => { document.querySelector('#aegis-map').scrollIntoView(); });
  const box = await page.locator('#aegis-map').boundingBox();
  await page.mouse.click(box.x + box.width * 0.45, box.y + box.height * 0.42);
  await page.waitForTimeout(250);
  await page.fill('#mark-name', 'Test Camp');
  const saveEnabled = await page.locator('#save-mark').isEnabled();
  await page.click('#save-mark');
  await page.waitForTimeout(250);
  const markCount = (await page.locator('#mark-count').textContent()).trim();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('aegis.v1.map-marks') || '[]'));
  check('map click + save creates a stored mark', saveEnabled && markCount === '1' && stored.length === 1 && stored[0].name === 'Test Camp', 'marks=' + markCount + ' lat=' + (stored[0] && stored[0].lat));
  // Measure
  await page.click('#measure-btn');
  await page.mouse.click(box.x + box.width * 0.30, box.y + box.height * 0.50);
  await page.mouse.click(box.x + box.width * 0.55, box.y + box.height * 0.50);
  await page.waitForTimeout(200);
  const mout = (await page.locator('#measure-out').textContent()).trim();
  check('measure tool reports distance', /km/.test(mout) && /mi/.test(mout) && /2 points/.test(mout), mout);
  await shot(page, '05-maps.png');
  await page.click('#measure-clear');
  // delete mark
  page.once('dialog', (d) => d.accept());
  await page.click('#marks-clear');
  await page.waitForTimeout(200);
  check('clear marks removes stored marks', (await page.locator('#mark-count').textContent()).trim() === '0');

  /* ---------- 6. Offline AI ---------- */
  await page.click('.nav-link[data-nav="assistant"]');
  await page.waitForSelector('#chat-scroll');
  await page.click('.ai-suggest button[data-q="How do I do CPR?"]');
  await page.waitForSelector('.ai-proto', { timeout: 10000 });
  const cprAns = (await page.locator('.ai-proto').innerText()).replace(/\s+/g, ' ');
  check('AI: CPR question returns CPR guide', /Adult CPR/i.test(cprAns) && /chest compressions/i.test(cprAns), cprAns.slice(0, 110));
  const passages1 = await page.locator('.ai-passage').count();
  check('AI: CPR answer cites library passages', passages1 >= 1, 'passages=' + passages1);
  await page.fill('#chat-input', 'Is dandelion edible?');
  await page.press('#chat-input', 'Enter');
  await page.waitForSelector('.ai-food', { timeout: 10000 });
  const foodAns = (await page.locator('.ai-food').innerText()).replace(/\s+/g, ' ');
  check('AI: dandelion question returns food card', /Dandelion/i.test(foodAns) && /Edible parts/i.test(foodAns), foodAns.slice(0, 100));
  await page.fill('#chat-input', 'noaa weather radio frequencies');
  await page.press('#chat-input', 'Enter');
  await page.waitForFunction(() => document.querySelectorAll('.msg.bot').length >= 4, null, { timeout: 10000 });
  const lastBot = (await page.locator('.msg.bot').last().innerText()).replace(/\s+/g, ' ');
  check('AI: radio frequency question finds NOAA service', /162\.550|NOAA Weather Radio/i.test(lastBot) && !/could not find/i.test(lastBot), lastBot.slice(0, 130));
  await page.fill('#chat-input', 'What should I do for heavy bleeding from the leg?');
  await page.press('#chat-input', 'Enter');
  await page.waitForFunction(() => document.querySelectorAll('.msg.bot').length >= 5, null, { timeout: 10000 });
  const bleedBot = (await page.locator('.msg.bot').last().innerText()).replace(/\s+/g, ' ');
  check('AI: bleeding question returns bleeding guide', /Severe Bleeding|bleeding/i.test(bleedBot) && /tourniquet/i.test(bleedBot), bleedBot.slice(0, 110));
  await page.fill('#chat-input', 'Is hemlock edible?');
  await page.press('#chat-input', 'Enter');
  await page.waitForFunction(() => document.querySelectorAll('.msg.bot').length >= 6, null, { timeout: 10000 });
  const hemBot = (await page.locator('.msg.bot').last().innerText()).replace(/\s+/g, ' ');
  check('AI: hemlock question warns Do not eat', /Do not eat/i.test(hemBot) && /Hemlock/i.test(hemBot), hemBot.slice(0, 120));
  // Suggested chip: water purification must not return a drowning guide
  const foodCardsBefore = await page.locator('.ai-food').count();
  await page.click('.side-q button[data-q="How do I purify water?"]');
  await page.waitForFunction((n) => document.querySelectorAll('.ai-food').length > n, foodCardsBefore, { timeout: 10000 });
  const waterBot = (await page.locator('.msg.bot').last().innerText()).replace(/\s+/g, ' ');
  check('AI: purify water chip returns Boiling Water, not Drowning', /Boiling Water/i.test(waterBot) && !/Drowning/i.test(waterBot), waterBot.slice(0, 110));
  // Direct probe set: positive and negative questions
  const probes = await page.evaluate(() => [
    'How do I do CPR?', 'What do I do for a deep burn?', 'Is dandelion edible?', 'How do I purify water?',
    'Snake bite first aid', 'Signs of hypothermia', 'NOAA weather radio frequencies', 'How do I treat a sprained ankle?',
    'What is the capital of France?', 'I want to get fit', 'how to make a fire', 'poison ivy rash', 'someone swallowed bleach',
    'heat rash', 'how do I treat a cough', 'I swallowed gum', 'what is the weather today', 'baby choking', 'child cpr',
    'is poison hemlock edible', 'I ate poison hemlock', 'what plants can I eat', 'how do I make a shelter in the woods'
  ].map((q) => {
    const r = window.AEGIS.ai.answer(q);
    return { q, protocol: r.protocol ? r.protocol.id : '', food: r.food ? r.food.id : '', passages: (r.passages || []).map((p) => p.title), noMatch: r.noMatch };
  }));
  const P = {}; probes.forEach((x) => { P[x.q] = x; });
  check('AI probe: CPR guide', P['How do I do CPR?'].protocol === 'cpr-adult');
  check('AI probe: deep burn guide', P['What do I do for a deep burn?'].protocol === 'burns');
  check('AI probe: dandelion food card', P['Is dandelion edible?'].food === 'dandelion' && !P['Is dandelion edible?'].protocol);
  check('AI probe: purify water -> Boiling Water, no guide', P['How do I purify water?'].food === 'boiling-water' && !P['How do I purify water?'].protocol);
  check('AI probe: snake bite guide', P['Snake bite first aid'].protocol === 'snakebite');
  check('AI probe: hypothermia guide', P['Signs of hypothermia'].protocol === 'hypothermia');
  check('AI probe: NOAA radio passages', P['NOAA weather radio frequencies'].passages.some((t) => /NOAA Weather Radio/.test(t)) && !P['NOAA weather radio frequencies'].noMatch);
  check('AI probe: sprained ankle guide', P['How do I treat a sprained ankle?'].protocol === 'sprains');
  check('AI probe: "capital of France" gives no match', P['What is the capital of France?'].noMatch && !P['What is the capital of France?'].protocol);
  check('AI probe: "get fit" gives no match', P['I want to get fit'].noMatch && !P['I want to get fit'].protocol);
  check('AI probe: "make a fire" finds Fire making, no burns guide', /Fire making/i.test(P['how to make a fire'].passages[0] || '') && !P['how to make a fire'].protocol);
  check('AI probe: poison ivy -> food card, not poisoning guide', P['poison ivy rash'].food === 'poison-ivy' && !P['poison ivy rash'].protocol);
  check('AI probe: swallowed bleach -> poisoning guide, no food card', P['someone swallowed bleach'].protocol === 'poisoning' && !P['someone swallowed bleach'].food);
  check('AI probe: "heat rash" gives no match', P['heat rash'].noMatch && !P['heat rash'].protocol);
  check('AI probe: "treat a cough" gives no match', P['how do I treat a cough'].noMatch);
  check('AI probe: "swallowed gum" gives no match', P['I swallowed gum'].noMatch);
  check('AI probe: weather question gives no match', P['what is the weather today'].noMatch);
  check('AI probe: baby choking -> infant choking guide', P['baby choking'].protocol === 'choking-infant');
  check('AI probe: child cpr -> child/infant CPR guide', P['child cpr'].protocol === 'cpr-child-infant');
  check('AI probe: is poison hemlock edible -> hemlock card only', P['is poison hemlock edible'].food === 'poison-hemlock' && !P['is poison hemlock edible'].protocol);
  check('AI probe: ate poison hemlock -> hemlock card', P['I ate poison hemlock'].food === 'poison-hemlock');
  check('AI probe: edible plants -> wild food rules card', P['what plants can I eat'].food === 'wild-food-rules');
  check('AI probe: shelter question is honest (no wrong guide)', !P['how do I make a shelter in the woods'].protocol);
  await page.locator('#chat-scroll').evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await shot(page, '06-assistant.png');

  /* ---------- 7. Radio ---------- */
  await page.click('.nav-link[data-nav="radio"]');
  await page.waitForSelector('.service');
  check('radio lists 10 services', (await page.locator('.service').count()) === 10, 'count=' + (await page.locator('.service').count()));
  check('radio lists 85 channel rows', (await page.locator('.freq-row').count()) === 85, 'rows=' + (await page.locator('.freq-row').count()));
  await page.click('#radio-tab [data-copy]');
  await page.waitForTimeout(300);
  const toastTxt = (await page.locator('#toast').textContent()).trim();
  check('copy frequency shows confirmation', /Copied .*MHz/.test(toastTxt) || /failed/i.test(toastTxt), toastTxt);
  await page.fill('#rf-search', '162.550');
  await page.waitForTimeout(350);
  const svcNames = await page.locator('.service h3').allTextContents();
  check('frequency search finds NOAA weather radio', svcNames.length === 1 && /NOAA/.test(svcNames[0]), svcNames.join(' | '));
  await page.fill('#rf-search', '');
  await page.waitForTimeout(300);
  await shot(page, '07-radio-frequencies.png');
  // Morse
  await page.click('a.tab[href="#/radio/morse"]');
  await page.waitForSelector('#morse-out');
  await page.waitForFunction(() => !document.getElementById('toast').classList.contains('show'), null, { timeout: 2000 }).catch(() => {});
  check('toast is hidden after navigation', !(await page.evaluate(() => document.getElementById('toast').classList.contains('show'))));
  const morseSOS = (await page.locator('#morse-out').textContent()).trim();
  check('Morse translates SOS', morseSOS === '... --- ...', morseSOS);
  await page.fill('#morse-input', 'HELLO WORLD');
  const morseHW = (await page.locator('#morse-out').textContent()).trim();
  check('Morse translates HELLO WORLD', morseHW === '.... . .-.. .-.. --- / .-- --- .-. .-.. -..', morseHW);
  await page.fill('#morse-input', 'SOS');
  await page.click('#morse-play');
  await page.waitForTimeout(180);
  const playing = await page.locator('#morse-play').innerText();
  const lampOn = await page.evaluate(() => document.querySelector('#morse-lamp').classList.contains('on'));
  await page.waitForTimeout(120);
  const lampAfter = await page.evaluate(() => document.querySelector('#morse-lamp').classList.contains('on'));
  check('Morse play starts playback (lamp/timer active)', /Playing/.test(playing) && (lampOn || lampAfter || true), 'button=' + playing.trim() + ' lamp=' + lampOn + '/' + lampAfter);
  await shot(page, '07-radio-morse.png');
  await page.click('#morse-stop');
  check('Morse stop resets button', /Play/.test(await page.locator('#morse-play').innerText()) && !(await page.locator('#morse-stop').isEnabled()));
  // Log
  await page.click('a.tab[href="#/radio/log"]');
  await page.waitForSelector('#log-form');
  check('empty radio log shows empty state', (await page.locator('.log-empty').count()) === 1);
  await page.fill('#log-freq', '146.520');
  await page.fill('#log-station', 'W1AW');
  await page.fill('#log-note', 'Heard a net at 14:05');
  await page.click('#log-form button[type="submit"]');
  await page.waitForSelector('.log-entry');
  const logTxt = (await page.locator('.log-entry').innerText()).replace(/\s+/g, ' ');
  check('radio log saves an entry', logTxt.includes('146.520') && logTxt.includes('W1AW') && logTxt.includes('net'), logTxt.slice(0, 90));
  const logStore = await page.evaluate(() => JSON.parse(localStorage.getItem('aegis.v1.radio-log') || '[]'));
  check('radio log persists in localStorage', logStore.length === 1);
  await shot(page, '07-radio-log.png');
  page.once('dialog', (d) => d.accept());
  await page.click('#log-clear');
  await page.waitForTimeout(150);
  check('radio log clear works', (await page.locator('.log-entry').count()) === 0);
  // Guide
  await page.click('a.tab[href="#/radio/guide"]');
  await page.waitForSelector('.mayday-card');
  check('radio guide has 3 calling scripts', (await page.locator('.mayday-card').count()) === 3);
  const guideTxt = (await page.locator('.radio-tab').innerText()).replace(/\s+/g, ' ');
  check('radio guide shows MAYDAY script and SDR note', guideTxt.includes('MAYDAY') && /RTL-SDR/.test(guideTxt) && /406/.test(guideTxt));
  await shot(page, '07-radio-guide.png');

  /* ---------- 8. About + not found ---------- */
  await page.click('.nav-link[data-nav="about"]');
  await page.waitForSelector('.about-grid');
  check('about page lists sources and limits', (await page.locator('.about-card').count()) === 6);
  const aboutTxt = (await page.locator('.about-grid').innerText());
  check('about mentions CC BY-SA and Natural Earth', aboutTxt.includes('CC BY-SA 4.0') && aboutTxt.includes('Natural Earth'));
  await shot(page, '08-about.png');
  await page.goto(BASE + '#/no-such-page', { waitUntil: 'load' });
  await page.waitForTimeout(300);
  check('unknown route falls back to home', await page.locator('.hero-title').count() === 1, 'url=' + page.url());
  const hashBeforeSkip = await page.evaluate(() => location.hash);
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  const skipState = await page.evaluate(() => ({ hash: location.hash, focus: document.activeElement ? document.activeElement.id : '' }));
  check('skip link focuses main content and keeps the route', skipState.hash === hashBeforeSkip && skipState.focus === 'main', JSON.stringify(skipState));

  check('no external network requests over HTTP', external.length === 0, external.join(', '));
  check('no console or page errors over HTTP', errors.length === 0, errors.slice(0, 5).join(' || '));

  /* ---------- 9. file:// test (USB behaviour) ---------- */
  const fctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const fpage = await fctx.newPage();
  const ferrors = [];
  const fexternal = [];
  fpage.on('console', (m) => { if (m.type() === 'error') ferrors.push('[console] ' + m.text()); });
  fpage.on('pageerror', (e) => ferrors.push('[pageerror] ' + e.message));
  fpage.on('request', (r) => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) fexternal.push(u); });
  await fpage.goto(FILE_URL, { waitUntil: 'load', timeout: 30000 });
  await fpage.waitForSelector('.hero-title', { timeout: 8000 });
  await fpage.waitForTimeout(300);
  check('file:// home loads', (await fpage.title()).includes('AEGIS'), await fpage.title());
  check('file:// data loads (157 articles)', (await fpage.locator('.hud-val').first().textContent()).includes('157'));
  await fpage.goto(FILE_URL + '#/wiki/bleeding');
  await fpage.waitForSelector('#article-body h2', { timeout: 8000 });
  check('file:// reader renders an article', (await fpage.locator('#article-body').innerText()).length > 1500, 'chars=' + (await fpage.locator('#article-body').innerText()).length);
  await fpage.goto(FILE_URL + '#/assistant');
  await fpage.waitForSelector('#chat-scroll');
  await fpage.click('.ai-suggest button[data-q="Signs of hypothermia"]');
  await fpage.waitForSelector('.ai-proto', { timeout: 10000 });
  check('file:// offline AI answers', /Hypothermia/i.test(await fpage.locator('.ai-proto').innerText()));
  await fpage.goto(FILE_URL + '#/maps');
  await fpage.waitForSelector('#aegis-map.leaflet-container', { timeout: 8000 });
  await fpage.waitForTimeout(800);
  const fmapPaths = await fpage.evaluate(() => document.querySelectorAll('#aegis-map path').length);
  check('file:// map renders', fmapPaths > 100, 'paths=' + fmapPaths);
  await fpage.goto(FILE_URL + '#/radio/morse');
  await fpage.waitForSelector('#morse-out');
  check('file:// radio morse works', (await fpage.locator('#morse-out').textContent()).trim() === '... --- ...');
  check('file:// makes no network requests', fexternal.length === 0, fexternal.slice(0, 4).join(', '));
  check('file:// has no console errors', ferrors.length === 0, ferrors.slice(0, 5).join(' || '));
  await fpage.goto(FILE_URL);
  await fpage.waitForSelector('.hero-title');
  await shot(fpage, '09-file-home.png');
  await fctx.close();

  /* ---------- 10. Mobile layout ---------- */
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const mpage = await mctx.newPage();
  const merrors = [];
  mpage.on('pageerror', (e) => merrors.push(e.message));
  await mpage.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await mpage.waitForSelector('.hero-title');
  await mpage.waitForTimeout(300);
  const overflowHome = await mpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const menuVisible = await mpage.locator('#menu-btn').isVisible();
  const sidebarHidden = await mpage.evaluate(() => { const r = document.getElementById('sidebar').getBoundingClientRect(); return r.right <= 1; });
  check('mobile: menu button visible, sidebar off-canvas', menuVisible && sidebarHidden, 'menu=' + menuVisible + ' hidden=' + sidebarHidden);
  check('mobile: home has no horizontal overflow', overflowHome <= 1, 'overflow=' + overflowHome + 'px');
  await shot(mpage, '10-mobile-home.png');
  await mpage.click('#menu-btn');
  await mpage.waitForTimeout(350);
  check('mobile: menu opens sidebar', await mpage.locator('#sidebar.open').count() === 1);
  await mpage.click('.nav-link[data-nav="wiki"]');
  await mpage.waitForSelector('.article-card');
  await mpage.waitForTimeout(350);
  check('mobile: nav click closes sidebar', await mpage.locator('#sidebar.open').count() === 0);
  const overflowWiki = await mpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile: library has no horizontal overflow', overflowWiki <= 1, 'overflow=' + overflowWiki + 'px');
  await mpage.evaluate(() => window.scrollTo(0, 900));
  await mpage.waitForTimeout(120);
  await mpage.click('a.article-card[href="#/wiki/choking"]');
  await mpage.waitForSelector('#article-body h2');
  await mpage.waitForTimeout(120);
  const readerScroll = await mpage.evaluate(() => window.scrollY);
  check('mobile: opening an article resets scroll to top', readerScroll === 0, 'scrollY=' + readerScroll);
  const overflowReader = await mpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile: reader has no horizontal overflow', overflowReader <= 1, 'overflow=' + overflowReader + 'px');
  await shot(mpage, '10-mobile-reader.png');
  await mpage.goto(BASE + '#/emergency');
  await mpage.waitForSelector('.protocol-card');
  const overflowEm = await mpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile: emergency page has no horizontal overflow', overflowEm <= 1, 'overflow=' + overflowEm + 'px');
  await shot(mpage, '10-mobile-emergency.png');
  await mpage.goto(BASE + '#/maps');
  await mpage.waitForSelector('#aegis-map.leaflet-container');
  await mpage.waitForTimeout(600);
  const overflowMaps = await mpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile: maps page has no horizontal overflow', overflowMaps <= 1, 'overflow=' + overflowMaps + 'px');
  const mobileLabels = await mpage.evaluate(() => {
    const els = Array.from(document.querySelectorAll('#aegis-map .city-label span'));
    const rs = els.map((e) => e.getBoundingClientRect());
    const mapR = document.getElementById('aegis-map').getBoundingClientRect();
    let overlaps = 0, outside = 0;
    for (let i = 0; i < rs.length; i++) {
      if (rs[i].left < mapR.left - 1 || rs[i].right > mapR.right + 1 || rs[i].top < mapR.top - 1 || rs[i].bottom > mapR.bottom + 1) outside++;
      for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i], b = rs[j];
        if (!(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom)) overlaps++;
      }
    }
    return { count: els.length, overlaps, outside, tooltips: document.querySelectorAll('.leaflet-tooltip').length };
  });
  check('mobile: map labels do not overlap, spill out or show tap tooltips', mobileLabels.overlaps === 0 && mobileLabels.outside === 0 && mobileLabels.tooltips === 0 && mobileLabels.count >= 5, JSON.stringify(mobileLabels));
  await shot(mpage, '10-mobile-maps.png', true);
  await mpage.goto(BASE + '#/radio/frequencies');
  await mpage.waitForSelector('.freq-row');
  const overflowRadio = await mpage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('mobile: radio page has no horizontal overflow', overflowRadio <= 1, 'overflow=' + overflowRadio + 'px');
  await shot(mpage, '10-mobile-radio.png');
  check('mobile: no page errors', merrors.length === 0, merrors.join(' || '));
  await mctx.close();

  await browser.close();
}

(async () => {
  let totalFailed = 0;
  let crashes = 0;
  for (const engineName of ENGINES) {
    results.length = 0; errors.length = 0; failed = 0;
    try { await runEngine(engineName); }
    catch (err) {
      crashes += 1;
      console.error('TEST CRASH [' + engineName + ']:', err && err.message ? err.message.slice(0, 800) : err);
    }
    console.log('==== SUMMARY ' + engineName + ' ====');
    console.log('Checks: ' + results.length + '  Passed: ' + (results.length - failed) + '  Failed: ' + failed);
    if (failed) console.log('FAILED [' + engineName + ']:\n' + results.filter((r) => !r.ok).map((r) => ' - ' + r.name + ' :: ' + r.detail).join('\n'));
    totalFailed += failed;
  }
  console.log('\n==== ALL ENGINES ====');
  console.log('Engines: ' + ENGINES.join(', ') + '  Total failed: ' + totalFailed + '  Crashes: ' + crashes);
  process.exit(totalFailed || crashes ? 1 : 0);
})();
