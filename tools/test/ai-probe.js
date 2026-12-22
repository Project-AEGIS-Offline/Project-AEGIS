/* Probe the AEGIS helper with positive and negative questions. */
const { chromium } = require('playwright');
const QUERIES = [
  'How do I do CPR?', 'What do I do for a deep burn?', 'Is dandelion edible?',
  'How do I purify water?', 'Snake bite first aid', 'Signs of hypothermia',
  'NOAA weather radio frequencies', 'How do I treat a sprained ankle?',
  'What is the capital of France?', 'I want to get fit', 'how to make a fire',
  'poison ivy rash', 'someone swallowed bleach', 'heat rash', 'how do I treat a cough',
  'water', 'best water filter', 'baby choking', 'baby cpr', 'low blood sugar',
  'my child has a fever', 'I swallowed gum', 'rat poison', 'is poison hemlock edible',
  'I ate poison hemlock', 'heart attack symptoms', 'heavy bleeding from the leg',
  'what is the weather today', 'how do I treat a snake bite', 'How long should I boil water?',
  'bleach in eye', 'electric shock', 'sunburn', 'seizure first aid', 'child cpr',
  'how do I make a shelter in the woods', 'what plants can I eat', 'mushroom poisoning'
];
const DEBUG = process.argv.includes('--debug');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.goto('http://127.0.0.1:3000/#/assistant', { waitUntil: 'load', timeout: 30000 });
  await page.waitForSelector('#chat-scroll', { timeout: 10000 });
  const rows = await page.evaluate(({ qs, debug }) => qs.map((q) => {
    const r = window.AEGIS.ai.answer(q);
    return {
      q,
      protocol: r.protocol ? r.protocol.title : '',
      food: r.food ? r.food.name : '',
      passages: (r.passages || []).map((p) => p.title + ' § ' + p.section).slice(0, 3),
      noMatch: r.noMatch,
      raw: debug ? window.AEGIS.ai.debug(q).map((x) => x.title + ' § ' + x.section + ' [' + x.kind + ' ' + x.score + ']') : []
    };
  }), { qs: QUERIES, debug: DEBUG });
  for (const r of rows) {
    const parts = [];
    if (r.protocol) parts.push('PROTO=' + r.protocol);
    if (r.food) parts.push('FOOD=' + r.food);
    if (r.passages.length) parts.push('PASS=' + r.passages.join(' ; '));
    if (r.noMatch) parts.push('NO MATCH');
    console.log(r.q + '\n    -> ' + parts.join(' | '));
    if (DEBUG && r.raw.length) console.log('       raw: ' + r.raw.join(' | '));
  }
  await browser.close();
})().catch((e) => { console.error('PROBE ERROR', e.message); process.exit(1); });
