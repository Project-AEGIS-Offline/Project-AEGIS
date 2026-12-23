/* Project AEGIS - radio reference: frequencies, Morse tool, station log, guide. */
(function () {
  'use strict';
  const A = window.AEGIS;
  const esc = A.esc;
  const icon = A.icon;
  const TABS = [
    { id: 'frequencies', label: 'Frequencies', icon: 'radio' },
    { id: 'morse', label: 'Morse Tool', icon: 'send' },
    { id: 'log', label: 'Radio Log', icon: 'book' },
    { id: 'guide', label: 'Guide', icon: 'info' }
  ];
  const REGIONS = ['all', 'North America', 'Europe / UK', 'Australia / NZ', 'Global'];
  const freqState = { region: 'all', q: '' };

  function data() { return window.AEGIS_RADIO || { services: [], guide: [], mayday: {} }; }

  const MORSE = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
    K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
    U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
    '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', "'": '.----.', '@': '.--.-.'
  };

  function translateMorse(text) {
    const words = String(text || '').toUpperCase().split(/\s+/).filter(Boolean);
    const outWords = [];
    words.forEach((w) => {
      const letters = [];
      w.split('').forEach((ch) => { if (MORSE[ch]) letters.push(MORSE[ch]); });
      if (letters.length) outWords.push(letters.join(' '));
    });
    return outWords.join(' / ');
  }
  A.translateMorse = translateMorse;

  /* ======================================================================
     Shared page frame
     ====================================================================== */
  function frame(tab, body) {
    const R = data();
    const channels = R.services.reduce((s, x) => s + x.channels.length, 0);
    const tabs = TABS.map((t) => '<a class="tab' + (t.id === tab ? ' is-active' : '') + '" href="#/radio/' + t.id + '"' + (t.id === tab ? ' aria-current="page"' : '') + '>' + icon(t.icon) + ' ' + esc(t.label) + '</a>').join('');
    return '<div class="radio-page">' +
      '<div class="page-head">' +
        '<div class="eyebrow" style="color:var(--orange)">' + icon('radio') + ' Signals · Reference + tools</div>' +
        '<h1>Radio &amp; Comms</h1>' +
        '<p class="lead">Emergency frequencies, the MAYDAY and PAN-PAN scripts, a Morse tone and light tool, and a station log. Everything is local. This HTML build has no live receiver.</p>' +
        '<div class="meta-row"><span class="pill orange">' + R.services.length + ' services</span><span class="pill">' + channels + ' channels</span><span class="pill amber">' + icon('info') + ' No live tuner</span><span class="pill green">Morse tool works offline</span></div>' +
      '</div>' +
      '<div class="notice amber" style="margin-bottom:4px">' + icon('info') + '<div><strong>What “offline radio” means here.</strong> ' + esc(R.boundary || '') + '</div></div>' +
      '<nav class="tabs" aria-label="Radio sections">' + tabs + '</nav>' +
      '<div class="radio-tab" id="radio-tab"><h2 class="sr-only">' + esc((TABS.find((t) => t.id === tab) || { label: 'Radio' }).label) + '</h2>' + body + '</div>' +
    '</div>';
  }

  /* ======================================================================
     Frequencies tab
     ====================================================================== */
  function serviceMatchesRegion(s, region) {
    if (region === 'all') return true;
    const r = s.region || '';
    if (region === 'Europe / UK') return r.includes('Europe') || r.includes('UK');
    return r.includes(region);
  }
  function freqHTML() {
    const R = data();
    const chips = REGIONS.map((r) => '<button type="button" class="chip' + (freqState.region === r ? ' is-active' : '') + '" data-region="' + esc(r) + '">' + esc(r === 'all' ? 'All regions' : r) + '</button>').join('');
    return '<div class="filter-bar" style="margin-top:0">' +
        '<div class="search-row"><div class="search-box' + (freqState.q ? ' has-value' : '') + '" id="rf-search-box">' + icon('search') +
          '<input type="search" id="rf-search" placeholder="Search service, channel or frequency (e.g. 162.550, channel 3, marine)…" aria-label="Search radio frequencies" value="' + esc(freqState.q) + '" autocomplete="off">' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm clear-btn" id="rf-clear" aria-label="Clear search">' + icon('x') + '</button>' +
        '</div></div>' +
        '<div class="chip-row" role="group" aria-label="Filter by region">' + chips + '</div>' +
      '</div>' +
      '<div class="result-meta" id="rf-meta"></div>' +
      '<div id="rf-list"></div>' +
      '<p class="disclaimer-line">Frequencies change and rules differ by country. Channel 16, 121.5 MHz, 406 MHz and the amateur calling frequencies are widely used, but always check your radio manual and local rules. Do not transmit on marine, aviation or amateur frequencies unless you are licensed or it is a genuine emergency.</p>';
  }

  function serviceCardHTML(s, qTokens) {
    const showAll = !qTokens.length || qTokens.every((t) => (s.name + ' ' + s.summary + ' ' + (s.region || '') + ' ' + (s.mode || '')).toLowerCase().includes(t)) || !qTokens.some((t) => s.channels.some((c) => (c.label + ' ' + c.freq + ' ' + c.use).toLowerCase().includes(t)));
    const chans = s.channels.filter((c) => showAll || qTokens.some((t) => (c.label + ' ' + c.freq + ' ' + c.use).toLowerCase().includes(t)));
    const rows = (chans.length ? chans : s.channels).map((c) => {
      const freqText = /mhz/i.test(c.freq) ? c.freq : c.freq + ' MHz';
      return '<div class="freq-row' + (c.priority ? ' prio' : '') + '">' +
        '<span class="flabel">' + esc(c.label) + '</span>' +
        '<span class="fval">' + esc(c.freq) + (/mhz/i.test(c.freq) ? '' : ' <small style="font-weight:500;font-size:.68em;color:var(--muted)">MHz</small>') + '</span>' +
        '<span class="fuse">' + (c.priority ? '<span class="pill amber">Priority</span> ' : '') + esc(c.use) + '</span>' +
        '<span class="freq-tools"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-copy="' + esc(freqText) + '" aria-label="Copy ' + esc(freqText) + '" title="Copy frequency">' + icon('copy') + '</button></span>' +
      '</div>';
    }).join('');
    const wiki = s.wiki ? A.wikiById(s.wiki) : null;
    return '<article class="service panel" data-service="' + esc(s.id) + '">' +
      '<div class="service-head"><div class="service-title"><h3>' + esc(s.name) + '</h3></div>' +
        '<div class="service-tags"><span class="pill blue">' + esc(s.region) + '</span><span class="pill">' + esc(s.mode) + '</span><span class="pill">' + esc(s.license) + '</span></div></div>' +
      '<p class="service-summary">' + esc(s.summary) + '</p>' +
      '<div class="freq-list">' + rows + '</div>' +
      (wiki ? '<p class="service-summary" style="padding-top:11px;padding-bottom:12px;border-top:1px solid var(--line-soft);margin:0"><a class="link-arrow" href="#/wiki/' + esc(wiki.id) + '">' + icon('book') + ' ' + esc(wiki.title) + ' in the library ' + icon('arrow-right') + '</a></p>' : '') +
    '</article>';
  }

  function renderFreqList(view) {
    const R = data();
    const list = view.querySelector('#rf-list');
    const meta = view.querySelector('#rf-meta');
    if (!list) return;
    const qTokens = freqState.q.toLowerCase().split(/\s+/).filter(Boolean);
    const services = R.services.filter((s) => serviceMatchesRegion(s, freqState.region)).filter((s) => {
      if (!qTokens.length) return true;
      const hay = (s.name + ' ' + s.summary + ' ' + s.region + ' ' + s.mode + ' ' + s.channels.map((c) => c.label + ' ' + c.freq + ' ' + c.use).join(' ')).toLowerCase();
      return qTokens.every((t) => hay.includes(t));
    });
    if (!services.length) {
      list.innerHTML = '<div class="empty-state">' + icon('radio') + '<h3>No service matches that search</h3><p>Try a frequency (for example 162.550), a service name (FRS, PMR446, marine) or choose All regions.</p></div>';
      meta.innerHTML = '<span>No matching services</span>';
      return;
    }
    const chCount = services.reduce((s, x) => s + x.channels.length, 0);
    list.innerHTML = services.map((s) => serviceCardHTML(s, qTokens)).join('');
    meta.innerHTML = '<span><strong>' + services.length + '</strong> of ' + R.services.length + ' services · ' + chCount + ' channels</span><span class="mono">Tap copy to take a frequency</span>';
  }

  function initFrequencies(view) {
    renderFreqList(view);
    const input = view.querySelector('#rf-search');
    const box = view.querySelector('#rf-search-box');
    input.addEventListener('input', A.debounce(() => {
      freqState.q = input.value.trim();
      box.classList.toggle('has-value', !!input.value);
      renderFreqList(view);
    }, 110));
    view.querySelector('#rf-clear').addEventListener('click', () => { input.value = ''; freqState.q = ''; box.classList.remove('has-value'); renderFreqList(view); input.focus(); });
    view.querySelectorAll('[data-region]').forEach((chip) => {
      chip.addEventListener('click', () => {
        freqState.region = chip.getAttribute('data-region');
        view.querySelectorAll('[data-region]').forEach((c) => c.classList.toggle('is-active', c === chip));
        renderFreqList(view);
      });
    });
    view.querySelector('#radio-tab').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      const text = btn.getAttribute('data-copy');
      Promise.resolve(A.copyText(text)).then((res) => {
        if (res === false) A.toast('Copy failed. Select the text by hand.', 'error');
        else A.toast('Copied ' + text);
      });
    });
  }

  /* ======================================================================
     Morse tab
     ====================================================================== */
  function morseTabHTML() {
    const refKeys = Object.keys(MORSE);
    const cells = refKeys.map((k) => '<div class="morse-cell"><b>' + esc(k === ' ' ? 'space' : k) + '</b><span>' + esc(MORSE[k]) + '</span></div>').join('');
    return '<div class="morse-layout">' +
      '<section class="morse-stage panel">' +
        '<div class="morse-lamp-wrap">' +
          '<div class="morse-lamp" id="morse-lamp" aria-hidden="true"></div>' +
          '<div class="morse-lamp-info"><h3>Morse tone &amp; signal lamp</h3><p>Type a message and press Play. The tool sounds a 620 Hz tone and flashes the lamp in the same rhythm. Use it to practise, to send by radio, or to signal with a flashlight or mirror at night.</p></div>' +
        '</div>' +
        '<label class="field-label" for="morse-input">Message (A–Z, 0–9 and common punctuation)</label>' +
        '<textarea class="textarea" id="morse-input" rows="3" maxlength="240" placeholder="Type a message, for example: SOS or MEET AT CAMP 7">SOS</textarea>' +
        '<div class="morse-controls">' +
          '<button type="button" class="btn btn-primary" id="morse-play">' + icon('play') + ' Play</button>' +
          '<button type="button" class="btn btn-ghost" id="morse-stop" disabled>' + icon('stop') + ' Stop</button>' +
          '<button type="button" class="btn btn-ghost" id="morse-copy">' + icon('copy') + ' Copy code</button>' +
          '<button type="button" class="btn btn-ghost" id="morse-sos">SOS</button>' +
          '<label class="morse-slider" for="morse-wpm">Speed <input type="range" id="morse-wpm" min="5" max="25" value="12" step="1"> <span id="morse-wpm-val">12 WPM</span></label>' +
        '</div>' +
        '<label class="field-label" for="morse-out">Morse code</label>' +
        '<div class="morse-out" id="morse-out" aria-live="polite"></div>' +
        '<p class="hint" style="margin-top:10px;font-size:.8rem;color:var(--muted)">SOS is <span class="mono">... --- ...</span>. Send it three times, pause, then listen. Characters not in the table below are skipped. A steady rhythm matters more than speed.</p>' +
      '</section>' +
      '<section class="morse-ref panel"><h3>Morse reference · letters, numbers &amp; punctuation</h3><div class="morse-table">' + cells + '</div>' +
        '<p class="hint" style="margin-top:12px;font-size:.8rem;color:var(--muted)">Dot = 1 unit, dash = 3 units, gap inside a letter = 1 unit, gap between letters = 3 units, gap between words = 7 units. At 12 words per minute, one unit is 100 ms.</p>' +
      '</section>' +
    '</div>';
  }

  function initMorse(view) {
    const input = view.querySelector('#morse-input');
    const out = view.querySelector('#morse-out');
    const lamp = view.querySelector('#morse-lamp');
    const playBtn = view.querySelector('#morse-play');
    const stopBtn = view.querySelector('#morse-stop');
    const wpm = view.querySelector('#morse-wpm');
    const wpmVal = view.querySelector('#morse-wpm-val');
    let timers = [];
    let audio = null;
    let session = 0;

    function updateOut() {
      const code = translateMorse(input.value);
      out.textContent = code || 'Type a message to see Morse code here.';
    }
    function stop() {
      session += 1;
      timers.forEach((t) => clearTimeout(t));
      timers = [];
      if (audio) { try { audio.osc.stop(); } catch (e) { /* already stopped */ } try { audio.ctx.close(); } catch (e) { /* ignore */ } audio = null; }
      lamp.classList.remove('on');
      stopBtn.disabled = true;
      playBtn.innerHTML = icon('play') + ' Play';
    }
    function play() {
      stop();
      const code = translateMorse(input.value);
      if (!code) { A.toast('Type a message first', 'error'); return; }
      const unit = 1200 / Math.max(5, Math.min(25, parseInt(wpm.value, 10) || 12));
      const tokens = code.split(' ');
      // Build on/off schedule in units.
      const events = [];
      let t = 0;
      tokens.forEach((tok, ti) => {
        /* A word gap is 7 units. The previous letter already added 3. */
        if (tok === '/') { events.push({ on: false, dur: 4 }); t += 4; return; }
        tok.split('').forEach((sym, si) => {
          if (si > 0) { events.push({ on: false, dur: 1 }); t += 1; }
          const d = sym === '-' ? 3 : 1;
          events.push({ on: true, dur: d }); t += d;
        });
        if (ti < tokens.length - 1) { events.push({ on: false, dur: 3 }); t += 3; }
      });
      const mySession = ++session;
      const lead = 0.08;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try {
          const ctx = new AC();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = 620;
          gain.gain.value = 0.0001;
          osc.connect(gain); gain.connect(ctx.destination);
          let start = ctx.currentTime + lead;
          let time = 0;
          events.forEach((ev) => {
            if (ev.on) {
              const a = start + time * unit / 1000;
              const b = a + ev.dur * unit / 1000;
              gain.gain.setValueAtTime(0.0001, a);
              gain.gain.linearRampToValueAtTime(0.22, a + 0.008);
              gain.gain.setValueAtTime(0.22, Math.max(a + 0.01, b - 0.008));
              gain.gain.linearRampToValueAtTime(0.0001, b);
            }
            time += ev.dur;
          });
          osc.start();
          osc.stop(start + time * unit / 1000 + 0.05);
          audio = { ctx, osc };
        } catch (e) { audio = null; }
      }
      // Lamp and timers
      let time = 0;
      events.forEach((ev) => {
        if (ev.on) {
          const a = (lead * 1000) + time * unit;
          const b = a + ev.dur * unit;
          timers.push(setTimeout(() => { if (mySession === session) lamp.classList.add('on'); }, a));
          timers.push(setTimeout(() => { if (mySession === session) lamp.classList.remove('on'); }, b));
        }
        time += ev.dur;
      });
      const total = (lead * 1000) + time * unit + 120;
      timers.push(setTimeout(() => { if (mySession === session) { lamp.classList.remove('on'); stopBtn.disabled = true; playBtn.innerHTML = icon('play') + ' Play'; audio = null; } }, total));
      stopBtn.disabled = false;
      playBtn.innerHTML = icon('send') + ' Playing…';
      if (!AC) A.toast('No audio support here. The lamp still flashes.');
    }

    updateOut();
    input.addEventListener('input', updateOut);
    wpm.addEventListener('input', () => { wpmVal.textContent = wpm.value + ' WPM'; });
    playBtn.addEventListener('click', play);
    stopBtn.addEventListener('click', stop);
    view.querySelector('#morse-sos').addEventListener('click', () => { input.value = 'SOS'; updateOut(); input.focus(); });
    view.querySelector('#morse-copy').addEventListener('click', () => {
      const code = translateMorse(input.value);
      if (!code) { A.toast('Nothing to copy'); return; }
      Promise.resolve(A.copyText(code)).then((res) => A.toast(res === false ? 'Copy failed. Select the code by hand.' : 'Morse code copied', res === false ? 'error' : ''));
    });
    return stop;
  }

  /* ======================================================================
     Radio log tab
     ====================================================================== */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtWhen(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || '');
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() + ', ' + A.pad2(d.getHours()) + ':' + A.pad2(d.getMinutes());
  }

  function logTabHTML() {
    return '<form class="log-form panel" id="log-form" autocomplete="off">' +
        '<div><label class="field-label" for="log-freq">Frequency / channel</label><input class="input" id="log-freq" type="text" maxlength="40" placeholder="e.g. 146.520 or Ch 16"></div>' +
        '<div><label class="field-label" for="log-station">Station / contact</label><input class="input" id="log-station" type="text" maxlength="60" placeholder="Call sign or name"></div>' +
        '<div class="log-field-notes"><label class="field-label" for="log-note">Notes</label><input class="input" id="log-note" type="text" maxlength="300" placeholder="Who you heard, what was said, weather, time…"></div>' +
        '<button class="btn btn-primary" type="submit">' + icon('plus') + ' Add entry</button>' +
      '</form>' +
      '<div class="result-meta" style="margin-top:14px"><span id="log-meta"></span><span class="mono">Saved in this browser only</span></div>' +
      '<div class="tool-row" style="margin-bottom:12px"><button class="btn btn-ghost btn-sm" id="log-export" type="button">' + icon('download') + ' Export .txt</button><button class="btn btn-ghost btn-sm" id="log-clear" type="button">' + icon('trash') + ' Clear all</button></div>' +
      '<div class="log-list" id="log-list"></div>' +
      '<p class="disclaimer-line">Use the log to record calls, frequencies that worked, repeater tones, weather broadcasts and message times. Entries stay on this device. Clear them before you share the drive.</p>';
  }

  function initLog(view) {
    let entries = A.store.get('radio-log', []);
    if (!Array.isArray(entries)) entries = [];
    const form = view.querySelector('#log-form');
    const list = view.querySelector('#log-list');
    const meta = view.querySelector('#log-meta');
    const freqEl = view.querySelector('#log-freq');
    const stationEl = view.querySelector('#log-station');
    const noteEl = view.querySelector('#log-note');

    function render() {
      meta.textContent = entries.length + (entries.length === 1 ? ' entry' : ' entries');
      if (!entries.length) {
        list.innerHTML = '<div class="empty-state log-empty">' + icon('book') + '<h3>No log entries yet</h3><p>Add a frequency or call sign above. Try noting the station, the time and what you heard. The log works fully offline.</p></div>';
        return;
      }
      list.innerHTML = entries.map((en) =>
        '<div class="log-entry" data-id="' + esc(en.id) + '">' +
          '<span class="ltime">' + esc(fmtWhen(en.at)) + '</span>' +
          '<span class="lfreq">' + esc(en.freq || '—') + '</span>' +
          '<span class="lstation">' + esc(en.station || 'Unknown station') + '</span>' +
          '<span class="lnote">' + esc(en.note || '') + '</span>' +
          '<span class="laction"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-del="' + esc(en.id) + '" aria-label="Delete log entry">' + icon('trash') + '</button></span>' +
        '</div>'
      ).join('');
    }
    render();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const freq = freqEl.value.trim();
      const station = stationEl.value.trim();
      const note = noteEl.value.trim();
      if (!freq && !station && !note) { A.toast('Add a frequency, station or note first', 'error'); freqEl.focus(); return; }
      entries.unshift({ id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: new Date().toISOString(), freq, station, note });
      A.store.set('radio-log', entries);
      form.reset();
      render();
      A.toast('Log entry added');
      freqEl.focus();
    });
    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del]');
      if (!btn) return;
      const id = btn.getAttribute('data-del');
      entries = entries.filter((x) => x.id !== id);
      A.store.set('radio-log', entries);
      render();
      A.toast('Entry deleted');
    });
    view.querySelector('#log-export').addEventListener('click', () => {
      if (!entries.length) { A.toast('No entries to export'); return; }
      const lines = ['AEGIS radio log', 'Exported ' + new Date().toISOString(), ''];
      entries.forEach((en) => { lines.push('[' + fmtWhen(en.at) + '] ' + (en.freq || '—') + ' | ' + (en.station || 'Unknown station') + (en.note ? ' | ' + en.note.replace(/\s+/g, ' ') : '')); });
      A.download('aegis-radio-log.txt', lines.join('\n') + '\n', 'text/plain;charset=utf-8');
      A.toast('Exported ' + entries.length + ' entries');
    });
    view.querySelector('#log-clear').addEventListener('click', () => {
      if (!entries.length) { A.toast('The log is already empty'); return; }
      if (!window.confirm('Delete all ' + entries.length + ' log entries? This cannot be undone.')) return;
      entries = [];
      A.store.set('radio-log', entries);
      render();
      A.toast('Radio log cleared');
    });
  }

  /* ======================================================================
     Guide tab
     ====================================================================== */
  function maydayCard(kind, m) {
    if (!m) return '';
    const cls = kind === 'lifeThreatening' ? 'red' : kind === 'urgent' ? 'amber' : 'blue';
    return '<article class="mayday-card panel"><h3>' + esc(m.name) + ' <span class="pill ' + cls + '">' + (kind === 'lifeThreatening' ? 'Life-threatening' : kind === 'urgent' ? 'Urgent' : 'Walkie-talkie') + '</span></h3>' +
      '<p class="when">' + esc(m.when) + '</p>' +
      '<ul class="script-list">' + (m.script || []).map((l) => '<li>' + esc(l) + '</li>').join('') + '</ul>' +
      ((m.notes || []).length ? '<ul class="notes">' + m.notes.map((n) => '<li>' + icon('check') + '<span>' + esc(n) + '</span></li>').join('') + '</ul>' : '') +
    '</article>';
  }

  function guideHTML() {
    const R = data();
    const M = R.mayday || {};
    const guideIcons = { basics: 'radio', range: 'mountain', weather: 'sun', sdr: 'ai', beacons: 'locate' };
    const cards = maydayCard('lifeThreatening', M.lifeThreatening) + maydayCard('urgent', M.urgent) + maydayCard('plain', M.plain);
    const guide = (R.guide || []).map((g) =>
      '<section class="guide-block panel"><h2>' + icon(guideIcons[g.id] || 'radio') + ' ' + esc(g.title) + '</h2>' +
        (g.paragraphs || []).map((p) => '<p>' + esc(p) + '</p>').join('') +
      '</section>'
    ).join('');
    const read = A.wiki().articles.filter((a) => a.category === 'comms' || ['morse-code', 'distress-signal'].includes(a.id));
    const chips = read.map((a) => '<a class="chip" href="#/wiki/' + esc(a.id) + '">' + icon('book') + ' ' + esc(a.title) + '</a>').join('');
    return '<section aria-labelledby="mayday-title"><div class="group-head" style="margin-top:4px"><h2 id="mayday-title">Calling for help on a radio</h2><span class="pill">' + (cards ? '3 scripts' : '') + '</span><span class="rule"></span></div>' +
        (cards ? '<p class="numbers-hint" style="margin:-4px 0 12px">' + esc(M.summary || '') + '</p><div class="mayday-grid">' + cards + '</div>' : '') +
      '</section>' +
      '<div class="group-head"><h2>Field radio guide</h2><span class="pill">' + (R.guide || []).length + ' topics</span><span class="rule"></span></div>' +
      guide +
      '<section class="guide-block panel"><h2>' + icon('book') + ' Further reading in the offline library</h2>' +
        '<p>Full plain-text articles on radio services, distress frequencies, weather radio and Morse code are included in the Wikipedia Library.</p>' +
        '<div class="related-links" style="margin-top:12px">' + chips + '</div>' +
      '</section>';
  }

  /* ======================================================================
     Routes
     ====================================================================== */
  function renderRadio(view, params, query) {
    const wanted = (params && params.tab) || (query && query.tab) || 'frequencies';
    const tabDef = TABS.find((t) => t.id === wanted);
    const tab = tabDef ? tabDef.id : 'frequencies';
    let body = '';
    let cleanup = null;
    if (tab === 'frequencies') body = freqHTML();
    else if (tab === 'morse') body = morseTabHTML();
    else if (tab === 'log') body = logTabHTML();
    else body = guideHTML();
    view.innerHTML = frame(tab, body);
    if (tab === 'frequencies') initFrequencies(view);
    else if (tab === 'morse') cleanup = initMorse(view);
    else if (tab === 'log') initLog(view);
    A.setCrumb('Radio · ' + (tabDef ? tabDef.label : 'Frequencies'));
    return cleanup;
  }
  A.route('radio', { nav: 'radio', title: 'Radio & Comms', render: (view, params, query) => renderRadio(view, params, query) });
  A.route('radio/:tab', { nav: 'radio', title: 'Radio & Comms', render: (view, params, query) => renderRadio(view, params, query) });
})();
