/* Project AEGIS - app shell, router, home, emergency guides, about. */
(function () {
  'use strict';
  const A = window.AEGIS;
  const esc = A.esc;
  const icon = A.icon;
  const views = A.views = A.views || {};
  const routes = A.routes = A.routes || [];

  const NAV = [
    { id: 'home', label: 'Overview', href: '#/', icon: 'home' },
    { id: 'emergency', label: 'Emergency Guides', href: '#/emergency', icon: 'cross', danger: true, count: () => A.protocols().protocols.length },
    { id: 'wiki', label: 'Wikipedia Library', href: '#/wiki', icon: 'book', count: () => A.wiki().articles.length },
    { id: 'assistant', label: 'Offline AI', href: '#/assistant', icon: 'ai' },
    { id: 'maps', label: 'Offline Maps', href: '#/maps', icon: 'map' },
    { id: 'food', label: 'Wilderness Food', href: '#/food', icon: 'leaf', count: () => (window.AEGIS_FOOD ? window.AEGIS_FOOD.entries.length : 0) },
    { id: 'radio', label: 'Radio & Comms', href: '#/radio', icon: 'radio' },
    { id: 'about', label: 'About & Sources', href: '#/about', icon: 'info' }
  ];

  function renderShell() {
    const sidebar = document.getElementById('sidebar');
    const links = NAV.map((n) => {
      const count = n.count ? '<span class="nav-count">' + n.count() + '</span>' : '';
      return '<a class="nav-link' + (n.danger ? ' is-danger' : '') + '" href="' + n.href + '" data-nav="' + n.id + '">' +
        icon(n.icon) + '<span>' + esc(n.label) + '</span>' + count + '</a>';
    }).join('');
    sidebar.innerHTML =
      '<a class="brand" href="#/" aria-label="AEGIS home">' +
        '<span class="brand-mark">' + icon('shield') + '</span>' +
        '<span class="brand-text"><span class="brand-name">AEGIS</span><span class="brand-sub">Offline field system</span></span>' +
      '</a>' +
      '<div class="sidebar-stripe" aria-hidden="true"></div>' +
      '<div><div class="nav-label">Field modules</div><nav class="nav" aria-label="Modules">' + links + '</nav></div>' +
      '<div class="sidebar-spacer"></div>' +
      '<a class="sos-card" href="#/emergency">' +
        '<span class="sos-top"><span class="sos-pulse" aria-hidden="true"></span> Medical emergency?</span>' +
        '<span class="sos-title">Open first aid steps</span>' +
        '<span class="sos-sub">' + icon('arrow-right') + ' 25 guides, no signal needed</span>' +
      '</a>' +
      '<div class="side-status"><span class="led" aria-hidden="true"></span> Offline ready · Build 1.0</div>';

    const topbar = document.getElementById('topbar');
    topbar.innerHTML =
      '<button class="btn btn-ghost btn-icon menu-btn" id="menu-btn" type="button" aria-label="Open menu" aria-controls="sidebar" aria-expanded="false">' + icon('menu') + '</button>' +
      '<div class="crumbs"><span>AEGIS</span><span class="sep" aria-hidden="true">/</span><strong id="crumb-current">Overview</strong></div>' +
      '<div class="topbar-right">' +
        '<form class="top-search" id="top-search" role="search">' + icon('search') +
          '<input type="search" id="top-search-input" placeholder="Search library…" aria-label="Search the Wikipedia library" autocomplete="off">' +
          '<kbd>/</kbd>' +
        '</form>' +
        '<span class="offline-pill" title="This build makes no network requests"><span class="led" aria-hidden="true"></span> Offline</span>' +
        '<span class="clock" id="clock" role="timer" aria-label="Local time">--:--</span>' +
      '</div>';

    document.getElementById('menu-btn').addEventListener('click', () => {
      const willOpen = !sidebar.classList.contains('open');
      toggleNav(willOpen);
      if (willOpen && window.innerWidth <= 980) {
        const first = sidebar.querySelector('a.brand') || sidebar.querySelector('a[href], button');
        if (first) first.focus();
      }
    });
    const skip = document.querySelector('.skip-link');
    if (skip) skip.addEventListener('click', (e) => {
      /* Move focus to the content without changing the route hash. */
      e.preventDefault();
      const main = document.getElementById('main');
      if (main) main.focus();
    });
    const scrim = document.getElementById('sidebar-scrim');
    if (scrim) scrim.addEventListener('click', () => {
      const wasOpen = sidebar.classList.contains('open');
      toggleNav(false);
      if (wasOpen && window.innerWidth <= 980) {
        const btn = document.getElementById('menu-btn');
        if (btn) btn.focus();
      }
    });
    sidebar.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link || !sidebar.classList.contains('open')) return;
      toggleNav(false);
      if (window.innerWidth <= 980) {
        /* Route changes focus #main in handleRoute; this also covers
           activating the link for the current route. */
        const main = document.getElementById('main');
        if (main) main.focus({ preventScroll: true });
      }
    });
    document.addEventListener('focusin', (e) => {
      if (!sidebar.classList.contains('open') || window.innerWidth > 980) return;
      const t = e.target;
      if (!t || t.id === 'menu-btn' || sidebar.contains(t)) return;
      toggleNav(false);
    });
    document.getElementById('top-search').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('top-search-input').value.trim();
      A.navigate(A.href('wiki', q ? { q } : {}));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (sidebar.classList.contains('open')) {
          toggleNav(false);
          const btn = document.getElementById('menu-btn');
          if (btn) btn.focus();
        }
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const t = e.target;
        const tag = (t && t.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;
        const input = document.getElementById('top-search-input');
        if (input && input.offsetParent !== null) { e.preventDefault(); input.focus(); input.select(); }
      }
    });
    updateClock();
    setInterval(updateClock, 15000);
  }

  function updateClock() {
    const el = document.getElementById('clock');
    if (!el) return;
    const d = new Date();
    el.textContent = A.pad2(d.getHours()) + ':' + A.pad2(d.getMinutes());
    el.title = 'Local time';
  }

  function toggleNav(open) {
    const sb = document.getElementById('sidebar');
    const scrim = document.getElementById('sidebar-scrim');
    const btn = document.getElementById('menu-btn');
    if (!sb) return;
    sb.classList.toggle('open', open);
    if (scrim) scrim.classList.toggle('open', open);
    if (btn) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    if (window.innerWidth <= 980) document.body.style.overflow = open ? 'hidden' : '';
  }

  A.setCrumb = (text) => {
    const el = document.getElementById('crumb-current');
    if (el) el.textContent = text;
    document.title = text + ' · AEGIS';
  };
  A.setFlush = (on) => {
    const main = document.getElementById('main');
    if (main) main.classList.toggle('is-flush', !!on);
  };

  function route(pattern, def) { routes.push(Object.assign({ pattern }, def)); }
  A.route = route;

  function matchRoute(path) {
    for (let r = 0; r < routes.length; r++) {
      const def = routes[r];
      const pat = def.pattern ? def.pattern.split('/') : [];
      if (pat.length !== path.length) continue;
      const params = {};
      let ok = true;
      for (let i = 0; i < pat.length; i++) {
        if (pat[i].charAt(0) === ':') params[pat[i].slice(1)] = path[i];
        else if (pat[i] !== path[i]) { ok = false; break; }
      }
      if (ok) return { def, params };
    }
    return null;
  }

  let cleanup = null;
  let routeStarted = false;
  function handleRoute() {
    const isNavigation = routeStarted;
    routeStarted = true;
    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { /* ignore */ } }
    cleanup = null;
    const parsed = A.parseHash();
    const match = matchRoute(parsed.path);
    if (!match) { A.navigate('#/'); return; }
    const def = match.def;
    const view = document.getElementById('view');
    closeOnDesktop();
    A.setFlush(false);
    A.$$('.nav-link').forEach((a) => {
      const on = a.getAttribute('data-nav') === def.nav;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    A.setCrumb(def.title || 'AEGIS');
    let routeError = null;
    try {
      cleanup = def.render(view, match.params, parsed.query) || null;
    } catch (err) {
      console.error(err);
      routeError = err;
      view.innerHTML = '<div class="empty-state">' + icon('alert') + '<h3>This page could not load</h3><p>' + esc(err.message || 'Unknown error') + '</p></div>';
    }
    const announcer = document.getElementById('route-announcer');
    if (announcer) {
      const empty = view.querySelector('.empty-state h3');
      const crumb = document.getElementById('crumb-current');
      if (routeError) announcer.textContent = 'This page could not load. ' + (routeError.message || 'Unknown error');
      else if (empty) announcer.textContent = empty.textContent.trim() + '. ' + (crumb ? crumb.textContent.trim() : (def.title || 'AEGIS'));
      else announcer.textContent = (crumb ? crumb.textContent.trim() : (def.title || 'AEGIS')) + ' page loaded';
    }
    if (isNavigation) {
      const main = document.getElementById('main');
      if (main) main.focus({ preventScroll: true });
    }
    A.hideToast();
    window.scrollTo(0, 0);
    const input = document.getElementById('top-search-input');
    if (input && def.nav === 'wiki') input.value = parsed.query.q || '';
  }
  function closeOnDesktop() { toggleNav(false); }

  /* ---------- Start ---------- */
  A.start = () => {
    renderShell();
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  };

  /* ======================================================================
     HOME
     ====================================================================== */
  function emblemSVG() {
    return '<svg viewBox="0 0 220 246" role="img" aria-label="AEGIS emblem: an amber shield with a medical cross and heartbeat line">' +
      '<defs>' +
        '<linearGradient id="ag-shield" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd166"/><stop offset=".5" stop-color="#ffb224"/><stop offset="1" stop-color="#e08c05"/></linearGradient>' +
        '<radialGradient id="ag-glow" cx=".5" cy=".32" r=".68"><stop offset="0" stop-color="rgba(255,178,36,.34)"/><stop offset="1" stop-color="rgba(255,178,36,0)"/></radialGradient>' +
      '</defs>' +
      '<circle cx="110" cy="112" r="108" fill="url(#ag-glow)"/>' +
      '<circle cx="110" cy="112" r="93" fill="none" stroke="rgba(255,178,36,.28)" stroke-width="1.2" stroke-dasharray="3 7"/>' +
      '<circle cx="110" cy="112" r="77" fill="none" stroke="rgba(255,178,36,.15)" stroke-width="1"/>' +
      '<path d="M110 16 L192 49 V115 C192 169 158 209 110 234 C62 209 28 169 28 115 V49 Z" fill="url(#ag-shield)" stroke="#ffe2a8" stroke-width="1.6" stroke-opacity=".55"/>' +
      '<path d="M110 29 L181 57 V114 C181 161 151 197 110 220 C69 197 39 161 39 114 V57 Z" fill="none" stroke="#3a2703" stroke-opacity=".38" stroke-width="1.5"/>' +
      '<path d="M94 72 H126 V102 H156 V134 H126 V190 H94 V134 H64 V102 H94 Z" fill="#0c120f"/>' +
      '<polyline points="72,118 88,118 96,106 106,131 116,96 124,118 146,118" fill="none" stroke="#ffb224" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="36" cy="60" r="4" fill="#ffb224" opacity=".85"/><circle cx="186" cy="168" r="3" fill="#ffb224" opacity=".6"/>' +
    '</svg>';
  }

  function regionOptions() {
    return A.protocols().numbers.map((n, i) => '<option value="' + i + '">' + esc(n.region) + '</option>').join('');
  }
  function numbersBlockHTML(prefix) {
    const nums = A.protocols().numbers;
    const idx = Math.min(Math.max(parseInt(A.store.get('region', 0), 10) || 0, 0), nums.length - 1);
    const n = nums[idx];
    return '<label class="field-label" for="' + prefix + '-region">Choose your region</label>' +
      '<select class="select" id="' + prefix + '-region" aria-label="Emergency number region">' + regionOptions() + '</select>' +
      '<div class="call-number"><span class="num" data-role="emnum">' + esc(n.emergency) + '</span><span class="lbl">Emergency</span></div>' +
      '<div class="call-poison"><span>Poison control</span><strong data-role="poison">' + esc(n.poison) + '</strong></div>' +
      '<p class="call-note" data-role="note">' + esc(n.note) + '</p>';
  }
  function bindNumbersBlock(root, prefix) {
    const sel = root.querySelector('#' + prefix + '-region');
    if (!sel) return;
    const nums = A.protocols().numbers;
    const idx = Math.min(Math.max(parseInt(A.store.get('region', 0), 10) || 0, 0), nums.length - 1);
    sel.value = String(idx);
    sel.addEventListener('change', () => {
      const n = nums[parseInt(sel.value, 10) || 0];
      A.store.set('region', parseInt(sel.value, 10) || 0);
      const block = sel.parentElement;
      const em = block.querySelector('[data-role="emnum"]');
      const po = block.querySelector('[data-role="poison"]');
      const no = block.querySelector('[data-role="note"]');
      if (em) em.textContent = n.emergency;
      if (po) po.textContent = n.poison;
      if (no) no.textContent = n.note;
    });
  }
  A.bindNumbersBlock = bindNumbersBlock;
  A.numbersBlockHTML = numbersBlockHTML;

  views.home = () => {
    const W = A.wiki();
    const P = A.protocols();
    const F = window.AEGIS_FOOD || { entries: [] };
    const R = window.AEGIS_RADIO || { services: [] };
    const M = window.AEGIS_MAPS || { countries: { features: [] }, places: [] };
    const words = W.articles.reduce((s, a) => s + (a.words || 0), 0);
    const channelCount = R.services.reduce((s, x) => s + x.channels.length, 0);
    const critical = P.protocols.filter((p) => p.severity === 'critical').slice(0, 8);
    const quick = critical.map((p) => '<a class="chip" href="#/emergency/' + esc(p.id) + '">' + esc(p.short) + '</a>').join('');

    const modules = [
      { ac: 'ac-red', ic: 'cross', kicker: 'Medical', title: 'Emergency First Aid', href: '#/emergency', desc: 'Clear steps for CPR, choking, bleeding, allergic reactions, heat, cold, bites and more. Read the call-first box, then follow the numbers.', footL: '<strong>' + P.protocols.length + '</strong> guides', footR: 'Critical care first' },
      { ac: '', ic: 'book', kicker: 'Medical topics first', title: 'Wikipedia Library', href: '#/wiki', desc: 'A pre-downloaded, text-only copy of the English Wikipedia on medicine, wilderness care, survival, food, radio and disasters.', footL: '<strong>' + W.articles.length + '</strong> articles', footR: A.fmtNum(Math.round(words / 1000)) + 'K words' },
      { ac: 'ac-teal', ic: 'ai', kicker: 'On-device helper', title: 'Offline AI Helper', href: '#/assistant', desc: 'Ask a question in plain words. It searches the built-in guides and articles, then shows the best passages and steps. It never uses the cloud.', footL: '<strong>Local</strong> search', footR: 'No network' },
      { ac: 'ac-blue', ic: 'map', kicker: 'Orientation', title: 'Offline Maps', href: '#/maps', desc: 'A vector world base map with major cities, saved markers and a distance tool. Drop in your own offline tile packs for more detail.', footL: '<strong>' + M.places.length + '</strong> cities', footR: M.countries.features.length + ' countries' },
      { ac: 'ac-green', ic: 'leaf', kicker: 'Field guide', title: 'Wilderness Food Guide', href: '#/food', desc: 'Edible plants, deadly look-alikes, fish and game, water treatment, and food preservation. Safety rules come first.', footL: '<strong>' + F.entries.length + '</strong> entries', footR: 'Identify before you eat' },
      { ac: 'ac-orange', ic: 'radio', kicker: 'Signals', title: 'Radio & Comms', href: '#/radio', desc: 'Emergency frequencies for weather, marine, CB, walkie-talkies and amateur radio. MAYDAY script, working Morse tone tool and a station log.', footL: '<strong>' + R.services.length + '</strong> services', footR: channelCount + ' channels' }
    ].map((m) =>
      '<a class="module-card ' + m.ac + '" href="' + m.href + '">' +
        '<div class="module-top"><span class="module-icon">' + icon(m.ic) + '</span><span class="module-go">' + icon('arrow-right') + '</span></div>' +
        '<div class="module-kicker">' + esc(m.kicker) + '</div>' +
        '<h3>' + esc(m.title) + '</h3>' +
        '<p>' + esc(m.desc) + '</p>' +
        '<div class="module-foot"><span>' + m.footL + '</span><span>' + esc(m.footR) + '</span></div>' +
      '</a>'
    ).join('');

    return '<div class="home">' +
      '<section class="hero panel" aria-labelledby="hero-title">' +
        '<div class="hero-copy">' +
          '<div class="eyebrow">Offline field reference · Build 1.0</div>' +
          '<h1 class="hero-title" id="hero-title">AEGIS</h1>' +
          '<div class="hero-sub">Aid, Emergency Guides, &amp; Information System</div>' +
          '<p class="hero-lead">First aid steps, a pre-downloaded Wikipedia library, maps, a wild food guide, a local helper and a radio reference. All in one folder. No internet needed.</p>' +
          '<div class="hero-actions">' +
            '<a class="btn btn-danger" href="#/emergency">' + icon('cross') + ' Emergency first aid</a>' +
            '<a class="btn btn-ghost" href="#/assistant">' + icon('ai') + ' Ask the offline helper</a>' +
          '</div>' +
          '<div class="hero-tags">' +
            '<span class="tag">' + icon('check') + ' No network calls</span>' +
            '<span class="tag">' + icon('check') + ' Runs from USB or disk</span>' +
            '<span class="tag">' + icon('check') + ' ' + W.articles.length + ' Wikipedia articles</span>' +
            '<span class="tag">' + icon('check') + ' Text only library</span>' +
          '</div>' +
        '</div>' +
        '<div class="hero-side">' +
          '<div class="emblem">' + emblemSVG() + '</div>' +
          '<div class="hud" role="group" aria-label="System status">' +
            '<div class="hud-row"><span class="hud-key"><span class="led" aria-hidden="true"></span> Library</span><span class="hud-val">' + W.articles.length + ' articles</span></div>' +
            '<div class="hud-row"><span class="hud-key"><span class="led amber" aria-hidden="true"></span> First aid</span><span class="hud-val">' + P.protocols.length + ' guides</span></div>' +
            '<div class="hud-row"><span class="hud-key"><span class="led" aria-hidden="true"></span> Food guide</span><span class="hud-val">' + F.entries.length + ' entries</span></div>' +
            '<div class="hud-row"><span class="hud-key"><span class="led" aria-hidden="true"></span> Map data</span><span class="hud-val">' + M.places.length + ' cities</span></div>' +
            '<div class="hud-row"><span class="hud-key"><span class="led amber" aria-hidden="true"></span> Radio</span><span class="hud-val">' + channelCount + ' channels</span></div>' +
            '<div class="hud-row"><span class="hud-key"><span class="led" aria-hidden="true"></span> Network calls</span><span class="hud-val ok">0 · offline</span></div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="sos-band panel" aria-labelledby="sos-title">' +
        '<div>' +
          '<div class="eyebrow red">' + icon('alert') + ' Emergency</div>' +
          '<h2 id="sos-title">When seconds count, start here.</h2>' +
          '<p>Plain-language steps for the most serious emergencies. Open a guide, read the red call-first box, then follow the numbered steps.</p>' +
          '<div class="hero-actions">' +
            '<a class="btn btn-danger" href="#/emergency">Open emergency guides ' + icon('arrow-right') + '</a>' +
            '<a class="btn btn-ghost" href="#/radio?tab=frequencies">Radio frequencies</a>' +
          '</div>' +
          '<div class="quick-chips" role="group" aria-label="Critical guides">' + quick + '</div>' +
        '</div>' +
        '<div class="call-card">' + numbersBlockHTML('home') + '</div>' +
      '</section>' +

      '<div class="section-head"><div><div class="eyebrow muted">Field modules</div><h2>Everything is stored on this device</h2></div><a class="link-arrow" href="#/about">How this build works ' + icon('arrow-right') + '</a></div>' +
      '<div class="module-grid">' + modules + '</div>' +

      '<div class="section-head"><div><div class="eyebrow muted">Built for the field</div><h2>How this build stays offline</h2></div></div>' +
      '<div class="info-strip">' +
        '<div class="info-cell">' + icon('shieldcheck') + '<div><h3>No network calls</h3><p>Fonts, scripts, map data and articles are local files. The app does not fetch anything from the internet.</p></div></div>' +
        '<div class="info-cell">' + icon('download') + '<div><h3>USB ready</h3><p>Copy the whole <span class="mono">aegis</span> folder to a USB drive and open <span class="mono">index.html</span>. No install or server is needed.</p></div></div>' +
        '<div class="info-cell">' + icon('ai') + '<div><h3>Helper, not a chatbot</h3><p>The helper finds and ranks text from the local library. It does not generate new advice or contact an AI service.</p></div></div>' +
        '<div class="info-cell">' + icon('radio') + '<div><h3>Radio is a reference</h3><p>A browser cannot tune an antenna. This build gives you the frequency bank, call scripts, Morse tool and log. Pair it with a battery radio.</p></div></div>' +
      '</div>' +
    '</div>';
  };
  route('', { nav: 'home', title: 'Overview', render: (view) => {
    view.innerHTML = views.home();
    bindNumbersBlock(view, 'home');
  } });

  /* ======================================================================
     Shared small helpers
     ====================================================================== */
  const SEV = {
    critical: { label: 'Critical', cls: 'red' },
    urgent: { label: 'Urgent', cls: 'amber' },
    selfcare: { label: 'Self-care', cls: 'green' }
  };
  function notFound(title, backHref, backLabel) {
    return '<div class="empty-state">' + icon('search') + '<h3>' + esc(title) + '</h3><p>That page is not in this offline build.</p><p style="margin-top:14px"><a class="btn btn-ghost btn-sm" href="' + backHref + '">' + icon('arrow-left') + ' ' + esc(backLabel) + '</a></p></div>';
  }
  A.notFound = notFound;

  /* ======================================================================
     EMERGENCY GUIDES
     ====================================================================== */
  views.emergencyList = () => {
    const P = A.protocols();
    const groups = [];
    P.protocols.forEach((p) => { if (!groups.includes(p.group)) groups.push(p.group); });
    const sections = groups.map((g) => {
      const items = P.protocols.filter((p) => p.group === g);
      const cards = items.map((p) => {
        const sev = SEV[p.severity] || SEV.urgent;
        return '<a class="protocol-card sev-' + p.severity + '" href="#/emergency/' + esc(p.id) + '">' +
          '<div class="protocol-top"><span class="pill ' + sev.cls + '">' + sev.label + '</span><span class="pill">' + esc(p.group) + '</span></div>' +
          '<h3>' + esc(p.title) + '</h3>' +
          '<p>' + esc(p.summary) + '</p>' +
          '<div class="protocol-foot"><span>' + p.steps.length + ' steps · call-first box</span><span class="go">Open guide ' + icon('arrow-right') + '</span></div>' +
        '</a>';
      }).join('');
      return '<section aria-labelledby="grp-' + A.slug(g) + '"><div class="group-head"><h2 id="grp-' + A.slug(g) + '">' + esc(g) + '</h2><span class="pill">' + items.length + ' guides</span><span class="rule"></span></div><div class="protocol-grid">' + cards + '</div></section>';
    }).join('');

    return '<div class="emergency-page">' +
      '<div class="page-head">' +
        '<div class="eyebrow red">' + icon('cross') + ' Medical · First aid</div>' +
        '<h1>Emergency Guides</h1>' +
        '<p class="lead">Step-by-step help for serious injuries and sudden illness. Open a guide, read the red call-first box, then follow the numbered steps. Use the emergency numbers panel on this page to call for help.</p>' +
      '</div>' +
      '<div class="notice red" style="margin-bottom:18px">' + icon('alert') + '<div><strong>Read this first.</strong> ' + esc(P.disclaimer) + '</div></div>' +
      '<section class="numbers-panel panel" id="numbers" aria-label="Emergency numbers">' +
        '<div>' + numbersBlockHTML('em') + '</div>' +
        '<div class="numbers-hint"><strong>When you call, stay calm and say:</strong><p>1. Where you are (address, landmark, or GPS coordinates).</p><p>2. What happened and how many people are hurt.</p><p>3. The person\'s age and whether they are awake and breathing.</p><p>4. What help you need. Do not hang up until the operator says so.</p></div>' +
      '</section>' +
      sections +
    '</div>';
  };
  route('emergency', { nav: 'emergency', title: 'Emergency Guides', render: (view) => {
    view.innerHTML = views.emergencyList();
    bindNumbersBlock(view, 'em');
  } });

  views.emergencyDetail = (id) => {
    const P = A.protocols();
    const idx = P.protocols.findIndex((x) => x.id === id);
    if (idx < 0) return null;
    const p = P.protocols[idx];
    const sev = SEV[p.severity] || SEV.urgent;
    const steps = p.steps.map((s, i) =>
      '<li class="step"><span class="step-num" aria-hidden="true">' + A.pad2(i + 1) + '</span><div><h3>' + esc(s.h) + '</h3><p>' + esc(s.d) + '</p></div></li>'
    ).join('');
    const dont = (p.dont || []).map((d) => '<li>' + icon('x') + '<span>' + esc(d) + '</span></li>').join('');
    const related = (p.wiki || []).map((w) => {
      const art = A.wikiById(w);
      return art ? '<a class="chip" href="#/wiki/' + esc(art.id) + '">' + icon('book') + ' ' + esc(art.title) + '</a>' : '';
    }).join('');
    const prev = P.protocols[idx - 1];
    const next = P.protocols[idx + 1];
    const keySteps = p.steps.slice(0, 3).map((s, i) => (i + 1) + '. ' + s.h).join(' ');

    return '<div class="detail-wrap">' +
      '<a class="back-link" href="#/emergency">' + icon('arrow-left') + ' All emergency guides</a>' +
      '<header class="detail-head">' +
        '<div class="meta-row"><span class="pill ' + sev.cls + '">' + sev.label + '</span><span class="pill">' + esc(p.group) + '</span><span class="pill">Reviewed ' + esc(P.reviewed || '2026') + '</span></div>' +
        '<h1>' + esc(p.title) + '</h1>' +
        '<p class="lead">' + esc(p.summary) + '</p>' +
      '</header>' +
      '<div class="call-first">' + icon('phone') + '<div><h2>Call first</h2><p>' + esc(p.call) + '</p></div></div>' +
      '<ol class="steps" aria-label="Steps">' + steps + '</ol>' +
      (dont ? '<div class="dont-box"><h2>' + icon('alert') + ' Do not</h2><ul>' + dont + '</ul></div>' : '') +
      (p.note ? '<div class="note-box">' + icon('info') + '<p>' + esc(p.note) + '</p></div>' : '') +
      (related ? '<div class="related-box"><h2>Full articles in your offline library</h2><div class="related-links">' + related + '</div></div>' : '') +
      '<div class="prev-next">' +
        (prev ? '<a class="pn-link prev" href="#/emergency/' + esc(prev.id) + '"><span>' + icon('arrow-left') + ' Previous</span><strong>' + esc(prev.short) + '</strong></a>' : '<span></span>') +
        (next ? '<a class="pn-link next" href="#/emergency/' + esc(next.id) + '"><span>Next ' + icon('arrow-right') + '</span><strong>' + esc(next.short) + '</strong></a>' : '') +
      '</div>' +
      '<p class="disclaimer-line">' + esc(P.disclaimer) + ' Quick share: <span class="mono">' + esc(keySteps) + '</span></p>' +
    '</div>';
  };
  route('emergency/:id', { nav: 'emergency', title: 'Emergency Guides', render: (view, params) => {
    const html = views.emergencyDetail(params.id);
    const p = A.protocols().protocols.find((x) => x.id === params.id);
    if (!html) { view.innerHTML = notFound('Guide not found', '#/emergency', 'All emergency guides'); return; }
    view.innerHTML = html;
    A.setCrumb(p.short || p.title);
  } });

  /* ======================================================================
     ABOUT & SOURCES
     ====================================================================== */
  route('about', { nav: 'about', title: 'About & Sources', render: (view) => {
    const W = A.wiki();
    const P = A.protocols();
    const F = window.AEGIS_FOOD || { entries: [] };
    const R = window.AEGIS_RADIO || { services: [] };
    const M = window.AEGIS_MAPS || { countries: { features: [] }, places: [] };
    const words = W.articles.reduce((s, a) => s + (a.words || 0), 0);
    const channels = R.services.reduce((s, x) => s + x.channels.length, 0);
    view.innerHTML = '<div class="about-page">' +
      '<div class="page-head">' +
        '<div class="eyebrow">' + icon('shield') + ' Project info</div>' +
        '<h1>About AEGIS</h1>' +
        '<p class="lead">AEGIS means <strong>Aid, Emergency Guides, &amp; Information System</strong>. It is built as an offline USB environment. This folder is the HTML test build: copy it to a drive, open <span class="mono">index.html</span>, and everything works without a network.</p>' +
      '</div>' +
      '<p class="about-cta"><a class="btn btn-primary" href="quick-card.html">' + icon('download') + ' Printable one-page card (PDF-ready)</a></p>' +
      '<div class="about-grid">' +
        '<section class="about-card panel"><h2>' + icon('info') + ' What is inside</h2><dl class="kv">' +
          '<dt>Wikipedia</dt><dd>' + W.articles.length + ' articles · ' + A.fmtNum(words) + ' words · text only · medical topics first</dd>' +
          '<dt>First aid</dt><dd>' + P.protocols.length + ' step-by-step guides plus emergency numbers for 10 regions</dd>' +
          '<dt>Food guide</dt><dd>' + F.entries.length + ' entries: plants, look-alikes, fish and game, water, preservation</dd>' +
          '<dt>Offline AI</dt><dd>Local search and first aid matching over the built-in library</dd>' +
          '<dt>Maps</dt><dd>' + M.countries.features.length + ' countries · ' + M.places.length + ' cities · lakes and rivers · vector base map</dd>' +
          '<dt>Radio</dt><dd>' + R.services.length + ' services · ' + channels + ' channels · MAYDAY scripts · Morse tool · station log</dd>' +
          '<dt>Build</dt><dd>Version 1.0 · December 2026</dd>' +
        '</dl></section>' +
        '<section class="about-card panel"><h2>' + icon('shieldcheck') + ' Offline by design</h2><ul>' +
          '<li>' + icon('check') + '<span>No internet requests. The page does not load fonts, scripts, images or data from the network.</span></li>' +
          '<li>' + icon('check') + '<span>Data ships as plain JavaScript files, so the app works from <span class="mono">file://</span> without a web server.</span></li>' +
          '<li>' + icon('check') + '<span>Your map markers, radio log, font size and region choice stay in this browser\'s local storage. Nothing is uploaded.</span></li>' +
          '<li>' + icon('check') + '<span>Map engine, base map and library are stored in this folder. You can copy or back it up as one unit.</span></li>' +
          '<li>' + icon('check') + '<span>The helper ranks local text; it does not call a cloud AI service.</span></li>' +
        '</ul></section>' +
        '<section class="about-card panel"><h2>' + icon('book') + ' Sources &amp; licences</h2><ul>' +
          '<li>' + icon('check') + '<span><strong>Wikipedia library:</strong> English Wikipedia (en.wikipedia.org), licensed CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0/). Retrieved ' + esc(W.retrieved || '2026-12') + '. Each article keeps a link to its source page.</span></li>' +
          '<li>' + icon('check') + '<span><strong>Base map:</strong> Natural Earth 1:110m, public domain (naturalearthdata.com).</span></li>' +
          '<li>' + icon('check') + '<span><strong>Map engine:</strong> Leaflet 1.9.4, BSD-2-Clause licence (leafletjs.com). Local copy in <span class="mono">vendor/leaflet</span>.</span></li>' +
          '<li>' + icon('check') + '<span><strong>First aid guides:</strong> written for AEGIS from widely used public guidance, including AHA 2025, ERC 2025, Red Cross, NHS and CDC materials.</span></li>' +
          '<li>' + icon('check') + '<span><strong>Food and water guide:</strong> written for AEGIS with checks against CDC, EPA and FDA public guidance and Wikipedia articles in the library.</span></li>' +
          '<li>' + icon('check') + '<span><strong>Radio reference:</strong> checked against NOAA, USCG, FCC/eCFR, AMSA, ARRL and Wikipedia, December 2026. Rules change: check local law.</span></li>' +
        '</ul></section>' +
        '<section class="about-card panel"><h2>' + icon('alert') + ' Limits you should know</h2><ul>' +
          '<li>' + icon('alert') + '<span><strong>Not a doctor.</strong> Guides are a study and memory aid. They do not replace certified training, a clinician or your emergency dispatcher.</span></li>' +
          '<li>' + icon('alert') + '<span><strong>Wild food can kill.</strong> Never eat a plant or mushroom unless you are certain of its identity. This guide is not complete for every region.</span></li>' +
          '<li>' + icon('alert') + '<span><strong>The map is generalised.</strong> Natural Earth 1:110m is not for precise navigation, surveying or border decisions. Use local maps and a compass.</span></li>' +
          '<li>' + icon('alert') + '<span><strong>The helper is retrieval only.</strong> It searches stored text. It does not reason like a chatbot and can miss the meaning of unusual questions.</span></li>' +
          '<li>' + icon('alert') + '<span><strong>Radio has no live tuner.</strong> A web page cannot control radio hardware by itself. Use this with a battery radio, a handheld or a computer SDR.</span></li>' +
          '<li>' + icon('alert') + '<span><strong>Check local details.</strong> Emergency numbers, poison lines, radio channels and radio laws differ by country and can change.</span></li>' +
        '</ul></section>' +
        '<section class="about-card panel"><h2>' + icon('download') + ' Use it from a USB drive</h2><ul>' +
          '<li>' + icon('check') + '<span>Copy the whole <span class="mono">aegis</span> folder to the USB drive. Keep the folder structure.</span></li>' +
          '<li>' + icon('check') + '<span>Open <span class="mono">index.html</span> in a modern browser (Edge, Chrome, Firefox or Safari). No install is needed.</span></li>' +
          '<li>' + icon('check') + '<span>Windows and Linux launchers are included: <span class="mono">START-AEGIS.bat</span> and <span class="mono">start-aegis.sh</span>.</span></li>' +
          '<li>' + icon('check') + '<span>Want a detailed map? Put an XYZ tile pack in a folder under <span class="mono">data/maps</span> and run <span class="mono">tools/register_tiles.py</span> to add it. See README.md.</span></li>' +
          '<li>' + icon('check') + '<span>Refresh the library on a connected machine with <span class="mono">python3 tools/fetch_wikipedia.py</span>.</span></li>' +
        '</ul></section>' +
        '<section class="about-card panel"><h2>' + icon('radio') + ' Radio: what is possible offline</h2>' +
          '<p>Listening and talking by radio do not need the internet. But a browser cannot tune an antenna or transmit. This build gives you the parts that a page can do: a checked frequency bank, the MAYDAY and PAN-PAN scripts, a Morse tone and light tool that works offline, and a station log.</p>' +
          '<p>For real reception, add a battery or hand-crank weather radio, a licence-free handheld, or a USB RTL-SDR receiver with software installed before you go. A PLB or satellite messenger is the strongest way to call for rescue far from roads.</p>' +
        '</section>' +
      '</div>' +
    '</div>';
  } });
})();
