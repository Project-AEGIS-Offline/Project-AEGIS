/* Project AEGIS - deep audit test.
 * Covers: viewport edges (320, 768, 1440, landscape phone, 200% zoom), keyboard
 * and accessibility passes (names, headings, labels, live regions), contrast
 * (WCAG AA text, placeholders, control edges, active markers), reduced motion,
 * hover-only content, print PDF (A4 + Letter), data sanity and helper question
 * quality. Runs on Chromium and Firefox by default.
 *
 * Usage: node tools/test/audit.js [baseUrl]
 *        ENGINES=chromium node tools/test/audit.js [baseUrl]
 *        LANDING_URL=http://127.0.0.1:3012/ node tools/test/audit.js [baseUrl]
 * Landing page checks run when LANDING_URL is set; otherwise they are skipped.
 * Print checks run on both engines. Chromium makes PDFs with page.pdf().
 * Playwright's Firefox cannot make PDFs, so the Firefox PDF checks use a
 * system Firefox through WebDriver BiDi (set FIREFOX_BIN, or use
 * /tmp/sysff/firefox/firefox, /usr/bin/firefox, /usr/bin/firefox-esr).
 * The PDF text and page-break checks need Python 3 with pypdf; they are
 * skipped when pypdf is not installed. */
const playwright = require('playwright');
const path = require('path');
const fs = require('fs');

let BASE = process.argv[2] || 'http://127.0.0.1:3000/';
if (/\.html?$/i.test(BASE)) BASE = BASE.replace(/[^/]+$/, '');
const ENGINES = (process.env.ENGINES || 'chromium,firefox').split(',').map((s) => s.trim()).filter(Boolean);
let LANDING_URL = (process.env.LANDING_URL || '').trim();
if (LANDING_URL && !/\/$/.test(LANDING_URL)) LANDING_URL += '/';
const OUT = path.resolve(__dirname, '../../shots/audit');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
let failed = 0;
let skipped = 0;
function check(name, cond, detail) {
  const ok = !!cond;
  if (!ok) failed += 1;
  results.push({ ok, name, detail: detail === undefined ? '' : String(detail) });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail !== undefined && detail !== '' ? '  -> ' + detail : ''));
}
const ROUTES = [
  { hash: '#/', sel: '.home' },
  { hash: '#/emergency', sel: '.protocol-card' },
  { hash: '#/emergency/cpr-adult', sel: '.steps .step' },
  { hash: '#/wiki', sel: '.article-card' },
  { hash: '#/wiki/choking', sel: '#article-body h2' },
  { hash: '#/food', sel: '.food-card' },
  { hash: '#/food/poison-hemlock', sel: '.food-section' },
  { hash: '#/maps', sel: '#aegis-map.leaflet-container' },
  { hash: '#/assistant', sel: '#chat-scroll' },
  { hash: '#/radio', sel: '.freq-row' },
  { hash: '#/radio/morse', sel: '#morse-out' },
  { hash: '#/radio/log', sel: '#log-form' },
  { hash: '#/radio/guide', sel: '.mayday-card' },
  { hash: '#/about', sel: '.about-grid' }
];

const VIEWPORTS = [
  { name: 'phone-320', width: 320, height: 568 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'landscape-844x390', width: 844, height: 390 },
  { name: 'zoom-200', width: 640, height: 450 }
];

/* Questions for the offline helper. Each entry lists what a good answer is.
   "noProtocol" / "noFood" mean a confident wrong card is a failure even if
   the helper shows no answer at all. */
const AI_QUESTIONS = [
  { q: 'my friend is not breathing', proto: 'cpr-adult' },
  { q: 'cold and shaking', proto: 'hypothermia' },
  { q: 'what plants can I eat', food: 'wild-food-rules' },
  { q: 'snake bit me', proto: 'snakebite' },
  { q: 'how do I make a fire in rain', noProtocol: true, noFood: true },
  { q: 'someone is choking', proto: 'choking-adult-child' },
  { q: "I cut my hand and it won't stop bleeding", proto: 'bleeding' },
  { q: 'my baby is choking', proto: 'choking-infant' },
  { q: 'got burnt on the stove', proto: 'burns' },
  { q: 'twisted my ankle on a hike', proto: 'sprains' },
  { q: 'can I drink water from a stream', noProtocol: true },
  { q: 'my dad has chest pain and sweat', proto: 'heart-attack' },
  { q: "face drooping and can't speak", proto: 'stroke' },
  { q: 'kid ate a poisonous mushroom', noProtocol: true, foodIn: ['wild-mushrooms', 'amanita', 'false-morel'] },
  { q: 'how do I purify water', food: 'boiling-water', noProtocol: true },
  { q: 'what is the capital of France', noMatch: true },
  { q: 'how do I get fit', noMatch: true },
  { q: 'I have a headache', noProtocol: true, noFood: true },
  { q: 'my dog is vomiting', noMatch: true },
  { q: 'what time is it', noMatch: true },
  { q: 'how do I cook rice', noProtocol: true },
  { q: 'burning pain when I pee', noProtocol: true, noFood: true },
  { q: 'bleach on skin', foodNot: 'chemical-sunlight', protoIn: ['poisoning', ''] },
  { q: 'my child swallowed a battery', proto: 'poisoning' },
  { q: 'what is the weather forecast', noProtocol: true, noFood: true },
  { q: 'what radio frequency for coast guard', noProtocol: true, noFood: true },
  { q: 'nose bleed', proto: 'nosebleed' },
  { q: 'heat stroke symptoms', proto: 'heat-illness' },
  { q: 'frostbite', proto: 'frostbite' },
  { q: 'seizure', proto: 'seizure' },
  { q: 'anaphylaxis', proto: 'anaphylaxis' },
  { q: 'difficulty breathing', noProtocol: true, noFood: true },
  { q: "baby can't breathe", protoIn: ['choking-infant', 'cpr-child-infant'] },
  { q: 'how do I make a shelter in the woods', noProtocol: true },
  { q: 'my friend fainted', proto: 'shock' },
  { q: 'someone fainted', proto: 'shock' },
  { q: 'electric shock', proto: 'burns' },
  { q: 'I swallowed gum', noMatch: true },
  { q: 'my eye is burnt', proto: 'eye-injury' },
  { q: 'I got something in my eye', proto: 'eye-injury' },
  { q: 'pain in my arm and jaw', proto: 'heart-attack' },
  { q: 'stove burned my arm', proto: 'burns' },
  { q: 'my nose is bleeding and won\'t stop', proto: 'nosebleed' },
  { q: 'my throat is closing', proto: 'anaphylaxis' }
];

async function openRoute(page, route) {
  await page.goto(BASE + route.hash, { waitUntil: 'load', timeout: 30000 });
  await page.waitForSelector(route.sel, { timeout: 15000 });
  await page.waitForTimeout(route.hash === '#/maps' ? 700 : 140);
}

/* WCAG AA text contrast scan. Evaluates every visible text node and input
   placeholder against all plausible backgrounds from its ancestor chain.
   Decorative radial-gradient glows are ignored (they only lighten the base a
   little); opaque linear gradients are checked at every colour stop.
   Thresholds: 4.5:1 normal text, 3:1 large text (24px or 18.66px bold). */
function contrastAudit() {
  const parse = (s) => {
    if (!s) return null;
    const m = String(s).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',');
    const nums = p.slice(0, 4).map((x) => parseFloat(x));
    if (nums.length < 3 || nums.some((x) => isNaN(x))) return null;
    return { r: nums[0], g: nums[1], b: nums[2], a: nums.length > 3 ? nums[3] : 1 };
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const key = (c) => Math.round(c.r) + ',' + Math.round(c.g) + ',' + Math.round(c.b);
  const memo = new WeakMap();
  const bgFor = (el) => {
    if (!el || el.nodeType !== 1) return [{ r: 255, g: 255, b: 255, a: 1 }];
    if (memo.has(el)) return memo.get(el);
    const parent = el.parentElement ? bgFor(el.parentElement) : [{ r: 255, g: 255, b: 255, a: 1 }];
    const cs = getComputedStyle(el);
    let base = parent.slice(0, 4);
    const bc = parse(cs.backgroundColor);
    if (bc && bc.a > 0) base = base.map((p) => blend(bc, p));
    let out = base;
    const img = cs.backgroundImage || '';
    if (/linear-gradient\(/.test(img)) {
      const layers = img.match(/linear-gradient\((?:[^()]|\([^()]*\))*\)/g) || [];
      for (const layer of layers) {
        const stops = (layer.match(/rgba?\([^)]+\)/g) || []).map(parse).filter(Boolean);
        if (!stops.length) continue;
        if (stops.every((st) => st.a >= 0.999)) {
          out = stops.map((st) => ({ r: st.r, g: st.g, b: st.b, a: 1 }));
          break;
        }
      }
    }
    const seen = new Set();
    out = out.filter((c) => { const k = key(c); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 8);
    memo.set(el, out);
    return out;
  };
  const isLarge = (cs) => { const fs = parseFloat(cs.fontSize); const w = parseInt(cs.fontWeight, 10) || 400; return fs >= 24 || (fs >= 18.66 && w >= 700); };
  const vis = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    let op = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) op *= parseFloat(getComputedStyle(n).opacity || '1');
    const r = el.getBoundingClientRect();
    return op > 0.05 && r.width >= 2 && r.height >= 2;
  };
  const bad = [];
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = (walker.currentNode.nodeValue || '').trim();
    if (!t) continue;
    const el = walker.currentNode.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION', 'TEXTAREA'].includes(el.tagName)) continue;
    if (el.closest('.sprite, .sr-only, [hidden]')) continue;
    if (el.closest('button[disabled], input[disabled], textarea[disabled], select[disabled], .leaflet-disabled')) continue;
    if (!vis(el)) continue;
    const cs = getComputedStyle(el);
    const fg = parse(cs.color);
    if (!fg) continue;
    let worst = 999, wbg = null;
    bgFor(el).forEach((bg) => { const c = ratio(fg.a < 0.999 ? blend(fg, bg) : fg, bg); if (c < worst) { worst = c; wbg = bg; } });
    const need = isLarge(cs) ? 3 : 4.5;
    if (worst < need) bad.push('"' + t.slice(0, 24) + '" <' + el.tagName.toLowerCase() + '.' + String(el.className || '').trim().split(/\s+/).slice(0, 2).join('.') + '> ' + cs.color + ' on rgb(' + Math.round(wbg.r) + ',' + Math.round(wbg.g) + ',' + Math.round(wbg.b) + ') ' + (Math.round(worst * 100) / 100) + ' < ' + need);
  }
  document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
    if (el.closest('.sr-only') || el.disabled) return;
    if (!vis(el)) return;
    const cs = getComputedStyle(el, '::placeholder');
    const fg = parse(cs.color);
    if (!fg) return;
    let worst = 999, wbg = null;
    bgFor(el).forEach((bg) => { const c = ratio(fg.a < 0.999 ? blend(fg, bg) : fg, bg); if (c < worst) { worst = c; wbg = bg; } });
    if (worst < 4.5) bad.push('placeholder ' + (el.id || el.className) + ' ' + cs.color + ' on rgb(' + Math.round(wbg.r) + ',' + Math.round(wbg.g) + ',' + Math.round(wbg.b) + ') ' + (Math.round(worst * 100) / 100));
  });
  return { bad: bad.slice(0, 10), count: bad.length };
}

/* UI edge contrast scan (WCAG 1.4.11, 3:1). Checks borders of controls, filled
   buttons without a border, and active-state markers (inset ring/border). */
function edgeAudit() {
  const parse = (s) => {
    if (!s) return null;
    const m = String(s).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',');
    const nums = p.slice(0, 4).map((x) => parseFloat(x));
    if (nums.length < 3 || nums.some((x) => isNaN(x))) return null;
    return { r: nums[0], g: nums[1], b: nums[2], a: nums.length > 3 ? nums[3] : 1 };
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const bgsFor = (el, includeSelf) => {
    const chain = [];
    for (let n = includeSelf ? el : el.parentElement; n && n.nodeType === 1; n = n.parentElement) chain.push(n);
    chain.reverse();
    let base = [{ r: 255, g: 255, b: 255, a: 1 }];
    chain.forEach((node) => {
      const cs = getComputedStyle(node);
      const bc = parse(cs.backgroundColor);
      if (bc && bc.a > 0) base = base.map((p) => blend(bc, p));
      const img = cs.backgroundImage || '';
      if (/linear-gradient\(/.test(img)) {
        const layers = img.match(/linear-gradient\((?:[^()]|\([^()]*\))*\)/g) || [];
        for (const layer of layers) {
          const stops = (layer.match(/rgba?\([^)]+\)/g) || []).map(parse).filter(Boolean);
          if (stops.length && stops.every((st) => st.a >= 0.999)) { base = stops.map((st) => ({ r: st.r, g: st.g, b: st.b, a: 1 })); break; }
        }
      }
    });
    const seen = new Set(); const out = [];
    base.forEach((c) => { const k = Math.round(c.r) + ',' + Math.round(c.g) + ',' + Math.round(c.b); if (!seen.has(k)) { seen.add(k); out.push(c); } });
    return out;
  };
  const minRatio = (fg, list) => { let w = 999; list.forEach((bg) => { const c = fg.a < 0.999 ? blend(fg, bg) : fg; const rr = ratio(c, bg); if (rr < w) w = rr; }); return w; };
  const tag = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (String(el.className || '').trim() ? '.' + String(el.className).trim().split(/\s+/).slice(0, 2).join('.') : '');
  const vis = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1;
  };
  const bad = [];
  let checked = 0;
  const stateSel = '.tab.is-active, .btn.is-active, .nav-link.active';
  const ctlSel = 'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select, textarea, button, a.btn, a.chip, .chip, .tile-pack, .leaflet-bar, .leaflet-bar a, .tab.is-active, .btn.is-active, .nav-link.active, a.module-card, a.protocol-card, a.article-card, a.food-card, a.related-card, a.pn-link, a.sos-card';
  document.querySelectorAll(ctlSel).forEach((el) => {
    if (!vis(el) || el.disabled) return;
    if (el.closest('.leaflet-disabled')) return;
    if (el.matches('.chip.static')) return;
    const cs = getComputedStyle(el);
    const outside = bgsFor(el, false);
    if (el.matches(stateSel)) {
      const sh = cs.boxShadow;
      if (sh && sh !== 'none') {
        const cols = (sh.match(/rgba?\([^)]+\)/g) || []).map(parse).filter(Boolean);
        if (cols.length) {
          checked += 1;
          const rr = minRatio(cols[0], bgsFor(el, true));
          if (rr < 3) bad.push(tag(el) + ' active marker ' + sh.slice(0, 30) + ' ratio=' + (Math.round(rr * 100) / 100) + ' (<3)');
        }
      }
    }
    let bc = null, side = '';
    for (const s of ['Top', 'Right', 'Bottom', 'Left']) {
      const w = parseFloat(cs['border' + s + 'Width']) || 0;
      if (w > 0) {
        const col = parse(cs['border' + s + 'Color']);
        if (col && col.a > 0.01) { bc = col; side = s; break; }
      }
    }
    if (bc) {
      checked += 1;
      /* The border separates the control from what is behind it; compare
         with the outside background (a fill-coloured border may match the
         control's own fill, as on the landing primary button). */
      const rr = minRatio(bc, outside);
      if (rr < 3) bad.push(tag(el) + ' border-' + side.toLowerCase() + ' ' + cs['border' + side + 'Color'] + ' ratio=' + (Math.round(rr * 100) / 100) + ' (<3)');
      return;
    }
    /* Filled control with no visible border: its fill is the edge. */
    if (!el.matches('button, a.btn, a.chip, .chip')) return;
    const paint = [];
    const bgc = parse(cs.backgroundColor);
    if (bgc && bgc.a > 0.01) outside.forEach((p) => paint.push(bgc.a >= 0.999 ? bgc : blend(bgc, p)));
    const img = cs.backgroundImage || '';
    if (/linear-gradient\(/.test(img)) {
      const layers = img.match(/linear-gradient\((?:[^()]|\([^()]*\))*\)/g) || [];
      for (const layer of layers) {
        const stops = (layer.match(/rgba?\([^)]+\)/g) || []).map(parse).filter(Boolean);
        if (stops.length && stops.every((st) => st.a >= 0.999)) { stops.forEach((st) => paint.push(st)); break; }
      }
    }
    if (!paint.length) return;
    checked += 1;
    let rr = 999;
    paint.forEach((pc) => { outside.forEach((p) => { const c = ratio(pc, p); if (c < rr) rr = c; }); });
    if (rr < 3) bad.push(tag(el) + ' fill ' + cs.backgroundColor + ' ratio=' + (Math.round(rr * 100) / 100) + ' (<3)');
  });
  return { checked, badCount: bad.length, bad: bad.slice(0, 8) };
}

/* CSS hover-only reveal scan: flags :hover rules that change size, visibility,
   display, opacity or content. Hover tint/underline/border changes are fine. */
function hoverScan() {
  const bad = [];
  const props = ['display', 'visibility', 'opacity', 'content', 'height', 'width', 'max-height', 'max-width', 'clip-path', 'font-size'];
  const walk = (rules) => {
    for (const r of rules) {
      if (r.cssRules) walk(r.cssRules);
      if (r.selectorText && /:hover/.test(r.selectorText)) {
        /* Only a rule where every selector includes :hover can make content
           hover-only. Rules such as ".x, .x:hover { width: 34px }" also style
           the resting state, so they are not hover-only. */
        const sels = r.selectorText.split(',').map((s) => s.trim()).filter(Boolean);
        if (!sels.length || !sels.every((s) => /:hover/.test(s))) return;
        for (let i = 0; i < r.style.length; i++) {
          const p = r.style[i];
          const v = r.style.getPropertyValue(p);
          if (props.includes(p) && v !== '0' && v !== '0px' && v !== 'none' && v !== '' && !/^1\s*$/.test(v)) bad.push(r.selectorText + ' { ' + p + ': ' + v + ' }');
        }
      }
    }
  };
  for (const s of document.styleSheets) { try { walk(s.cssRules); } catch (e) { /* cross-origin */ } }
  return bad;
}

/* Reduced-motion audit: no transition/animation longer than 10ms, no infinite
   animation, no smooth scroll, and all reveal-on-scroll blocks visible. */
function motionAudit() {
  const dur = (s) => Math.max(0, ...String(s || '').split(',').map((x) => parseFloat(x) || 0));
  const bad = [];
  document.querySelectorAll('html, body, body *').forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none') return;
    const td = dur(cs.transitionDuration);
    const ad = dur(cs.animationDuration);
    const iter = String(cs.animationIterationCount || '').split(',').map((x) => x.trim());
    if (td > 0.01 || ad > 0.01 || iter.includes('infinite')) {
      const tag = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (String(el.className || '').trim() ? '.' + String(el.className).trim().split(/\s+/).slice(0, 2).join('.') : '');
      bad.push(tag + ' td=' + cs.transitionDuration + ' ad=' + cs.animationDuration + ' iter=' + cs.animationIterationCount);
    }
  });
  const revealHidden = Array.from(document.querySelectorAll('.reveal')).filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.99).length;
  const scrollBehavior = getComputedStyle(document.documentElement).scrollBehavior;
  return { bad: bad.slice(0, 6), badCount: bad.length, revealHidden, scrollBehavior };
}

function landingZoomAudit() {
  const vw = window.innerWidth;
  const clipped = [];
  const off = [];
  const scrollers = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && p.scrollWidth > p.clientWidth + 1) return true;
    }
    return false;
  };
  document.querySelectorAll('main *, header *, footer *').forEach((el) => {
    if (el.children.length) return;
    const txt = (el.textContent || '').trim();
    if (!txt) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    if (cs.textOverflow === 'ellipsis') return;
    if ((cs.overflowX === 'hidden' || cs.overflowX === 'clip') && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) clipped.push((el.id || el.tagName.toLowerCase()) + '.' + String(el.className || '').trim().split(/\s+/).slice(0, 2).join('.') + ' "' + txt.slice(0, 24) + '"');
  });
  document.querySelectorAll('main a[href], main button, header a[href], footer a[href], main [tabindex], header [tabindex]').forEach((el) => {
    if (el.disabled || el.tabIndex < 0) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    if ((r.right > vw + 1.5 || r.left < -1.5) && !scrollers(el)) off.push((el.id || el.tagName.toLowerCase()) + '.' + String(el.className || '').trim().split(/\s+/).slice(0, 2).join('.') + ' "' + (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24) + '" [' + Math.round(r.left) + ',' + Math.round(r.right) + ']');
  });
  const navLinks = Array.from(document.querySelectorAll('header nav a'));
  const navOff = navLinks.filter((a) => { const r = a.getBoundingClientRect(); return r.left < -1.5 || r.right > vw + 1.5 || r.width < 2 || r.height < 2; }).length;
  const tree = document.querySelector('pre.tree');
  const treeInfo = tree ? { role: tree.getAttribute('role'), tabindex: tree.getAttribute('tabindex'), scrollable: tree.scrollWidth >= tree.clientWidth } : null;
  return { overflow: Math.round(document.documentElement.scrollWidth - vw), clipped: clipped.slice(0, 4), clippedCount: clipped.length, off: off.slice(0, 4), offCount: off.length, navLinks: navLinks.length, navOff, treeInfo };
}

/* Section 1: viewport edges */
function layoutAudit() {
  const vw = window.innerWidth;
  const clipped = [];
  document.querySelectorAll('#view *, .topbar *, .site-footer *').forEach((el) => {
    if (el.children.length) return;
    const txt = (el.textContent || '').trim();
    if (!txt) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const ox = cs.overflowX;
    if (cs.textOverflow === 'ellipsis') return; /* deliberate breadcrumb shortening */
    if ((ox === 'hidden' || ox === 'clip') && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) {
      const cls = typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '';
      clipped.push(el.tagName.toLowerCase() + cls + ' "' + txt.slice(0, 28) + '"');
    }
  });
  const off = [];
  document.querySelectorAll('a[href], button, input, select, textarea').forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    if (r.right > vw + 1.5 || r.left < -1.5) {
      off.push((el.id ? '#' + el.id : el.tagName.toLowerCase()) + ' "' + (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24) + '" [' + Math.round(r.left) + ',' + Math.round(r.right) + ']');
    }
  });
  const map = document.getElementById('aegis-map');
  let mapInfo = null;
  if (map) {
    const mr = map.getBoundingClientRect();
    const labels = Array.from(map.querySelectorAll('.city-label span')).map((e) => ({ t: e.textContent, r: e.getBoundingClientRect() }));
    const overlaps = [];
    for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
      const a = labels[i].r, b = labels[j].r;
      if (!(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom)) overlaps.push(labels[i].t + '/' + labels[j].t);
    }
    const outside = labels.filter((l) => l.r.left < mr.left - 1 || l.r.right > mr.right + 1 || l.r.top < mr.top - 1 || l.r.bottom > mr.bottom + 1).map((l) => l.t);
    mapInfo = { count: labels.length, overlaps: overlaps.slice(0, 3), outside: outside.slice(0, 3) };
  }
  return { overflow: Math.round(document.documentElement.scrollWidth - vw), clipped: clipped.slice(0, 4), off: off.slice(0, 4), mapInfo };
}

async function viewportSection(browser) {
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    const perr = [];
    page.on('pageerror', (e) => perr.push(e.message));
    for (const route of ROUTES) {
      await openRoute(page, route);
      const r = await page.evaluate(layoutAudit);
      const tag = vp.name + ' ' + route.hash;
      check(tag + ': no horizontal overflow', r.overflow <= 1, 'overflow=' + r.overflow + 'px');
      check(tag + ': no clipped text', r.clipped.length === 0, r.clipped.join(' | '));
      check(tag + ': all controls inside viewport', r.off.length === 0, r.off.join(' | '));
      if (route.hash === '#/maps' && r.mapInfo) {
        check(tag + ': map labels have no collision and stay inside map', r.mapInfo.overlaps.length === 0 && r.mapInfo.outside.length === 0, JSON.stringify(r.mapInfo));
      }
      if (route.hash === '#/assistant' || route.hash === '#/wiki' || route.hash === '#/emergency') {
        await page.screenshot({ path: path.join(OUT, vp.name + route.hash.replace(/[#/]+/g, '-') + '.png') });
      }
    }
    if (vp.width <= 980) {
      await openRoute(page, ROUTES[0]);
      await page.click('#menu-btn');
      await page.waitForTimeout(320);
      const menu = await page.evaluate(() => {
        const sb = document.getElementById('sidebar');
        const links = Array.from(sb.querySelectorAll('.nav-link')).map((a) => a.getBoundingClientRect());
        return {
          open: sb.classList.contains('open'),
          linksInView: links.length === 8 && links.every((r) => r.left >= -1 && r.right <= window.innerWidth + 1 && r.height > 20),
          overflow: Math.round(document.documentElement.scrollWidth - window.innerWidth),
          expanded: document.getElementById('menu-btn').getAttribute('aria-expanded')
        };
      });
      check(vp.name + ': menu opens with all 8 links reachable', menu.open && menu.linksInView && menu.expanded === 'true', JSON.stringify(menu));
      check(vp.name + ': no overflow while menu is open', menu.overflow <= 1, 'overflow=' + menu.overflow);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
      const closed = await page.evaluate(() => !document.getElementById('sidebar').classList.contains('open') && document.getElementById('menu-btn').getAttribute('aria-expanded') === 'false');
      check(vp.name + ': Escape closes the menu', closed);
    }
    check(vp.name + ': no page errors on any route', perr.length === 0, perr.slice(0, 2).join(' || '));
    await ctx.close();
  }
}

/* Section 2: keyboard and accessibility */
function axAudit(mode) {
  const landing = mode === 'landing';
  const issues = [];
  const vis = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const accName = (el) => {
    let n = (el.getAttribute('aria-label') || '').trim();
    if (!n && el.getAttribute('aria-labelledby')) n = el.getAttribute('aria-labelledby').split(/\s+/).map((id) => (document.getElementById(id) || {}).textContent || '').join(' ').trim();
    if (!n) n = (el.textContent || '').trim();
    if (!n) n = (el.getAttribute('title') || '').trim();
    if (!n) { const img = el.querySelector('img[alt]'); if (img) n = (img.getAttribute('alt') || '').trim(); }
    return n;
  };
  const tag = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (String(el.className || '').trim() ? '.' + String(el.className).trim().split(/\s+/).slice(0, 2).join('.') : '');
  document.querySelectorAll('input, select, textarea').forEach((el) => {
    if (el.type === 'hidden' || !vis(el)) return;
    const id = el.id;
    let lbl = '';
    if (id) { const l = document.querySelector('label[for="' + id + '"]'); if (l) lbl = l.textContent.trim(); }
    if (!lbl) { const p = el.closest('label'); if (p) lbl = p.textContent.trim(); }
    const nm = (el.getAttribute('aria-label') || '').trim() || lbl || (el.getAttribute('title') || '').trim();
    if (!nm) issues.push('unlabelled field: ' + (id || el.name || el.type));
  });
  document.querySelectorAll('button').forEach((el) => {
    if (!vis(el)) return;
    if (!accName(el)) issues.push('unnamed button: ' + (el.id || el.className || '?').toString().slice(0, 40));
    const explicit = ((el.getAttribute('aria-label') || '').trim() || (el.getAttribute('aria-labelledby') || '').trim() || (el.getAttribute('title') || '').trim());
    if (!(el.textContent || '').trim() && !explicit) issues.push('icon-only button lacks a text label: ' + tag(el));
  });
  document.querySelectorAll('a[href]').forEach((el) => {
    if (!vis(el)) return;
    if (!accName(el)) issues.push('unnamed link: ' + (el.getAttribute('href') || '').slice(0, 40));
    const explicit = ((el.getAttribute('aria-label') || '').trim() || (el.getAttribute('aria-labelledby') || '').trim() || (el.getAttribute('title') || '').trim());
    if (!(el.textContent || '').trim() && !explicit && !el.querySelector('img[alt]:not([alt=""])')) issues.push('icon-only link lacks a text label: ' + tag(el));
  });
  document.querySelectorAll('img').forEach((el) => { if (!el.hasAttribute('alt')) issues.push('img without alt: ' + String(el.getAttribute('src') || '').slice(-32)); });
  let badSvg = 0;
  document.querySelectorAll('svg').forEach((el) => {
    if (el.closest('.sprite')) return;
    const hid = el.getAttribute('aria-hidden') === 'true';
    const named = el.getAttribute('role') === 'img' && ((el.getAttribute('aria-label') || '').trim() || el.querySelector('title'));
    if (!hid && !named) badSvg += 1;
  });
  if (badSvg) issues.push('svg without aria-hidden or accessible name: ' + badSvg);
  const hroot = landing ? (document.querySelector('main') || document.body) : (document.getElementById('view') || document.body);
  const hs = Array.from(hroot.querySelectorAll('h1, h2, h3, h4, h5, h6')).filter(vis).map((h) => ({ lvl: +h.tagName[1], t: h.textContent.trim().slice(0, 36) }));
  if (!hs.length) issues.push('no headings');
  else {
    if (hs[0].lvl !== 1) issues.push('first heading is h' + hs[0].lvl);
    const h1s = hs.filter((h) => h.lvl === 1).length;
    if (h1s !== 1) issues.push('h1 count is ' + h1s);
    for (let i = 1; i < hs.length; i++) {
      if (hs[i].lvl > hs[i - 1].lvl + 1) issues.push('heading jump h' + hs[i - 1].lvl + ' to h' + hs[i].lvl + ' at "' + hs[i].t + '"');
    }
  }
  const liveEls = Array.from(document.querySelectorAll('[aria-live], [role="status"], [role="log"], [role="alert"]')).filter((el) => !el.closest('.sprite'));
  if (landing) {
    const badLive = liveEls.filter((el) => !(el.classList && el.classList.contains('copy-btn-text'))).map(tag);
    if (badLive.length) issues.push('unexpected live region: ' + badLive.join(','));
    if (liveEls.length > 2) issues.push('too many live regions: ' + liveEls.length);
  } else {
    const allowedLive = new Set(['toast', 'chat-scroll', 'route-announcer']);
    const badLive = liveEls.filter((el) => !allowedLive.has(el.id)).map(tag);
    if (badLive.length) issues.push('unexpected live region: ' + badLive.join(','));
    const view = document.getElementById('view');
    if (view && (view.hasAttribute('aria-live') || view.getAttribute('role') === 'status')) issues.push('#view must not be a live region');
    const ann = document.getElementById('route-announcer');
    if (!ann) issues.push('missing #route-announcer');
    else if (ann.getAttribute('role') !== 'status' || ann.getAttribute('aria-live') !== 'polite' || ann.getAttribute('aria-atomic') !== 'true') issues.push('route announcer needs role=status, aria-live=polite, aria-atomic=true');
  }
  const genericLabels = [];
  document.querySelectorAll('div[aria-label], span[aria-label], p[aria-label], pre[aria-label]').forEach((el) => {
    if (!vis(el)) return;
    if (!(el.getAttribute('role') || '').trim()) genericLabels.push(tag(el));
  });
  if (genericLabels.length) issues.push('aria-label on generic element without a role: ' + genericLabels.join(','));
  return issues;
}

function activeInfo() {
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return null;
  const u = window.__tabUid || (window.__tabUid = { n: 0, map: new WeakMap() });
  if (!u.map.has(el)) u.map.set(el, ++u.n);
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  const parse = (s) => { const m = String(s || '').match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgOf = (start) => { let n = start; while (n && n.nodeType === 1) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a >= 0.85) return c; n = n.parentElement; } return { r: 9, g: 12, b: 10, a: 1 }; };
  let opacity = 1;
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity || '1');
  opacity = Math.round(opacity * 100) / 100;
  const outlineWidth = parseFloat(cs.outlineWidth) || 0;
  const hasOutline = cs.outlineStyle !== 'none' && outlineWidth > 0;
  let ring = hasOutline || (cs.boxShadow && cs.boxShadow !== 'none');
  let ringRatio = null;
  let clip = '';
  if (hasOutline) {
    const oc = parse(cs.outlineColor);
    const off = parseFloat(cs.outlineOffset) || 0;
    const backdrop = off < 0 ? bgOf(el) : bgOf(el.parentElement || el);
    if (oc) ringRatio = Math.round(ratio(oc, backdrop) * 100) / 100;
    const outward = Math.max(0, outlineWidth + off);
    if (outward > 0) {
      const box = { l: r.left - outward, t: r.top - outward, rr: r.right + outward, b: r.bottom + outward };
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const pcs = getComputedStyle(p);
        if (pcs.overflowX !== 'visible' || pcs.overflowY !== 'visible') {
          const pr = p.getBoundingClientRect();
          if (box.l < pr.left - 0.5 || box.rr > pr.right + 0.5 || box.t < pr.top - 0.5 || box.b > pr.bottom + 0.5) {
            clip = (p.id ? '#' + p.id : p.tagName.toLowerCase() + '.' + String(p.className || '').trim().split(/\s+/).slice(0, 2).join('.')) + '[' + pcs.overflowX + '/' + pcs.overflowY + ']';
            break;
          }
        }
      }
    }
  }
  if (!ring) {
    let p = el.parentElement, steps = 0;
    while (p && steps < 3) { const pcs = getComputedStyle(p); if (pcs.boxShadow && pcs.boxShadow !== 'none') { ring = true; break; } p = p.parentElement; steps++; }
  }
  const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
  const skip = el.classList && el.classList.contains('skip-link');
  return {
    uid: u.map.get(el),
    skip: !!skip,
    key: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls ? '.' + cls : '') + ' "' + (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 26).replace(/\s+/g, ' ') + '"',
    ring: !!ring, outline: hasOutline, outlineWidth, ringRatio, clip, opacity,
    visible: r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth
  };
}

/* Tab through every tabbable stop on the page until focus starts a new cycle.
   Elements are tracked by object identity (WeakMap id), not by their text,
   so 157 cards with the same first words each count as a separate stop.
   Candidates are counted first so skipped or trapped controls are caught. */
async function tabAudit(page) {
  await page.evaluate(() => {
    const u = window.__tabUid = { n: 0, map: new WeakMap() };
    let expected = 0;
    document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]').forEach((el) => {
      if (el.disabled || el.tabIndex < 0) return;
      if (el.getAttribute('aria-hidden') === 'true') return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1) return;
      u.map.set(el, ++u.n);
      expected += 1;
    });
    window.__tabExpected = expected;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const b = document.body;
    b.setAttribute('tabindex', '-1');
    b.focus({ preventScroll: true });
    b.removeAttribute('tabindex');
    window.scrollTo(0, 0);
  });
  const expected = await page.evaluate(() => window.__tabExpected || 0);
  const problems = [];
  const seen = new Set();
  for (let i = 0; i < 2500; i++) {
    await page.keyboard.press('Tab');
    let info = await page.evaluate(activeInfo);
    if (info && info.skip) { await page.waitForTimeout(220); info = await page.evaluate(activeInfo); }
    if (!info) break;
    if (seen.has(info.uid)) break;
    seen.add(info.uid);
    if (!info.ring || !info.outline || info.outlineWidth < 1.5) problems.push('no clear focus ring: ' + info.key);
    else {
      if (info.ringRatio !== null && info.ringRatio < 3) problems.push('focus ring contrast ' + info.ringRatio + ':1: ' + info.key);
      if (info.clip) problems.push('focus ring clipped by ' + info.clip + ': ' + info.key);
    }
    if (!info.visible) problems.push('focus goes off-screen: ' + info.key);
    if (info.opacity <= 0.05) problems.push('focus target is hidden (opacity ' + info.opacity + '): ' + info.key);
  }
  const stops = seen.size;
  return { stops, expected, problems: problems.slice(0, 5), problemCount: problems.length };
}

async function keyboardSection(browser, engineName) {
  /* Tab pass and static accessibility checks on every route */
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  for (const route of ROUTES) {
    await openRoute(page, route);
    const ax = await page.evaluate(axAudit);
    check('a11y ' + route.hash + ': labels, names, alt, svg, live regions and heading order', ax.length === 0, ax.slice(0, 4).join(' | '));
    const contrast = await page.evaluate(contrastAudit);
    check('contrast ' + route.hash + ': text and placeholders meet WCAG AA', contrast.count === 0, contrast.bad.slice(0, 3).join(' | '));
    const edge = await page.evaluate(edgeAudit);
    check('ui-edge ' + route.hash + ': control edges and active markers meet 3:1 (' + edge.checked + ' checked)', edge.badCount === 0, edge.bad.slice(0, 4).join(' | '));
    const tab = await tabAudit(page);
    check('a11y ' + route.hash + ': every tab stop is reached with a clear focus ring (' + tab.stops + '/' + tab.expected + ' stops)', tab.problemCount === 0 && tab.stops === tab.expected && tab.expected > 0, tab.problems.join(' | ') + ' reached=' + tab.stops + ' candidates=' + tab.expected);
  }

  /* Skip link - fresh page so the focus starts from the top of the document */
  const sctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const spage = await sctx.newPage();
  await openRoute(spage, ROUTES[0]);
  const hash0 = await spage.evaluate(() => location.hash);
  await spage.keyboard.press('Tab');
  await spage.waitForTimeout(250);
  const skip = await spage.evaluate(() => {
    const el = document.activeElement;
    const r = el ? el.getBoundingClientRect() : null;
    return { isSkip: !!(el && el.classList.contains('skip-link')), top: r ? Math.round(r.top) : -1, left: r ? Math.round(r.left) : -1, text: el ? el.textContent.trim() : '' };
  });
  check('skip link: first Tab stop and visible on focus', skip.isSkip && skip.top >= 0 && skip.left >= 0, JSON.stringify(skip));
  await spage.keyboard.press('Enter');
  await spage.waitForTimeout(150);
  const skipAfter = await spage.evaluate(() => ({ id: document.activeElement ? document.activeElement.id : '', hash: location.hash }));
  check('skip link: Enter moves focus to #main and keeps the route', skipAfter.id === 'main' && skipAfter.hash === hash0, JSON.stringify(skipAfter));
  await sctx.close();

  /* Morse tool from the keyboard */
  await openRoute(page, ROUTES.find((r) => r.hash === '#/radio/morse'));
  await page.focus('#morse-input');
  await page.keyboard.press('Control+A');
  await page.keyboard.type('SOS');
  await page.keyboard.press('Tab');
  const playFocused = await page.evaluate(() => document.activeElement && document.activeElement.id === 'morse-play');
  check('Morse: Tab from the message field reaches Play', playFocused);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(260);
  const playing = await page.evaluate(() => ({
    label: document.getElementById('morse-play').textContent.trim(),
    stopEnabled: !document.getElementById('morse-stop').disabled,
    lamp: document.getElementById('morse-lamp').classList.contains('on')
  }));
  check('Morse: Enter starts playback from the keyboard', /Playing/.test(playing.label) && playing.stopEnabled, JSON.stringify(playing));
  await page.keyboard.press('Tab');
  const stopFocused = await page.evaluate(() => document.activeElement && document.activeElement.id === 'morse-stop');
  check('Morse: Tab reaches Stop while playing', stopFocused);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  const stopped = await page.evaluate(() => ({ label: document.getElementById('morse-play').textContent.trim(), stopDisabled: document.getElementById('morse-stop').disabled }));
  check('Morse: Enter on Stop stops playback', /Play/.test(stopped.label) && stopped.stopDisabled, JSON.stringify(stopped));

  /* Map tools from the keyboard */
  await openRoute(page, ROUTES.find((r) => r.hash === '#/maps'));
  const beforeZoom = await page.evaluate(() => Array.from(document.querySelectorAll('#aegis-map .city-label')).slice(0, 4).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; }));
  await page.focus('.leaflet-control-zoom-in');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(900);
  const afterZoom = await page.evaluate(() => Array.from(document.querySelectorAll('#aegis-map .city-label')).slice(0, 4).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; }));
  check('Map: zoom control works with Enter', JSON.stringify(beforeZoom) !== JSON.stringify(afterZoom) && afterZoom.length > 0, JSON.stringify(beforeZoom) + ' -> ' + JSON.stringify(afterZoom));
  await page.focus('#aegis-map');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  const placed = await page.evaluate(() => ({ enabled: !document.getElementById('save-mark').disabled, coord: document.getElementById('coord-live').textContent.trim() }));
  check('Map: Enter on the focused map places a point at the center', placed.enabled && /\d+\.\d+°/.test(placed.coord), JSON.stringify(placed));
  await page.focus('#mark-name');
  await page.keyboard.type('Keyboard Camp');
  await page.keyboard.press('Tab');
  const saveFocused = await page.evaluate(() => document.activeElement && document.activeElement.id === 'save-mark');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  const saved = await page.evaluate(() => ({ count: document.getElementById('mark-count').textContent.trim(), names: Array.from(document.querySelectorAll('#mark-list .mark-name')).map((e) => e.textContent) }));
  check('Map: mark can be named and saved from the keyboard', saveFocused && saved.count === '1' && saved.names.indexOf('Keyboard Camp') >= 0, JSON.stringify(saved));
  page.once('dialog', (d) => d.accept());
  await page.focus('#marks-clear');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  check('Map: Clear all works from the keyboard', (await page.locator('#mark-count').textContent()).trim() === '0');
  await page.focus('#measure-btn');
  await page.keyboard.press('Enter');
  const pressed = await page.evaluate(() => document.getElementById('measure-btn').getAttribute('aria-pressed'));
  await page.focus('#aegis-map');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(120);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  const measured = await page.evaluate(() => ({ text: document.getElementById('measure-out').textContent.trim(), shown: document.getElementById('measure-out').classList.contains('show') }));
  check('Map: Measure can add two points from the keyboard', pressed === 'true' && measured.shown && /2 points/.test(measured.text) && /km/.test(measured.text), JSON.stringify(measured));
  await page.focus('#measure-clear');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  check('Map: Clear resets the measure tool from the keyboard', !(await page.evaluate(() => document.getElementById('measure-out').classList.contains('show'))));

  /* Leaflet popup close: Space closes it without changing the route */
  await page.fill('#city-input', 'Nairobi');
  await page.waitForSelector('.city-result');
  await page.focus('.city-result');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.leaflet-popup-close-button');
  await page.waitForTimeout(700);
  const popupBtn = await page.evaluate(() => { const b = document.querySelector('.leaflet-popup-close-button'); if (!b) return null; const r = b.getBoundingClientRect(); return { role: b.getAttribute('role'), label: b.getAttribute('aria-label'), w: Math.round(r.width), h: Math.round(r.height) }; });
  await page.focus('.leaflet-popup-close-button');
  await page.keyboard.press('Space');
  await page.waitForTimeout(250);
  const popupGone = await page.evaluate(() => ({ popup: !!document.querySelector('.leaflet-popup'), hash: location.hash }));
  check('Map: popup close button closes with Space and keeps the route', !!popupBtn && popupBtn.role === 'button' && popupBtn.label === 'Close popup' && popupBtn.w >= 20 && popupBtn.h >= 20 && !popupGone.popup && popupGone.hash === '#/maps', JSON.stringify({ popupBtn, popupGone }));

  /* Danger button hover contrast */
  await openRoute(page, ROUTES[0]);
  await page.hover('.btn-danger');
  await page.waitForTimeout(120);
  const danger = await page.evaluate(() => {
    const el = document.querySelector('.btn-danger');
    const cs = getComputedStyle(el);
    const parse = (s) => { const m = String(s || '').match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
    const stops = (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(parse).filter(Boolean);
    const fg = parse(cs.color);
    const bm = String(cs.filter || '').match(/brightness\(([\d.]+)\)/);
    const k = bm ? parseFloat(bm[1]) : 1;
    let worst = 999;
    stops.forEach((st) => { const c = { r: Math.min(255, st.r * k), g: Math.min(255, st.g * k), b: Math.min(255, st.b * k) }; const rr = ratio(fg, c); if (rr < worst) worst = rr; });
    return { ratio: Math.round(worst * 100) / 100, filter: cs.filter, stops: stops.length, bg: cs.backgroundImage, fg: cs.color };
  });
  check('contrast: danger button hover meets 4.5:1', danger.stops >= 2 && danger.ratio >= 4.5, JSON.stringify(danger));

  /* Hover-only content */
  await openRoute(page, ROUTES.find((r) => r.hash === '#/wiki/choking'));
  const hv = await page.evaluate(hoverScan);
  check('hover: no app content or control depends on hover alone', hv.length === 0, hv.slice(0, 3).join(' | '));

  /* Dynamic assistant answer: contrast, edge, focus ring and Enter on its action link */
  await openRoute(page, ROUTES.find((r) => r.hash === '#/assistant'));
  await page.focus('#chat-input');
  await page.keyboard.type('my friend is not breathing');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.ai-proto .btn-danger', { timeout: 8000 });
  await page.waitForTimeout(180);
  const chatContrast = await page.evaluate(contrastAudit);
  check('contrast assistant answer: text and placeholders meet WCAG AA', chatContrast.count === 0, chatContrast.bad.slice(0, 3).join(' | '));
  const chatEdge = await page.evaluate(edgeAudit);
  check('ui-edge assistant answer: control edges meet 3:1 (' + chatEdge.checked + ' checked)', chatEdge.badCount === 0, chatEdge.bad.slice(0, 3).join(' | '));
  await page.focus('.ai-proto .btn-danger');
  const dynInfo = await page.evaluate(activeInfo);
  await page.keyboard.press('Enter');
  await page.waitForSelector('.steps .step', { timeout: 8000 });
  await page.waitForTimeout(200);
  const dynNav = await page.evaluate(() => ({ hash: location.hash, active: document.activeElement && document.activeElement.id }));
  check('keyboard: assistant answer link has a clear ring and opens its guide with Enter', !!dynInfo && dynInfo.ring && dynInfo.outline && dynInfo.ringRatio >= 3 && !dynInfo.clip && dynNav.hash === '#/emergency/cpr-adult' && dynNav.active === 'main', JSON.stringify({ ring: dynInfo && dynInfo.ringRatio, clip: dynInfo && dynInfo.clip, ...dynNav }));

  /* Route change from the keyboard: card action, focus and announcement */
  await openRoute(page, ROUTES[0]);
  await page.focus('.module-card');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.protocol-card', { timeout: 8000 });
  await page.waitForTimeout(220);
  const nav = await page.evaluate(() => ({ hash: location.hash, active: document.activeElement && document.activeElement.id, ann: document.getElementById('route-announcer').textContent.trim(), viewLive: document.getElementById('view').getAttribute('aria-live') }));
  check('keyboard route: Enter on a card opens the guide and moves focus to main', nav.hash === '#/emergency' && nav.active === 'main', JSON.stringify(nav));
  check('screen reader: route change is announced in one status region', /Emergency Guides/.test(nav.ann) && nav.active === 'main' && nav.viewLive === null, JSON.stringify(nav));
  await page.goto(BASE + '#/emergency/no-such-guide', { waitUntil: 'load' });
  await page.waitForSelector('.empty-state', { timeout: 8000 });
  await page.waitForTimeout(180);
  const nf = await page.evaluate(() => ({ ann: document.getElementById('route-announcer').textContent.trim(), active: document.activeElement && document.activeElement.id }));
  check('screen reader: a missing guide error is announced', /not found/i.test(nf.ann), JSON.stringify(nf));

  /* Radio tabs and food chips from the keyboard */
  await openRoute(page, ROUTES.find((r) => r.hash === '#/radio'));
  await page.focus('.tab[href="#/radio/morse"]');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#morse-out', { timeout: 8000 });
  await page.waitForTimeout(180);
  const tabnav = await page.evaluate(() => { const a = document.querySelector('.tab.is-active'); return { hash: location.hash, current: a ? a.getAttribute('aria-current') : '', active: document.activeElement && document.activeElement.id }; });
  check('keyboard: radio tab activates with Enter and marks the current page', tabnav.hash === '#/radio/morse' && tabnav.current === 'page' && tabnav.active === 'main', JSON.stringify(tabnav));
  await openRoute(page, ROUTES.find((r) => r.hash === '#/food'));
  await page.focus('.chip[data-cat]:not(.is-active)');
  const chosen = await page.evaluate(() => (document.activeElement ? document.activeElement.getAttribute('data-cat') : ''));
  await page.keyboard.press('Space');
  await page.waitForTimeout(220);
  const fchip = await page.evaluate(() => { const a = document.querySelector('.chip.is-active'); return { cat: a ? a.getAttribute('data-cat') : '', focused: a === document.activeElement, cards: document.querySelectorAll('.food-card').length, hash: location.hash }; });
  check('keyboard: filter chip activates with Space and keeps focus', chosen !== '' && fchip.cat === chosen && fchip.focused && fchip.cards > 0 && fchip.hash === '#/food', JSON.stringify({ chosen, ...fchip }));

  /* Mobile menu: Enter/Space open, focus moves in, Tab is not trapped, Escape closes and restores focus */
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mp = await mctx.newPage();
  await mp.goto(BASE + '#/', { waitUntil: 'load' });
  await mp.waitForSelector('.home');
  await mp.waitForTimeout(350);
  await mp.focus('#menu-btn');
  await mp.keyboard.press('Enter');
  await mp.waitForTimeout(300);
  const m1 = await mp.evaluate(() => ({ open: document.getElementById('sidebar').classList.contains('open'), expanded: document.getElementById('menu-btn').getAttribute('aria-expanded'), label: document.getElementById('menu-btn').getAttribute('aria-label'), inSidebar: !!(document.activeElement && document.activeElement.closest('#sidebar')), active: document.activeElement ? (document.activeElement.className || document.activeElement.id) : '' }));
  check('mobile menu: Enter opens it, labels the button Close menu and moves focus inside', m1.open && m1.expanded === 'true' && m1.label === 'Close menu' && m1.inSidebar, JSON.stringify(m1));
  await mp.keyboard.press('Tab');
  await mp.waitForTimeout(80);
  const m2 = await mp.evaluate(() => ({ inSidebar: !!(document.activeElement && document.activeElement.closest('#sidebar')), active: document.activeElement ? (document.activeElement.className || document.activeElement.id) : '' }));
  check('mobile menu: Tab moves to the next menu link', m2.inSidebar && m2.active !== m1.active, JSON.stringify(m2));
  await mp.evaluate(() => { const links = Array.from(document.querySelectorAll('#sidebar a[href]')); if (links.length) links[links.length - 1].focus(); });
  await mp.keyboard.press('Tab');
  await mp.waitForTimeout(80);
  const mout = await mp.evaluate(() => ({ inSidebar: !!(document.activeElement && document.activeElement.closest('#sidebar')), tag: document.activeElement ? document.activeElement.tagName : '', id: document.activeElement ? document.activeElement.id : '', open: document.getElementById('sidebar').classList.contains('open') }));
  check('mobile menu: Tab from the last menu link leaves the menu (no focus trap)', !mout.inSidebar && mout.tag !== 'BODY' && mout.id === 'menu-btn' && mout.open, JSON.stringify(mout));
  await mp.keyboard.press('Tab');
  await mp.waitForTimeout(300);
  const mout2 = await mp.evaluate(() => {
    const el = document.activeElement;
    const r = el.getBoundingClientRect();
    const x = Math.min(window.innerWidth - 2, Math.max(2, r.left + r.width / 2));
    const y = Math.min(window.innerHeight - 2, Math.max(2, r.top + r.height / 2));
    const top = document.elementFromPoint(x, y);
    return {
      inSidebar: !!(el && el.closest('#sidebar')), tag: el ? el.tagName : '', id: el ? el.id : '',
      open: document.getElementById('sidebar').classList.contains('open'),
      expanded: document.getElementById('menu-btn').getAttribute('aria-expanded'), label: document.getElementById('menu-btn').getAttribute('aria-label'),
      covered: !(top && (top === el || el.contains(top) || top.contains(el))), coveredBy: top ? (top.id || top.tagName.toLowerCase() + '.' + String(top.className || '').split(/\s+/)[0]) : ''
    };
  });
  check('mobile menu: second Tab closes the open drawer and leaves focus unobscured', !mout2.open && mout2.expanded === 'false' && mout2.label === 'Open menu' && !mout2.inSidebar && mout2.tag !== 'BODY' && !mout2.covered, JSON.stringify(mout2));
  await mp.focus('#menu-btn');
  await mp.keyboard.press('Enter');
  await mp.waitForTimeout(300);
  await mp.keyboard.press('Escape');
  await mp.waitForTimeout(300);
  const m3 = await mp.evaluate(() => ({ open: document.getElementById('sidebar').classList.contains('open'), expanded: document.getElementById('menu-btn').getAttribute('aria-expanded'), label: document.getElementById('menu-btn').getAttribute('aria-label'), active: document.activeElement && document.activeElement.id }));
  check('mobile menu: Escape closes it and returns focus to the menu button', !m3.open && m3.expanded === 'false' && m3.label === 'Open menu' && m3.active === 'menu-btn', JSON.stringify(m3));
  await mp.focus('#menu-btn');
  await mp.keyboard.press('Space');
  await mp.waitForTimeout(300);
  const m4 = await mp.evaluate(() => ({ open: document.getElementById('sidebar').classList.contains('open'), expanded: document.getElementById('menu-btn').getAttribute('aria-expanded'), label: document.getElementById('menu-btn').getAttribute('aria-label'), inSidebar: !!(document.activeElement && document.activeElement.closest('#sidebar')) }));
  check('mobile menu: Space opens it and moves focus inside', m4.open && m4.expanded === 'true' && m4.label === 'Close menu' && m4.inSidebar, JSON.stringify(m4));
  await mp.focus('#menu-btn');
  const toggleBefore = await mp.evaluate(() => ({ open: document.getElementById('sidebar').classList.contains('open'), active: document.activeElement && document.activeElement.id }));
  await mp.keyboard.press('Enter');
  await mp.waitForTimeout(300);
  const mtoggle = await mp.evaluate(() => ({ open: document.getElementById('sidebar').classList.contains('open'), expanded: document.getElementById('menu-btn').getAttribute('aria-expanded'), label: document.getElementById('menu-btn').getAttribute('aria-label'), active: document.activeElement && document.activeElement.id }));
  check('mobile menu: the menu button closes the open drawer with Enter', toggleBefore.open && toggleBefore.active === 'menu-btn' && !mtoggle.open && mtoggle.expanded === 'false' && mtoggle.label === 'Open menu' && mtoggle.active === 'menu-btn', JSON.stringify({ toggleBefore, mtoggle }));
  await mp.keyboard.press('Space');
  await mp.waitForTimeout(300);
  const sameBefore = await mp.evaluate(() => { const a = document.querySelector('#sidebar .nav-link.active'); return { href: a ? a.getAttribute('href') : '', hash: location.hash, open: document.getElementById('sidebar').classList.contains('open') }; });
  await mp.focus('#sidebar .nav-link.active');
  await mp.keyboard.press('Enter');
  await mp.waitForTimeout(300);
  const msame = await mp.evaluate(() => { const el = document.activeElement; return { open: document.getElementById('sidebar').classList.contains('open'), expanded: document.getElementById('menu-btn').getAttribute('aria-expanded'), hash: location.hash, activeId: el ? el.id : '', activeTag: el ? el.tagName : '' }; });
  check('mobile menu: activating the current-route link closes the drawer and moves focus to main (not body)', sameBefore.open && sameBefore.href === sameBefore.hash && !msame.open && msame.expanded === 'false' && msame.hash === sameBefore.hash && msame.activeId === 'main', JSON.stringify({ sameBefore, msame }));
  await mctx.close();
  await ctx.close();
}

/* Section 2b: reduced motion (CSS, JS scrolling and Leaflet) */
async function motionSection(browser) {
  const nctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const np = await nctx.newPage();
  await openRoute(np, ROUTES.find((r) => r.hash === '#/maps'));
  const normalProxy = await np.evaluate(() => document.querySelectorAll('#aegis-map .leaflet-proxy').length);
  await nctx.close();

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const bad = [];
  for (const route of ROUTES) {
    await openRoute(page, route);
    const m = await page.evaluate(motionAudit);
    if (m.badCount) bad.push(route.hash + ': ' + m.bad[0]);
    if (m.scrollBehavior === 'smooth') bad.push(route.hash + ': smooth scroll');
    if (m.revealHidden) bad.push(route.hash + ': hidden reveal blocks=' + m.revealHidden);
  }
  check('reduced motion: animations and transitions stop on all routes', bad.length === 0, bad.slice(0, 4).join(' | '));

  await openRoute(page, ROUTES.find((r) => r.hash === '#/wiki/choking'));
  await page.evaluate(() => {
    window.__t6Scrolls = [];
    const orig = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (o) { window.__t6Scrolls.push(o && o.behavior); return orig.apply(this, arguments); };
  });
  const tocLink = page.locator('.reader-toc a[data-sec]').nth(1);
  if (await tocLink.count()) await tocLink.click();
  await page.waitForTimeout(120);
  const word = await page.evaluate(() => { const p = document.querySelector('#article-body p'); const m = (p ? p.textContent : '').match(/[A-Za-z]{5,}/); return m ? m[0] : 'water'; });
  await page.click('#wiki-find-btn');
  await page.waitForTimeout(100);
  await page.fill('#wiki-find-input', word);
  await page.waitForTimeout(420);
  const scrolls = await page.evaluate(() => ({ calls: window.__t6Scrolls.slice(0, 6), marks: document.querySelectorAll('#article-body mark').length }));
  check('reduced motion: article contents and find scroll without smooth motion', scrolls.calls.length >= 2 && scrolls.marks > 0 && scrolls.calls.every((b) => b === 'auto'), JSON.stringify(scrolls));

  await openRoute(page, ROUTES.find((r) => r.hash === '#/maps'));
  /* Leaflet's SVG renderer and popup always carry the styling class
     leaflet-zoom-animated. Real zoom animation is present only when the
     proxy/tile containers exist or when flyTo runs. */
  await page.evaluate(() => { window.__t6Fly = 0; const orig = L.Map.prototype.flyTo; L.Map.prototype.flyTo = function () { window.__t6Fly += 1; return orig.apply(this, arguments); }; });
  await page.fill('#city-input', 'Nairobi');
  await page.waitForTimeout(200);
  await page.click('.city-result');
  await page.waitForTimeout(150);
  const rm = await page.evaluate(() => ({
    animNonStatic: Array.from(document.querySelectorAll('#aegis-map .leaflet-zoom-animated')).filter((el) => el.tagName.toLowerCase() !== 'svg' && !el.classList.contains('leaflet-popup')).length,
    proxy: document.querySelectorAll('#aegis-map .leaflet-proxy').length,
    fly: window.__t6Fly || 0
  }));
  check('reduced motion: Leaflet zoom/fly animation is disabled only under reduce', normalProxy > 0 && rm.animNonStatic === 0 && rm.proxy === 0 && rm.fly === 0, JSON.stringify({ normalProxy, ...rm }));
  await ctx.close();
}

/* Section 2c: landing page (runs only when LANDING_URL is set) */
async function landingSection(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  try { await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(LANDING_URL).origin }); } catch (e) { /* option not supported on every engine */ }
  const page = await ctx.newPage();
  const perr = [];
  page.on('pageerror', (e) => perr.push(e.message));
  await page.goto(LANDING_URL, { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(500);

  const lax = await page.evaluate(axAudit, 'landing');
  check('a11y landing: labels, names, alt, svg, live regions and heading order', lax.length === 0, lax.slice(0, 4).join(' | '));
  const tab = await tabAudit(page);
  check('a11y landing: every tab stop is reached with a clear focus ring (' + tab.stops + '/' + tab.expected + ' stops)', tab.problemCount === 0 && tab.stops === tab.expected && tab.expected > 0, tab.problems.join(' | ') + ' reached=' + tab.stops + ' candidates=' + tab.expected);
  const contrast = await page.evaluate(contrastAudit);
  check('contrast landing: text and placeholders meet WCAG AA', contrast.count === 0, contrast.bad.slice(0, 3).join(' | '));
  const edge = await page.evaluate(edgeAudit);
  check('ui-edge landing: control edges and active markers meet 3:1 (' + edge.checked + ' checked)', edge.badCount === 0, edge.bad.slice(0, 4).join(' | '));
  const hv = await page.evaluate(hoverScan);
  check('hover landing: no content or control depends on hover alone', hv.length === 0, hv.slice(0, 3).join(' | '));
  const mo = await page.evaluate(motionAudit);
  check('reduced motion landing: animations and transitions stop and all reveal content is visible', mo.badCount === 0 && mo.revealHidden === 0 && mo.scrollBehavior === 'auto', JSON.stringify(mo));

  /* Normal motion: Tab must reach reveal content immediately, with no invisible
     or off-screen focus target while sections animate in. */
  const nctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const np = await nctx.newPage();
  const nerr = [];
  np.on('pageerror', (e) => nerr.push(e.message));
  await np.goto(LANDING_URL, { waitUntil: 'load', timeout: 30000 });
  await np.waitForTimeout(400);
  const ntab = await tabAudit(np);
  check('a11y landing (normal motion): every tab stop is reached with a visible focus ring (' + ntab.stops + '/' + ntab.expected + ' stops)', ntab.problemCount === 0 && ntab.stops === ntab.expected && ntab.expected === tab.expected && ntab.expected > 0, ntab.problems.join(' | ') + ' reached=' + ntab.stops + ' candidates=' + ntab.expected + ' reducedCandidates=' + tab.expected);
  nerr.forEach((e) => perr.push(e));
  await nctx.close();

  const sp = await ctx.newPage();
  await sp.goto(LANDING_URL, { waitUntil: 'load', timeout: 30000 });
  await sp.waitForTimeout(350);
  await sp.keyboard.press('Tab');
  await sp.waitForTimeout(180);
  const skip1 = await sp.evaluate(() => { const el = document.activeElement; const r = el.getBoundingClientRect(); return { cls: String(el.className || ''), top: Math.round(r.top), left: Math.round(r.left), text: (el.textContent || '').trim() }; });
  await sp.keyboard.press('Enter');
  await sp.waitForTimeout(200);
  const skip2 = await sp.evaluate(() => ({ id: document.activeElement.id, tag: document.activeElement.tagName, hash: location.hash }));
  await sp.keyboard.press('Tab');
  const skip3 = await sp.evaluate(() => ({ tag: document.activeElement.tagName, cls: String(document.activeElement.className || ''), insideMain: !!document.activeElement.closest('main') }));
  check('skip link landing: Enter moves focus to main and the next Tab reaches page content', skip1.cls.includes('skip-link') && skip1.top >= 0 && skip1.left >= 0 && skip2.id === 'main' && skip2.hash === '#main' && skip3.insideMain && skip3.tag !== 'BODY', JSON.stringify({ skip1, skip2, skip3 }));
  await sp.close();

  await page.locator('.copy-btn').first().focus();
  const copy1Before = await page.evaluate(() => document.querySelector('.copy-btn .copy-btn-text').textContent.trim());
  await page.keyboard.press('Enter');
  await page.waitForTimeout(350);
  const copy1 = await page.evaluate(() => { const b = document.querySelector('.copy-btn'); const s = b.querySelector('.copy-btn-text'); return { text: s.textContent.trim(), live: s.getAttribute('aria-live'), label: b.getAttribute('aria-label') }; });
  await page.locator('.copy-btn').nth(1).focus();
  const copy2Before = await page.evaluate(() => document.querySelectorAll('.copy-btn .copy-btn-text')[1].textContent.trim());
  await page.keyboard.press('Space');
  await page.waitForTimeout(350);
  const copy2 = await page.evaluate(() => { const b = document.querySelectorAll('.copy-btn')[1]; const s = b.querySelector('.copy-btn-text'); return { text: s.textContent.trim(), live: s.getAttribute('aria-live'), label: b.getAttribute('aria-label') }; });
  const copyOk = copy1Before === 'Copy' && copy2Before === 'Copy' && ['Copied', 'Select text'].includes(copy1.text) && ['Copied', 'Select text'].includes(copy2.text) && copy1.live === 'polite' && copy2.live === 'polite' && !!copy1.label && !!copy2.label;
  check('keyboard landing: copy buttons activate with Enter and Space and announce the result', copyOk, JSON.stringify({ copy1Before, copy1, copy2Before, copy2 }));

  const navLink = page.locator('header nav a[href^="#"]').first();
  const navHref = await navLink.getAttribute('href');
  await navLink.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  const navAfter = await page.evaluate(() => ({ hash: location.hash, tag: document.activeElement.tagName, id: document.activeElement.id }));
  check('keyboard landing: nav link activates with Enter', !!navHref && navAfter.hash === navHref, JSON.stringify({ navHref, ...navAfter }));

  const zctx = await browser.newContext({ viewport: { width: 640, height: 450 }, reducedMotion: 'reduce' });
  const zp = await zctx.newPage();
  await zp.goto(LANDING_URL, { waitUntil: 'load', timeout: 30000 });
  await zp.waitForTimeout(400);
  const z = await zp.evaluate(landingZoomAudit);
  check('zoom-200 landing: no overflow, clipped content or off-screen controls; folder tree stays focusable', z.overflow <= 1 && z.clippedCount === 0 && z.offCount === 0 && z.navOff === 0 && z.navLinks > 0 && !!z.treeInfo && z.treeInfo.role === 'region' && z.treeInfo.tabindex === '0', JSON.stringify(z));
  await zctx.close();

  const qlink = page.locator('#download .get-card-zip a[href="quick-card.html"]');
  const qlinkCount = await qlink.count();
  const qlinkText = qlinkCount ? (await qlink.first().innerText()).replace(/\s+/g, ' ').trim() : '';
  check('landing download: printable card link is labelled plainly', qlinkCount === 1 && qlinkText.includes('Printable one-page card (PDF-ready)'), JSON.stringify({ count: qlinkCount, text: qlinkText }));
  let qpageOk = false;
  let qpageDetail = 'no link';
  if (qlinkCount === 1) {
    try {
      const qurl = new URL(await qlink.first().getAttribute('href'), LANDING_URL).href;
      const qp = await ctx.newPage();
      const qerr = [];
      qp.on('pageerror', (e) => qerr.push(e.message));
      const qres = await qp.goto(qurl, { waitUntil: 'load', timeout: 30000 });
      await qp.waitForSelector('#view.qc-page', { timeout: 15000 });
      const qd = await qp.evaluate(readCard);
      qpageOk = !!qres && qres.ok() && qerr.length === 0 && qd.rows.length === 10 && qd.steps.length >= 6 && qd.steps.length <= 8 && qd.footer === 'This card is a summary. The full guide is on the offline device.';
      qpageDetail = JSON.stringify({ url: qurl, status: qres ? qres.status() : 0, rows: qd.rows.length, steps: qd.steps.length, errs: qerr });
      await qp.close();
    } catch (err) { qpageOk = false; qpageDetail = String(err && err.message ? err.message : err).slice(0, 220); }
  }
  check('landing download: printable card link opens the card', qpageOk, qpageDetail);

  check('landing: no page errors', perr.length === 0, perr.slice(0, 2).join(' || '));
  await ctx.close();
}

/* Section 3: print */
function printAudit(limit) {
  const parse = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgOf = (el) => { let n = el; while (n && n.nodeType === 1) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0.5) return c; n = n.parentElement; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const bad = [];
  const seen = new Set();
  const root = document.getElementById('view');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = (walker.currentNode.nodeValue || '').trim();
    if (!t) continue;
    const el = walker.currentNode.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const fg = parse(cs.color);
    if (!fg) continue;
    const bg = bgOf(el);
    const cr = ratio(fg, bg);
    if (cr < 3) bad.push('"' + t.slice(0, 24) + '" <' + el.tagName.toLowerCase() + '> color=' + cs.color + ' bg=rgb(' + bg.r + ',' + bg.g + ',' + bg.b + ') ratio=' + Math.round(cr * 10) / 10);
  }
  const wide = [];
  root.querySelectorAll('*').forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') return;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && (r.right > limit + 1 || r.left < -1)) wide.push((el.id || el.tagName.toLowerCase()) + '.' + String(el.className || '').slice(0, 24) + ' [' + Math.round(r.left) + ',' + Math.round(r.right) + ']');
  });
  const hidden = (sel) => { const el = root.querySelector(sel); return !el || getComputedStyle(el).display === 'none'; };
  return {
    overflow: Math.round(document.documentElement.scrollWidth - window.innerWidth),
    bad: bad.slice(0, 6), badCount: bad.length, wide: wide.slice(0, 5),
    bodyBg: getComputedStyle(document.body).backgroundColor, bodyColor: getComputedStyle(document.body).color,
    hidden: { toolbar: hidden('.qc-toolbar'), topbar: hidden('.topbar'), sidebar: hidden('.sidebar'), footer: hidden('.site-footer'), skipLink: hidden('.skip-link'), readerTools: hidden('.reader-top'), toc: hidden('.reader-toc'), prevNext: hidden('.prev-next'), relatedEnd: hidden('.reader-end') }
  };
}

/* Meta for the PDF text checks: visible headings and guide step headings with
   the last words of each step. Collected in print media. */
function printMeta() {
  const vis = (el) => { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return false; const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const headings = Array.from(document.querySelectorAll('#view h1, #view h2, #view h3, #view h4')).filter(vis).map((h) => clean(h.textContent)).filter((t) => t.length > 2);
  const steps = Array.from(document.querySelectorAll('#view .steps .step')).filter(vis).map((s) => {
    const hEl = s.querySelector('h3, h2, h4');
    return { h: clean(hEl ? hEl.textContent : ''), tail: clean(s.textContent).slice(-50) };
  });
  let text = [];
  if (document.querySelector('#view.qc-page')) {
    const tw = document.createTreeWalker(document.getElementById('view'), NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) { const t = clean(tw.currentNode.nodeValue); if (t) text.push(t); }
  }
  return { headings, steps, text };
}

/* ---- Real Firefox print to PDF through WebDriver BiDi ----
   Playwright's Firefox build cannot make PDFs. A system Firefox makes them
   through its WebDriver BiDi print command. This uses a small WebSocket
   client so the test needs no extra package. */
function findFirefox() {
  const cands = [process.env.FIREFOX_BIN, '/usr/bin/firefox', '/usr/bin/firefox-esr', '/snap/bin/firefox', '/opt/firefox/firefox'].filter(Boolean);
  for (const c of cands) { try { if (fs.existsSync(c)) return c; } catch (e) { /* ignore */ } }
  return '';
}

function wsConnect(port, pathName) {
  const net = require('net');
  const crypto = require('crypto');
  return new Promise((resolve, reject) => {
    const sock = net.connect(port, '127.0.0.1');
    const key = crypto.randomBytes(16).toString('base64');
    let buf = Buffer.alloc(0);
    let upgraded = false;
    let cur = null;
    let msgCb = null;
    sock.on('error', reject);
    sock.on('connect', () => {
      sock.write('GET ' + pathName + ' HTTP/1.1\r\nHost: 127.0.0.1:' + port + '\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ' + key + '\r\nSec-WebSocket-Version: 13\r\n\r\n');
    });
    function sendFrame(opcode, payload) {
      const mask = crypto.randomBytes(4);
      const len = payload.length;
      let head;
      if (len < 126) head = Buffer.from([0x80 | opcode, 0x80 | len]);
      else if (len < 65536) head = Buffer.concat([Buffer.from([0x80 | opcode, 0x80 | 126]), Buffer.from([len >> 8, len & 255])]);
      else { const b = Buffer.alloc(8); b.writeUInt32BE(Math.floor(len / 4294967296), 0); b.writeUInt32BE(len >>> 0, 4); head = Buffer.concat([Buffer.from([0x80 | opcode, 0x80 | 127]), b]); }
      const masked = Buffer.from(payload);
      for (let i = 0; i < masked.length; i++) masked[i] ^= mask[i & 3];
      sock.write(Buffer.concat([head, mask, masked]));
    }
    function processBuf() {
      while (buf.length >= 2) {
        const b0 = buf[0]; const b1 = buf[1];
        const fin = (b0 & 0x80) !== 0; const op = b0 & 0x0f;
        const masked = (b1 & 0x80) !== 0;
        let len = b1 & 0x7f; let off = 2;
        if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
        else if (len === 127) { if (buf.length < 10) return; len = buf.readUInt32BE(2) * 4294967296 + buf.readUInt32BE(6); off = 10; }
        let maskKey = null;
        if (masked) { if (buf.length < off + 4) return; maskKey = buf.slice(off, off + 4); off += 4; }
        if (buf.length < off + len) return;
        let payload = buf.slice(off, off + len);
        buf = buf.slice(off + len);
        if (maskKey) { payload = Buffer.from(payload); for (let i = 0; i < payload.length; i++) payload[i] ^= maskKey[i & 3]; }
        if (op === 9) { sendFrame(10, payload); continue; }
        if (op === 8) { if (msgCb) msgCb(null); continue; }
        if (op === 1) cur = [payload];
        else if (op === 0 && cur) cur.push(payload);
        if (fin && cur) { const text = Buffer.concat(cur).toString('utf8'); cur = null; if (msgCb) msgCb(text); }
      }
    }
    sock.on('data', (d) => {
      buf = Buffer.concat([buf, d]);
      if (!upgraded) {
        const idx = buf.indexOf('\r\n\r\n');
        if (idx < 0) return;
        const head = buf.slice(0, idx).toString('latin1');
        buf = buf.slice(idx + 4);
        if (!/^HTTP\/1\.1 101/.test(head)) { reject(new Error('WebSocket upgrade failed: ' + head.split('\r\n')[0])); return; }
        upgraded = true;
        resolve({
          send: (obj) => sendFrame(1, Buffer.from(JSON.stringify(obj), 'utf8')),
          onMessage: (cb) => { msgCb = cb; },
          close: () => sock.end()
        });
      }
      processBuf();
    });
  });
}

async function firefoxPrintDocs(docs, formats, outDir) {
  const bin = findFirefox();
  if (!bin) return { skipped: 'no system Firefox found (set FIREFOX_BIN)' };
  const net = require('net');
  const cp = require('child_process');
  const os = require('os');
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const port = srv.address().port;
      srv.close(async () => {
        const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'aegis-ff-'));
        fs.writeFileSync(path.join(prof, 'user.js'), 'user_pref("print.tab_modal.enabled", false);\n');
        const child = cp.spawn(bin, ['--headless', '--no-remote', '--profile', prof, '--remote-debugging-port', String(port), 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
        let closed = false;
        const finish = (res) => {
          if (closed) return;
          closed = true;
          try { child.kill('SIGKILL'); } catch (e) { /* ignore */ }
          try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { /* ignore */ }
          resolve(res);
        };
        try {
          let ws = null;
          for (let tries = 0; tries < 60 && !ws; tries++) {
            await new Promise((r) => setTimeout(r, 500));
            try { ws = await wsConnect(port, '/session'); } catch (e) { ws = null; }
          }
          if (!ws) { finish({ error: 'Firefox WebDriver BiDi did not start' }); return; }
          let nextId = 1;
          const pending = new Map();
          ws.onMessage((txt) => { if (!txt) return; let m; try { m = JSON.parse(txt); } catch (e) { return; } if (m.id && pending.has(m.id)) { const fn = pending.get(m.id); pending.delete(m.id); fn(m); } });
          const send = (method, params) => new Promise((res) => { const id = nextId++; pending.set(id, res); ws.send({ id, method, params: params || {} }); });
          const s = await send('session.new', { capabilities: {} });
          if (s.type !== 'success') { finish({ error: 'session.new: ' + (s.message || s.error) }); ws.close(); return; }
          const created = await send('browsingContext.create', { type: 'tab' });
          if (created.type !== 'success') { finish({ error: 'create tab: ' + (created.message || created.error) }); ws.close(); return; }
          const context = created.result.context;
          const made = [];
          const errs = [];
          for (const fmt of formats) {
            for (const doc of docs) {
              await send('browsingContext.navigate', { context, url: BASE + (doc.url || doc.hash), wait: 'complete' });
              const js = 'new Promise(function(r){var t0=Date.now();var iv=setInterval(function(){if(document.querySelector(' + JSON.stringify(doc.sel) + ')||Date.now()-t0>12000){clearInterval(iv);setTimeout(function(){r(true);},400);}},100);})';
              await send('script.evaluate', { expression: js, target: { context }, awaitPromise: true });
              const pr = await send('browsingContext.print', { context, background: true, margin: { top: 1.4, bottom: 1.4, left: 1.2, right: 1.2 }, orientation: 'portrait', page: { width: fmt.wcm, height: fmt.hcm }, shrinkToFit: false });
              if (pr.type !== 'success') { errs.push(doc.name + ' ' + fmt.f + ': ' + (pr.message || pr.error)); continue; }
              const file = path.join(outDir, 'firefox-' + doc.name + '-' + fmt.f + '.pdf');
              const buf = Buffer.from(pr.result.data, 'base64');
              fs.writeFileSync(file, buf);
              made.push({ doc: doc.name, fmt: fmt.f, file, bytes: buf.length });
            }
          }
          try { await Promise.race([send('browser.close'), new Promise((r) => setTimeout(r, 1500))]); } catch (e) { /* ignore */ }
          ws.close();
          finish({ made, errs });
        } catch (err) {
          finish({ error: String(err && err.message ? err.message : err).slice(0, 300) });
        }
      });
    });
  });
}

async function printSection(browser, engineName) {
  const DOCS = [
    { hash: '#/wiki/choking', sel: '#article-body h2', name: 'article', minPages: 3 },
    { hash: '#/emergency/cpr-adult', sel: '.steps .step', name: 'guide', minPages: 1 },
    { hash: '#/food/poison-hemlock', sel: '.food-section', name: 'food-entry', minPages: 1 },
    { url: 'quick-card.html', sel: '#view.qc-page', name: 'quick-card', minPages: 1 }
  ];
  const FORMATS = [{ f: 'A4', w: 794, h: 1123, wcm: 21.0, hcm: 29.7 }, { f: 'Letter', w: 816, h: 1056, wcm: 21.59, hcm: 27.94 }];
  const pdfs = [];
  const metas = {};
  for (const fmt of FORMATS) {
    const ctx = await browser.newContext({ viewport: { width: fmt.w, height: fmt.h } });
    const page = await ctx.newPage();
    for (const doc of DOCS) {
      await page.goto(BASE + (doc.url || doc.hash), { waitUntil: 'load', timeout: 30000 });
      await page.waitForSelector(doc.sel, { timeout: 15000 });
      await page.waitForTimeout(150);
      await page.emulateMedia({ media: 'print' });
      const diag = await page.evaluate(printAudit, fmt.w);
      const meta = await page.evaluate(printMeta);
      metas[doc.name + '-' + fmt.f] = meta;
      const tag = 'print ' + engineName + ' ' + doc.name + ' ' + fmt.f;
      check(tag + ': white background, dark body text', diag.bodyBg === 'rgb(255, 255, 255)' && diag.bodyColor === 'rgb(17, 17, 17)', diag.bodyBg + ' / ' + diag.bodyColor);
      check(tag + ': no low-contrast text (min 3:1)', diag.badCount === 0, diag.bad.join(' | '));
      check(tag + ': no content runs past the printable width', diag.wide.length === 0 && diag.overflow <= 1, 'overflow=' + diag.overflow + ' ' + diag.wide.join(' | '));
      check(tag + ': navigation chrome and skip link are hidden', diag.hidden.topbar && diag.hidden.sidebar && diag.hidden.footer && diag.hidden.skipLink && diag.hidden.readerTools && diag.hidden.toc && diag.hidden.prevNext && diag.hidden.relatedEnd, JSON.stringify(diag.hidden));
      if (doc.name === 'quick-card') check(tag + ': screen toolbar is hidden in print', diag.hidden.toolbar, JSON.stringify(diag.hidden));
      if (engineName === 'chromium') {
        const pdf = await page.pdf({ format: fmt.f, printBackground: true, preferCSSPageSize: false });
        const file = path.join(OUT, doc.name + '-' + fmt.f + '.pdf');
        fs.writeFileSync(file, pdf);
        pdfs.push({ engine: engineName, doc: doc.name, fmt: fmt.f, file, bytes: pdf.length, minPages: doc.minPages, meta });
      }
      await page.emulateMedia({ media: null });
    }
    await ctx.close();
  }
  if (engineName === 'firefox') {
    const ff = await firefoxPrintDocs(DOCS, FORMATS, OUT);
    if (ff.skipped) { skipped += 1; console.log('SKIP Firefox real PDF checks: ' + ff.skipped); }
    else if (ff.error) check('print firefox: real Firefox PDFs build', false, ff.error);
    else {
      const wantPdfs = DOCS.length * FORMATS.length;
      check('print firefox: real Firefox builds all ' + wantPdfs + ' PDFs', ff.made.length === wantPdfs && ff.errs.length === 0, ff.errs.join(' | ') || ('made=' + ff.made.length));
      ff.made.forEach((m) => pdfs.push({ engine: 'firefox', doc: m.doc, fmt: m.fmt, file: m.file, bytes: m.bytes, minPages: (DOCS.find((d) => d.name === m.doc) || {}).minPages || 1, meta: metas[m.doc + '-' + m.fmt] || { headings: [], steps: [], text: [] } }));
    }
  }
  if (!pdfs.length) return;
  const jobs = pdfs.map((p) => {
    const job = { name: p.engine + ' ' + p.doc + ' ' + p.fmt, file: p.file, minPages: p.minPages, headings: p.meta.headings, steps: p.meta.steps, forbidden: ['Skip to content'] };
    if (p.doc === 'quick-card') { job.exactPages = 1; job.expectedText = p.meta.text || []; }
    return job;
  });
  const jobFile = path.join(OUT, 'pdf-jobs-' + engineName + '.json');
  fs.writeFileSync(jobFile, JSON.stringify(jobs));
  const r = require('child_process').spawnSync('python3', [path.join(__dirname, 'pdf_check.py'), jobFile], { encoding: 'utf8', env: process.env });
  if (r.error || r.status === 2 || !r.stdout) {
    skipped += 1;
    console.log('SKIP PDF text/break checks on ' + engineName + ': Python 3 with pypdf is needed (pip install pypdf)');
    pdfs.forEach((p) => { if (p.engine === 'chromium') { const buf = fs.readFileSync(p.file); const pages = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; check('print chromium ' + p.doc + ' ' + p.fmt + ': PDF builds with ' + p.minPages + '+ page(s)', buf.length > (p.doc === 'quick-card' ? 5000 : 15000) && pages >= p.minPages, 'pages=' + pages + ' bytes=' + buf.length); } });
    pdfs.filter((p) => p.doc === 'quick-card').forEach((p) => { const buf = fs.readFileSync(p.file); const pages = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; check('print ' + p.engine + ' quick-card ' + p.fmt + ': exactly one page', pages === 1 && buf.length > 5000, 'pages=' + pages + ' bytes=' + buf.length); });
    return;
  }
  let out;
  try { out = JSON.parse(r.stdout); } catch (e) { console.log('SKIP PDF text/break checks: ' + String(r.stderr || '').slice(0, 200)); return; }
  out.forEach((o, i) => {
    const p = pdfs[i];
    const tag = 'print ' + p.engine + ' ' + p.doc + ' ' + p.fmt;
    check(tag + ': PDF builds with ' + p.minPages + '+ page(s)', p.bytes > (p.doc === 'quick-card' ? 5000 : 15000) && o.pages >= p.minPages, 'pages=' + o.pages + ' bytes=' + p.bytes);
    check(tag + ': skip link and hidden chrome are not printed', o.forbidden.length === 0, o.forbidden.join(','));
    check(tag + ': all headings are present in the PDF', o.missingHeadings.length === 0, o.missingHeadings.join(' | '));
    check(tag + ': no heading is left alone at a page bottom', o.orphanHeadings.length === 0, o.orphanHeadings.join(' | '));
    if (p.doc === 'guide') check(tag + ': every step stays on one page', o.splitSteps.length === 0, o.splitSteps.join(' | ') + ' (steps=' + p.meta.steps.length + ')');
    if (p.doc === 'quick-card') {
      check(tag + ': exactly one page', o.exactPagesOk === true && o.pages === 1, 'pages=' + o.pages);
      check(tag + ': no clipped text (all card text is in the PDF)', (o.missingText || []).length === 0, (o.missingText || []).slice(0, 5).join(' | '));
    }
  });
}

/* Section 4: data sanity */
function dataAudit() {
  const W = window.AEGIS_WIKI, P = window.AEGIS_PROTOCOLS, F = window.AEGIS_FOOD, R = window.AEGIS_RADIO;
  const badChar = /[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]|Ã©|Ã¨|Ã |Ã¢|â€|Â /;
  const wikiIds = new Set(W.articles.map((a) => a.id));
  let seed = 20261222;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const pick = (arr, n) => { const c = arr.slice(); const out = []; while (c.length && out.length < n) out.push(c.splice(Math.floor(rnd() * c.length), 1)[0]); return out; };

  const brokenLinks = [];
  P.protocols.forEach((p) => (p.wiki || []).forEach((w) => { if (!wikiIds.has(w)) brokenLinks.push('guide ' + p.id + ' -> ' + w); }));
  F.entries.forEach((e) => { if (e.wiki && !wikiIds.has(e.wiki)) brokenLinks.push('food ' + e.id + ' -> ' + e.wiki); });
  R.services.forEach((s) => { if (s.wiki && !wikiIds.has(s.wiki)) brokenLinks.push('radio ' + s.id + ' -> ' + s.wiki); });
  const markup = W.articles.filter((a) => /\[\[|\]\]|\{\{|\}\}/.test(a.text)).map((a) => a.id);
  const badChars = W.articles.filter((a) => badChar.test(a.title + a.text)).map((a) => a.id);
  const dupWiki = W.articles.map((a) => a.title).filter((t, i, arr) => arr.indexOf(t) !== i);
  const dupIds = W.articles.map((a) => a.id).filter((t, i, arr) => arr.indexOf(t) !== i);
  const dupGuides = P.protocols.map((p) => p.title).filter((t, i, arr) => arr.indexOf(t) !== i);
  const dupFood = F.entries.map((e) => e.name).filter((t, i, arr) => arr.indexOf(t) !== i);

  const wa = pick(W.articles, 20);
  const wikiProblems = [];
  wa.forEach((a) => {
    ['id', 'title', 'category', 'text', 'words', 'url'].forEach((k) => { if (!a[k]) wikiProblems.push(a.id + ': empty ' + k); });
    if (!W.categories.some((c) => c.id === a.category)) wikiProblems.push(a.id + ': unknown category ' + a.category);
    if (!/^https:\/\/en\.wikipedia\.org\/wiki\//.test(a.url)) wikiProblems.push(a.id + ': bad url');
    if (a.text.length < 500) wikiProblems.push(a.id + ': short text');
    const wc = a.text.split(/\s+/).filter(Boolean).length;
    if (Math.abs(wc - a.words) > Math.max(8, a.words * 0.03)) wikiProblems.push(a.id + ': word count ' + a.words + ' vs ' + wc);
    if (/^==/.test(a.text.split('\n')[0])) wikiProblems.push(a.id + ': starts with a heading');
    if (/^\s*==+\s*==+\s*$/m.test(a.text)) wikiProblems.push(a.id + ': empty heading');
    if (/File:|thumb\|/.test(a.text)) wikiProblems.push(a.id + ': leftover file markup');
    if (badChar.test(a.text)) wikiProblems.push(a.id + ': broken characters');
  });

  const ga = pick(P.protocols, 20);
  const guideProblems = [];
  ga.forEach((p) => {
    ['id', 'title', 'short', 'summary', 'call', 'group', 'severity'].forEach((k) => { if (!p[k]) guideProblems.push(p.id + ': empty ' + k); });
    if (!['critical', 'urgent', 'selfcare'].includes(p.severity)) guideProblems.push(p.id + ': bad severity');
    if (!Array.isArray(p.steps) || p.steps.length < 4) guideProblems.push(p.id + ': too few steps');
    if (!p.call || p.call.length < 12) guideProblems.push(p.id + ': call-first box too short');
    const hs = (p.steps || []).map((s) => s.h);
    if (new Set(hs).size !== hs.length) guideProblems.push(p.id + ': duplicate step heading');
    (p.steps || []).forEach((s, i) => {
      if (!s.h || !s.d) guideProblems.push(p.id + ' step ' + (i + 1) + ': empty');
      const m = String(s.h || '').match(/^(\d+)[.)]\s/);
      if (m && Number(m[1]) !== i + 1) guideProblems.push(p.id + ' step ' + (i + 1) + ': numbered "' + s.h + '"');
      if (s.d && s.d.length < 25) guideProblems.push(p.id + ' step ' + (i + 1) + ': text too short');
      if (/TODO|TBD|lorem/i.test((s.h || '') + (s.d || ''))) guideProblems.push(p.id + ' step ' + (i + 1) + ': placeholder text');
    });
    if (!Array.isArray(p.dont) || !p.dont.length) guideProblems.push(p.id + ': no Do not list');
    if (!Array.isArray(p.match) || !p.match.length) guideProblems.push(p.id + ': no match phrases');
    const callIdx = hs.findIndex((h) => /^(call|get help)/i.test(h));
    const actionIdx = hs.findIndex((h) => /compressions|rescue breaths|back blows|naloxone|epinephrine|autoinjector|abdominal thrusts/i.test(h));
    if (callIdx > actionIdx && actionIdx >= 0 && !/^(cpr-|bleeding|choking)/.test(p.id)) guideProblems.push(p.id + ': call-for-help step comes after the action step');
  });

  const fa = pick(F.entries, 20);
  const foodProblems = [];
  fa.forEach((e) => {
    ['id', 'name', 'summary', 'category', 'status', 'identify', 'prepare'].forEach((k) => { if (!e[k] || (Array.isArray(e[k]) && !e[k].length)) foodProblems.push(e.id + ': empty ' + k); });
    if (!['edible', 'caution', 'toxic', 'technique'].includes(e.status)) foodProblems.push(e.id + ': bad status ' + e.status);
    if (!F.categories.some((c) => c.id === e.category)) foodProblems.push(e.id + ': unknown category');
    if (e.status === 'edible' && !e.edible) foodProblems.push(e.id + ': edible entry has no edible-parts text');
    if (e.status === 'toxic' && !/do not|danger|deadly|poison|fatal|toxic/i.test(e.summary + ' ' + (e.avoid || []).join(' '))) foodProblems.push(e.id + ': toxic entry has no clear warning');
    if (badChar.test(e.name + e.summary + (e.identify || []).join(' ') + (e.prepare || []).join(' ') + (e.edible || '') + (e.avoid || []).join(' ') + (e.note || ''))) foodProblems.push(e.id + ': broken characters');
    (e.identify || []).concat(e.prepare || [], e.avoid || []).forEach((s) => {
      if (typeof s !== 'string' || !s.trim()) foodProblems.push(e.id + ': empty list item');
      if (/TODO|TBD|lorem/i.test(s)) foodProblems.push(e.id + ': placeholder text');
    });
    if (e.wiki && !wikiIds.has(e.wiki)) foodProblems.push(e.id + ': broken wiki link ' + e.wiki);
  });
  // The 7 toxic species must never be offered as food in the helper's food cards.
  const toxicFoods = F.entries.filter((e) => e.status === 'toxic').map((e) => e.name);
  return {
    wikiProblems, guideProblems, foodProblems, brokenLinks, markup, badChars,
    dupWiki, dupIds, dupGuides, dupFood,
    sample: { wiki: wa.map((a) => a.id), guides: ga.map((p) => p.id), food: fa.map((e) => e.id) },
    counts: { wiki: W.articles.length, guides: P.protocols.length, food: F.entries.length, toxic: toxicFoods.length }
  };
}

async function dataSection(browser) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await openRoute(page, ROUTES[0]);
  const d = await page.evaluate(dataAudit);
  check('data: no broken characters or wiki markup in the whole library', d.badChars.length === 0 && d.markup.length === 0, 'badChars=' + d.badChars.join(',') + ' markup=' + d.markup.join(','));
  check('data: every cross-link points to a real article', d.brokenLinks.length === 0, d.brokenLinks.join(' | '));
  check('data: no duplicate titles, names or ids', d.dupWiki.length + d.dupIds.length + d.dupGuides.length + d.dupFood.length === 0, JSON.stringify({ wiki: d.dupWiki, ids: d.dupIds, guides: d.dupGuides, food: d.dupFood }));
  check('data: 20 random wiki articles are complete and healthy', d.wikiProblems.length === 0, d.wikiProblems.slice(0, 4).join(' | ') + ' [' + d.sample.wiki.slice(0, 5).join(', ') + ']');
  check('data: 20 random first aid guides are complete and in order', d.guideProblems.length === 0, d.guideProblems.slice(0, 4).join(' | ') + ' [' + d.sample.guides.slice(0, 5).join(', ') + ']');
  check('data: 20 random food entries are complete and safe', d.foodProblems.length === 0, d.foodProblems.slice(0, 4).join(' | ') + ' [' + d.sample.food.slice(0, 5).join(', ') + ']');
  await ctx.close();
}

/* Section 5: helper question quality */
async function helperSection(browser) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await openRoute(page, ROUTES[0]);
  const answers = await page.evaluate((qs) => qs.map((q) => {
    const r = window.AEGIS.ai.answer(q);
    return { q, proto: r.protocol ? r.protocol.id : '', food: r.food ? r.food.id : '', noMatch: !!r.noMatch, passages: (r.passages || []).length };
  }), AI_QUESTIONS.map((x) => x.q));
  let wrong = 0;
  AI_QUESTIONS.forEach((exp, i) => {
    const a = answers[i];
    let ok = true;
    const why = [];
    if (exp.proto !== undefined && a.proto !== exp.proto) { ok = false; why.push('protocol=' + (a.proto || 'none') + ' want ' + exp.proto); }
    if (exp.protoIn && exp.protoIn.indexOf(a.proto) < 0) { ok = false; why.push('protocol=' + (a.proto || 'none') + ' want one of ' + exp.protoIn.join('/')); }
    if (exp.noProtocol && a.proto) { ok = false; why.push('unexpected protocol ' + a.proto); }
    if (exp.food !== undefined && a.food !== exp.food) { ok = false; why.push('food=' + (a.food || 'none') + ' want ' + exp.food); }
    if (exp.foodIn && exp.foodIn.indexOf(a.food) < 0) { ok = false; why.push('food=' + (a.food || 'none') + ' want one of ' + exp.foodIn.join('/')); }
    if (exp.noFood && a.food) { ok = false; why.push('unexpected food card ' + a.food); }
    if (exp.foodNot && a.food === exp.foodNot) { ok = false; why.push('wrong food card ' + a.food); }
    if (exp.noMatch && !a.noMatch) { ok = false; why.push('not "no strong match" (proto=' + (a.proto || '-') + ', food=' + (a.food || '-') + ', passages=' + a.passages + ')'); }
    if (!ok) wrong += 1;
    check('helper: "' + exp.q + '"', ok, ok ? ('-> ' + (a.proto || a.food || (a.passages ? a.passages + ' passage(s)' : 'no strong match'))) : why.join('; '));
  });
  console.log('Helper questions: ' + answers.length + '  Wrong answers: ' + wrong);
  await ctx.close();
}

/* Section 3b: printable quick-reference card */
function loadCardSources() {
  const vm = require('vm');
  const c = { window: {} };
  vm.createContext(c);
  for (const n of ['protocols', 'radio', 'food']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../../aegis/data/' + n + '.js'), 'utf8'), c);
  }
  return { P: c.window.AEGIS_PROTOCOLS, R: c.window.AEGIS_RADIO, F: c.window.AEGIS_FOOD };
}

function readCard() {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const txt = (el) => clean(el ? el.textContent : '');
  const rows = Array.from(document.querySelectorAll('#qc-numbers tbody tr')).map((tr) => {
    const cells = Array.from(tr.querySelectorAll('th,td')).map(txt);
    return { region: cells[0], emergency: cells[1], poison: cells[2] };
  });
  const steps = Array.from(document.querySelectorAll('#qc-steps li')).map((li) => ({
    id: li.getAttribute('data-protocol') || '',
    proto: txt(li.querySelector('.qc-proto')),
    actions: Array.from(li.querySelectorAll('.qc-action')).map(txt)
  }));
  const radio = Array.from(document.querySelectorAll('#qc-radio-list li')).map((li) => ({
    service: li.getAttribute('data-service') || '',
    label: li.getAttribute('data-label') || '',
    freqs: txt(li.querySelector('.qc-freqs')),
    name: txt(li.querySelector('.qc-radio-name')),
    use: txt(li.querySelector('.qc-use'))
  }));
  const field = {};
  Array.from(document.querySelectorAll('#qc-field li')).forEach((li) => {
    field[li.getAttribute('data-field') || ''] = { label: txt(li.querySelector('.qc-label')), text: txt(li.querySelector('.qc-text')) };
  });
  return {
    title: txt(document.querySelector('.qc-head h1')),
    subtitle: txt(document.querySelector('.qc-head p')),
    footer: txt(document.querySelector('#qc-footer')),
    sos: txt(document.querySelector('.qc-morse-code')),
    morseNote: txt(document.querySelector('.qc-morse-note')),
    rows, steps, radio, field
  };
}

function cardLayoutAudit() {
  const root = document.getElementById('view');
  const toolbar = document.querySelector('.qc-toolbar');
  const body = getComputedStyle(document.body);
  const out = [];
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = (tw.currentNode.nodeValue || '').replace(/\s+/g, ' ').trim();
    if (!t) continue;
    const el = tw.currentNode.parentElement;
    if (!el) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const range = document.createRange();
    range.selectNodeContents(tw.currentNode);
    for (const r of range.getClientRects()) {
      if (r.width < 0.5 || r.height < 0.5) continue;
      if (r.left < -0.5 || r.top < -0.5 || r.right > window.innerWidth + 0.5 || r.bottom > window.innerHeight + 0.5) {
        out.push({ text: t.slice(0, 28), left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) });
      }
    }
  }
  const rootRect = root.getBoundingClientRect();
  const clipped = [];
  root.querySelectorAll('*').forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) clipped.push(el.tagName.toLowerCase() + '.' + String(el.className || '').slice(0, 20));
    }
  });
  return {
    outCount: out.length, out: out.slice(0, 4), clipped: clipped.slice(0, 4),
    pageBottom: Math.round(rootRect.bottom), pageHeight: Math.round(rootRect.height),
    innerWidth: window.innerWidth, innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight,
    toolbarHidden: !toolbar || getComputedStyle(toolbar).display === 'none',
    bodyBg: body.backgroundColor, bodyColor: body.color
  };
}

async function quickCardSection(browser, engineName) {
  const { P, R, F } = loadCardSources();
  const radioSrc = fs.readFileSync(path.join(__dirname, '../../aegis/assets/js/radio.js'), 'utf8');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const resp = await page.goto(BASE + 'quick-card.html', { waitUntil: 'load', timeout: 30000 });
  await page.waitForSelector('#view.qc-page', { timeout: 15000 });
  check('quick-card: card loads without errors', !!resp && resp.ok() && errs.length === 0, (resp ? 'status=' + resp.status() : 'no response') + (errs.length ? ' errors=' + errs.slice(0, 2).join(' | ') : ''));
  const card = await page.evaluate(readCard);

  const expectedRows = P.numbers.map((n) => ({ region: n.region, emergency: n.emergency, poison: n.poison }));
  const rowsOk = card.rows.length === expectedRows.length && card.rows.every((r, i) => r.region === expectedRows[i].region && r.emergency === expectedRows[i].emergency && r.poison === expectedRows[i].poison);
  const badRows = card.rows.filter((r, i) => !expectedRows[i] || r.region !== expectedRows[i].region || r.emergency !== expectedRows[i].emergency || r.poison !== expectedRows[i].poison);
  check('quick-card: emergency table matches source data (' + card.rows.length + '/' + expectedRows.length + ' regions)', rowsOk, JSON.stringify(badRows.slice(0, 3)));

  const protoProblems = [];
  if (card.steps.length < 6 || card.steps.length > 8) protoProblems.push('count=' + card.steps.length + ' (want 6 to 8)');
  const seenSteps = new Set();
  card.steps.forEach((s) => {
    const p = P.protocols.find((x) => x.id === s.id);
    if (!p) { protoProblems.push('unknown protocol ' + s.id); return; }
    if (seenSteps.has(s.id)) protoProblems.push('duplicate protocol ' + s.id);
    seenSteps.add(s.id);
    if (s.proto !== p.short) protoProblems.push(s.id + ' name "' + s.proto + '" != "' + p.short + '"');
    if (!s.actions.length) protoProblems.push(s.id + ' has no actions');
    let last = -1;
    s.actions.forEach((a) => {
      const exact = p.steps.findIndex((st) => st.h.toLowerCase() === a.toLowerCase());
      if (exact < 0) protoProblems.push(s.id + ' action not in protocol: "' + a + '"');
      else if (exact <= last) protoProblems.push(s.id + ' action out of order: "' + a + '"');
      else last = exact;
    });
  });
  check('quick-card: ' + card.steps.length + ' critical first steps match protocol names and step text', protoProblems.length === 0, protoProblems.slice(0, 4).join(' | '));

  const radioProblems = [];
  const priority = [];
  R.services.forEach((s) => s.channels.forEach((ch) => { if (ch.priority) priority.push({ s, ch }); }));
  const weather = R.services.find((s) => s.id === 'weather');
  if (card.radio.length !== priority.length + 1) radioProblems.push('rows=' + card.radio.length + ' want ' + (priority.length + 1));
  const wRow = card.radio.find((r) => r.service === 'weather');
  if (!wRow || !weather) radioProblems.push('missing weather row');
  else {
    if (wRow.name !== weather.name) radioProblems.push('weather name "' + wRow.name + '"');
    const wantFreqs = weather.channels.map((ch) => ch.label + ' ' + ch.freq).join(' · ');
    if (wRow.freqs !== wantFreqs) radioProblems.push('weather frequencies mismatch');
    if (!weather.channels.some((ch) => ch.use === wRow.use)) radioProblems.push('weather use "' + wRow.use + '"');
  }
  priority.forEach(({ s, ch }) => {
    const rowsFor = card.radio.filter((r) => r.service === s.id && r.label === ch.label);
    if (rowsFor.length !== 1) { radioProblems.push(s.id + ' ' + ch.label + ': rows=' + rowsFor.length); return; }
    const r = rowsFor[0];
    if (r.freqs !== ch.freq) radioProblems.push(s.id + ' ' + ch.label + ': freq ' + r.freqs + ' != ' + ch.freq);
    if (r.name !== s.name + ' · ' + ch.label) radioProblems.push(s.id + ' ' + ch.label + ': name "' + r.name + '"');
    if (r.use !== ch.use) radioProblems.push(s.id + ' ' + ch.label + ': use "' + r.use + '"');
  });
  check('quick-card: radio frequencies match source data (' + card.radio.length + ' rows)', radioProblems.length === 0, radioProblems.slice(0, 4).join(' | '));

  const fieldProblems = [];
  const food = (id) => F.entries.find((e) => e.id === id);
  const waterSrc = food('find-water').prepare[1];
  const burns = P.protocols.find((p) => p.id === 'burns');
  const hypo = P.protocols.find((p) => p.id === 'hypothermia');
  const fireSrc = 'Move the person away from the heat or flames. Smother flames with a blanket.';
  const shelterSrc = 'Get the person out of wind, rain and snow into a dry shelter.';
  if (!card.field.water || card.field.water.text !== waterSrc) fieldProblems.push('water line != find-water.prepare[1]');
  if (!card.field.fire || card.field.fire.text !== fireSrc || !burns.steps[0].d.includes(fireSrc)) fieldProblems.push('fire line != burns step 1');
  if (!card.field.shelter || card.field.shelter.text !== shelterSrc || !hypo.steps[1].d.includes(shelterSrc)) fieldProblems.push('shelter line != hypothermia step 2');
  check('quick-card: water, fire and shelter lines match food and protocol data', fieldProblems.length === 0, fieldProblems.join(' | '));

  const morseBlock = (radioSrc.match(/const MORSE = \{([\s\S]*?)\};/) || ['', ''])[1];
  const sDot = (morseBlock.match(/\bS:\s*'([^']+)'/) || [])[1];
  const oDash = (morseBlock.match(/\bO:\s*'([^']+)'/) || [])[1];
  const morseWant = [sDot, oDash, sDot].join(' ');
  const footerWant = 'This card is a summary. The full guide is on the offline device.';
  const textOk = !!sDot && !!oDash && card.sos === morseWant && card.morseNote === 'Send it three times, pause, then listen.' && radioSrc.includes(card.morseNote) && radioSrc.includes(card.sos);
  check('quick-card: SOS pattern and Morse note match radio tool; footer line is exact', textOk && card.footer === footerWant, 'sos="' + card.sos + '" want="' + morseWant + '" footer="' + card.footer + '"');

  await page.goto(BASE + '#/about', { waitUntil: 'load', timeout: 30000 });
  await page.waitForSelector('.about-grid', { timeout: 15000 });
  await page.waitForTimeout(120);
  const about = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('.about-page a[href="quick-card.html"]'));
    if (!links.length) return { count: 0 };
    const a = links[0];
    const r = a.getBoundingClientRect();
    const cs = getComputedStyle(a);
    return { count: links.length, text: a.textContent.replace(/\s+/g, ' ').trim(), visible: r.width > 1 && r.height > 1 && cs.display !== 'none' && cs.visibility !== 'hidden', href: a.getAttribute('href') };
  });
  check('quick-card: About screen links to the printable card', about.count >= 1 && about.visible && about.text === 'Printable one-page card (PDF-ready)' && about.href === 'quick-card.html', JSON.stringify(about));
  await ctx.close();

  for (const fmt of [{ f: 'A4', cw: 186, ch: 269 }, { f: 'Letter', cw: 191.9, ch: 251.4 }]) {
    const w = Math.round(fmt.cw * 96 / 25.4), h = Math.round(fmt.ch * 96 / 25.4);
    const pctx = await browser.newContext({ viewport: { width: w, height: h } });
    const pp = await pctx.newPage();
    await pp.goto(BASE + 'quick-card.html', { waitUntil: 'load', timeout: 30000 });
    await pp.waitForSelector('#view.qc-page', { timeout: 15000 });
    await pp.emulateMedia({ media: 'print' });
    const lay = await pp.evaluate(cardLayoutAudit);
    const fitOk = lay.outCount === 0 && lay.clipped.length === 0 && lay.pageBottom <= h + 1 && lay.scrollWidth <= w + 1 && lay.scrollHeight <= h + 1 && lay.toolbarHidden && lay.bodyBg === 'rgb(255, 255, 255)' && lay.bodyColor === 'rgb(17, 17, 17)';
    check('quick-card print ' + engineName + ' ' + fmt.f + ': fits one page with no clipped text', fitOk, JSON.stringify({ viewport: w + 'x' + h, pageHeight: lay.pageHeight, pageBottom: lay.pageBottom, scroll: lay.scrollWidth + 'x' + lay.scrollHeight, textOut: lay.outCount, clipped: lay.clipped, toolbarHidden: lay.toolbarHidden, bg: lay.bodyBg, color: lay.bodyColor, out: lay.out }));
    await pctx.close();
  }
}

async function runEngine(engineName) {
  console.log('\n===== ENGINE: ' + engineName + ' =====');
  const browser = await playwright[engineName].launch();
  await viewportSection(browser);
  await keyboardSection(browser, engineName);
  await motionSection(browser);
  if (LANDING_URL) await landingSection(browser);
  else { skipped += 1; console.log('SKIP landing checks: set LANDING_URL=http://127.0.0.1:3012/'); }
  await printSection(browser, engineName);
  await quickCardSection(browser, engineName);
  await dataSection(browser);
  await helperSection(browser);
  await browser.close();
}

(async () => {
  let totalFailed = 0;
  let crashes = 0;
  for (const engineName of ENGINES) {
    results.length = 0; failed = 0; skipped = 0;
    try { await runEngine(engineName); }
    catch (err) {
      crashes += 1;
      console.error('AUDIT CRASH [' + engineName + ']:', err && err.message ? err.message.slice(0, 900) : err);
    }
    console.log('==== SUMMARY ' + engineName + ' ====');
    console.log('Checks: ' + results.length + '  Passed: ' + (results.length - failed) + '  Skipped blocks: ' + skipped + '  Failed: ' + failed);
    if (failed) console.log('FAILED [' + engineName + ']:\n' + results.filter((r) => !r.ok).map((r) => ' - ' + r.name + ' :: ' + r.detail).join('\n'));
    totalFailed += failed;
  }
  console.log('\n==== ALL ENGINES ====');
  console.log('Engines: ' + ENGINES.join(', ') + '  Total failed: ' + totalFailed + '  Crashes: ' + crashes);
  process.exit(totalFailed || crashes ? 1 : 0);
})();
