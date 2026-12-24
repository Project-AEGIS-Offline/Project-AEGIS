/* Project AEGIS - wilderness food guide UI. */
(function () {
  'use strict';
  const A = window.AEGIS;
  const esc = A.esc;
  const icon = A.icon;
  const state = { cat: 'all', q: '' };
  const STATUS_CLASS = { edible: 'green', caution: 'amber', toxic: 'red', technique: 'blue' };

  function data() { return window.AEGIS_FOOD || { entries: [], categories: [], statusLabels: {}, disclaimer: '' }; }
  function entryById(id) { return data().entries.find((e) => e.id === id) || null; }

  function search(catId, q) {
    const D = data();
    const pool = D.entries.filter((e) => catId === 'all' || e.category === catId);
    const tokens = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return { list: pool, tokens };
    const hay = (e) => [e.name, e.latin || '', e.summary, (e.tags || []).join(' '), (e.identify || []).join(' '), e.edible || '', (e.prepare || []).join(' '), (e.avoid || []).join(' ')].join(' ').toLowerCase();
    const exact = pool.filter((e) => { const h = hay(e); return tokens.every((t) => h.includes(t)); });
    if (exact.length) {
      return { list: exact.sort((a, b) => (b.name.toLowerCase().includes(tokens[0]) ? 1 : 0) - (a.name.toLowerCase().includes(tokens[0]) ? 1 : 0) || a.name.localeCompare(b.name)), tokens };
    }
    const loose = pool.filter((e) => { const h = hay(e); return tokens.some((t) => h.includes(t)); });
    return { list: loose, tokens, loose: true };
  }

  function statusPill(e) {
    const D = data();
    const cls = STATUS_CLASS[e.status] || '';
    const label = (D.statusLabels && D.statusLabels[e.status]) || e.status;
    return '<span class="pill ' + cls + '">' + (e.status === 'toxic' ? icon('alert') + ' ' : '') + esc(label) + '</span>';
  }
  A.foodStatusPill = statusPill;

  function card(e) {
    const D = data();
    const cat = D.categories.find((c) => c.id === e.category);
    return '<a class="food-card st-' + esc(e.status) + '" href="#/food/' + esc(e.id) + '">' +
      '<div class="article-top">' + statusPill(e) + '<span class="pill">' + esc(cat ? cat.name : e.category) + '</span></div>' +
      '<h3>' + esc(e.name) + '</h3>' +
      (e.latin ? '<div class="food-latin">' + esc(e.latin) + '</div>' : '') +
      '<p>' + esc(e.summary) + '</p>' +
      '<div class="article-foot"><span>' + esc((e.tags || []).slice(0, 3).join(' · ') || 'Field guide') + '</span><span class="go">Read ' + icon('arrow-right') + '</span></div>' +
    '</a>';
  }

  function renderGrid(view) {
    const D = data();
    const res = search(state.cat, state.q);
    const grid = view.querySelector('#food-grid');
    const meta = view.querySelector('#food-meta');
    if (!res.list.length) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1">' + icon('leaf') + '<h3>No entries match “' + esc(state.q) + '”</h3><p>Try a common name (dandelion, cattail, hemlock), or choose “All entries”.</p></div>';
      meta.innerHTML = '<span>No entries found</span>';
      return;
    }
    grid.innerHTML = res.list.map(card).join('');
    const cat = D.categories.find((c) => c.id === state.cat);
    meta.innerHTML = '<span><strong>' + res.list.length + '</strong> of ' + D.entries.length + ' entries' + (state.q ? ' for “' + esc(state.q) + '”' : '') + (cat ? ' · ' + esc(cat.name) : ' · all entries') + '</span>' +
      (res.loose ? '<span>Showing partial matches.</span>' : '<span class="mono">Study aid · identify with certainty</span>');
  }

  function libraryHTML() {
    const D = data();
    const chips = '<button type="button" class="chip' + (state.cat === 'all' ? ' is-active' : '') + '" data-cat="all">All entries <span class="count">' + D.entries.length + '</span></button>' +
      D.categories.map((c) => {
        const n = D.entries.filter((e) => e.category === c.id).length;
        return '<button type="button" class="chip' + (state.cat === c.id ? ' is-active' : '') + '" data-cat="' + esc(c.id) + '">' + esc(c.name) + ' <span class="count">' + n + '</span></button>';
      }).join('');
    const edible = D.entries.filter((e) => e.status === 'edible').length;
    const toxic = D.entries.filter((e) => e.status === 'toxic').length;
    return '<div class="food-page">' +
      '<div class="page-head">' +
        '<div class="eyebrow green">' + icon('leaf') + ' Field guide · Wild food</div>' +
        '<h1>Wilderness Food Guide</h1>' +
        '<p class="lead">Edible plants, deadly look-alikes, fish and game, safe water and food preservation. Start with the rules. Never eat anything unless you are certain of its identity.</p>' +
        '<div class="meta-row"><span class="pill green">' + edible + ' edible plants</span><span class="pill red">' + toxic + ' dangerous species</span><span class="pill blue">Water &amp; preservation</span><span class="pill">' + D.entries.length + ' entries</span></div>' +
      '</div>' +
      '<div class="notice red" style="margin-bottom:8px">' + icon('alert') + '<div><strong>Safety first.</strong> ' + esc(D.disclaimer) + ' <a href="#/food/wild-food-rules">Read the rules of wild food ' + icon('arrow-right') + '</a></div></div>' +
      '<div class="filter-bar">' +
        '<div class="search-row"><div class="search-box' + (state.q ? ' has-value' : '') + '" id="food-search-box">' + icon('search') +
          '<input type="search" id="food-search" placeholder="Search plants, look-alikes, water, fish…" aria-label="Search the food guide" value="' + esc(state.q) + '" autocomplete="off">' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm clear-btn" id="food-clear" aria-label="Clear search">' + icon('x') + '</button>' +
        '</div></div>' +
        '<div class="chip-row" role="group" aria-label="Filter by category">' + chips + '</div>' +
      '</div>' +
      '<div class="result-meta" id="food-meta"></div>' +
      '<h2 class="sr-only">Food entries</h2>' +
      '<div class="food-grid" id="food-grid"></div>' +
    '</div>';
  }

  function listSection(title, items, cls, iconName) {
    if (!items || !items.length) return '';
    return '<section class="food-section panel ' + cls + '"><div class="keep-with-next" style="display: contents"><h2>' + icon(iconName) + ' ' + esc(title) + '</h2><ul class="food-list">' +
      items.map((t) => '<li>' + icon(iconName) + '<span>' + esc(t) + '</span></li>').join('') + '</ul></div></section>';
  }

  function detailHTML(e) {
    const D = data();
    const cat = D.categories.find((c) => c.id === e.category);
    const wiki = e.wiki ? A.wikiById(e.wiki) : null;
    const same = D.entries.filter((x) => x.category === e.category && x.id !== e.id);
    const idx = Math.max(0, same.findIndex((x) => x.name.localeCompare(e.name) > 0));
    const related = same.slice(idx).concat(same.slice(0, idx)).slice(0, 3);
    let html = '<div class="food-detail">' +
      '<a class="back-link" href="#/food">' + icon('arrow-left') + ' All food entries</a>' +
      '<header class="food-detail-head panel">' +
        '<div class="meta-row" style="display:flex;flex-wrap:wrap;gap:7px;align-items:center">' + statusPill(e) + '<span class="pill">' + esc(cat ? cat.name : e.category) + '</span>' + (e.tags || []).map((t) => '<span class="pill">' + esc(t) + '</span>').join('') + '</div>' +
        '<h1>' + esc(e.name) + '</h1>' +
        (e.latin ? '<div class="food-latin" style="font-size:.98rem">' + esc(e.latin) + '</div>' : '') +
        '<p class="lead">' + esc(e.summary) + '</p>' +
      '</header>';
    if (e.status === 'toxic') {
      html += '<div class="notice red" style="margin:0 0 4px">' + icon('alert') + '<div><strong>Do not eat this.</strong> This entry is here so you can recognise it and stay away. If someone may have eaten it, call poison control or emergency services now. <a href="#/emergency/poisoning">Open the poisoning guide ' + icon('arrow-right') + '</a></div></div>';
    } else if (e.status === 'caution') {
      html += '<div class="notice amber" style="margin:0 0 4px">' + icon('info') + '<div><strong>Use caution.</strong> This food needs the right identification, preparation or limit. Read every section before you eat it.</div></div>';
    }
    html += listSection('How to identify', e.identify, 'identify', 'search');
    if (e.edible) html += '<section class="food-section panel"><div class="keep-with-next" style="display: contents"><h2>' + icon('leaf') + ' Edible parts</h2><div class="edible-line">' + icon('check') + '<span>' + esc(e.edible) + '</span></div></div></section>';
    html += listSection(e.status === 'toxic' ? 'Danger: why to avoid it' : 'How to prepare', e.prepare, e.status === 'toxic' ? 'danger' : 'prepare', e.status === 'toxic' ? 'alert' : 'check');
    html += listSection(e.status === 'toxic' ? 'Do not' : 'Avoid', e.avoid, 'danger', 'x');
    if (e.note) html += '<div class="note-box">' + icon('info') + '<p>' + esc(e.note) + '</p></div>';
    if (wiki || e.status === 'toxic') {
      html += '<div class="related-box"><h2>More in your offline library</h2><div class="related-links">' +
        (wiki ? '<a class="chip" href="#/wiki/' + esc(wiki.id) + '">' + icon('book') + ' ' + esc(wiki.title) + ' (Wikipedia)</a>' : '') +
        (e.status === 'toxic' ? '<a class="chip" href="#/emergency/poisoning">' + icon('cross') + ' Poisoning first aid</a>' : '') +
        '<a class="chip" href="#/food/clean-cook-store">' + icon('check') + ' Clean, cook and store</a>' +
      '</div></div>';
    }
    if (related.length) {
      html += '<div class="reader-end"><h2>More in ' + esc(cat ? cat.name : 'this guide') + '</h2><div class="related-grid">' +
        related.map((x) => '<a class="related-card" href="#/food/' + esc(x.id) + '"><small>' + esc((D.statusLabels && D.statusLabels[x.status]) || x.status) + '</small><strong>' + esc(x.name) + '</strong></a>').join('') +
      '</div></div>';
    }
    html += '</div>';
    return html;
  }

  A.route('food', { nav: 'food', title: 'Wilderness Food', render: (view, params, query) => {
    if (query && typeof query.q === 'string') state.q = query.q;
    view.innerHTML = libraryHTML();
    renderGrid(view);
    const input = view.querySelector('#food-search');
    const box = view.querySelector('#food-search-box');
    const clearBtn = view.querySelector('#food-clear');
    input.addEventListener('input', A.debounce(() => {
      state.q = input.value.trim();
      box.classList.toggle('has-value', !!input.value);
      renderGrid(view);
    }, 110));
    clearBtn.addEventListener('click', () => { input.value = ''; state.q = ''; box.classList.remove('has-value'); renderGrid(view); input.focus(); });
    view.querySelectorAll('[data-cat]').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.cat = chip.getAttribute('data-cat');
        view.querySelectorAll('[data-cat]').forEach((c) => c.classList.toggle('is-active', c === chip));
        renderGrid(view);
      });
    });
  } });

  A.route('food/:id', { nav: 'food', title: 'Wilderness Food', render: (view, params) => {
    const e = entryById(params.id);
    if (!e) { view.innerHTML = A.notFound('Entry not found', '#/food', 'Back to the food guide'); return; }
    A.setCrumb(e.name);
    view.innerHTML = detailHTML(e);
  } });
})();
