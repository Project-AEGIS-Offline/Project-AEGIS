/* Project AEGIS - offline AI helper: local retrieval over the built-in library.
 * No network. No generative model. It ranks stored text and matches first aid guides. */
(function () {
  'use strict';
  const A = window.AEGIS;
  const esc = A.esc;
  const icon = A.icon;

  /* ---------- text processing ---------- */
  const STOP = new Set(('a an the and or of to in on for with without at by from as is are was were be been being it its ' +
    'this that these those i you he she they we me my your our their can could should would do does did how what when ' +
    'where which who whom why if then than so not no but about into over under after before during while there here ' +
    'have has had will just also very more most some any each other such only own same too now time s t don').split(' '));
  function stem(w) {
    if (w.length > 4) {
      if (w.endsWith('ies')) w = w.slice(0, -3) + 'y';
      else if (w.endsWith('ing')) w = w.slice(0, -3);
      else if (w.endsWith('ed')) w = w.slice(0, -2);
      else if (w.endsWith('es')) w = w.slice(0, -2);
      else if (w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
    }
    if (w.length > 3 && w.endsWith('e')) w = w.slice(0, -1);
    return w;
  }
  function rawTokens(text) { return String(text || '').toLowerCase().match(/[a-z0-9]+/g) || []; }
  function tokenize(text) {
    const out = [];
    rawTokens(text).forEach((t) => { if (t.length > 1 && !STOP.has(t)) out.push(stem(t)); });
    return out;
  }
  /* True when phrase appears as whole words, so "eat" does not match "heat". */
  function phraseIn(qLower, phrase) {
    const p = String(phrase || '').toLowerCase().trim();
    if (!p) return false;
    const re = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    return new RegExp('(^|[^a-z0-9])' + re + '([^a-z0-9]|$)').test(qLower);
  }

  const SYNONYMS = {
    'cpr': ['cardiopulmonary', 'resuscitation', 'chest', 'compressions', 'aed', 'defibrillator'],
    'heart attack': ['myocardial', 'infarction', 'chest', 'pain', 'cardiac'],
    'broken bone': ['fracture', 'splint', 'bone', 'break'],
    'fracture': ['broken', 'bone', 'splint'], 'fractured': ['broken', 'bone', 'splint'],
    'snake bite': ['snakebite', 'venom', 'antivenom', 'viper'], 'snake': ['snakebite', 'venom'],
    'choke': ['choking', 'airway', 'heimlich', 'back', 'blows'], 'choking': ['choke', 'airway', 'heimlich'],
    'bleed': ['bleeding', 'hemorrhage', 'blood', 'tourniquet', 'pressure'], 'bleeding': ['hemorrhage', 'blood', 'tourniquet'],
    'burn': ['burns', 'scald', 'cool'], 'burnt': ['burn', 'scald'],
    'allergy': ['anaphylaxis', 'allergic', 'epinephrine', 'epipen'], 'allergic': ['anaphylaxis', 'epinephrine', 'epipen'],
    'anaphylaxis': ['allergy', 'epinephrine', 'epipen', 'throat'],
    'seizure': ['convulsion', 'epilepsy'], 'seizures': ['convulsion', 'epilepsy'],
    'heat stroke': ['heatstroke', 'hyperthermia', 'cooling'], 'heatstroke': ['heat', 'stroke', 'cooling', 'hyperthermia'],
    'hypothermia': ['cold', 'shivering', 'warm', 'exposure'], 'cold': ['hypothermia', 'frostbite', 'warming'],
    'frostbite': ['frozen', 'rewarm', 'cold'],
    'drowning': ['drown', 'rescue', 'breaths', 'cpr'],
    'altitude': ['mountain', 'sickness', 'hace', 'hape', 'ams'],
    'edible': ['eat', 'food', 'forage', 'wild', 'plant'], 'eat': ['edible', 'food', 'forage'], 'forage': ['edible', 'wild', 'plant', 'food'],
    'water': ['drink', 'purify', 'boil', 'filter', 'disinfect', 'treatment'], 'purify': ['boil', 'filter', 'disinfect', 'treatment'],
    'radio': ['frequency', 'channel', 'vhf', 'uhf', 'noaa', 'mayday'], 'frequency': ['channel', 'mhz', 'radio', 'frequencies'],
    'plant': ['wild', 'edible', 'forage', 'leaf', 'leaves'], 'mushroom': ['fungi', 'forage', 'edible', 'poison'], 'mushrooms': ['fungi', 'forage', 'edible', 'poison'],
    'first aid': ['emergency', 'treatment', 'help', 'care'], 'poison': ['poisoning', 'toxic', 'swallowed', 'antidote'],
    'poisoning': ['poison', 'toxic', 'swallowed'], 'overdose': ['opioid', 'naloxone', 'poisoning'],
    'sprain': ['sprained', 'ankle', 'twisted', 'rice', 'ice'], 'sprained': ['sprain', 'ankle', 'ice'],
    'unconscious': ['unresponsive', 'cpr', 'recovery', 'breathing'], 'unresponsive': ['unconscious', 'cpr', 'breathing'],
    'faint': ['shock', 'unconscious', 'collapse'], 'fainted': ['shock', 'unconscious', 'collapse'],
    'sting': ['bee', 'wasp', 'anaphylaxis', 'allergy'], 'bee': ['sting', 'anaphylaxis', 'allergy']
  };
  const EMERGENCY_WORDS = ['not breathing', 'no breathing', 'stopped breathing', 'unconscious', 'unresponsive', 'collapsed', 'severe bleeding', 'heavy bleeding', 'choking', 'seizure', 'seizing', 'overdose', 'anaphylaxis', 'heart attack', "can't breathe", 'cannot breathe', 'no pulse', 'drowning', 'poisoned', 'swallowed poison'];

  const FOOD_ALIASES = {
    'wild-food-rules': ['wild food rules', 'rules of wild food', 'foraging rules', 'rules', 'edible plants', 'eat wild plants', 'wild plants', 'what can i eat', 'what plants can i eat'],
    'no-edibility-test': ['edibility test', 'edibility', 'universal test'],
    'clean-cook-store': ['food safety', 'cook wild', 'cooking temperature', 'clean cook'],
    'dandelion': ['dandelion', 'dandelions'],
    'cattail': ['cattail', 'cattails', 'bulrush'],
    'broadleaf-plantain': ['broadleaf plantain', 'plantain'],
    'clover': ['clover', 'red clover', 'white clover'],
    'stinging-nettle': ['stinging nettle', 'nettle', 'nettles'],
    'blackberry': ['blackberry', 'blackberries', 'bramble'],
    'lambs-quarters': ["lamb's quarters", 'lambs quarters', 'lamb’s quarters', 'goosefoot'],
    'purslane': ['purslane'],
    'wild-blueberry': ['wild blueberry', 'blueberry', 'blueberries', 'bilberry', 'bilberries'],
    'wild-strawberry': ['wild strawberry', 'wild strawberries', 'strawberry'],
    'pine': ['pine nut', 'pine nuts', 'pine needle', 'pine needle tea', 'pine'],
    'acorns': ['acorn', 'acorns', 'oak'],
    'wood-sorrel': ['wood sorrel', 'sorrel'],
    'violet': ['wild violet', 'violet', 'violets'],
    'ramps': ['ramps', 'ramp', 'wild leek', 'wild leeks', 'wild garlic'],
    'wild-mushrooms': ['wild mushroom', 'wild mushrooms', 'mushroom', 'mushrooms', 'mushroom picking'],
    'poison-hemlock': ['poison hemlock', 'hemlock'],
    'water-hemlock': ['water hemlock'],
    'deadly-nightshade': ['deadly nightshade', 'belladonna', 'nightshade'],
    'monkshood': ['monkshood', 'wolfsbane', 'aconite'],
    'giant-hogweed': ['giant hogweed', 'hogweed'],
    'poison-ivy': ['poison ivy', 'poison oak', 'poison sumac', 'leaves of three'],
    'amanita': ['death cap', 'destroying angel', 'amanita'],
    'false-morel': ['false morel', 'false morels'],
    'yew': ['yew', 'yew berries'],
    'fishing': ['fishing', 'fish', 'catch fish'],
    'game-hunting': ['hunting', 'hunt', 'game meat', 'wild game', 'deer', 'rabbit'],
    'trapping': ['trapping', 'trap', 'snare', 'snares'],
    'insects': ['insects', 'insect', 'bugs', 'grasshoppers', 'crickets', 'eat bugs'],
    'find-water': ['find water', 'finding water', 'sources of water', 'dehydration', 'thirsty'],
    'boiling-water': ['boiling water', 'boil water', 'how long to boil', 'purify water', 'purifying water', 'clean water', 'safe water', 'treat water', 'make water safe', 'water purification'],
    'filters': ['water filter', 'water filters', 'filter water', 'filter'],
    'chemical-sunlight': ['bleach water', 'bleach to water', 'bleach for water', 'purification tablets', 'water purification tablets', 'iodine tablets', 'iodine water', 'sodis', 'solar disinfection', 'chlorine water', 'disinfect water', 'disinfecting water'],
    'drying': ['drying food', 'dry meat', 'dry fish', 'jerky', 'food drying'],
    'smoking': ['smoking food', 'smoke meat', 'smoke fish', 'smoker'],
    'salting-caching': ['salting', 'salt meat', 'cache food', 'caching', 'bear hang', 'rendered fat']
  };

  /* Extra words that point to a guide. Keep single-word entries specific:
     everyday words such as water, fire, fit, back or poison cause wrong matches. */
  const PROTO_ALIASES = {
    'cpr-adult': ['resuscitation', 'chest compressions', 'compressions', 'passed out', 'no breathing', 'stopped breathing', "isn't breathing", 'isnt breathing', 'cpr'],
    'cpr-child-infant': ['baby cpr', 'infant cpr', 'child cpr', 'cpr baby', 'cpr infant', 'cpr child', 'baby not breathing', 'infant not breathing', 'child not breathing'],
    'choking-adult-child': ['choke', 'choked', 'choking', 'food stuck', 'airway'],
    'choking-infant': ['baby choking', 'choking baby', 'infant choking', 'choking infant', 'baby choke', 'infant choke', "baby can't breathe", 'baby cant breathe', 'baby turning blue', "infant can't breathe"],
    'bleeding': ['bleed', 'bleeding', 'cut', 'wound', 'hemorrhage'],
    'shock': ['shock', 'clammy', 'fainted', 'fainting', 'faint', 'passed out'],
    'anaphylaxis': ['allergy', 'allergic', 'epipen', 'epinephrine', 'hives', 'throat closing', 'sting'],
    'heart-attack': ['chest pain', 'chest tightness', 'crushing chest'],
    'stroke': ['drooping face', 'face drooping', 'slurred speech', 'slurred', 'one side weak', 'arm weakness'],
    'seizure': ['convulsion', 'epilepsy', 'seizing'],
    'burns': ['scald', 'scalded', 'burnt', 'sunburn', 'sunburnt'],
    'fractures': ['broken', 'bone', 'dislocation', 'dislocated'],
    'sprains': ['twist', 'twisted', 'ankle', 'strain'],
    'nosebleed': ['bloody nose'],
    'eye-injury': [],
    'head-spine': ['concussion', 'spine', 'helmet'],
    'hypothermia': ['shivering', 'freezing', 'cold and shaking', 'shaking and cold', 'shaking from cold', 'cold and shivering', 'shivering and cold'],
    'frostbite': ['numb fingers', 'numb toes', 'frostnip'],
    'heat-illness': ['overheated', 'sunstroke', 'heat exhaustion'],
    'drowning': ['drown', 'drowned', 'submerged', 'water rescue'],
    'snakebite': ['snake', 'venom', 'viper'],
    'poisoning': ['poison', 'poisoned', 'bleach', 'drank bleach', 'swallowed a battery', 'swallowed battery', 'button battery', 'carbon monoxide', 'monoxide', 'fumes', 'smoke inhalation'],
    'opioid-overdose': ['opioid', 'fentanyl', 'heroin', 'naloxone', 'narcan', 'overdosed'],
    'low-blood-sugar': ['diabetes', 'diabetic', 'hypoglycemia', 'low blood sugar'],
    'altitude-illness': ['altitude', 'hace', 'hape', 'soroche', 'mountain sickness']
  };

  /* ---------- index ---------- */
  let INDEX = null;

  function splitWiki(article) {
    const lines = String(article.text || '').split('\n');
    const sections = [];
    let heading = 'Overview';
    let buf = [];
    const push = () => { const body = buf.join('\n').trim(); if (body) sections.push({ heading, body }); buf = []; };
    lines.forEach((line) => {
      const m = line.match(/^==\s*([^=].*?)\s*==\s*$/);
      if (m) { push(); heading = m[1].trim(); } else buf.push(line);
    });
    push();
    const chunks = [];
    sections.forEach((sec) => {
      const clean = sec.body.replace(/^={2,6}.*$/gm, '\n\n');
      const paras = clean.split(/\n\s*\n/).map((p) => p.replace(/^[*#:]+\s*/gm, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
      let cur = [];
      let words = 0;
      const flush = () => {
        if (words >= 14) chunks.push({ heading: sec.heading, text: cur.join(' ') });
        cur = []; words = 0;
      };
      paras.forEach((p) => {
        const w = p.split(' ').length;
        if (w > 150) {
          flush();
          const sents = p.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [p];
          let part = '';
          let pw = 0;
          sents.forEach((s) => {
            const sw = s.split(' ').length;
            if (pw + sw > 120 && part) { chunks.push({ heading: sec.heading, text: part.trim() }); part = ''; pw = 0; }
            part += s + ' '; pw += sw;
          });
          if (pw >= 14) chunks.push({ heading: sec.heading, text: part.trim() });
          return;
        }
        if (words + w > 130) flush();
        cur.push(p); words += w;
      });
      flush();
    });
    return chunks;
  }

  function addDoc(docs, meta, title, section, text) {
    const toks = tokenize(title + ' ' + section + ' ' + text);
    if (!toks.length) return;
    // title words get extra weight
    tokenize(title).forEach((t) => { toks.push(t, t); });
    const tf = new Map();
    toks.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
    docs.push(Object.assign({ title, section, text, tf, len: toks.length }, meta));
  }

  function buildIndex() {
    const docs = [];
    const P = A.protocols();
    P.protocols.forEach((p) => {
      const text = [p.summary, p.call, (p.steps || []).map((s) => s.h + ': ' + s.d).join(' '), (p.dont || []).join(' '), p.note || ''].join(' ');
      addDoc(docs, { kind: 'protocol', refId: p.id, href: '#/emergency/' + p.id, category: 'Emergency guide', priority: p.severity === 'critical' ? 2 : 1, protocol: p }, p.title, 'First aid guide', text);
    });
    const F = window.AEGIS_FOOD;
    if (F) {
      F.entries.forEach((e) => {
        const text = [e.latin || '', e.summary, (e.identify || []).join(' '), e.edible || '', (e.prepare || []).join(' '), (e.avoid || []).join(' '), e.note || '', (e.tags || []).join(' ')].join(' ');
        addDoc(docs, { kind: 'food', refId: e.id, href: '#/food/' + e.id, category: 'Food guide', food: e }, e.name, (F.statusLabels && F.statusLabels[e.status]) || 'Food', text);
      });
    }
    const W = A.wiki();
    W.articles.forEach((a) => {
      const cat = A.wikiCategory(a.category);
      splitWiki(a).forEach((ch) => {
        addDoc(docs, { kind: 'wiki', refId: a.id, href: '#/wiki/' + a.id, category: cat.name + (cat.group === 'Medical' ? ' · Medical' : '') }, a.title, ch.heading, ch.text);
      });
    });
    const R = window.AEGIS_RADIO;
    if (R) {
      R.services.forEach((s) => {
        const chText = s.channels.map((c) => c.label + ' ' + c.freq + ' MHz ' + c.use).join('. ');
        addDoc(docs, { kind: 'radio', refId: s.id, href: '#/radio/frequencies', category: 'Radio' }, s.name, s.region, [s.summary, 'Mode: ' + s.mode + '. Licence: ' + s.license + '.', chText].join(' '));
      });
      (R.guide || []).forEach((g) => addDoc(docs, { kind: 'radio', refId: g.id, href: '#/radio/guide', category: 'Radio' }, g.title, 'Radio guide', (g.paragraphs || []).join(' ')));
      if (R.mayday) {
        addDoc(docs, { kind: 'radio', refId: 'mayday', href: '#/radio/guide', category: 'Radio' }, R.mayday.title, 'Calling for help', [R.mayday.summary, R.mayday.lifeThreatening.script.join(' '), (R.mayday.plain.notes || []).join(' ')].join(' '));
      }
    }
    addDoc(docs, { kind: 'numbers', refId: 'numbers', href: '#/emergency', category: 'Emergency' }, 'Emergency telephone numbers', 'Call for help', P.numbers.map((n) => n.region + ': emergency ' + n.emergency + ', poison control ' + n.poison + '. ' + n.note).join(' '));

    const df = new Map();
    let totalLen = 0;
    docs.forEach((d) => { totalLen += d.len; d.tf.forEach((v, k) => df.set(k, (df.get(k) || 0) + 1)); });
    return { docs, df, avgdl: totalLen / Math.max(1, docs.length), n: docs.length };
  }
  function getIndex() { if (!INDEX) INDEX = buildIndex(); return INDEX; }
  function expandQuery(qLower) {
    const base = Array.from(new Set(tokenize(qLower)));
    const extra = [];
    Object.keys(SYNONYMS).forEach((key) => {
      if (phraseIn(qLower, key)) extra.push.apply(extra, tokenize(SYNONYMS[key].join(' ')));
    });
    return { base, all: Array.from(new Set(base.concat(extra))) };
  }

  /* ---------- retrieval ---------- */
  function retrieve(qLower, topN, phrase) {
    const idx = getIndex();
    const q = expandQuery(qLower);
    const base = q.base;
    const qSet = q.all;
    if (!qSet.length || !base.length) return [];
    const k1 = 1.4, b = 0.72;
    /* Short queries must match every key word. Longer queries may miss one word. */
    const needBase = base.length >= 4 ? Math.ceil(base.length * 0.75) : base.length;
    const scored = [];
    idx.docs.forEach((d) => {
      let baseHits = 0;
      for (let i = 0; i < base.length; i++) if (d.tf.has(base[i])) baseHits += 1;
      if (baseHits < needBase) return;
      let s = 0;
      for (let i = 0; i < qSet.length; i++) {
        const t = qSet[i];
        const tf = d.tf.get(t);
        if (!tf) continue;
        const df = idx.df.get(t) || 0;
        const idf = Math.log(1 + (idx.n - df + 0.5) / (df + 0.5));
        s += idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * d.len / idx.avgdl));
      }
      if (s <= 0) return;
      const titleLower = d.title.toLowerCase();
      if (phrase && phrase.length >= 4) {
        if (titleLower.includes(phrase)) s += 9;
        if (d.section.toLowerCase().includes(phrase)) s += 4;
      }
      s *= 0.75 + 0.25 * (baseHits / base.length);
      if (s < 1.2) return;
      if (base.length >= 2 && !nearHits(d, base, 10)) return;
      scored.push({ d, s });
    });
    scored.sort((a, b2) => b2.s - a.s);
    const picked = [];
    const perHref = {};
    const seenSections = {};
    for (let i = 0; i < scored.length && picked.length < topN; i++) {
      const item = scored[i];
      if (item.s < 1.2) break;
      const secKey = item.d.href + '|' + item.d.section;
      if (seenSections[secKey]) continue;
      perHref[item.d.href] = perHref[item.d.href] || 0;
      if (item.d.kind === 'wiki' && perHref[item.d.href] >= 2) continue;
      seenSections[secKey] = true;
      perHref[item.d.href] += 1;
      picked.push(item);
    }
    return picked;
  }

  /* Word positions of each stemmed token in a passage, cached on the doc. */
  function tokenPositions(d) {
    if (d.positions) return d.positions;
    const map = new Map();
    String(d.text || '').split(/\s+/).forEach((raw, i) => {
      rawTokens(raw).forEach((w) => {
        if (w.length < 2 || STOP.has(w)) return;
        const t = stem(w);
        const arr = map.get(t);
        if (!arr) { map.set(t, [i]); return; }
        if (arr[arr.length - 1] !== i && arr.length < 60) arr.push(i);
      });
    });
    d.positions = map;
    return map;
  }
  /* True when the matched key words sit close together (same sentence or two),
     not just somewhere in the same 130-word chunk. Words found only in the
     title or section heading count as close. */
  function nearHits(d, base, maxSpan) {
    const pos = tokenPositions(d);
    const lists = [];
    base.forEach((t) => { const a = pos.get(t); if (a && a.length) lists.push(a); });
    if (lists.length < 2) return true;
    const ev = [];
    lists.forEach((arr, id) => arr.forEach((i) => ev.push([i, id])));
    ev.sort((a, b) => a[0] - b[0]);
    const counts = new Array(lists.length).fill(0);
    let have = 0, left = 0;
    for (let right = 0; right < ev.length; right++) {
      if (counts[ev[right][1]]++ === 0) have += 1;
      while (have === lists.length) {
        if (ev[right][0] - ev[left][0] <= maxSpan) return true;
        if (--counts[ev[left][1]] === 0) have -= 1;
        left += 1;
      }
    }
    return false;
  }

  function detectProtocol(qLower) {
    const qToks = new Set(tokenize(qLower));
    let best = null;
    A.protocols().protocols.forEach((p) => {
      /* "Electric shock" is an electrical injury, not circulatory shock. */
      if (p.id === 'shock' && /\belectric(?:al)?\s+shock\b|\belectrocut/.test(qLower)) return;
      /* A burnt or injured eye belongs to the eye guide, not the skin burns guide. */
      if (p.id === 'burns' && /\beyes?\b/.test(qLower)) return;
      /* A nose bleed belongs to the nosebleed guide, not the severe bleeding guide. */
      if (p.id === 'bleeding' && /\bnose\b/.test(qLower) && !/\bheavy\b|\bgush/.test(qLower)) return;
      let score = 0;
      const phrases = (p.match || []).map((m) => ({ phrase: m, weight: 2.4 }));
      (PROTO_ALIASES[p.id] || []).forEach((m) => phrases.push({ phrase: m, weight: 1 }));
      const seen = new Set();
      phrases.forEach(({ phrase, weight }) => {
        const key = phrase.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        const pToks = tokenize(phrase);
        if (!pToks.length) return;
        if (!pToks.every((t) => qToks.has(t))) return;
        const exact = phraseIn(qLower, phrase);
        /* Stemming must not turn a phrase into a single generic word ("in the
           water" -> water, "burning" -> burn). When the phrase is not an exact
           substring, every real word of the phrase must still be in the
           question (raw, unstemmed). "something in my eye" passes for
           "something in eye"; "water from a stream" fails for "in the water". */
        if (!exact) {
          const rawP = rawTokens(phrase).filter((t) => t.length > 1);
          const rawQ = rawTokens(qLower);
          if (rawP.length < 2 || !rawP.every((w) => rawQ.indexOf(w) >= 0)) return;
        }
        let sc = weight * (1 + pToks.length);
        if (exact) sc += weight * 1.6;
        score += sc;
      });
      if (score > 0 && (!best || score > best.score)) best = { p, score };
    });
    if (!best) return null;
    const words = rawTokens(qLower).filter((t) => t.length > 1);
    const strongHit = (best.p.match || []).some((m) => {
      const mt = rawTokens(m).filter((t) => t.length > 1);
      return (mt.length >= 2 || m.length >= 5) && phraseIn(qLower, m);
    });
    const need = words.length <= 2 ? 5.0 : 3.4;
    if (best.score < need && !strongHit) return null;
    return best;
  }

  function detectFood(qLower) {
    let best = null;
    Object.keys(FOOD_ALIASES).forEach((id) => {
      FOOD_ALIASES[id].forEach((alias) => {
        const a = alias.toLowerCase();
        if (a.length < 4) return;
        const re = new RegExp('(^|[^a-z])' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)');
        if (re.test(qLower)) {
          const sc = a.length + (a.includes(' ') ? 4 : 0);
          if (!best || sc > best.sc) best = { id, alias: a, sc };
        }
      });
    });
    return best;
  }

  function rawQueryWords(qLower) {
    return rawTokens(qLower).filter((t) => t.length > 2 && !STOP.has(t));
  }
  function makeExcerpt(text, words, len) {
    const p = String(text || '').replace(/\s+/g, ' ').trim();
    const lower = p.toLowerCase();
    let pos = -1;
    words.forEach((w) => { const i = lower.indexOf(w); if (i >= 0 && (pos < 0 || i < pos)) pos = i; });
    let start = 0;
    if (pos > 150) start = pos - 110;
    let snip = p.slice(start, start + (len || 430));
    if (start > 0) snip = '…' + snip;
    snip = snip.replace(/\s+\S*$/, '');
    return highlightWords(snip + '…', words);
  }
  function highlightWords(text, words) {
    if (!words.length) return esc(text);
    const re = new RegExp('(' + words.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    return text.split(re).map((part, i) => (i % 2 === 1 ? '<mark>' + esc(part) + '</mark>' : esc(part))).join('');
  }

  function linkLabel(d) {
    if (d.kind === 'wiki') return 'Open article';
    if (d.kind === 'food') return 'Open food entry';
    if (d.kind === 'protocol') return 'Open full guide';
    if (d.kind === 'radio') return 'Open radio reference';
    return 'Open emergency numbers';
  }

  function answer(query) {
    const q = String(query || '').trim();
    const qLower = q.toLowerCase().replace(/\s+/g, ' ');
    const phrase = qLower.replace(/[?.!,;:]+/g, '').trim();
    const words = rawQueryWords(qLower);
    const foodHit = detectFood(qLower);
    let food = foodHit && window.AEGIS_FOOD ? window.AEGIS_FOOD.entries.find((e) => e.id === foodHit.id) : null;
    /* Words that name a plant or food ("poison ivy", "poison hemlock") must not
       also trigger a first aid guide. Water and other skill entries keep the full
       query, so "swallowed bleach" still finds the poisoning guide. */
    let protoQuery = qLower;
    if (food && food.status !== 'technique' && foodHit.alias) protoQuery = qLower.split(foodHit.alias).join(' ');
    let protoHit = detectProtocol(protoQuery);
    let protocol = protoHit ? protoHit.p : null;
    const ateCue = !!food && food.status === 'toxic' && ['ate', 'eaten', 'swallowed', 'ingested'].some((w) => phraseIn(qLower, w));
    const emergencyCue = EMERGENCY_WORDS.some((w) => phraseIn(qLower, w)) || ateCue;

    /* A guide and a food entry can both match (for example "swallowed bleach").
       Keep one: a strong guide match or an emergency cue wins; otherwise the
       specific food entry wins. */
    if (protocol && food) {
      if (protoHit.score >= 6 || emergencyCue) food = null;
      else { protocol = null; protoHit = null; }
    }

    /* A passage counts only when its article title or heading shares a key word
       with the question. Under a guide or food card, show encyclopedia passages
       only: a food card uses the words you typed, a guide may use synonyms. */
    const qExp = expandQuery(qLower);
    const headHas = (p, keys) => tokenize(p.d.title + ' ' + p.d.section).some((t) => keys.indexOf(t) >= 0);
    let passages = retrieve(qLower, (protocol || food) ? 12 : 6, phrase);
    if (protocol || food) {
      const keys = protocol ? qExp.all : qExp.base;
      passages = passages.filter((p) => p.d.kind === 'wiki' && headHas(p, keys)).slice(0, 2);
    } else {
      passages = passages.filter((p) => headHas(p, qExp.all)).slice(0, 3);
    }
    const urgent = protocol && protocol.severity !== 'selfcare';
    let lead;
    if (protocol) {
      lead = urgent || emergencyCue ? 'This may be an emergency. Start these steps now:' : 'Here is the first aid guide for that:';
    } else if (food) {
      lead = 'Food guide match for your question:';
    } else if (passages.length) {
      lead = emergencyCue ? 'This may be an emergency. Call your local emergency number first. Here is related text:' : 'Here is what the offline library says:';
    } else {
      lead = '';
    }
    const outPassages = passages.map((p) => ({
      href: p.d.href, kind: p.d.kind, title: p.d.title, section: p.d.section, category: p.d.category,
      excerpt: makeExcerpt(p.d.text, words, 430), linkLabel: linkLabel(p.d)
    }));
    return {
      query: q, lead, protocol: protocol || null, food: food || null, passages: outPassages,
      noMatch: !protocol && !food && !passages.length, emergencyCue
    };
  }

  A.ai = {
    answer, buildIndex: getIndex,
    debug: (q) => {
      const qLower = String(q || '').toLowerCase().replace(/\s+/g, ' ');
      const base = expandQuery(qLower).base;
      return retrieve(qLower, 8, qLower.replace(/[?.!,;:]+/g, '').trim())
        .map((x) => ({
          title: x.d.title, section: x.d.section, kind: x.d.kind, score: Math.round(x.s * 10) / 10,
          hits: base.filter((t) => x.d.tf.has(t)), text: x.d.text.slice(0, 600)
        }));
    }
  };

  /* ---------- UI ---------- */
  const SUGGESTIONS = [
    'How do I do CPR?', 'What do I do for a deep burn?', 'Is dandelion edible?',
    'How do I purify water?', 'Snake bite first aid', 'Signs of hypothermia',
    'NOAA weather radio frequencies', 'How do I treat a sprained ankle?'
  ];
  let history = [];
  let pending = false;
  let askSeq = 0;

  function chipsHTML() {
    return '<div class="ai-suggest">' + SUGGESTIONS.map((s) => '<button type="button" data-q="' + esc(s) + '">' + esc(s) + '</button>').join('') + '</div>';
  }
  function welcomeHTML() {
    return '<p class="lead">Hello. I am the AEGIS offline helper.</p>' +
      '<p>Ask a question in plain words. I search the first aid guides, the Wikipedia library, the food guide and the radio reference on this device. I do not use the internet.</p>' +
      chipsHTML();
  }

  function protocolCardHTML(p) {
    return '<div class="ai-proto">' +
      '<div class="ai-proto-head">' + icon('alert') + ' Emergency guide match</div>' +
      '<h4>' + esc(p.title) + '</h4>' +
      '<ol>' + p.steps.map((s) => '<li><strong>' + esc(s.h) + ':</strong> ' + esc(s.d) + '</li>').join('') + '</ol>' +
      '<p class="ai-call"><strong>Call first:</strong> ' + esc(p.call) + '</p>' +
      '<a class="btn btn-danger btn-sm ai-more" href="#/emergency/' + esc(p.id) + '">Open full guide ' + icon('arrow-right') + '</a>' +
    '</div>';
  }

  function foodCardHTML(e) {
    const D = window.AEGIS_FOOD || { statusLabels: {} };
    let key = '';
    if (e.status === 'toxic') key = '<p style="margin-top:6px"><strong>Do not eat.</strong> ' + esc((e.avoid || [])[0] || 'This species is dangerous.') + '</p>';
    else if (e.edible) key = '<p style="margin-top:6px"><strong>Edible parts:</strong> ' + esc(e.edible) + '</p>';
    return '<div class="ai-food">' +
      '<div class="ai-food-top">' + A.foodStatusPill(e) + '<strong>' + esc(e.name) + '</strong>' + (e.latin ? '<span class="food-latin">' + esc(e.latin) + '</span>' : '') + '</div>' +
      '<p>' + esc(e.summary) + '</p>' + key +
      (e.status === 'toxic' ? '<a href="#/emergency/poisoning">Poisoning first aid ' + icon('arrow-right') + '</a> ' : '') +
      '<a href="#/food/' + esc(e.id) + '">Open the full food entry ' + icon('arrow-right') + '</a>' +
    '</div>';
  }

  function passageHTML(p) {
    return '<div class="ai-passage">' +
      '<div class="ai-p-head"><span class="ai-p-title">' + esc(p.title) + '</span><span class="ai-p-sec">' + esc(p.section) + ' · ' + esc(p.category) + '</span></div>' +
      '<p class="ai-p-text">' + p.excerpt + '</p>' +
      '<a class="ai-p-link" href="' + esc(p.href) + '">' + icon('book') + ' ' + esc(p.linkLabel) + '</a>' +
    '</div>';
  }

  function resultHTML(res) {
    let html = '';
    if (res.lead) html += '<p class="lead">' + esc(res.lead) + '</p>';
    if (res.protocol) html += protocolCardHTML(res.protocol);
    if (res.food) html += foodCardHTML(res.food);
    if (res.passages && res.passages.length) {
      html += '<div class="ai-sources">Related passages from your offline library:</div>';
      html += res.passages.map(passageHTML).join('');
    }
    if (res.noMatch) {
      html += '<p>I could not find a strong match for that in the offline library. Try simpler words, for example “burn”, “clean water”, “bleeding” or “dandelion”.</p>' + chipsHTML();
    }
    html += '<p class="fine">Searched on this device. The helper shows stored text; it does not write new advice. For a real emergency, call your local emergency number.</p>';
    return html;
  }

  function messageHTML(m) {
    if (m.role === 'user') {
      return '<div class="msg user"><span class="msg-avatar" aria-hidden="true">' + icon('compass') + '</span><div class="bubble">' + esc(m.text) + '</div></div>';
    }
    return '<div class="msg bot"><span class="msg-avatar" aria-hidden="true">' + icon('ai') + '</span><div class="bubble">' + resultHTML(m.res) + '</div></div>';
  }

  function renderChat(view) {
    const sc = view.querySelector('#chat-scroll');
    if (!sc) return;
    sc.innerHTML = '<div class="msg bot"><span class="msg-avatar" aria-hidden="true">' + icon('ai') + '</span><div class="bubble">' + welcomeHTML() + '</div></div>' +
      history.map(messageHTML).join('');
    sc.scrollTop = sc.scrollHeight;
  }

  function autoGrow(input) {
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  }

  function ask(q, view, input) {
    q = String(q || '').trim();
    if (!q || pending) return;
    const seq = ++askSeq;
    pending = true;
    history.push({ role: 'user', text: q });
    if (input) { input.value = ''; input.style.height = 'auto'; }
    const sendBtn = view.querySelector('.chat-send');
    if (sendBtn) sendBtn.disabled = true;
    renderChat(view);
    setTimeout(() => {
      let res;
      try { res = A.ai.answer(q); }
      catch (err) { console.error(err); res = { query: q, lead: '', protocol: null, food: null, passages: [], noMatch: true }; }
      if (seq !== askSeq) return;
      history.push({ role: 'bot', res });
      pending = false;
      if (view.isConnected) {
        renderChat(view);
        const b = view.querySelector('.chat-send');
        if (b) b.disabled = false;
      }
    }, 150);
  }

  function pageHTML() {
    const W = A.wiki();
    const P = A.protocols();
    const F = window.AEGIS_FOOD || { entries: [] };
    const R = window.AEGIS_RADIO || { services: [] };
    return '<div class="ai-page">' +
      '<div class="page-head">' +
        '<div class="eyebrow" style="color:var(--teal)">' + icon('ai') + ' On-device helper · No internet</div>' +
        '<h1>Offline AI Helper</h1>' +
        '<p class="lead">Ask a question in plain words. The helper searches ' + W.articles.length + ' Wikipedia articles, ' + P.protocols.length + ' first aid guides, ' + F.entries.length + ' food entries and the radio reference, then shows the best matches. Everything runs on this device.</p>' +
        '<div class="meta-row"><span class="pill teal">Local retrieval</span><span class="pill">No cloud</span><span class="pill">No account</span><span class="pill">' + A.fmtNum(W.articles.reduce((s, a) => s + a.words, 0)) + ' words indexed</span></div>' +
      '</div>' +
      '<div class="ai-layout">' +
        '<section class="chat-panel panel" aria-label="Chat with the offline helper">' +
          '<div class="chat-head">' +
            '<span class="chat-avatar" aria-hidden="true">' + icon('ai') + '</span>' +
            '<div><div class="chat-title">AEGIS Offline Helper</div><div class="chat-sub"><span class="led" aria-hidden="true"></span> Searches this device only</div></div>' +
            '<button class="btn btn-ghost btn-sm" id="chat-clear" type="button">' + icon('refresh') + ' Clear</button>' +
          '</div>' +
          '<div class="chat-scroll" id="chat-scroll" role="log" aria-live="polite" aria-label="Conversation"></div>' +
          '<form class="chat-input-row" id="chat-form" autocomplete="off">' +
            '<textarea class="chat-input" id="chat-input" rows="1" placeholder="Ask about first aid, wild food, water, radio, survival…" aria-label="Ask the offline helper"></textarea>' +
            '<button class="chat-send" type="submit" aria-label="Send question">' + icon('send') + '</button>' +
          '</form>' +
        '</section>' +
        '<aside class="ai-side">' +
          '<h2 class="sr-only">Helper help</h2>' +
          '<section class="ai-side-block panel"><h3>' + icon('info') + ' How this helper works</h3>' +
            '<p>It is a local search engine, not a chatbot. It splits your question into key words, searches an index built from the library on this device, and shows the stored steps and passages that match best.</p>' +
            '<p>It cannot make up new advice. If your words do not match anything, it says so. It also links first aid guides when your question sounds like an emergency.</p>' +
          '</section>' +
          '<section class="ai-side-block panel"><h3>' + icon('search') + ' Try asking</h3><div class="side-q">' +
            SUGGESTIONS.slice(0, 6).map((s) => '<button type="button" data-q="' + esc(s) + '">' + esc(s) + icon('arrow-right') + '</button>').join('') +
          '</div></section>' +
          '<section class="ai-side-block panel"><h3>' + icon('alert') + ' If this is an emergency</h3>' +
            '<p>Do not wait for an answer. Call your local emergency number and follow the dispatcher. The helper is a reference only.</p>' +
            '<div class="tool-row" style="margin-top:10px"><a class="btn btn-danger btn-sm" href="#/emergency">' + icon('cross') + ' Open first aid guides</a></div>' +
          '</section>' +
        '</aside>' +
      '</div>' +
    '</div>';
  }

  A.route('assistant', { nav: 'assistant', title: 'Offline AI', render: (view, params, query) => {
    view.innerHTML = pageHTML();
    const page = view.querySelector('.ai-page');
    const input = view.querySelector('#chat-input');
    const form = view.querySelector('#chat-form');
    renderChat(view);
    /* Attach to the page element, which is replaced on each visit, so click
       handlers do not pile up on the persistent #view element. */
    page.addEventListener('click', (e) => {
      const b = e.target.closest('[data-q]');
      if (b) { ask(b.getAttribute('data-q'), view, input); }
    });
    form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value, view, input); });
    input.addEventListener('input', () => autoGrow(input));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input.value, view, input); }
    });
    view.querySelector('#chat-clear').addEventListener('click', () => {
      askSeq += 1; pending = false; history = [];
      const b = view.querySelector('.chat-send'); if (b) b.disabled = false;
      renderChat(view);
      if (view.isConnected) input.focus();
    });
    if (query && query.q) { setTimeout(() => ask(query.q, view, input), 80); }
  } });
})();
