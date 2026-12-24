/* Project AEGIS - shared helpers: DOM, storage, icons, router, toast. */
(function () {
  'use strict';
  const AEGIS = window.AEGIS = window.AEGIS || {};
  const PREFIX = 'aegis.v1.';

  /* ---------- DOM ---------- */
  AEGIS.esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  AEGIS.$ = (sel, root) => (root || document).querySelector(sel);
  AEGIS.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  AEGIS.fmtNum = (n) => Number(n || 0).toLocaleString('en-US');
  AEGIS.pad2 = (n) => String(n).padStart(2, '0');
  AEGIS.slug = (s) => String(s).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  /* ---------- storage (localStorage with in-memory fallback) ---------- */
  const mem = {};
  AEGIS.store = {
    get(key, fallback) {
      try {
        const raw = window.localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : fallback;
      }
    },
    set(key, value) {
      mem[key] = value;
      try { window.localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* private mode or file:// limits */ }
      return value;
    },
    remove(key) {
      delete mem[key];
      try { window.localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ }
    }
  };

  /* ---------- misc ---------- */
  AEGIS.prefersReducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  AEGIS.scrollBehavior = () => (AEGIS.prefersReducedMotion() ? 'auto' : 'smooth');
  AEGIS.debounce = (fn, ms) => {
    let t;
    return function () { clearTimeout(t); const args = arguments; t = setTimeout(() => fn.apply(null, args), ms || 150); };
  };
  AEGIS.copyText = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => AEGIS.copyFallback(text));
    }
    return Promise.resolve(AEGIS.copyFallback(text));
  };
  AEGIS.copyFallback = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  };
  AEGIS.download = (filename, content, mime) => {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  /* ---------- toast ---------- */
  let toastTimer = null;
  AEGIS.toast = (message, kind) => {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.className = 'toast show ' + (kind || '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = 'toast'; }, 2600);
  };
  AEGIS.hideToast = () => {
    clearTimeout(toastTimer);
    const el = document.getElementById('toast');
    if (el) el.className = 'toast';
  };

  /* ---------- hash router helpers ---------- */
  AEGIS.parseHash = (hash) => {
    let h = String(hash == null ? window.location.hash : hash).replace(/^#\/?/, '');
    const query = {};
    const qi = h.indexOf('?');
    if (qi >= 0) {
      h.slice(qi + 1).split('&').forEach((pair) => {
        if (!pair) return;
        const i = pair.indexOf('=');
        const k = decodeURIComponent((i < 0 ? pair : pair.slice(0, i)).replace(/\+/g, ' '));
        const v = i < 0 ? '' : decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' '));
        query[k] = v;
      });
      h = h.slice(0, qi);
    }
    const path = h.split('/').filter(Boolean).map((p) => {
      try { return decodeURIComponent(p); } catch (e) { return p; }
    });
    return { path, query, raw: h };
  };
  AEGIS.hashFor = (path, query) => {
    let h = '#/' + (Array.isArray(path) ? path.map(encodeURIComponent).join('/') : String(path || '')).replace(/^\/+/, '');
    if (query) {
      const qs = Object.keys(query).filter((k) => query[k] !== undefined && query[k] !== null && query[k] !== '')
        .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(query[k])).join('&');
      if (qs) h += '?' + qs;
    }
    return h;
  };
  AEGIS.navigate = (hash) => {
    if (window.location.hash === hash) {
      window.dispatchEvent(new Event('hashchange'));
    } else {
      window.location.hash = hash;
    }
  };
  AEGIS.href = (path, query) => '#' + AEGIS.hashFor(path, query).slice(1);

  /* ---------- inline icon set (stroke, currentColor) ---------- */
  const ICONS = {
    shield: '<path d="M12 3l7 3v6c0 4.3-2.9 7.7-7 9-4.1-1.3-7-4.7-7-9V6l7-3z"/><path d="M12 8v8M8 12h8"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    cross: '<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>',
    book: '<path d="M4 5a2 2 0 012-2h13v15H6a2 2 0 00-2 2z"/><path d="M4 20a2 2 0 012-2h13v2a1 1 0 01-1 1H5a1 1 0 01-1-1z"/><path d="M8 7h7M8 10.5h5"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19c3-5 6-8 10-10"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    ai: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/><path d="M10 10h4v4h-4z"/>',
    radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l10-5"/><circle cx="8" cy="14" r="2"/><path d="M13 12h5M13 16h5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>',
    alert: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 9v5M12 17.5v.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2.2 5-5 2.2 2.2-5z"/>',
    flame: '<path d="M12 3c1 3 4 5 4 9a4 4 0 01-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z"/>',
    water: '<path d="M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z"/><path d="M9.5 14a2.5 2.5 0 002.5 2.5"/>',
    fish: '<path d="M3 12c3-4 7-5 10-5 3 0 5 2 6 5-1 3-3 5-6 5-3 0-7-1-10-5z"/><path d="M19 12l2-3v6l-2-3"/><circle cx="8" cy="11" r=".6"/>',
    mushroom: '<path d="M4 12a8 8 0 0116 0H4z"/><path d="M9 12v6a2 2 0 004 0v-6"/><path d="M8.5 9h.01M12 7.5h.01M15.5 9h.01"/>',
    warning: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 9v5M12 17.5v.5"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
    printer: '<path d="M6 9V3h12v6"/><path d="M6 18H4a1 1 0 01-1-1v-6a1 1 0 011-1h16a1 1 0 011 1v6a1 1 0 01-1 1h-2"/><rect x="6" y="14" width="12" height="7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h9"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    locate: '<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="1.5"/>',
    ruler: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17l9 5 9-5" opacity=".55"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    refresh: '<path d="M21 12a9 9 0 11-2.6-6.3"/><path d="M21 4v5h-5"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M10 5H5v14h14v-5"/>',
    heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z"/>',
    mountain: '<path d="M3 20l6-11 4 6 3-4 5 9z"/><path d="M7 13l2 2 2-3"/>',
    thermometer: '<path d="M10 14V5a2 2 0 014 0v9a4 4 0 11-4 0z"/><path d="M12 9v7"/>',
    'chevron-down': '<path d="M6 9l6 6 6-6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',
    bug: '<rect x="8" y="7" width="8" height="12" rx="4"/><path d="M9 7l-2-3M15 7l2-3M4 11h4M16 11h4M4 16h4M16 16h4M12 7v12"/>',
    ear: '<path d="M7 9a5 5 0 0110 0c0 3-2 4-3 5.5S12 17.5 12 19a3 3 0 01-6 0"/><path d="M10 9a2 2 0 014 0c0 1.5-1.5 2-2 3"/>',
    shieldcheck: '<path d="M12 3l7 3v6c0 4.3-2.9 7.7-7 9-4.1-1.3-7-4.7-7-9V6l7-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'
  };
  AEGIS.icon = (name, cls) => {
    const body = ICONS[name] || ICONS.info;
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  };

  /* ---------- data accessors ---------- */
  AEGIS.wiki = () => window.AEGIS_WIKI || { articles: [], categories: [] };
  AEGIS.wikiById = (id) => AEGIS.wiki().articles.find((a) => a.id === id) || null;
  AEGIS.wikiCategory = (id) => (AEGIS.wiki().categories.find((c) => c.id === id) || { id, name: id, group: '' });
  AEGIS.protocols = () => (window.AEGIS_PROTOCOLS || { protocols: [], numbers: [] });
})();
