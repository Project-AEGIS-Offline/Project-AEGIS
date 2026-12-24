/* Project AEGIS - offline maps: vector base map, city search, marks, measure. */
(function () {
  'use strict';
  const A = window.AEGIS;
  const esc = A.esc;
  const icon = A.icon;
  const LAND_COLORS = {
    Africa: '#243428', Asia: '#1f2f2a', Europe: '#27372c', 'North America': '#22342a',
    'South America': '#26362a', Oceania: '#21322f', Antarctica: '#1c2924', 'Seven seas (open ocean)': '#1c2924'
  };
  const fmtCoord = (lat, lng) => Math.abs(lat).toFixed(4) + '° ' + (lat >= 0 ? 'N' : 'S') + ', ' + Math.abs(lng).toFixed(4) + '° ' + (lng >= 0 ? 'E' : 'W');
  const haversine = (a, b) => {
    const R = 6371.0088;
    const toRad = (d) => d * Math.PI / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
  };
  const CITY_MIN_POP = { 2: 5000000, 3: 5000000, 4: 1500000, 5: 600000, 6: 250000, 7: 0, 8: 0 };

  A.route('maps', { nav: 'maps', title: 'Offline Maps', render: (view) => {
    const M = window.AEGIS_MAPS || { countries: { type: 'FeatureCollection', features: [] }, lakes: { features: [] }, rivers: { features: [] }, places: [] };
    const packs = Array.isArray(window.AEGIS_TILE_PACKS) ? window.AEGIS_TILE_PACKS : [];
    A.setFlush(true);
    view.innerHTML = '<div class="map-page">' +
      '<div class="page-head" style="margin-bottom:14px">' +
        '<div class="eyebrow blue">' + icon('map') + ' Orientation · Offline base map</div>' +
        '<h1 style="font-size:clamp(1.7rem,3vw,2.3rem)">Offline Maps</h1>' +
        '<p class="lead" style="margin-top:8px">A generalised world map drawn from local vector data. Search 243 cities, drop and save your own marks, and measure straight-line distance. No map server is contacted.</p>' +
      '</div>' +
      '<div class="maps-layout">' +
        '<div class="map-panel">' +
          '<div id="aegis-map" role="application" tabindex="0" aria-label="Offline world map. Use arrow keys to pan, plus and minus to zoom, and Enter to place a point at the center."></div>' +
          '<div class="map-badge">' + icon('layers') + ' Natural Earth 1:110m · vector base</div>' +
        '</div>' +
        '<aside class="map-side" aria-label="Map tools" tabindex="0">' +
          '<h2 class="sr-only">Map tools</h2>' +
          '<section class="map-block panel"><h3>' + icon('search') + ' Find a city</h3>' +
            '<div class="city-search"><input class="input" id="city-input" type="search" placeholder="City or country (e.g. Nairobi)" autocomplete="off" aria-label="Search cities"></div>' +
            '<div class="city-results" id="city-results"></div>' +
            '<p class="hint">' + M.places.length + ' major places from Natural Earth. Select a result to fly to it.</p>' +
          '</section>' +
          '<section class="map-block panel"><h3>' + icon('pin') + ' Mark a location</h3>' +
            '<div class="coord-row"><span class="coord-readout" id="coord-live">Move over the map</span></div>' +
            '<div class="inline-form"><input class="input" id="mark-name" type="text" maxlength="40" placeholder="Name (Camp, water, cache…)" aria-label="Mark name"><button class="btn btn-primary btn-sm" id="save-mark" type="button" disabled>' + icon('plus') + ' Save</button></div>' +
            '<p class="hint" id="mark-hint">Click the map to place the crosshair. From the keyboard, focus the map and press Enter to place it at the center. Then name it and save. Marks stay in this browser.</p>' +
          '</section>' +
          '<section class="map-block panel"><h3>' + icon('ruler') + ' Tools</h3>' +
            '<div class="tool-row">' +
              '<button class="btn btn-ghost btn-sm" id="locate-btn" type="button">' + icon('locate') + ' Locate me</button>' +
              '<button class="btn btn-ghost btn-sm" id="measure-btn" type="button" aria-pressed="false">' + icon('ruler') + ' Measure</button>' +
              '<button class="btn btn-ghost btn-sm" id="measure-clear" type="button">' + icon('x') + ' Clear</button>' +
            '</div>' +
            '<div class="measure-readout" id="measure-out"></div>' +
            '<p class="hint">Measure gives straight-line distance over the Earth’s surface, not trail or road distance. Turn Measure on, then click the map to add points. From the keyboard, focus the map and press Enter to add a point at the center. “Locate me” needs device GPS and browser permission.</p>' +
          '</section>' +
          '<section class="map-block panel"><h3>' + icon('pin') + ' Saved marks <span class="pill amber" id="mark-count" style="margin-left:auto">0</span></h3>' +
            '<div class="mark-list" id="mark-list"></div>' +
            '<div class="tool-row" style="margin-top:9px"><button class="btn btn-ghost btn-sm" id="marks-export" type="button">' + icon('download') + ' Export JSON</button><button class="btn btn-ghost btn-sm" id="marks-clear" type="button">' + icon('trash') + ' Clear all</button></div>' +
          '</section>' +
          '<section class="map-block panel"><h3>' + icon('layers') + ' Layers &amp; tile packs</h3>' +
            '<div id="tile-packs"></div>' +
            '<p class="hint" id="tile-note"></p>' +
            '<div class="map-legend" style="margin-top:9px"><span><i style="background:#243428;border:1px solid #58705f"></i> Land</span><span><i style="background:#0c1820;border:1px solid #3c5566"></i> Water</span><span><i style="background:#ffb224"></i> Your marks</span><span><i style="background:#6ab8ff"></i> Location</span><span><i style="background:#fff;border-radius:50%"></i> City</span></div>' +
            '<p class="hint">Base map: Natural Earth 1:110m (public domain). Generalised coastlines and borders: not for precise navigation, survey or border decisions. Carry a local map and compass for field use.</p>' +
          '</section>' +
        '</aside>' +
      '</div>' +
    '</div>';

    const mapEl = view.querySelector('#aegis-map');
    if (!window.L) {
      mapEl.innerHTML = '<div class="empty-state" style="position:absolute;inset:30px;border:0">' + icon('alert') + '<h3>Map engine did not load</h3><p>Check that vendor/leaflet/leaflet.js is in this folder.</p></div>';
      return null;
    }

    mapEl.style.background = '#0c1820';
    const reducedMotion = !!(A.prefersReducedMotion && A.prefersReducedMotion());
    const map = L.map(mapEl, { center: [24, 6], zoom: 2, minZoom: 2, maxZoom: 8, zoomControl: false, attributionControl: false, maxBounds: [[-86, -180], [86, 180]], maxBoundsViscosity: 0.45, preferCanvas: false, zoomAnimation: !reducedMotion, fadeAnimation: !reducedMotion, markerZoomAnimation: !reducedMotion, inertia: !reducedMotion });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    const attrib = L.control.attribution({ position: 'bottomleft', prefix: false }).addTo(map);
    attrib.addAttribution('Natural Earth (public domain) · Leaflet · AEGIS offline');

    /* ---------- Base layers ---------- */
    const canHover = !window.matchMedia || window.matchMedia('(hover: hover)').matches;
    const countries = L.geoJSON(M.countries, {
      style: (f) => ({ fillColor: LAND_COLORS[(f.properties || {}).CONTINENT] || '#22332a', fillOpacity: 1, color: '#4a6253', weight: 0.8 }),
      onEachFeature: (f, layer) => {
        const p = f.properties || {};
        /* Country shapes are mouse targets only. Keep every path out of the tab
           order so keyboard users move straight from the map to the tools. */
        layer.on('add', () => {
          const el = layer.getElement && layer.getElement();
          if (el) { el.setAttribute('tabindex', '-1'); el.setAttribute('focusable', 'false'); }
        });
        if (!canHover) return;
        layer.bindTooltip(esc(p.NAME || '') + (p.CONTINENT ? ' · ' + esc(p.CONTINENT) : ''), { sticky: true, direction: 'top', opacity: 0.95 });
        layer.on({
          mouseover: (e) => { const l = e.target; l.setStyle({ color: '#ffb224', weight: 1.8 }); l.bringToFront(); },
          mouseout: (e) => { countries.resetStyle(e.target); }
        });
      }
    }).addTo(map);
    L.geoJSON(M.lakes, { interactive: false, style: { fillColor: '#0c1820', fillOpacity: 1, color: '#3c5566', weight: 0.7 } }).addTo(map);
    L.geoJSON(M.rivers, { interactive: false, style: { color: '#3a5c70', weight: 0.8, opacity: 0.85 } }).addTo(map);
    /* All map SVG is drawn decoration; the map container carries the labels and keys. */
    const hideMapSvg = () => mapEl.querySelectorAll('svg').forEach((svg) => {
      if (!svg.hasAttribute('aria-hidden') && !svg.hasAttribute('role')) svg.setAttribute('aria-hidden', 'true');
    });
    hideMapSvg();

    /* City labels by zoom. Larger cities win; a label is skipped when it would
       overlap a label already placed or spill past the map edge. This keeps
       small screens and dense regions readable. */
    const citiesLayer = L.layerGroup().addTo(map);
    function updateCities() {
      const z = map.getZoom();
      const minPop = CITY_MIN_POP[z] !== undefined ? CITY_MIN_POP[z] : 0;
      citiesLayer.clearLayers();
      const size = map.getSize();
      const placed = [];
      const candidates = M.places.filter((p) => p.pop >= minPop).sort((a, b) => b.pop - a.pop);
      candidates.forEach((p) => {
        const pt = map.latLngToContainerPoint([p.lat, p.lon]);
        const major = p.pop >= 3000000;
        const fs = major ? 11.5 : 10.5;
        const box = {
          x1: pt.x - 6, y1: pt.y - 9,
          x2: pt.x + 8 + p.n.length * fs * 0.62, y2: pt.y + 9
        };
        if (box.x1 < 4 || box.y1 < 2 || box.x2 > size.x - 4 || box.y2 > size.y - 2) return;
        if (placed.some((b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2))) return;
        placed.push(box);
        const m = L.marker([p.lat, p.lon], {
          interactive: false, keyboard: false,
          icon: L.divIcon({ className: 'city-label' + (major ? ' is-major' : ''), html: '<span>' + esc(p.n) + '</span>', iconSize: [0, 0], iconAnchor: [0, 0] })
        });
        citiesLayer.addLayer(m);
      });
    }
    map.on('zoomend', updateCities);
    map.on('resize', updateCities);
    updateCities();

    /* ---------- Saved marks ---------- */
    let marks = A.store.get('map-marks', []);
    if (!Array.isArray(marks)) marks = [];
    const marksLayer = L.layerGroup().addTo(map);
    const marksById = {};
    let pending = null;
    const cursorMarker = L.circleMarker([0, 0], { radius: 6, color: '#ffffff', weight: 2, fillColor: '#ffb224', fillOpacity: 1 });
    let selectedMarkId = null;

    const coordLive = view.querySelector('#coord-live');
    const markNameInput = view.querySelector('#mark-name');
    const saveBtn = view.querySelector('#save-mark');
    const markList = view.querySelector('#mark-list');
    const markCount = view.querySelector('#mark-count');
    const markHint = view.querySelector('#mark-hint');

    function openMarkPopup(mark) {
      L.popup({ closeButton: true, offset: [0, -4] })
        .setLatLng([mark.lat, mark.lon])
        .setContent('<strong>' + esc(mark.name) + '</strong><br>' + esc(mark.note || 'Saved mark') + '<span class="popup-coord">' + fmtCoord(mark.lat, mark.lon) + '</span>')
        .openOn(map);
    }
    function renderMarks() {
      marksLayer.clearLayers();
      Object.keys(marksById).forEach((k) => delete marksById[k]);
      marks.forEach((m) => {
        const cm = L.circleMarker([m.lat, m.lon], { radius: 6, color: '#1a1203', weight: 2, fillColor: '#ffb224', fillOpacity: 1 });
        cm.bindTooltip(esc(m.name), { direction: 'top', offset: [0, -6] });
        cm.on('click', () => openMarkPopup(m));
        marksLayer.addLayer(cm);
        marksById[m.id] = cm;
      });
      markCount.textContent = String(marks.length);
      if (!marks.length) {
        markList.innerHTML = '<p class="hint" style="margin-top:0">No saved marks yet. Click the map and save a spot.</p>';
      } else {
        markList.innerHTML = marks.slice().reverse().map((m) =>
          '<div class="mark-item" data-id="' + esc(m.id) + '">' +
            '<button type="button" class="mark-main" data-act="go"><span class="mark-name">' + esc(m.name) + '</span><span class="mark-coord">' + fmtCoord(m.lat, m.lon) + '</span></button>' +
            '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-act="del" aria-label="Delete ' + esc(m.name) + '">' + icon('trash') + '</button>' +
          '</div>'
        ).join('');
      }
    }
    function setPending(latlng, label) {
      pending = { lat: +latlng.lat.toFixed(5), lng: +latlng.lng.toFixed(5) };
      cursorMarker.setLatLng([pending.lat, pending.lng]);
      if (!map.hasLayer(cursorMarker)) cursorMarker.addTo(map);
      coordLive.textContent = fmtCoord(pending.lat, pending.lng);
      saveBtn.disabled = false;
      markHint.textContent = label || 'Name this spot and save it. Click elsewhere on the map, or focus the map and press Enter, to move the crosshair.';
    }
    function clearPending() {
      pending = null;
      if (map.hasLayer(cursorMarker)) map.removeLayer(cursorMarker);
      saveBtn.disabled = true;
      markHint.textContent = 'Click the map to place the crosshair, or focus the map and press Enter. Then name it and save. Marks stay in this browser.';
    }
    saveBtn.addEventListener('click', () => {
      if (!pending) return;
      const name = (markNameInput.value || '').trim() || 'Mark ' + (marks.length + 1);
      const mark = { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: name.slice(0, 40), lat: pending.lat, lon: pending.lng, at: new Date().toISOString() };
      marks.push(mark);
      A.store.set('map-marks', marks);
      markNameInput.value = '';
      clearPending();
      renderMarks();
      A.toast('Saved “' + mark.name + '”');
    });
    markNameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveBtn.click(); } });
    markList.addEventListener('click', (e) => {
      const item = e.target.closest('.mark-item');
      if (!item) return;
      const id = item.getAttribute('data-id');
      const mark = marks.find((m) => m.id === id);
      if (!mark) return;
      const act = (e.target.closest('[data-act]') || {}).getAttribute ? e.target.closest('[data-act]').getAttribute('data-act') : '';
      if (act === 'del') {
        marks = marks.filter((m) => m.id !== id);
        A.store.set('map-marks', marks);
        renderMarks();
        A.toast('Mark deleted');
        return;
      }
      if (reducedMotion) map.setView([mark.lat, mark.lon], Math.max(map.getZoom(), 6)); else map.flyTo([mark.lat, mark.lon], Math.max(map.getZoom(), 6), { duration: 0.55 });
      openMarkPopup(mark);
    });
    view.querySelector('#marks-export').addEventListener('click', () => {
      if (!marks.length) { A.toast('No marks to export'); return; }
      A.download('aegis-map-marks.json', JSON.stringify({ app: 'AEGIS', kind: 'map-marks', exported: new Date().toISOString(), marks }, null, 2), 'application/json');
      A.toast('Exported ' + marks.length + ' marks');
    });
    view.querySelector('#marks-clear').addEventListener('click', () => {
      if (!marks.length) { A.toast('No marks to clear'); return; }
      if (!window.confirm('Delete all ' + marks.length + ' saved marks? This cannot be undone.')) return;
      marks = [];
      A.store.set('map-marks', marks);
      renderMarks();
      A.toast('All marks cleared');
    });

    /* ---------- Measuring ---------- */
    let measuring = false;
    let mPoints = [];
    const measureLayer = L.layerGroup().addTo(map);
    const measureOut = view.querySelector('#measure-out');
    const measureBtn = view.querySelector('#measure-btn');
    function refreshMeasure() {
      measureLayer.clearLayers();
      if (!mPoints.length) { measureOut.classList.remove('show'); measureOut.textContent = ''; measureBtn.classList.toggle('is-active', measuring); measureBtn.setAttribute('aria-pressed', measuring ? 'true' : 'false'); mapEl.classList.toggle('is-measuring', measuring); return; }
      L.polyline(mPoints.map((p) => [p.lat, p.lng]), { color: '#6ab8ff', weight: 2.5, dashArray: '6 6', opacity: 0.95 }).addTo(measureLayer);
      mPoints.forEach((p, i) => {
        L.circleMarker([p.lat, p.lng], { radius: 4, color: '#0c1820', weight: 1.5, fillColor: '#6ab8ff', fillOpacity: 1 }).bindTooltip(String(i + 1), { permanent: false }).addTo(measureLayer);
      });
      let km = 0;
      for (let i = 1; i < mPoints.length; i++) km += haversine(mPoints[i - 1], mPoints[i]);
      const mi = km * 0.621371;
      measureOut.classList.add('show');
      measureOut.textContent = mPoints.length + ' point' + (mPoints.length === 1 ? '' : 's') + ' · ' + (km < 10 ? km.toFixed(2) : km.toFixed(1)) + ' km · ' + (mi < 10 ? mi.toFixed(2) : mi.toFixed(1)) + ' mi' + (measuring ? ' — click map to add, Clear to finish' : '');
    }
    measureBtn.addEventListener('click', () => {
      measuring = !measuring;
      measureBtn.classList.toggle('is-active', measuring);
      measureBtn.setAttribute('aria-pressed', measuring ? 'true' : 'false');
      mapEl.classList.toggle('is-measuring', measuring);
      if (measuring) { clearPending(); mapEl.style.cursor = 'crosshair'; if (measureOut.textContent) { measureOut.classList.add('show'); } }
      else { mapEl.style.cursor = ''; }
      refreshMeasure();
    });
    view.querySelector('#measure-clear').addEventListener('click', () => {
      mPoints = [];
      measuring = false;
      mapEl.style.cursor = '';
      refreshMeasure();
    });

    /* ---------- Map click + cursor ---------- */
    map.on('click', (e) => {
      if (measuring) {
        mPoints.push({ lat: +e.latlng.lat.toFixed(5), lng: +e.latlng.lng.toFixed(5) });
        refreshMeasure();
        return;
      }
      setPending(e.latlng);
    });
    map.on('mousemove', (e) => {
      if (!pending) coordLive.textContent = fmtCoord(e.latlng.lat, e.latlng.lng);
      else coordLive.textContent = fmtCoord(pending.lat, pending.lng);
    });
    mapEl.addEventListener('mouseleave', () => { coordLive.textContent = pending ? fmtCoord(pending.lat, pending.lng) : 'Move over the map'; });
    /* Keyboard equal of a map click: Enter or Space on the focused map places
       the point at the center of the view. Arrow keys and +/- pan and zoom
       through Leaflet's own keyboard handler. */
    mapEl.addEventListener('keydown', (e) => {
      const closeBtn = e.target && e.target.closest ? e.target.closest('.leaflet-popup-close-button') : null;
      if (closeBtn) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          e.stopPropagation();
          closeBtn.click();
        }
        return;
      }
      if (e.target !== mapEl) return;
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
      e.preventDefault();
      const c = map.getCenter();
      if (measuring) {
        mPoints.push({ lat: +c.lat.toFixed(5), lng: +c.lng.toFixed(5) });
        refreshMeasure();
        return;
      }
      setPending(c, 'Point placed at the center of the map. Move the map and press Enter again to change it, or name it below and save.');
    });

    /* ---------- Locate ---------- */
    const locateLayer = L.layerGroup().addTo(map);
    view.querySelector('#locate-btn').addEventListener('click', () => {
      if (!navigator.geolocation) { A.toast('This browser has no location support', 'error'); return; }
      A.toast('Looking for your position…');
      navigator.geolocation.getCurrentPosition((pos) => {
        const lat = pos.coords.latitude, lon = pos.coords.longitude, acc = Math.round(pos.coords.accuracy || 0);
        locateLayer.clearLayers();
        if (acc > 0) L.circle([lat, lon], { radius: Math.min(acc, 300000), color: '#6ab8ff', weight: 1, fillColor: '#6ab8ff', fillOpacity: 0.1 }).addTo(locateLayer);
        const cm = L.circleMarker([lat, lon], { radius: 7, color: '#ffffff', weight: 2, fillColor: '#6ab8ff', fillOpacity: 1 }).addTo(locateLayer);
        cm.bindPopup('<strong>You are here</strong><br>Accuracy about ' + acc + ' m<span class="popup-coord">' + fmtCoord(lat, lon) + '</span>').openPopup();
        if (reducedMotion) map.setView([lat, lon], 9); else map.flyTo([lat, lon], 9, { duration: 0.7 });
        setPending({ lat, lng: lon }, 'Your location is on the map. Name it and save if you want to keep it.');
      }, (err) => {
        A.toast('Location not available: ' + (err.message || 'permission denied') + '. GPS often needs HTTPS or localhost.', 'error');
      }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
    });

    /* ---------- City search ---------- */
    const cityInput = view.querySelector('#city-input');
    const cityResults = view.querySelector('#city-results');
    function renderCityResults() {
      const q = cityInput.value.trim().toLowerCase();
      if (!q) { cityResults.innerHTML = ''; return; }
      const hits = M.places.filter((p) => p.n.toLowerCase().includes(q) || (p.c || '').toLowerCase().includes(q)).slice(0, 8);
      if (!hits.length) { cityResults.innerHTML = '<p class="hint" style="margin:0">No city in the list. Try another spelling, or click the map directly.</p>'; return; }
      cityResults.innerHTML = hits.map((p, i) => '<button type="button" class="city-result" data-i="' + i + '"><span>' + esc(p.n) + '</span><small>' + esc(p.c || '') + (p.pop ? ' · ' + A.fmtNum(p.pop) : '') + '</small></button>').join('');
      cityResults._hits = hits;
    }
    cityInput.addEventListener('input', renderCityResults);
    cityResults.addEventListener('click', (e) => {
      const btn = e.target.closest('.city-result');
      if (!btn) return;
      const p = (cityResults._hits || [])[parseInt(btn.getAttribute('data-i'), 10)];
      if (!p) return;
      if (reducedMotion) map.setView([p.lat, p.lon], 6); else map.flyTo([p.lat, p.lon], 6, { duration: 0.6 });
      const cm = L.circleMarker([p.lat, p.lon], { radius: 5, color: '#0c1820', weight: 2, fillColor: '#ffb224', fillOpacity: 1 }).addTo(locateLayer);
      cm.bindPopup('<strong>' + esc(p.n) + '</strong><br>' + esc(p.c || '') + (p.pop ? ' · population ' + A.fmtNum(p.pop) : '') + '<span class="popup-coord">' + fmtCoord(p.lat, p.lon) + '</span>').openPopup();
      setPending({ lat: p.lat, lng: p.lon }, 'City selected. Name it and save if you want a mark here.');
      cityInput.value = p.n + (p.c ? ', ' + p.c : '');
      cityResults.innerHTML = '';
    });

    /* ---------- Tile packs ---------- */
    const tileHost = view.querySelector('#tile-packs');
    const tileNote = view.querySelector('#tile-note');
    if (window.AEGIS_TILE_PACKS === undefined) { /* data file missing: treat as none */ }
    if (!packs.length) {
      tileHost.innerHTML = '';
      tileNote.innerHTML = 'No tile packs installed. The vector base map is shown. To add detailed offline tiles, put an XYZ folder under <span class="mono">data/maps</span> and run <span class="mono">tools/register_tiles.py</span>.';
    } else {
      map.createPane('tilePacks');
      map.getPane('tilePacks').style.zIndex = 450;
      map.getPane('tilePacks').style.pointerEvents = 'none';
      const active = A.store.get('tile-packs', {});
      const layers = {};
      const addPack = (p) => {
        if (layers[p.id]) return;
        const template = p.template || (p.path + '/{z}/{x}/{y}.png');
        const opts = { pane: 'tilePacks', attribution: p.attribution || p.name, maxZoom: p.maxZoom || 18, minZoom: p.minZoom || 0, maxNativeZoom: p.maxNativeZoom || undefined, crossOrigin: false };
        if (Array.isArray(p.bounds) && p.bounds.length === 2) opts.bounds = p.bounds;
        layers[p.id] = L.tileLayer(template, opts).addTo(map);
      };
      tileHost.innerHTML = packs.map((p) => '<label class="tile-pack"><input type="checkbox" data-pack="' + esc(p.id) + '"><span>' + esc(p.name) + '<small>' + esc(p.note || (p.path || '')) + '</small></span></label>').join('');
      packs.forEach((p) => { if (active[p.id]) addPack(p); });
      tileHost.querySelectorAll('input[data-pack]').forEach((cb) => {
        const id = cb.getAttribute('data-pack');
        cb.checked = !!active[id];
        cb.addEventListener('change', () => {
          active[id] = cb.checked;
          A.store.set('tile-packs', active);
          if (cb.checked) { const p = packs.find((x) => x.id === id); if (p) addPack(p); A.toast('Tile pack on'); }
          else if (layers[id]) { map.removeLayer(layers[id]); delete layers[id]; A.toast('Tile pack off'); }
        });
      });
      tileNote.textContent = 'Tile packs load from local folders. Empty tiles show the dark background.';
    }

    renderMarks();
    hideMapSvg();
    const onResize = () => { if (map) map.invalidateSize(); };
    window.addEventListener('resize', onResize);
    const t1 = setTimeout(() => { try { map.invalidateSize(); } catch (e) { /* ignore */ } }, 80);

    return () => {
      clearTimeout(t1);
      window.removeEventListener('resize', onResize);
      try { map.remove(); } catch (e) { /* ignore */ }
    };
  } });
})();
