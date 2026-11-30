(() => {
'use strict';
const { S, ACTORS, ZONES, LINES, POINTS, EVENTS, KPIS } = window.SAHEL;
const TOUR = window.TOUR;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- state
const state = {
  layer: 'ESRI', L: '2024-11-11', R: '2026-11-01', swipe: false, ratio: 0.5,
  ym: '2026-11', step: 0,
  show: { zones: true, tax: true, fuel: true, trade: true, bases: true, gold: true, callouts: true, labels: true },
};

// ---------------------------------------------------------------- map + panes
const map = L.map('map', { zoomControl: true, minZoom: 3, maxZoom: 15, worldCopyJump: true, zoomSnap: 0.25, attributionControl: true });
map.attributionControl.setPrefix(false);
map.setView([14.5, -3.5], 5); // initial frame; the tour re-frames immediately
function pane(name, z, cls) { const p = map.createPane(name); p.style.zIndex = z; if (cls) p.classList.add(cls); return p; }
const paneL = pane('imgL', 210, 'img-pane');
const paneR = pane('imgR', 220, 'img-pane');
pane('zones', 405); pane('lines', 420);
const pLabels = pane('ref', 430); pLabels.style.pointerEvents = 'none';

const GIBS = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/';
const IMG = {
  HLS_S30: { id: 'HLS_S30_Nadir_BRDF_Adjusted_Reflectance', set: 'GoogleMapsCompatible_Level12', ext: 'png', max: 12, dated: true, attr: 'NASA GIBS · HLS Sentinel-2' },
  HLS_L30: { id: 'HLS_L30_Nadir_BRDF_Adjusted_Reflectance', set: 'GoogleMapsCompatible_Level12', ext: 'png', max: 12, dated: true, attr: 'NASA GIBS · HLS Landsat' },
  VIIRS:   { id: 'VIIRS_SNPP_CorrectedReflectance_TrueColor', set: 'GoogleMapsCompatible_Level9', ext: 'jpeg', max: 9, dated: true, attr: 'NASA GIBS · VIIRS' },
  BM:      { id: 'VIIRS_Black_Marble', set: 'GoogleMapsCompatible_Level8', ext: 'png', max: 8, dated: false, fixed: '2016-01-01', attr: 'NASA Black Marble' },
  ESRI:    { esri: true, dated: false },
};
function tile(key, date, paneName) {
  const c = IMG[key];
  if (c.esri) return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { pane: paneName, maxZoom: 15, maxNativeZoom: 18, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics' });
  return L.tileLayer(`${GIBS}${c.id}/default/${c.dated ? date : c.fixed}/${c.set}/{z}/{y}/{x}.${c.ext}`,
    { pane: paneName, maxNativeZoom: c.max, maxZoom: 15, attribution: c.attr });
}
const refLabels = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
  { pane: 'ref', maxZoom: 15, maxNativeZoom: 13, opacity: 0.85 });
let tL, tR;
function renderImagery() {
  if (tL) map.removeLayer(tL); if (tR) map.removeLayer(tR);
  tL = tile(state.layer, state.L, 'imgL').addTo(map);
  tR = tile(state.layer, state.R, 'imgR').addTo(map);
  $('layer').value = state.layer; $('dateL').value = state.L; $('dateR').value = state.R;
  const dated = IMG[state.layer].dated;
  $('tbDates').classList.toggle('off', !dated);
  // An undated layer has nothing to compare, so the swipe is hidden.
  const swipeOn = state.swipe && dated;
  $('swipe').classList.toggle('hidden', !swipeOn);
  paneL.style.display = swipeOn ? '' : 'none';
  clip();
  links();
}
function clip() {
  const swipeOn = state.swipe && IMG[state.layer].dated;
  if (!swipeOn) { paneR.style.clip = ''; return; }
  const size = map.getSize();
  const nw = map.containerPointToLayerPoint([0, 0]);
  const se = map.containerPointToLayerPoint(size);
  const x = map.containerPointToLayerPoint([size.x * state.ratio, 0]).x;
  paneL.style.clip = `rect(${nw.y}px, ${x}px, ${se.y}px, ${nw.x}px)`;
  paneR.style.clip = `rect(${nw.y}px, ${se.x}px, ${se.y}px, ${x}px)`;
  $('swipe').style.left = (state.ratio * 100) + '%';
}
map.on('move zoom resize', clip);

// swipe dragging
(() => {
  const el = $('swipe'); let drag = false;
  const set = (clientX) => { const r = $('map').getBoundingClientRect(); state.ratio = Math.min(0.98, Math.max(0.02, (clientX - r.left) / r.width)); clip(); };
  el.addEventListener('pointerdown', (e) => { drag = true; el.setPointerCapture(e.pointerId); e.preventDefault(); });
  el.addEventListener('pointermove', (e) => { if (drag) set(e.clientX); });
  el.addEventListener('pointerup', () => { drag = false; });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { state.ratio = Math.min(.98, Math.max(.02, state.ratio + (e.key === 'ArrowLeft' ? -.03 : .03))); clip(); }
  });
})();

// ---------------------------------------------------------------- patterns for contested cells
(() => {
  const defs = $('patterns'); const keys = Object.keys(ACTORS); let html = '';
  for (const a of keys) for (const b of keys) if (a !== b) {
    html += `<pattern id="p-${a}-${b}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="4" height="8" fill="${ACTORS[a].color}"/><rect x="4" width="4" height="8" fill="${ACTORS[b].color}"/></pattern>`;
  }
  defs.innerHTML = html;
})();

// ---------------------------------------------------------------- time helpers
const active = (f, d) => (!f.since || f.since <= d) && (!f.until || d < f.until);
const dayOf = (ym) => `${ym}-28`;
const MONTHS = []; for (let y = 2019; y <= 2026; y++) for (let m = 1; m <= 12; m++) { const ym = `${y}-${String(m).padStart(2, '0')}`; if (ym <= '2026-11') MONTHS.push(ym); }
const fmtYM = (ym) => new Date(ym + '-15T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

// ---------------------------------------------------------------- popups
function popupHTML(f, extra) {
  const actors = (f.actors || (f.actor ? [f.actor] : [])).map((a) => `<span class="pp-actor"><i style="background:${ACTORS[a].color}"></i>${esc(ACTORS[a].name)}</span>`).join('');
  const when = [f.since && `since ${f.since}`, f.until && `until ${f.until}`].filter(Boolean).join(' · ');
  const src = (f.src || []).map((k) => `<li><a href="${S[k].u}" target="_blank" rel="noopener">${esc(S[k].t)}</a></li>`).join('');
  return `<div class="pp">${actors || '<span class="pp-actor">Trade & trafficking</span>'}
    <h4>${esc(f.name)}</h4>
    <div class="meta">${extra ? `<span>${esc(extra)}</span>·` : ''}<span class="chip k-${f.kind}">${esc(f.kind)}</span>
      <span>Confidence: <span class="conf ${f.conf}">${esc(f.conf)}</span></span>${when ? `<span>${esc(when)}</span>` : ''}</div>
    <p>${esc(f.note)}</p><ul>${src}</ul></div>`;
}

// ---------------------------------------------------------------- zones as a coarse grid
const CELL = 0.25, GAP = 0.018;
const zoneGroup = L.layerGroup().addTo(map);
const zoneLabels = L.layerGroup().addTo(map);
function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inZone(z, x, y) {
  if (z.circle) { const [cx, cy, km] = z.circle; const dx = (x - cx) * 111 * Math.cos(cy * Math.PI / 180), dy = (y - cy) * 111; return Math.hypot(dx, dy) <= km; }
  return inPoly(x, y, z.poly);
}
function bbox(z) {
  if (z.circle) { const [cx, cy, km] = z.circle; const d = km / 111 + CELL; return [cx - d / Math.cos(cy * Math.PI / 180), cy - d, cx + d / Math.cos(cy * Math.PI / 180), cy + d]; }
  const xs = z.poly.map((p) => p[0]), ys = z.poly.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
const LEVEL = { control: 0.58, influence: 0.22, contested: 0.7 };
// Leaflet rewrites the fill attribute on every setStyle, so re-apply the stripes.
const hatch = (r, z) => { if (z.level === 'contested' && r._path) r._path.setAttribute('fill', `url(#p-${z.actors[0]}-${z.actors[1]})`); };
function renderZones() {
  zoneGroup.clearLayers(); zoneLabels.clearLayers();
  if (!state.show.zones) return;
  const d = dayOf(state.ym);
  const zs = ZONES.filter((z) => active(z, d));
  const taken = new Set(); const cellsByZone = new Map();
  for (const z of zs) {
    const [w, s, e, n] = bbox(z); const cells = [];
    for (let x = Math.floor(w / CELL) * CELL; x < e; x += CELL) for (let y = Math.floor(s / CELL) * CELL; y < n; y += CELL) {
      const key = x.toFixed(2) + ',' + y.toFixed(2);
      if (taken.has(key)) continue;
      if (inZone(z, x + CELL / 2, y + CELL / 2)) { taken.add(key); cells.push([x, y]); }
    }
    cellsByZone.set(z, cells);
  }
  for (const [z, cells] of cellsByZone) {
    const c0 = ACTORS[z.actors[0]].color;
    const g = L.featureGroup();
    for (const [x, y] of cells) {
      const r = L.rectangle([[y + GAP, x + GAP], [y + CELL - GAP, x + CELL - GAP]], {
        pane: 'zones', stroke: z.actors[0] === 'FLA', color: '#fff', weight: 1, dashArray: '3 3', opacity: 0.6,
        fillColor: c0, fillOpacity: LEVEL[z.level], className: 'zone-cell',
      });
      r.on('add', () => hatch(r, z));
      g.addLayer(r);
    }
    g.bindPopup(popupHTML(z, z.level[0].toUpperCase() + z.level.slice(1)), { maxWidth: 320 });
    g.on('mouseover', () => g.eachLayer((l) => { l.setStyle({ fillOpacity: Math.min(0.85, LEVEL[z.level] + 0.2) }); hatch(l, z); }));
    g.on('mouseout', () => g.eachLayer((l) => { l.setStyle({ fillOpacity: LEVEL[z.level] }); hatch(l, z); }));
    zoneGroup.addLayer(g);
    if (cells.length > 12 && !z.circle) {
      const cx = cells.reduce((a, c) => a + c[0], 0) / cells.length + CELL / 2, cy = cells.reduce((a, c) => a + c[1], 0) / cells.length + CELL / 2;
      zoneLabels.addLayer(L.marker([cy, cx], { interactive: false, icon: L.divIcon({ className: 'lbl zone zl', html: esc(z.name.split(' (')[0].split(':')[0]), iconSize: null }) }));
    }
  }
}

// ---------------------------------------------------------------- lines
const LINE_STYLE = {
  'fuel-block':   { color: '#ff6b3d', weight: 3, dashArray: '8 6', group: 'fuel' },
  'fuel-smuggle': { color: '#ff6b3d', weight: 2, dashArray: '2 6', group: 'fuel' },
  cattle:         { color: '#7fd18b', weight: 2.5, dashArray: '1 6', lineCap: 'round', group: 'trade' },
  timber:         { color: '#c39a6b', weight: 2.5, dashArray: '12 5', group: 'trade' },
  convoy:         { color: '#ffffff', weight: 2.5, dashArray: '6 4', group: 'trade' },
  'gold-export':  { color: '#e9b949', weight: 2.5, group: 'gold' },
};
function greatCircle([lon1, lat1], [lon2, lat2], n = 64) {
  const r = Math.PI / 180, toV = (lo, la) => [Math.cos(la * r) * Math.cos(lo * r), Math.cos(la * r) * Math.sin(lo * r), Math.sin(la * r)];
  const a = toV(lon1, lat1), b = toV(lon2, lat2); const om = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om);
    const v = [s1 * a[0] + s2 * b[0], s1 * a[1] + s2 * b[1], s1 * a[2] + s2 * b[2]];
    // bow the arc a little so flows read as flows, not borders
    const lift = Math.sin(Math.PI * t) * 0.08;
    const la = Math.atan2(v[2], Math.hypot(v[0], v[1])) / r + lift * 40, lo = Math.atan2(v[1], v[0]) / r;
    out.push([la, lo]);
  }
  return out;
}
const lineGroups = { fuel: L.layerGroup().addTo(map), trade: L.layerGroup().addTo(map), gold: L.layerGroup().addTo(map) };
function renderLines() {
  Object.values(lineGroups).forEach((g) => g.clearLayers());
  const d = dayOf(state.ym);
  for (const f of LINES) {
    const st = LINE_STYLE[f.type]; if (!state.show[st.group] || !active(f, d)) continue;
    const latlngs = f.gc ? greatCircle(f.gc[0], f.gc[1]) : f.path.map(([x, y]) => [y, x]);
    const halo = L.polyline(latlngs, { pane: 'lines', color: '#000', opacity: 0.45, weight: st.weight + 3, interactive: false });
    const line = L.polyline(latlngs, { pane: 'lines', ...st, opacity: 0.95, interactive: false });
    const hit = L.polyline(latlngs, { pane: 'lines', color: '#000', opacity: 0, weight: 16 });
    hit.bindPopup(popupHTML(f), { maxWidth: 320 });
    hit.bindTooltip(esc(f.name), { sticky: true, className: 'lbl hover', direction: 'top', opacity: 1 });
    hit.on('mouseover', () => line.setStyle({ weight: st.weight + 1.5 })).on('mouseout', () => line.setStyle({ weight: st.weight }));
    lineGroups[st.group].addLayer(halo).addLayer(line).addLayer(hit);
    if (f.gc) lineGroups[st.group].addLayer(L.circleMarker(latlngs[latlngs.length - 1], { pane: 'lines', radius: 5, color: '#111', weight: 2, fillColor: st.color, fillOpacity: 1 }).bindPopup(popupHTML(f), { maxWidth: 320 }));
  }
}

// ---------------------------------------------------------------- points
const ICON = {
  'tax-gold': (c) => `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 15h12l-2.4-6H7.4z" fill="#e9b949" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.5 9 10 5h2l1.5 4" fill="none" stroke="#111" stroke-width="1.5"/></svg>`,
  'tax-cattle': () => `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 6c2 2 3 2 5 2h6c2 0 3 0 5-2" fill="none" stroke="#7fd18b" stroke-width="2.4" stroke-linecap="round"/><path d="M7 8h8v5a4 4 0 0 1-8 0z" fill="#7fd18b" stroke="#111" stroke-width="1.5"/></svg>`,
  'tax-fuel': () => `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 2c3 4 6 7 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3 1-6 2-9z" fill="#ff6b3d" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  market: () => `<svg width="22" height="22" viewBox="0 0 22 22"><rect x="3" y="7" width="16" height="11" rx="2" fill="#16181b" stroke="#7fd18b" stroke-width="2"/><path d="M3 9l2-5h12l2 5" fill="none" stroke="#7fd18b" stroke-width="2"/><circle cx="11" cy="13" r="2.2" fill="#7fd18b"/></svg>`,
  timber: () => `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 2l6 9h-3l4 6H4l4-6H5z" fill="#c39a6b" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/><rect x="10" y="17" width="2" height="3" fill="#c39a6b"/></svg>`,
  refinery: () => `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 19V10l5 3V10l5 3V5h4v14z" fill="#e9b949" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  base: (c) => `<svg width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="6.5" fill="${c}" stroke="#fff" stroke-width="2"/></svg>`,
  town: (c) => `<svg width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="6.5" fill="#fff" stroke="${c}" stroke-width="3"/><circle cx="9" cy="9" r="2" fill="${c}"/></svg>`,
  'base-out': (c) => `<svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="rgba(0,0,0,.55)" stroke="${c}" stroke-width="2" stroke-dasharray="3 2"/><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" stroke="#fff" stroke-width="2"/></svg>`,
  event: (c) => `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 1l2.4 6.2L20 6l-4.3 5 4.3 5-6.6-1.2L11 21l-2.4-6.2L2 16l4.3-5L2 6l6.6 1.2z" fill="#fff" stroke="#111"/><circle cx="11" cy="11" r="3.2" fill="${c}"/></svg>`,
};
const PT_GROUP = { 'tax-gold': 'tax', 'tax-cattle': 'tax', 'tax-fuel': 'tax', market: 'trade', timber: 'trade', refinery: 'bases', base: 'bases', town: 'bases', 'base-out': 'bases', event: 'bases' };
const RING = { 'tax-gold': '#e9b949', 'tax-cattle': '#7fd18b', 'tax-fuel': '#ff6b3d', market: '#7fd18b', timber: '#c39a6b', refinery: '#e9b949' };
const ptGroup = L.layerGroup().addTo(map);
function renderPoints() {
  ptGroup.clearLayers(); const d = dayOf(state.ym);
  for (const f of POINTS) {
    if (!state.show[PT_GROUP[f.type]] || !active(f, d)) continue;
    const c = f.actor ? ACTORS[f.actor].color : '#e9b949';
    const latlng = [f.at[1], f.at[0]];
    if (f.r) ptGroup.addLayer(L.circle(latlng, { radius: f.r * 1000, pane: 'lines', color: RING[f.type] || c, weight: 1.5, dashArray: '4 4', fillColor: RING[f.type] || c, fillOpacity: 0.08 }).bindPopup(popupHTML(f), { maxWidth: 320 }));
    if (f.ring) continue;
    const m = L.marker(latlng, { icon: L.divIcon({ className: 'mk', html: ICON[f.type](c), iconSize: [22, 22], iconAnchor: [11, 11] }), riseOnHover: true, keyboard: true, title: f.name });
    m.bindPopup(popupHTML(f), { maxWidth: 320 });
    const perm = f.type === 'base' || f.type === 'base-out' || f.type === 'town';
    m.bindTooltip(esc(f.name), { direction: 'right', offset: [10, 0], className: perm ? 'lbl pt' : 'lbl hover', opacity: 1, permanent: perm });
    ptGroup.addLayer(m);
  }
  labelZoom();
}
// Zoom-dependent declutter: labels appear as you zoom in; the control grid fades
// so it never hides the imagery you are inspecting; gold arcs only make sense zoomed out.
function labelZoom() {
  const z = map.getZoom();
  document.querySelectorAll('.leaflet-tooltip.pt').forEach((t) => { t.style.display = z >= 6.25 ? '' : 'none'; });
  document.querySelectorAll('.zl').forEach((t) => { t.style.display = z >= 5.75 && z <= 8 ? '' : 'none'; });
  map.getPane('lines').style.opacity = z < 10 ? 1 : 0.35;
  map.getPane('zones').style.opacity = z < 7 ? 1 : z < 9 ? 0.4 : 0.12;
  if (state.show.gold) (z <= 4.75 ? map.addLayer(lineGroups.gold) : map.removeLayer(lineGroups.gold));
}
map.on('zoomend', labelZoom);

// ---------------------------------------------------------------- callouts
let callouts = [];
function renderCallouts() {
  const box = $('callouts'); box.innerHTML = '';
  if (!state.show.callouts) return;
  for (const c of callouts) {
    const el = document.createElement('div'); el.className = 'callout';
    el.innerHTML = `<div class="bubble"><b>${esc(c.t)}</b>${esc(c.d)}</div><div class="stem"></div><div class="dot"></div>`;
    el._ll = L.latLng(c.at[1], c.at[0]); box.appendChild(el);
  }
  placeCallouts();
}
function placeCallouts() {
  const size = map.getSize();
  document.querySelectorAll('.callout').forEach((el) => {
    const p = map.latLngToContainerPoint(el._ll);
    const inView = p.x > 40 && p.x < size.x - 40 && p.y > 120 && p.y < size.y - 90;
    el.style.display = inView ? '' : 'none'; el.style.left = p.x + 'px'; el.style.top = (p.y + 6) + 'px';
  });
}
map.on('move zoom resize', placeCallouts);

// ---------------------------------------------------------------- deep links
function links() {
  const c = map.getCenter(), z = Math.round(map.getZoom()), b = map.getBounds(), d = IMG[state.layer].dated ? state.R : '2026-11-01';
  $('lkCop').href = `https://browser.dataspace.copernicus.eu/?zoom=${Math.max(z, 8)}&lat=${c.lat.toFixed(4)}&lng=${c.lng.toFixed(4)}&datasetId=S2_L2A_CDAS&fromTime=${d}T00:00:00.000Z&toTime=${d}T23:59:59.999Z`;
  $('lkWv').href = `https://worldview.earthdata.nasa.gov/?v=${b.getWest().toFixed(3)},${b.getSouth().toFixed(3)},${b.getEast().toFixed(3)},${b.getNorth().toFixed(3)}&l=HLS_S30_Nadir_BRDF_Adjusted_Reflectance,VIIRS_NOAA20_Thermal_Anomalies_375m_All,Reference_Labels_15m,VIIRS_SNPP_CorrectedReflectance_TrueColor&t=${d}`;
  $('lkFirms').href = `https://firms.modaps.eosdis.nasa.gov/map/#d:${d}..${d};@${c.lng.toFixed(3)},${c.lat.toFixed(3)},${Math.max(z, 6)}.0z`;
}
map.on('moveend', links);

// ---------------------------------------------------------------- timeline
const time = $('time');
time.max = MONTHS.length - 1;
function setYM(ym, fromSlider) {
  state.ym = ym; if (!fromSlider) time.value = MONTHS.indexOf(ym);
  $('asOf').textContent = fmtYM(ym);
  document.querySelectorAll('.ticks button').forEach((b) => b.classList.toggle('past', b.dataset.ym <= ym));
  renderZones(); renderLines(); renderPoints();
}
time.addEventListener('input', () => setYM(MONTHS[+time.value], true));
(() => {
  const ticks = $('ticks'); const n = MONTHS.length - 1;
  for (let y = 2019; y <= 2026; y++) { const s = document.createElement('span'); s.className = 'yr'; s.style.left = (MONTHS.indexOf(`${y}-01`) / n * 100) + '%'; s.textContent = y; ticks.appendChild(s); }
  for (const [date, label] of EVENTS) {
    const ym = date.slice(0, 7); const b = document.createElement('button');
    b.dataset.ym = ym; b.style.left = (MONTHS.indexOf(ym) / n * 100) + '%'; b.innerHTML = '<i></i>'; b.setAttribute('aria-label', `${label} (${date})`);
    b.addEventListener('mouseenter', () => { const t = document.createElement('div'); t.className = 'tick-tip'; t.textContent = `${date}: ${label}`; t.style.left = b.style.left; ticks.parentNode.appendChild(t); b._t = t; });
    b.addEventListener('mouseleave', () => b._t && b._t.remove());
    b.addEventListener('click', () => setYM(ym));
    ticks.appendChild(b);
  }
})();
let playing = null;
$('playBtn').addEventListener('click', () => {
  if (playing) { clearInterval(playing); playing = null; $('playBtn').textContent = '▶ Play'; return; }
  let i = MONTHS.indexOf('2023-01'); $('playBtn').textContent = '❚❚ Pause';
  playing = setInterval(() => { setYM(MONTHS[i]); if (++i >= MONTHS.length) { clearInterval(playing); playing = null; $('playBtn').textContent = '▶ Play'; } }, 260);
});

// ---------------------------------------------------------------- toolbar
$('layer').addEventListener('change', (e) => { state.layer = e.target.value; renderImagery(); });
$('dateL').addEventListener('change', (e) => { state.L = e.target.value; renderImagery(); });
$('dateR').addEventListener('change', (e) => { state.R = e.target.value; renderImagery(); });
document.querySelectorAll('.date-pick button').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.side; const t = new Date(state[k] + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + (+b.dataset.d));
  state[k] = t.toISOString().slice(0, 10); renderImagery();
}));
$('dim').addEventListener('input', (e) => document.documentElement.style.setProperty('--img-b', e.target.value / 100));

// ---------------------------------------------------------------- sidebar: kpis, toggles, legend, sources
$('kpis').innerHTML = KPIS.map((k) => `<div class="kpi"><b>${esc(k.v)}</b><span>${esc(k.l)}</span><a href="${S[k.s].u}" target="_blank" rel="noopener">Source ↗</a></div>`).join('');
const TOGGLES = [
  ['zones', 'Control & influence zones', 'grid'], ['tax', 'Where taxation happens', 'gold · cattle · fuel'],
  ['fuel', 'Fuel blockade & smuggling', 'corridors'], ['trade', 'Cattle, timber & convoy routes', 'corridors'],
  ['bases', 'Bases, towns & events', 'state · Russia'], ['gold', 'Gold export routes', 'customs records'],
  ['callouts', 'Tour callouts', ''], ['labels', 'Borders & place names', 'Esri'],
];
$('toggles').innerHTML = TOGGLES.map(([k, l, s]) => `<label class="toggle"><input type="checkbox" data-k="${k}" ${state.show[k] ? 'checked' : ''}>${esc(l)}<small>${esc(s)}</small></label>`).join('');
$('toggles').addEventListener('change', (e) => {
  const k = e.target.dataset.k; state.show[k] = e.target.checked;
  if (k === 'labels') { state.show.labels ? refLabels.addTo(map) : map.removeLayer(refLabels); return; }
  if (k === 'callouts') { renderCallouts(); return; }
  renderZones(); renderLines(); renderPoints();
});
$('legendActors').innerHTML = Object.entries(ACTORS).map(([k, a]) =>
  `<li><span class="sw" style="background:${a.color};${k === 'FLA' ? 'outline:1px dashed #fff;outline-offset:-3px' : ''}"></span>${esc(a.name)}</li>`).join('');
const MARKS = [
  ['tax-gold', 'Gold taxed (zakat on miners)'], ['tax-cattle', 'Cattle taken as zakat'], ['tax-fuel', 'Fuel interdiction / smuggling'],
  ['market', 'Laundering market'], ['timber', 'Rosewood (kosso) source'], ['refinery', 'Refinery / state gold'],
  ['base', 'State-held base or town'], ['town', 'Besieged state town'], ['base-out', 'Post abandoned (2026)'], ['event', 'Key event'],
];
$('legendMarks').innerHTML = MARKS.map(([t, l]) => `<li><span class="ico">${ICON[t](ACTORS.STATE.color)}</span>${esc(l)}</li>`).join('') +
  Object.entries({ 'fuel-block': 'Fuel axis under blockade', cattle: 'Cattle corridor (inferred)', timber: 'Rosewood export route', convoy: 'Convoy route', 'gold-export': 'Gold export, customs records (zoom out)' })
    .map(([t, l]) => { const s = LINE_STYLE[t]; return `<li><span class="ico"><svg width="22" height="8"><line x1="1" y1="4" x2="21" y2="4" stroke="${s.color}" stroke-width="${s.weight}" stroke-dasharray="${s.dashArray || ''}" stroke-linecap="${s.lineCap || 'butt'}"/></svg></span>${esc(l)}</li>`; }).join('');
$('sourceList').innerHTML = Object.values(S).map((s) => `<li><a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join('');

document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === t));
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + t.dataset.tab));
}));

// ---------------------------------------------------------------- tour
function fit(b) {
  map.fitBounds([[b[1], b[0]], [b[3], b[2]]], { paddingTopLeft: [20, 70], paddingBottomRight: [20, 100], animate: true, duration: 0.8 });
}
function goTo(i) {
  state.step = Math.max(0, Math.min(TOUR.length - 1, i));
  const s = TOUR[state.step];
  map.closePopup();
  state.layer = s.imagery; state.swipe = !!s.swipe; if (s.L) state.L = s.L; if (s.R) state.R = s.R; state.ratio = 0.5;
  renderImagery(); fit(s.bounds); setYM(s.asOf);
  callouts = s.callouts || []; renderCallouts();
  $('stepCount').textContent = `Step ${state.step + 1} of ${TOUR.length}`;
  $('stepBody').innerHTML = `<h2>${esc(s.title)}</h2>${s.html}`;
  $('prevStep').disabled = state.step === 0;
  $('nextStep').textContent = state.step === TOUR.length - 1 ? 'Back to start' : 'Next →';
  document.querySelectorAll('#stepDots button').forEach((b, k) => b.classList.toggle('on', k === state.step));
  history.replaceState(null, '', '#step-' + (state.step + 1));
}
$('stepDots').innerHTML = TOUR.map((s, k) => `<li><button aria-label="Step ${k + 1}: ${esc(s.title)}" title="${esc(s.title)}"></button></li>`).join('');
document.querySelectorAll('#stepDots button').forEach((b, k) => b.addEventListener('click', () => goTo(k)));
$('prevStep').addEventListener('click', () => goTo(state.step - 1));
$('nextStep').addEventListener('click', () => goTo(state.step === TOUR.length - 1 ? 0 : state.step + 1));
$('stepBody').addEventListener('click', (e) => { const b = e.target.closest('[data-time]'); if (b) setYM(b.dataset.time); });

// ---------------------------------------------------------------- help modal
const help = $('help');
const openHelp = () => { help.hidden = false; $('helpGo').focus(); };
const closeHelp = () => { help.hidden = true; try { localStorage.setItem('sahel-help-seen', '1'); } catch (_) {} };
$('helpBtn').addEventListener('click', openHelp);
$('helpClose').addEventListener('click', closeHelp);
$('helpGo').addEventListener('click', () => { closeHelp(); goTo(0); });
help.addEventListener('click', (e) => { if (e.target === help) closeHelp(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !help.hidden) closeHelp();
  if (e.target.matches('input, select, textarea')) return;
  if (e.key === 'ArrowRight' && e.altKey) goTo(state.step + 1);
  if (e.key === 'ArrowLeft' && e.altKey) goTo(state.step - 1);
});

// ---------------------------------------------------------------- boot
refLabels.addTo(map);
const m = location.hash.match(/step-(\d+)/);
goTo(m ? +m[1] - 1 : 0);
let seen = false; try { seen = !!localStorage.getItem('sahel-help-seen'); } catch (_) {}
if (!seen && !m) openHelp();
})();
