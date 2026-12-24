/* Project AEGIS - offline Wikipedia library: list, search, reader. */
(function () {
  'use strict';
  const A = window.AEGIS;
  const esc = A.esc;
  const icon = A.icon;
  const state = { cat: 'all', q: '' };
  const FONT_STEPS = [0.9, 1, 1.12, 1.26];

  const plain = (text) => String(text || '').replace(/^={2,6}.*$/gm, ' ').replace(/\s+/g, ' ').trim();
  const readMins = (words) => Math.max(1, Math.round((words || 0) / 200));

  function highlight(text, tokens) {
    if (!tokens.length) return esc(text);
    const re = new RegExp('(' + tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    return text.split(re).map((part, i) => (i % 2 === 1 ? '<mark>' + esc(part) + '</mark>' : esc(part))).join('');
  }

  function snippetFor(article, tokens) {
    const p = plain(article.text);
    if (!tokens.length) return esc(p.slice(0, 215).trim() + (p.length > 215 ? '…' : ''));
    const lower = p.toLowerCase();
    let pos = -1;
    tokens.forEach((t) => { const i = lower.indexOf(t); if (i >= 0 && (pos < 0 || i < pos)) pos = i; });
    let start = 0;
    if (pos > 130) start = pos - 90;
    let snip = p.slice(start, start + 250);
    if (start > 0) snip = '…' + snip;
    snip = snip.replace(/\s+\S*$/, '');
    return highlight(snip + '…', tokens);
  }

  function searchArticles(catId, q) {
    const W = A.wiki();
    const pool = W.articles.filter((a) => catId === 'all' || a.category === catId);
    const tokens = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return { list: pool, tokens };
    const exact = [];
    pool.forEach((a) => {
      const title = a.title.toLowerCase();
      const hay = title + ' ' + a.text.toLowerCase();
      let score = 0;
      let ok = true;
      for (const t of tokens) {
        const idx = hay.indexOf(t);
        if (idx < 0) { ok = false; break; }
        score += (title.includes(t) ? 10 : 0) + 2;
        if (idx < 400) score += 2;
      }
      if (ok) exact.push({ a, score });
    });
    if (exact.length) {
      exact.sort((x, y) => y.score - x.score || x.a.title.localeCompare(y.a.title));
      return { list: exact.map((r) => r.a), tokens };
    }
    const loose = [];
    pool.forEach((a) => {
      const hay = (a.title + ' ' + a.text).toLowerCase();
      const hits = tokens.filter((t) => hay.includes(t)).length;
      if (hits > 0) loose.push({ a, score: hits + (a.title.toLowerCase().includes(tokens[0]) ? 3 : 0) });
    });
    loose.sort((x, y) => y.score - x.score || x.a.title.localeCompare(y.a.title));
    return { list: loose.map((r) => r.a), tokens, loose: true };
  }

  function articleCard(a, tokens) {
    const cat = A.wikiCategory(a.category);
    const med = cat.group === 'Medical' ? '<span class="pill red">Medical</span>' : '';
    return '<a class="article-card" href="#/wiki/' + esc(a.id) + '">' +
      '<div class="article-top"><span class="pill amber">' + esc(cat.name) + '</span>' + med + '</div>' +
      '<h3>' + esc(a.title) + '</h3>' +
      '<p class="article-snippet">' + snippetFor(a, tokens || []) + '</p>' +
      '<div class="article-foot"><span>' + A.fmtNum(a.words) + ' words · ' + readMins(a.words) + ' min read</span><span class="go">Read ' + icon('arrow-right') + '</span></div>' +
    '</a>';
  }

  function renderGrid(view) {
    const W = A.wiki();
    const res = searchArticles(state.cat, state.q);
    const grid = view.querySelector('#wiki-grid');
    const meta = view.querySelector('#wiki-meta');
    if (!grid) return;
    if (!res.list.length) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1">' + icon('search') + '<h3>No articles match “' + esc(state.q) + '”</h3><p>Try fewer words, a different spelling, or choose “All topics”. This library only has the articles listed here.</p></div>';
      meta.innerHTML = '<span>No results in the offline library</span>';
      return;
    }
    grid.innerHTML = res.list.map((a) => articleCard(a, res.tokens)).join('');
    const cat = W.categories.find((c) => c.id === state.cat);
    meta.innerHTML = '<span><strong>' + res.list.length + '</strong> of ' + W.articles.length + ' articles' + (state.q ? ' for “' + esc(state.q) + '”' : '') + (cat ? ' · ' + esc(cat.name) : ' · all topics') + '</span>' +
      (res.loose ? '<span>Showing partial matches. Add or change words to narrow the list.</span>' : '<span class="mono">Text from English Wikipedia · CC BY-SA 4.0</span>');
  }

  function libraryHTML() {
    const W = A.wiki();
    const cats = W.categories;
    const chips = '<button type="button" class="chip' + (state.cat === 'all' ? ' is-active' : '') + '" data-cat="all">All topics <span class="count">' + W.articles.length + '</span></button>' +
      cats.map((c) => {
        const n = W.articles.filter((a) => a.category === c.id).length;
        return '<button type="button" class="chip' + (state.cat === c.id ? ' is-active' : '') + '" data-cat="' + esc(c.id) + '">' + esc(c.name) + ' <span class="count">' + n + '</span></button>';
      }).join('');
    const medicalCount = W.articles.filter((a) => { const c = A.wikiCategory(a.category); return c.group === 'Medical'; }).length;
    return '<div class="wiki-page">' +
      '<div class="page-head">' +
        '<div class="eyebrow">' + icon('book') + ' Medical section first · Text only</div>' +
        '<h1>Wikipedia Library</h1>' +
        '<p class="lead">' + W.articles.length + ' English Wikipedia articles stored as plain text. ' + medicalCount + ' cover emergency care and wilderness medicine. Search the titles and the full text, then read offline with a contents list.</p>' +
        '<div class="meta-row"><span class="pill amber">' + W.articles.length + ' articles</span><span class="pill">' + A.fmtNum(W.articles.reduce((s, a) => s + a.words, 0)) + ' words</span><span class="pill">Retrieved ' + esc(W.retrieved) + '</span><span class="pill">CC BY-SA 4.0</span></div>' +
      '</div>' +
      '<div class="filter-bar">' +
        '<div class="search-row"><div class="search-box' + (state.q ? ' has-value' : '') + '" id="wiki-search-box">' + icon('search') +
          '<input type="search" id="wiki-search" placeholder="Search articles by topic, symptom, plant or place…" aria-label="Search the Wikipedia library" value="' + esc(state.q) + '" autocomplete="off">' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm clear-btn" id="wiki-clear" aria-label="Clear search">' + icon('x') + '</button>' +
        '</div></div>' +
        '<div class="chip-row" role="group" aria-label="Filter by category">' + chips + '</div>' +
      '</div>' +
      '<div class="result-meta" id="wiki-meta"></div>' +
      '<h2 class="sr-only">Articles</h2>' +
      '<div class="article-grid" id="wiki-grid"></div>' +
    '</div>';
  }

  /* ---------- Plain-text article to HTML ---------- */
  function inlineFmt(text) {
    let s = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    s = s.replace(/'''([^']+?)'''/g, '<strong>$1</strong>');
    s = s.replace(/''([^']+?)''/g, '<em>$1</em>');
    return s;
  }
  function parseArticle(text) {
    const lines = String(text || '').split('\n');
    let html = '';
    let toc = [];
    let para = [];
    let listType = null;
    let listItems = [];
    let sec = 0;
    let firstPara = true;
    const flushPara = () => {
      if (!para.length) return;
      const t = para.join(' ').trim();
      para = [];
      if (!t) return;
      html += '<p' + (firstPara ? ' class="lead-para"' : '') + '>' + inlineFmt(t) + '</p>';
      firstPara = false;
    };
    const flushList = () => {
      if (!listType || !listItems.length) { listType = null; listItems = []; return; }
      html += '<' + listType + '>' + listItems.map((li) => '<li>' + inlineFmt(li) + '</li>').join('') + '</' + listType + '>';
      listType = null; listItems = [];
    };
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i].replace(/\s+$/, '');
      const line = raw.trim();
      const hm = line.match(/^(={2,6})\s*(.+?)\s*\1$/);
      if (hm) {
        flushPara(); flushList();
        const level = Math.min(hm[1].length, 5);
        const label = hm[2].replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, '$2');
        if (level <= 3) {
          sec += 1;
          toc.push({ id: 'sec-' + sec, label, level });
          html += '<h' + (level === 2 ? 2 : 3) + ' id="sec-' + sec + '">' + inlineFmt(label) + '</h' + (level === 2 ? 2 : 3) + '>';
          firstPara = false;
        } else {
          html += '<h4>' + inlineFmt(label) + '</h4>';
        }
        continue;
      }
      if (!line) { flushPara(); flushList(); continue; }
      const lm = line.match(/^([*#]+)\s*(.+)$/);
      if (lm) {
        flushPara();
        const type = lm[1].charAt(0) === '#' ? 'ol' : 'ul';
        if (listType && listType !== type) flushList();
        listType = type;
        listItems.push(lm[2].replace(/^[*#]+\s*/, ''));
        continue;
      }
      if (listType) flushList();
      para.push(line);
    }
    flushPara(); flushList();
    return { html, toc };
  }

  function keepHeadingsWithNext(root) {
    Array.from(root.children).forEach((h) => {
      if (!/^H[2-4]$/.test(h.tagName) || h.parentNode !== root) return;
      const group = [h];
      let next = h.nextElementSibling;
      while (next && /^H[2-4]$/.test(next.tagName)) { group.push(next); next = next.nextElementSibling; }
      if (!next) return;
      group.push(next);
      const wrap = document.createElement('div');
      wrap.className = 'keep-with-next';
      wrap.style.display = 'contents';
      root.insertBefore(wrap, h);
      group.forEach((node) => wrap.appendChild(node));
    });
  }

  function renderArticleBody(article, bodyEl) {
    const parsed = parseArticle(article.text);
    bodyEl.innerHTML = parsed.html || '<p>' + esc(plain(article.text)) + '</p>';
    keepHeadingsWithNext(bodyEl);
    return parsed.toc;
  }

  /* ---------- In-page highlight ---------- */
  function clearMarks(root) {
    root.querySelectorAll('mark').forEach((m) => { const t = document.createTextNode(m.textContent); m.parentNode.replaceChild(t, m); });
    root.normalize();
  }
  function markQuery(root, q) {
    clearMarks(root);
    if (!q || q.length < 2) return 0;
    const needle = q.toLowerCase();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let count = 0;
    nodes.forEach((node) => {
      const text = node.nodeValue;
      const lower = text.toLowerCase();
      let idx = lower.indexOf(needle);
      if (idx < 0) return;
      const frag = document.createDocumentFragment();
      let last = 0;
      while (idx >= 0) {
        if (idx > last) frag.appendChild(document.createTextNode(text.slice(last, idx)));
        const mark = document.createElement('mark');
        mark.textContent = text.slice(idx, idx + needle.length);
        frag.appendChild(mark);
        count += 1;
        last = idx + needle.length;
        idx = lower.indexOf(needle, last);
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
    return count;
  }

  /* ---------- Reader ---------- */
  function readerHTML(article) {
    const W = A.wiki();
    const cat = A.wikiCategory(article.category);
    const sameCat = W.articles.filter((a) => a.category === article.category && a.id !== article.id);
    const startIdx = Math.max(0, sameCat.findIndex((a) => a.title.localeCompare(article.title) > 0));
    const related = sameCat.slice(startIdx).concat(sameCat.slice(0, startIdx)).slice(0, 3);
    const relHTML = related.map((a) => '<a class="related-card" href="#/wiki/' + esc(a.id) + '"><small>' + esc(cat.name) + '</small><strong>' + esc(a.title) + '</strong></a>').join('');
    return '<div class="reader">' +
      '<div class="reader-top no-print">' +
        '<a class="back-link" href="#/wiki">' + icon('arrow-left') + ' Library</a>' +
        '<div class="reader-tools">' +
          '<div class="font-group" role="group" aria-label="Text size"><button type="button" id="font-down" aria-label="Smaller text">A−</button><button type="button" id="font-reset" aria-label="Reset text size">A</button><button type="button" id="font-up" aria-label="Larger text">A+</button></div>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="wiki-find-btn">' + icon('search') + ' Find</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="wiki-print-btn">' + icon('printer') + ' Print</button>' +
        '</div>' +
      '</div>' +
      '<header class="reader-head panel">' +
        '<div class="eyebrow">' + icon('book') + ' ' + esc(cat.name) + (cat.group === 'Medical' ? ' · Medical' : '') + '</div>' +
        '<h1>' + esc(article.title) + '</h1>' +
        '<div class="reader-meta"><span>' + A.fmtNum(article.words) + ' words</span><span class="dot" aria-hidden="true">•</span><span>' + readMins(article.words) + ' min read</span><span class="dot" aria-hidden="true">•</span><span>English Wikipedia</span><span class="dot" aria-hidden="true">•</span><span>Retrieved ' + esc(W.retrieved) + '</span><span class="dot" aria-hidden="true">•</span><span>CC BY-SA 4.0</span></div>' +
      '</header>' +
      '<div class="find-bar" id="wiki-find-bar">' + icon('search') +
        '<input type="search" id="wiki-find-input" placeholder="Find in this article…" aria-label="Find in this article">' +
        '<span class="count" id="wiki-find-count">Type at least 2 letters</span>' +
        '<button type="button" class="btn btn-ghost btn-icon btn-sm" id="wiki-find-close" aria-label="Close find bar">' + icon('x') + '</button>' +
      '</div>' +
      '<div class="reader-layout">' +
        '<article class="reader-main panel"><div class="reader-body" id="article-body"></div>' +
          '<div class="reader-end"><h2>Continue reading in ' + esc(cat.name) + '</h2><div class="related-grid">' + relHTML + '</div></div>' +
          '<p class="source-note">Source: <a href="' + esc(article.url) + '" target="_blank" rel="noopener noreferrer">' + esc(article.title) + ' on English Wikipedia</a> (opens only with internet). Text is licensed CC BY-SA 4.0. Images, tables and videos are not included in this text-only copy.</p>' +
        '</article>' +
        '<aside class="reader-toc panel no-print" id="wiki-toc" aria-label="Contents"></aside>' +
      '</div>' +
    '</div>';
  }

  A.route('wiki', { nav: 'wiki', title: 'Wikipedia Library', render: (view, params, query) => {
    if (query && typeof query.q === 'string') state.q = query.q;
    view.innerHTML = libraryHTML();
    renderGrid(view);
    const input = view.querySelector('#wiki-search');
    const box = view.querySelector('#wiki-search-box');
    const clearBtn = view.querySelector('#wiki-clear');
    const onInput = A.debounce(() => {
      state.q = input.value.trim();
      box.classList.toggle('has-value', !!input.value);
      renderGrid(view);
    }, 120);
    input.addEventListener('input', onInput);
    clearBtn.addEventListener('click', () => { input.value = ''; state.q = ''; box.classList.remove('has-value'); renderGrid(view); input.focus(); });
    view.querySelectorAll('[data-cat]').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.cat = chip.getAttribute('data-cat');
        view.querySelectorAll('[data-cat]').forEach((c) => c.classList.toggle('is-active', c === chip));
        renderGrid(view);
      });
    });
    if (query && query.q) { try { input.focus({ preventScroll: true }); input.setSelectionRange(input.value.length, input.value.length); } catch (e) { /* ignore */ } }
  } });

  A.route('wiki/:id', { nav: 'wiki', title: 'Library', render: (view, params) => {
    const article = A.wikiById(params.id);
    if (!article) { view.innerHTML = A.notFound('Article not found', '#/wiki', 'Back to the library'); return; }
    A.setCrumb(article.title.length > 44 ? article.title.slice(0, 42) + '…' : article.title);
    view.innerHTML = readerHTML(article);
    const body = view.querySelector('#article-body');
    const tocEl = view.querySelector('#wiki-toc');
    const toc = renderArticleBody(article, body);

    // Text size
    let fontIdx = Math.min(Math.max(parseInt(A.store.get('reader-font', 1), 10) || 0, 0), FONT_STEPS.length - 1);
    const applyFont = () => {
      body.style.setProperty('--reader-scale', FONT_STEPS[fontIdx]);
      const btnD = view.querySelector('#font-down');
      const btnU = view.querySelector('#font-up');
      if (btnD) btnD.disabled = fontIdx === 0;
      if (btnU) btnU.disabled = fontIdx === FONT_STEPS.length - 1;
    };
    applyFont();
    view.querySelector('#font-down').addEventListener('click', () => { fontIdx = Math.max(0, fontIdx - 1); A.store.set('reader-font', fontIdx); applyFont(); });
    view.querySelector('#font-up').addEventListener('click', () => { fontIdx = Math.min(FONT_STEPS.length - 1, fontIdx + 1); A.store.set('reader-font', fontIdx); applyFont(); });
    view.querySelector('#font-reset').addEventListener('click', () => { fontIdx = 1; A.store.set('reader-font', 1); applyFont(); });
    view.querySelector('#wiki-print-btn').addEventListener('click', () => window.print());

    // Contents
    if (toc.length) {
      tocEl.innerHTML = '<h2>Contents</h2><ol>' + toc.map((t) => '<li><a href="#' + t.id + '" data-sec="' + t.id + '" class="' + (t.level === 3 ? 'sub' : '') + '">' + esc(t.label) + '</a></li>').join('') + '</ol>';
      tocEl.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-sec]');
        if (!a) return;
        e.preventDefault();
        const target = body.querySelector('#' + a.getAttribute('data-sec'));
        if (target) target.scrollIntoView({ behavior: A.scrollBehavior(), block: 'start' });
      });
    } else {
      tocEl.style.display = 'none';
    }

    // Find in article
    const findBtn = view.querySelector('#wiki-find-btn');
    const findBar = view.querySelector('#wiki-find-bar');
    const findInput = view.querySelector('#wiki-find-input');
    const findCount = view.querySelector('#wiki-find-count');
    const doFind = A.debounce(() => {
      const q = findInput.value.trim();
      if (!q || q.length < 2) {
        clearMarks(body);
        findCount.textContent = 'Type at least 2 letters';
        return;
      }
      const n = markQuery(body, q);
      findCount.textContent = n ? n + (n === 1 ? ' match' : ' matches') : 'No matches';
      const first = body.querySelector('mark');
      if (first) first.scrollIntoView({ behavior: A.scrollBehavior(), block: 'center' });
    }, 180);
    findBtn.addEventListener('click', () => {
      findBar.classList.toggle('open');
      if (findBar.classList.contains('open')) { findInput.focus(); if (findInput.value.trim().length >= 2) doFind(); }
      else { clearMarks(body); }
    });
    findInput.addEventListener('input', doFind);
    view.querySelector('#wiki-find-close').addEventListener('click', () => { findBar.classList.remove('open'); findInput.value = ''; findCount.textContent = 'Type at least 2 letters'; clearMarks(body); });
  } });
})();
