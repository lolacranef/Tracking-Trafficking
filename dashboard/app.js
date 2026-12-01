(() => {
'use strict';
const { S, ACTORS, ZONES, LINES, POINTS, EVENTS, KPIS, PHOTOS, RESEARCH, BUILT } = window.SAHEL;
const ENT = window.ENTITIES || { nodes: [], edges: [] };
const U = window.UCDP, TOUR = window.TOUR, BORDERS = window.BORDERS || [];
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- months
const MONTHS = [...U.months]; if (!MONTHS.includes('2026-11')) MONTHS.push('2026-11');
const LAST_UCDP = U.months.length - 1;
const fmtYM = (ym, short) => new Date(ym + '-15T00:00:00Z').toLocaleDateString('en-GB', { month: short ? 'short' : 'long', year: 'numeric', timeZone: 'UTC' });
const dayOf = (ym) => `${ym}-28`;
const active = (f, d) => (!f.since || f.since <= d) && (!f.until || d < f.until);

// ---------------------------------------------------------------- state
const state = {
  layer: 'ESRI', L: '2024-11-11', R: '2026-11-01', swipe: false, ratio: 0.5, bw: false,
  mi: MONTHS.length - 1, step: 0,
  show: { activity: true, zones: true, tax: true, fuel: true, trade: true, bases: true, gold: true, photos: true, callouts: true, labels: true },
};
const ym = () => MONTHS[state.mi];

// ---------------------------------------------------------------- map + panes
const map = L.map('map', { zoomControl: true, minZoom: 3, maxZoom: 15, worldCopyJump: true, zoomSnap: 0.25, attributionControl: true });
map.attributionControl.setPrefix(false);
map.setView([14.5, -3.5], 5);
function pane(name, z, cls) { const p = map.createPane(name); p.style.zIndex = z; if (cls) p.classList.add(cls); return p; }
const paneL = pane('imgL', 210, 'img-pane');
const paneR = pane('imgR', 220, 'img-pane');
pane('borders', 300).style.pointerEvents = 'none';
pane('zones', 405); pane('lines', 420); pane('activity', 430);
pane('ref', 440).style.pointerEvents = 'none';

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
// Place names: our own labels (no third-party label tiles), styled to match the theme.
const COUNTRIES = [['Mali', -2.2, 17.6], ['Burkina Faso', -1.7, 12.0], ['Niger', 6.5, 16.8], ['Mauritania', -10.6, 19.6], ['Senegal', -14.6, 14.6], ['Guinea', -10.9, 10.6],
  ['Côte d’Ivoire', -5.6, 7.9], ['Ghana', -1.1, 7.6], ['Togo', 0.95, 8.4], ['Benin', 2.3, 9.4], ['Nigeria', 7.5, 10.2], ['Algeria', 1.5, 24.0]];
const CAPITALS = [['Bamako', -8.0, 12.64], ['Ouagadougou', -1.53, 12.37], ['Niamey', 2.11, 13.51], ['Dakar', -17.44, 14.69], ['Abidjan', -4.01, 5.36], ['Accra', -0.19, 5.6]];
const refLabels = L.layerGroup([
  ...COUNTRIES.map(([n, x, y]) => L.marker([y, x], { pane: 'ref', interactive: false, icon: L.divIcon({ className: 'lbl country', html: `<span>${esc(n)}</span>`, iconSize: [0, 0] }) })),
  ...CAPITALS.map(([n, x, y]) => L.marker([y, x], { pane: 'ref', interactive: false, icon: L.divIcon({ className: 'lbl capital', html: `<i></i>${esc(n)}`, iconSize: null, iconAnchor: [4, 4] }) })),
]);
const borders = L.layerGroup(BORDERS.map((ln) => L.polyline(ln.map(([x, y]) => [y, x]),
  { pane: 'borders', color: '#e8eefc', weight: 1, opacity: 0.45, dashArray: '4 4', interactive: false })));
let tL, tR;
function applyTone() {
  const c = map.getContainer(); c.classList.remove('tone-midnight', 'tone-natural', 'tone-mono'); c.classList.add(state.bw ? 'tone-mono' : 'tone-natural');
  if ($('bwToggle')) $('bwToggle').checked = state.bw;
}
function renderImagery() {
  if (tL) map.removeLayer(tL); if (tR) map.removeLayer(tR);
  tL = tile(state.layer, state.L, 'imgL').addTo(map);
  tR = tile(state.layer, state.R, 'imgR').addTo(map);
  $('dateL').value = state.L; $('dateR').value = state.R; syncImgUI();
  const dated = IMG[state.layer].dated;
  $('tbDates').classList.toggle('off', !dated);
  const on = state.swipe && dated;
  $('swipe').classList.toggle('hidden', !on);
  paneL.style.display = on ? '' : 'none';
  applyTone(); clip(); links();
  if (typeof detectEnabled === 'function' && $('detectBtn')) try { detectEnabled(); } catch (_) {}
}
function clip() {
  if (!(state.swipe && IMG[state.layer].dated)) { paneR.style.clip = ''; return; }
  const size = map.getSize(), nw = map.containerPointToLayerPoint([0, 0]), se = map.containerPointToLayerPoint(size);
  const x = map.containerPointToLayerPoint([size.x * state.ratio, 0]).x;
  paneL.style.clip = `rect(${nw.y}px, ${x}px, ${se.y}px, ${nw.x}px)`;
  paneR.style.clip = `rect(${nw.y}px, ${se.x}px, ${se.y}px, ${x}px)`;
  $('swipe').style.left = (state.ratio * 100) + '%';
}
map.on('move zoom resize', clip);
(() => {
  const el = $('swipe'); let drag = false;
  const set = (cx) => { const r = $('map').getBoundingClientRect(); state.ratio = Math.min(.98, Math.max(.02, (cx - r.left) / r.width)); clip(); };
  el.addEventListener('pointerdown', (e) => { drag = true; el.setPointerCapture(e.pointerId); e.preventDefault(); });
  el.addEventListener('pointermove', (e) => { if (drag) set(e.clientX); });
  el.addEventListener('pointerup', () => { drag = false; });
  el.addEventListener('keydown', (e) => { if (/Arrow(Left|Right)/.test(e.key)) { state.ratio = Math.min(.98, Math.max(.02, state.ratio + (e.key === 'ArrowLeft' ? -.03 : .03))); clip(); } });
})();

// contested-zone stripes
$('patterns').innerHTML = Object.keys(ACTORS).flatMap((a) => Object.keys(ACTORS).filter((b) => b !== a).map((b) =>
  `<pattern id="p-${a}-${b}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.5" height="7" fill="${ACTORS[a].color}"/><rect x="3.5" width="3.5" height="7" fill="${ACTORS[b].color}"/></pattern>`)).join('');

// ---------------------------------------------------------------- popups
function srcList(keys) { return (keys || []).map((k) => `<li><a href="${S[k].u}" target="_blank" rel="noopener">${esc(S[k].t)}</a></li>`).join(''); }
function popupHTML(f, extra) {
  const actors = (f.actors || (f.actor ? [f.actor] : [])).map((a) => `<span class="pp-actor"><i style="background:${ACTORS[a].color}"></i>${esc(ACTORS[a].name)}</span>`).join('');
  const when = [f.since && `since ${f.since}`, f.until && `until ${f.until}`].filter(Boolean).join(' · ');
  return `<div class="pp">${actors || '<span class="pp-actor">Trade &amp; trafficking</span>'}
    <h4>${esc(f.name)}</h4>
    <div class="meta">${extra ? `<span>${esc(extra)}</span>·` : ''}<span class="chip k-${f.kind}">${esc(f.kind)}</span>
      <span>Confidence <span class="conf ${f.conf}">${esc(f.conf)}</span></span>${when ? `<span>${esc(when)}</span>` : ''}</div>
    <p>${esc(f.note)}</p>${rqChips(f.rq)}<ul>${srcList(f.src)}</ul></div>`;
}
function rqChips(rqs) {
  if (!rqs || !rqs.length) return '';
  return `<div class="rqchips"><span>Informs</span>${rqs.map((r) => `<button class="rqchip" data-rq="${r}">${r}</button>`).join('')}</div>`;
}

// ---------------------------------------------------------------- assessed control: soft fill + crisp outline
const CELL = 0.25;
const zoneGroup = L.layerGroup().addTo(map), zoneLabels = L.layerGroup().addTo(map);
function inPoly(x, y, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
function inZone(z, x, y) { if (z.circle) { const [cx, cy, km] = z.circle; return Math.hypot((x - cx) * 111 * Math.cos(cy * Math.PI / 180), (y - cy) * 111) <= km; } return inPoly(x, y, z.poly); }
function bbox(z) {
  if (z.circle) { const [cx, cy, km] = z.circle, d = km / 111 + CELL, k = Math.cos(cy * Math.PI / 180); return [cx - d / k, cy - d, cx + d / k, cy + d]; }
  const xs = z.poly.map((p) => p[0]), ys = z.poly.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
const FILL = { control: 0.2, influence: 0.06, contested: 0.38 };
const hatch = (r, z) => { if (z.level === 'contested' && r._path) r._path.setAttribute('fill', `url(#p-${z.actors[0]}-${z.actors[1]})`); };
function renderZones() {
  zoneGroup.clearLayers(); zoneLabels.clearLayers();
  if (!state.show.zones) return;
  const d = dayOf(ym()), taken = new Set();
  for (const z of ZONES.filter((q) => active(q, d))) {
    const [w, s, e, n] = bbox(z), cells = [], mine = new Set();
    for (let x = Math.floor(w / CELL) * CELL; x < e; x += CELL) for (let y = Math.floor(s / CELL) * CELL; y < n; y += CELL) {
      const k = x.toFixed(2) + ',' + y.toFixed(2);
      if (!taken.has(k) && inZone(z, x + CELL / 2, y + CELL / 2)) { taken.add(k); mine.add(k); cells.push([x, y]); }
    }
    if (!cells.length) continue;
    const col = ACTORS[z.actors[0]].color, fla = z.actors[0] === 'FLA';
    const g = L.featureGroup();
    const fills = cells.map(([x, y]) => L.rectangle([[y, x], [y + CELL, x + CELL]], { pane: 'zones', stroke: false, fillColor: col, fillOpacity: FILL[z.level] }));
    fills.forEach((r) => { r.on('add', () => hatch(r, z)); g.addLayer(r); });
    // outline: cell edges not shared with another cell of the same zone
    const segs = [], has = (x, y) => mine.has(x.toFixed(2) + ',' + y.toFixed(2));
    for (const [x, y] of cells) {
      if (!has(x, y - CELL)) segs.push([[y, x], [y, x + CELL]]);
      if (!has(x, y + CELL)) segs.push([[y + CELL, x], [y + CELL, x + CELL]]);
      if (!has(x - CELL, y)) segs.push([[y, x], [y + CELL, x]]);
      if (!has(x + CELL, y)) segs.push([[y, x + CELL], [y + CELL, x + CELL]]);
    }
    g.addLayer(L.polyline(segs, { pane: 'zones', color: fla ? '#ffffff' : col, weight: z.level === 'influence' ? 1 : 1.4, opacity: z.level === 'influence' ? 0.55 : 0.8, dashArray: fla || z.level === 'influence' ? '4 3' : null, interactive: false }));
    g.bindPopup(popupHTML(z, z.level[0].toUpperCase() + z.level.slice(1)), { maxWidth: 330 });
    g.on('mouseover', () => fills.forEach((r) => { r.setStyle({ fillOpacity: Math.min(.7, FILL[z.level] + .18) }); hatch(r, z); }));
    g.on('mouseout', () => fills.forEach((r) => { r.setStyle({ fillOpacity: FILL[z.level] }); hatch(r, z); }));
    zoneGroup.addLayer(g);
    if (cells.length > 12 && !z.circle) {
      const cx = cells.reduce((a, c) => a + c[0], 0) / cells.length + CELL / 2, cy = cells.reduce((a, c) => a + c[1], 0) / cells.length + CELL / 2;
      zoneLabels.addLayer(L.marker([cy, cx], { interactive: false, icon: L.divIcon({ className: 'lbl zone zl', html: esc(z.name.split(' (')[0].split(':')[0]), iconSize: null }) }));
    }
  }
}

// ---------------------------------------------------------------- monthly activity (UCDP)
const AKEY = U.actors; // ['JNIM','ISSP','STATE','FLA']
const ACOL = { JNIM: ACTORS.JNIM.color, ISSP: ACTORS.ISSP.color, STATE: ACTORS.STATE.color, FLA: '#cfd4de' };
const OFF = { JNIM: [-0.11, 0.11], ISSP: [0.11, 0.11], STATE: [-0.11, -0.11], FLA: [0.11, -0.11] };
const byMonth = U.months.map(() => []); U.cells.forEach((c) => byMonth[c[1]].push(c));
const actGroup = L.layerGroup().addTo(map);
const rad = (n) => Math.min(15, 2.5 + 2.4 * Math.sqrt(n));
function renderActivity() {
  actGroup.clearLayers();
  if (!state.show.activity || state.mi > LAST_UCDP) return;
  for (const back of [1, 0]) {
    const i = state.mi - back; if (i < 0) continue;
    for (const [a, , cx, cy, n, dth, ru, nw] of byMonth[i]) {
      const k = AKEY[a], [ox, oy] = OFF[k], ll = [cy + oy, cx + ox], r = rad(n);
      if (back) { actGroup.addLayer(L.circleMarker(ll, { pane: 'activity', radius: r, stroke: false, fillColor: ACOL[k], fillOpacity: 0.16, interactive: false })); continue; }
      if (nw) actGroup.addLayer(L.circleMarker(ll, { pane: 'activity', radius: r + 3, color: '#fff', weight: 1.1, opacity: 0.85, fill: false, className: 'newground', interactive: false }));
      const m = L.circleMarker(ll, { pane: 'activity', radius: r, color: 'rgba(5,8,20,.85)', weight: 1, fillColor: ACOL[k], fillOpacity: 0.88 });
      m.bindPopup(`<div class="pp"><span class="pp-actor"><i style="background:${ACOL[k]}"></i>${esc(ACTORS[k].name)}</span>
        <h4>${esc(fmtYM(U.months[i]))}: ${n} recorded event${n > 1 ? 's' : ''}</h4>
        <div class="stat"><div><b>${n}</b><span>events</span></div><div><b>${dth}</b><span>deaths (best est.)</span></div><div><b>${nw ? 'Yes' : 'No'}</b><span>new ground</span></div></div>
        <div class="meta"><span class="chip k-records">records</span><span>0.5° cell centred ${cy.toFixed(2)}°N, ${Math.abs(cx).toFixed(2)}°${cx < 0 ? 'W' : 'E'}</span></div>
        <p>${nw ? `No ${esc(k === 'STATE' ? 'state' : k)} activity was recorded in this cell in the previous 12 months.` : 'Activity here continues from earlier months.'}${ru ? ' Russian forces are recorded alongside the army in ' + ru + ' event(s).' : ''}</p>
        <p class="fine">Activity is recorded violence (battles, remote violence, attacks on civilians), not control. Quiet areas can be firmly held.</p>
        <ul>${srcList(['ucdp'])}</ul></div>`, { maxWidth: 330 });
      actGroup.addLayer(m);
      if (ru) actGroup.addLayer(L.circleMarker(ll, { pane: 'activity', radius: 2.2, stroke: false, fillColor: '#fff', fillOpacity: 1, interactive: false }));
    }
  }
}

// ---------------------------------------------------------------- lines
const LINE_STYLE = {
  'fuel-block':   { color: '#ff7a4d', weight: 2, dashArray: '10 6', group: 'fuel' },
  'fuel-smuggle': { color: '#ff7a4d', weight: 2, dashArray: '2 8', lineCap: 'round', group: 'fuel', flow: true },
  cattle:         { color: '#7fd18b', weight: 2.2, dashArray: '1 8', lineCap: 'round', group: 'trade', flow: true },
  timber:         { color: '#c9a274', weight: 1.8, dashArray: '12 6', group: 'trade', flow: 'slow' },
  convoy:         { color: '#ffffff', weight: 1.6, dashArray: '6 5', group: 'trade' },
  'gold-export':  { color: '#f6e3a7', weight: 2.2, dashArray: '8 8', group: 'gold', flow: true },
};
function greatCircle([lon1, lat1], [lon2, lat2], n = 72) {
  const r = Math.PI / 180, v = (lo, la) => [Math.cos(la * r) * Math.cos(lo * r), Math.cos(la * r) * Math.sin(lo * r), Math.sin(la * r)];
  const a = v(lon1, lat1), b = v(lon2, lat2), om = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om), p = [s1 * a[0] + s2 * b[0], s1 * a[1] + s2 * b[1], s1 * a[2] + s2 * b[2]];
    out.push([Math.atan2(p[2], Math.hypot(p[0], p[1])) / r + Math.sin(Math.PI * t) * 3.2, Math.atan2(p[1], p[0]) / r]);
  }
  return out;
}
const lineGroups = { fuel: L.layerGroup().addTo(map), trade: L.layerGroup().addTo(map), gold: L.layerGroup().addTo(map) };
function renderLines() {
  Object.values(lineGroups).forEach((g) => g.clearLayers());
  const d = dayOf(ym());
  for (const f of LINES) {
    const st = LINE_STYLE[f.type]; if (!state.show[st.group]) continue;
    const historic = f.until && d >= f.until;
    if (!historic && !active(f, d)) continue;
    const ll = f.gc ? greatCircle(f.gc[0], f.gc[1]) : f.path.map(([x, y]) => [y, x]);
    const halo = L.polyline(ll, { pane: 'lines', color: st.color, opacity: f.type === 'gold-export' && !historic ? 0.1 : 0, weight: st.weight + 6, interactive: false });
    const line = L.polyline(ll, { pane: 'lines', ...st, opacity: historic ? 0.35 : 0.95, interactive: false, className: st.flow && !historic ? 'flow' + (st.flow === 'slow' ? ' slow' : '') : '' });
    const hit = L.polyline(ll, { pane: 'lines', color: '#000', opacity: 0, weight: 16 });
    hit.bindPopup(popupHTML(f, historic ? 'Historic route' : null), { maxWidth: 330 });
    hit.bindTooltip(esc(f.name + (historic ? ' (historic)' : '')), { sticky: true, className: 'lbl hover', direction: 'top', opacity: 1 });
    hit.on('mouseover', () => line.setStyle({ weight: st.weight + 1.5 })).on('mouseout', () => line.setStyle({ weight: st.weight }));
    lineGroups[st.group].addLayer(halo).addLayer(line).addLayer(hit);
    if (f.gc) lineGroups[st.group].addLayer(L.circleMarker(ll[ll.length - 1], { pane: 'lines', radius: 5, color: '#070c1e', weight: 2, fillColor: st.color, fillOpacity: historic ? .4 : 1 }).bindPopup(popupHTML(f), { maxWidth: 330 }));
  }
}

// ---------------------------------------------------------------- badge icons
const GLYPH = {
  'tax-gold': (c) => `<path d="M7.5 17h11l-2.3-5.5H9.8z" fill="${c}"/><path d="M10.6 11.3l.9-2.6h3l.9 2.6" fill="none" stroke="${c}" stroke-width="1.4"/>`,
  'tax-cattle': (c) => `<path d="M6.5 9c1.5 1.7 3 2.1 4.5 2.1h4c1.5 0 3-.4 4.5-2.1" stroke="${c}" fill="none" stroke-width="1.6" stroke-linecap="round"/><path d="M9.6 11h6.8v3.6a3.4 3.4 0 0 1-6.8 0z" fill="${c}"/>`,
  'tax-fuel': (c) => `<path d="M13 6.2c2.3 3 4 5.1 4 7.5a4 4 0 0 1-8 0c0-2.4 1.7-4.5 4-7.5z" fill="${c}"/>`,
  market: (c) => `<path d="M8 12.5h10V18H8z" fill="none" stroke="${c}" stroke-width="1.5"/><path d="M7 12.5l1.6-4h8.8l1.6 4" fill="none" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`,
  timber: (c) => `<path d="M13 6.2l4.3 5.6h-2.4l2.9 4.4H8.2l2.9-4.4H8.7z" fill="${c}"/><rect x="12.2" y="16.2" width="1.6" height="2.6" fill="${c}"/>`,
  refinery: (c) => `<path d="M7 18.5v-5.8l3.8 2.3v-2.3l3.8 2.3V8h3.4v10.5z" fill="${c}"/>`,
  base: (c) => `<path d="M13 6.3l5.2 1.9v4.2c0 3-2.2 5.3-5.2 6.2-3-.9-5.2-3.2-5.2-6.2V8.2z" fill="${c}"/>`,
  'base-out': (c) => `<path d="M13 6.3l5.2 1.9v4.2c0 3-2.2 5.3-5.2 6.2-3-.9-5.2-3.2-5.2-6.2V8.2z" fill="none" stroke="${c}" stroke-width="1.4"/><path d="M8.5 17.5l9-9" stroke="#fff" stroke-width="1.6"/>`,
  town: (c) => `<circle cx="13" cy="13" r="4.6" fill="none" stroke="${c}" stroke-width="1.7"/><circle cx="13" cy="13" r="1.7" fill="${c}"/>`,
  event: (c) => `<path d="M13 6l1.6 4.2 4.4-.8-2.9 3.6 2.9 3.6-4.4-.8L13 20l-1.6-4.2-4.4.8 2.9-3.6L7 9.4l4.4.8z" fill="${c}"/>`,
};
const RING = { 'tax-gold': '#f6d77a', 'tax-cattle': '#7fd18b', 'tax-fuel': '#ff7a4d', market: '#7fd18b', timber: '#c9a274', refinery: '#f6d77a' };
function badge(type, c, size = 26) {
  const ring = RING[type] || c;
  return `<svg width="${size}" height="${size}" viewBox="0 0 26 26"><circle cx="13" cy="13" r="11.5" fill="rgba(5,8,20,.88)" stroke="${ring}" stroke-width="1.6"/>${GLYPH[type](ring)}</svg>`;
}
const PT_GROUP = { 'tax-gold': 'tax', 'tax-cattle': 'tax', 'tax-fuel': 'tax', market: 'trade', timber: 'trade', refinery: 'bases', base: 'bases', town: 'bases', 'base-out': 'bases', event: 'bases' };
const ptGroup = L.layerGroup().addTo(map);
function renderPoints() {
  ptGroup.clearLayers(); const d = dayOf(ym());
  for (const f of POINTS) {
    if (!state.show[PT_GROUP[f.type]] || !active(f, d)) continue;
    const c = f.actor ? ACTORS[f.actor].color : '#f6d77a', ll = [f.at[1], f.at[0]], ring = RING[f.type] || c;
    if (f.r) ptGroup.addLayer(L.circle(ll, { radius: f.r * 1000, pane: 'lines', color: ring, weight: 1, opacity: 0.6, dashArray: '2 5', fillColor: ring, fillOpacity: 0.03 }).bindPopup(popupHTML(f), { maxWidth: 330 }));
    if (f.ring) continue;
    const small = ['base', 'town', 'base-out'].includes(f.type), plain = f.type === 'base' || f.type === 'town', sz = plain ? 12 : small ? 18 : 22;
    const html = plain ? `<span class="pdot${f.type === 'town' ? ' besieged' : ''}" style="--c:${c}"></span>` : badge(f.type, c, sz);
    const m = L.marker(ll, { icon: L.divIcon({ className: 'mk', html, iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2] }), riseOnHover: true, title: f.name });
    m.bindPopup(popupHTML(f), { maxWidth: 330 });
    m.bindTooltip(esc(f.name), { direction: 'right', offset: [12, 0], className: small ? 'lbl pt' : 'lbl hover', opacity: 1, permanent: small });
    ptGroup.addLayer(m);
  }
  declutter();
}

// ---------------------------------------------------------------- photos
const photoGroup = L.layerGroup().addTo(map);
const photoMarkers = {};
function photoPopup(p) {
  return `<div class="pp"><span class="pp-actor">Photograph · ${esc(p.date)}</span><h4>${esc(p.title)}</h4>
    <img src="photos/${p.key}.jpg" alt="${esc(p.title)}" data-lb="${p.key}">
    <p>${esc(p.cap)}</p><p class="fine">${esc(p.place)} · Photo: ${esc(p.by)} · <a href="${p.page}" target="_blank" rel="noopener">${esc(p.lic)}, Wikimedia Commons</a></p></div>`;
}
function renderPhotos() {
  photoGroup.clearLayers();
  if (!state.show.photos) return;
  for (const p of PHOTOS) {
    if (!p.at) continue;
    const m = L.marker([p.at[1], p.at[0]], { icon: L.divIcon({ className: '', html: `<div class="ph"><img src="photos/${p.key}.jpg" alt=""></div>`, iconSize: [28, 28], iconAnchor: [14, 14] }), title: p.title, zIndexOffset: 500 });
    m.bindPopup(photoPopup(p), { maxWidth: 330 });
    photoMarkers[p.key] = m; photoGroup.addLayer(m);
  }
}
function openLightbox(key) {
  const p = PHOTOS.find((x) => x.key === key); if (!p) return;
  $('lbImg').src = `photos/${p.key}.jpg`; $('lbImg').alt = p.title;
  $('lbCap').innerHTML = `<b>${esc(p.title)}</b>${esc(p.cap)}<br><span class="fine">${esc(p.place)} · ${esc(p.date)} · Photo: ${esc(p.by)} · <a href="${p.page}" target="_blank" rel="noopener">${esc(p.lic)}</a></span>`;
  $('lightbox').hidden = false;
}
document.addEventListener('click', (e) => { const im = e.target.closest('[data-lb]'); if (im) openLightbox(im.dataset.lb); });
$('lbClose').addEventListener('click', () => { $('lightbox').hidden = true; });
$('lightbox').addEventListener('click', (e) => { if (e.target.id === 'lightbox') $('lightbox').hidden = true; });
$('gallery').innerHTML = PHOTOS.map((p) => `<button data-photo="${p.key}"><img src="photos/${p.key}.jpg" alt="${esc(p.title)}" loading="lazy"><span>${esc(p.title)}<small>${esc(p.place)}</small></span></button>`).join('');
$('gallery').addEventListener('click', (e) => {
  const b = e.target.closest('[data-photo]'); if (!b) return;
  const p = PHOTOS.find((x) => x.key === b.dataset.photo);
  if (p.at && photoMarkers[p.key]) { map.flyTo([p.at[1], p.at[0]], Math.max(map.getZoom(), 7), { duration: 0.9 }); setTimeout(() => photoMarkers[p.key].openPopup(), 950); }
  else openLightbox(p.key);
});

// ---------------------------------------------------------------- declutter by zoom
function declutter() {
  const z = map.getZoom();
  document.querySelectorAll('.leaflet-tooltip.pt').forEach((t) => { t.style.display = z >= 7 ? '' : 'none'; });
  document.querySelectorAll('.zl').forEach((t) => { t.style.display = z >= 6.25 && z <= 8 ? '' : 'none'; });
  map.getPane('zones').style.opacity = z < 7 ? 1 : z < 9 ? 0.45 : 0.12;
  map.getPane('activity').style.opacity = z < 9 ? 1 : 0.35;
  map.getPane('lines').style.opacity = z < 10 ? 1 : 0.35;
  if (state.show.gold) (z <= 4.75 ? map.addLayer(lineGroups.gold) : map.removeLayer(lineGroups.gold));
  if (state.show.photos) (z >= 6 ? map.addLayer(photoGroup) : map.removeLayer(photoGroup));
  document.querySelectorAll('.lbl.country').forEach((t) => { t.style.display = z >= 3.75 && z <= 8 ? '' : 'none'; });
  document.querySelectorAll('.lbl.capital').forEach((t) => { t.style.display = z >= 4.5 ? '' : 'none'; });
  map.getPane('markerPane').style.display = z >= 4.5 ? '' : 'none';
}
map.on('zoomend', declutter);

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
    el.style.display = p.x > 40 && p.x < size.x - 40 && p.y > 130 && p.y < size.y - 150 ? '' : 'none';
    el.style.left = p.x + 'px'; el.style.top = (p.y + 5) + 'px';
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

// ---------------------------------------------------------------- month chart (also the scrubber)
const evByMonth = {}; EVENTS.forEach(([d, l]) => { (evByMonth[d.slice(0, 7)] = evByMonth[d.slice(0, 7)] || []).push(l); });
const SERIES = ['JNIM', 'STATE', 'ISSP', 'FLA'];
let chartGeom = null;
function drawChart() {
  const box = $('chart'), w = box.clientWidth, h = box.clientHeight, padL = 6, padR = 6, top = 10, plotH = 52, base = top + plotH;
  const n = MONTHS.length, x = (i) => padL + i * (w - padL - padR) / (n - 1);
  const max = Math.max(...SERIES.flatMap((k) => U.totals[k]));
  const y = (v) => base - (v / max) * plotH;
  let s = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">`;
  [0.5, 1].forEach((f) => { s += `<line class="grid" x1="${padL}" x2="${w - padR}" y1="${base - f * plotH}" y2="${base - f * plotH}"/>`; });
  s += `<text class="axis" x="${padL + 2}" y="${base - plotH - 2}">${max} events / month</text>`;
  const cw = (w - padL - padR) / (n - 1);
  s += `<rect class="sel" x="${x(state.mi) - cw / 2}" y="${top - 4}" width="${cw}" height="${plotH + 8}" rx="3"/>`;
  for (const k of SERIES) {
    const pts = U.totals[k].map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    s += `<polyline points="${pts}" fill="none" stroke="${ACOL[k]}" stroke-width="${k === 'FLA' ? 1.5 : 2}" stroke-linejoin="round" ${k === 'FLA' ? 'stroke-dasharray="3 3"' : ''} opacity="${state.show.activity ? 1 : .5}"/>`;
  }
  if (state.mi > LAST_UCDP) s += `<text class="axis" x="${x(state.mi) - 6}" y="${base - 6}" text-anchor="end">No UCDP data yet</text>`;
  s += `<line class="selline" x1="${x(state.mi)}" x2="${x(state.mi)}" y1="${top - 4}" y2="${base + 4}"/>`;
  MONTHS.forEach((m, i) => {
    if (evByMonth[m]) s += `<path class="flag" d="M${x(i)} ${top - 8} l3.5 3.5 -3.5 3.5 -3.5 -3.5z"/>`;
    const mo = +m.slice(5);
    s += `<line class="grid" x1="${x(i)}" x2="${x(i)}" y1="${base + 2}" y2="${base + (mo === 1 ? 10 : 5)}"/>`;
    if (cw > 14) s += `<text class="axis" x="${x(i)}" y="${base + 17}" text-anchor="middle" ${i === state.mi ? 'style="fill:#fff;font-weight:700"' : ''}>${'JFMAMJJASOND'[mo - 1]}</text>`;
    if (mo === 1 || i === 0) s += `<text class="yr" x="${x(i) - cw / 2 + 1}" y="${base + 29}">${m.slice(0, 4)}</text>`;
  });
  s += `<line class="hover" id="hoverLine" x1="-10" x2="-10" y1="${top - 4}" y2="${base + 4}"/></svg>`;
  box.innerHTML = s; chartGeom = { x, n, padL, padR, w };
}
function monthAt(clientX) { const r = $('chart').getBoundingClientRect(), g = chartGeom; return Math.max(0, Math.min(g.n - 1, Math.round((clientX - r.left - g.padL) / ((g.w - g.padL - g.padR) / (g.n - 1))))); }
(() => {
  const box = $('chart'); let tip = null;
  box.addEventListener('mousemove', (e) => {
    const i = monthAt(e.clientX), m = MONTHS[i], hl = $('hoverLine');
    if (hl) { hl.setAttribute('x1', chartGeom.x(i)); hl.setAttribute('x2', chartGeom.x(i)); }
    if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; box.appendChild(tip); }
    const vals = i <= LAST_UCDP ? SERIES.map((k) => `<span><i style="background:${ACOL[k]}"></i>${k === 'STATE' ? 'State' : k} ${U.totals[k][i]}</span>`).join(' &nbsp;') : 'No UCDP data yet';
    tip.innerHTML = `<b>${fmtYM(m)}</b>${vals}${evByMonth[m] ? `<em>◆ ${esc(evByMonth[m].join(' · '))}</em>` : ''}`;
    tip.style.left = Math.max(120, Math.min(chartGeom.w - 120, chartGeom.x(i))) + 'px';
  });
  box.addEventListener('mouseleave', () => { if (tip) { tip.remove(); tip = null; } const hl = $('hoverLine'); if (hl) { hl.setAttribute('x1', -10); hl.setAttribute('x2', -10); } });
  box.addEventListener('click', (e) => setMonth(monthAt(e.clientX)));
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { setMonth(state.mi - 1); e.preventDefault(); } if (e.key === 'ArrowRight') { setMonth(state.mi + 1); e.preventDefault(); } });
  window.addEventListener('resize', () => drawChart());
})();
function readout() {
  const i = state.mi;
  $('tbRead').innerHTML = i > LAST_UCDP ? '<span>UCDP monthly data runs to Oct 2026</span>' :
    SERIES.map((k) => `<span><i style="background:${ACOL[k]}"></i>${esc(ACTORS[k].name.split(' (')[0])} <b>${U.totals[k][i]}</b></span>`).join('') +
    `<span>New ground <b>${byMonth[i].filter((c) => c[7]).length}</b></span>`;
}
function setMonth(i) {
  state.mi = Math.max(0, Math.min(MONTHS.length - 1, typeof i === 'string' ? MONTHS.indexOf(i) : i));
  $('asOf').textContent = fmtYM(ym());
  $('mPrev').disabled = state.mi === 0; $('mNext').disabled = state.mi === MONTHS.length - 1;
  document.querySelectorAll('[data-time]').forEach((b) => b.classList.toggle('on', b.dataset.time === ym()));
  renderZones(); renderLines(); renderPoints(); renderActivity(); drawChart(); readout();
}
$('mPrev').addEventListener('click', () => setMonth(state.mi - 1));
$('mNext').addEventListener('click', () => setMonth(state.mi + 1));
let playing = null;
function stopPlay() { clearInterval(playing); playing = null; $('playBtn').textContent = 'Play'; }
function play() {
  if (playing) return stopPlay();
  if (state.mi >= LAST_UCDP) setMonth(0);
  $('playBtn').textContent = 'Pause';
  playing = setInterval(() => { if (state.mi >= LAST_UCDP) return stopPlay(); setMonth(state.mi + 1); }, 650);
}
$('playBtn').addEventListener('click', play);

// ---------------------------------------------------------------- toolbar
// ---------------------------------------------------------------- compact imagery control
const IMGNAME = { ESRI: 'High-res mosaic', HLS_S30: 'Sentinel-2', HLS_L30: 'Landsat 8/9', VIIRS: 'VIIRS true colour', BM: 'Night lights' };
const fmtD = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
function syncImgUI() {
  const dated = IMG[state.layer].dated;
  document.querySelectorAll('#layerList input').forEach((r) => { r.checked = r.value === state.layer; });
  $('imgName').textContent = IMGNAME[state.layer]; $('imgSw').className = 'tb-sw lsw sw-' + state.layer;
  $('dateChip').hidden = !dated; $('chipL').textContent = state.swipe ? fmtD(state.L) : ''; $('chipR').textContent = fmtD(state.R);
  $('dateChip').classList.toggle('single', !state.swipe);
  $('dateSec').hidden = !dated; $('swipeToggle').checked = state.swipe;
  $('detectBtn').hidden = !dated;
}
function showLayersTab(focusDates) { openTab('layers'); const el = focusDates ? $('dateSec') : $('layerList'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (focusDates) $('dateL').focus(); }
$('imgBtn').addEventListener('click', () => showLayersTab(false));
$('dateChip').addEventListener('click', () => showLayersTab(true));
$('layerList').addEventListener('change', (e) => {
  const was = IMG[state.layer].dated; state.layer = e.target.value;
  if (IMG[state.layer].dated && !was) state.swipe = true;   // dated imagery: start in compare mode
  renderImagery();
});
$('swipeToggle').addEventListener('change', (e) => { state.swipe = e.target.checked; renderImagery(); });
$('dateL').addEventListener('change', (e) => { state.L = e.target.value; renderImagery(); });
$('dateR').addEventListener('change', (e) => { state.R = e.target.value; renderImagery(); });
document.querySelectorAll('.date-pick button').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.side, t = new Date(state[k] + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + (+b.dataset.d));
  state[k] = t.toISOString().slice(0, 10); renderImagery();
}));
$('bwToggle').addEventListener('change', (e) => { state.bw = e.target.checked; applyTone(); });

// ---------------------------------------------------------------- sidebar
$('kpis').innerHTML = KPIS.map((k) => `<a class="kpi" href="${S[k.s].u}" target="_blank" rel="noopener" title="${esc(k.l)} (source)"><b>${esc(k.v)}</b><span>${esc(k.s_ || k.short)}</span></a>`).join('');
const lineSw = (t) => { const st = LINE_STYLE[t]; return `<svg width="26" height="8"><line x1="1" y1="4" x2="25" y2="4" stroke="${st.color}" stroke-width="2" stroke-dasharray="${st.dashArray || ''}" stroke-linecap="round"/></svg>`; };
const dot = (c, r = 5, ring) => `<svg width="14" height="14"><circle cx="7" cy="7" r="${r}" fill="${c}" ${ring ? 'stroke="#fff" stroke-width="1.2"' : ''}/></svg>`;
const ACTORLEG = Object.entries(ACTORS).map(([k, a]) => `<button class="lg-item actorbtn" data-org="${{ JNIM: 'aq', FLA: 'aq', ISSP: 'is', STATE: 'state' }[k]}" title="How this group is organised">${dot(a.color)}${esc(a.name.split(' (')[0])}</button>`).join('');
const CARDS = [
  { k: 'activity', name: 'Monthly activity', note: 'Clashes & attacks per 0.5° cell (UCDP)',
    leg: `${ACTORLEG}<span class="lg-item"><svg width="14" height="14"><circle cx="7" cy="7" r="5.5" fill="none" stroke="#fff" stroke-width="1.2"/></svg>New ground</span><span class="lg-item fine">Size = number of events · faint = last month</span>` },
  { k: 'zones', name: 'Assessed control', note: 'Analyst sketch, Nov 2026 · 0.25° grid',
    leg: `<span class="lg-item"><span class="sw lvl-control"></span>Control</span><span class="lg-item"><span class="sw lvl-influence"></span>Influence</span><span class="lg-item"><span class="sw lvl-contested"></span>Contested</span><span class="lg-item fine">Colour = group (see Monthly activity)</span>` },
  { k: 'tax', name: 'Taxation', note: 'Where JNIM taxes gold, cattle and fuel',
    leg: ['tax-gold', 'tax-cattle', 'tax-fuel'].map((t, i) => `<span class="lg-item">${badge(t, '#fff', 18)}${['Gold', 'Cattle', 'Fuel'][i]}</span>`).join('') + '<span class="lg-item fine">Dotted ring = approximate area</span>' },
  { k: 'fuel', name: 'Fuel corridors', note: 'Blockade axes and smuggling routes',
    leg: `<span class="lg-item">${lineSw('fuel-block')}Blockaded axis</span><span class="lg-item">${lineSw('fuel-smuggle')}Smuggling</span>` },
  { k: 'trade', name: 'Cattle, timber & markets', note: 'Trade routes and laundering markets',
    leg: `<span class="lg-item">${lineSw('cattle')}Cattle (inferred)</span><span class="lg-item">${lineSw('timber')}Rosewood</span><span class="lg-item">${lineSw('convoy')}Convoy route</span><span class="lg-item">${badge('market', '#fff', 18)}Market</span>` },
  { k: 'bases', name: 'State & Russian sites', note: 'Towns, bases, refinery, key events',
    leg: `<span class="lg-item">${dot(ACTORS.STATE.color, 4.5, true)}Held town / base</span><span class="lg-item">${badge('base-out', ACTORS.STATE.color, 18)}Abandoned 2026</span><span class="lg-item">${badge('refinery', '#fff', 18)}Refinery</span><span class="lg-item">${badge('event', '#fff', 18)}Event</span>` },
  { k: 'gold', name: 'Gold export routes', note: 'Customs records · visible when zoomed out', leg: `<span class="lg-item">${lineSw('gold-export')}Shipments (Sayari)</span>` },
  { k: 'photos', name: 'Photographs', note: 'Wikimedia Commons · when zoomed in', leg: '' },
  { k: 'labels', name: 'Borders & place names', note: '', leg: '' },
  { k: 'callouts', name: 'Tour callouts', note: '', leg: '' },
];
$('layerCards').innerHTML = CARDS.map((c) => `<div class="lcard${state.show[c.k] ? ' on' : ''}" data-card="${c.k}">
  <label class="lc-head"><span class="lc-txt"><b>${esc(c.name)}</b>${c.note ? `<small>${esc(c.note)}</small>` : ''}</span><span class="mini-switch"><input type="checkbox" data-k="${c.k}" ${state.show[c.k] ? 'checked' : ''}><i></i></span></label>
  ${c.leg ? `<div class="lc-leg">${c.leg}</div>` : ''}</div>`).join('');
$('layerCards').addEventListener('change', (e) => {
  const k = e.target.dataset.k; if (!k) return; state.show[k] = e.target.checked;
  e.target.closest('.lcard').classList.toggle('on', state.show[k]);
  if (k === 'labels') { [refLabels, borders].forEach((l) => (state.show.labels ? l.addTo(map) : map.removeLayer(l))); return; }
  if (k === 'callouts') return renderCallouts();
  if (k === 'photos') { renderPhotos(); return declutter(); }
  setMonth(state.mi);
});
$('sourceList').innerHTML = Object.values(S).map((s) => `<li><a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join('');
document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === t));
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + t.dataset.tab));
}));

// ---------------------------------------------------------------- tour
function fit(b) { map.fitBounds([[b[1], b[0]], [b[3], b[2]]], { paddingTopLeft: [20, 80], paddingBottomRight: [20, 170], animate: true, duration: 0.8 }); }
function goTo(i) {
  stopPlay();
  state.step = Math.max(0, Math.min(TOUR.length - 1, i));
  const s = TOUR[state.step];
  map.closePopup();
  state.layer = s.imagery; state.swipe = !!s.swipe; if (s.L) state.L = s.L; if (s.R) state.R = s.R; state.ratio = 0.5;
  renderImagery(); fit(s.bounds);
  callouts = s.callouts || []; renderCallouts();
  $('stepCount').textContent = `${String(state.step + 1).padStart(2, '0')} / ${String(TOUR.length).padStart(2, '0')}`;
  $('stepBody').innerHTML = `${rqChips(s.rq)}<h2>${esc(s.title)}</h2>${s.html}`;
  setMonth(s.month || '2026-10');
  $('prevStep').disabled = state.step === 0;
  $('nextStep').textContent = state.step === TOUR.length - 1 ? 'Start over' : 'Next';
  document.querySelectorAll('#stepDots button').forEach((b, k) => b.classList.toggle('on', k === state.step));
  history.replaceState(null, '', '#step-' + (state.step + 1));
  if (s.autoplay) setTimeout(play, 900);
}
$('stepDots').innerHTML = TOUR.map((s, k) => `<li><button aria-label="Step ${k + 1}: ${esc(s.title)}" title="${esc(s.title)}"></button></li>`).join('');
document.querySelectorAll('#stepDots button').forEach((b, k) => b.addEventListener('click', () => goTo(k)));
$('prevStep').addEventListener('click', () => goTo(state.step - 1));
$('nextStep').addEventListener('click', () => goTo(state.step === TOUR.length - 1 ? 0 : state.step + 1));
$('stepBody').addEventListener('click', (e) => {
  const t = e.target.closest('[data-time]'); if (t) { stopPlay(); setMonth(t.dataset.time); }
  if (e.target.closest('[data-play]')) play();
  const ph = e.target.closest('[data-photo]'); if (ph) openLightbox(ph.dataset.photo);
});

// ---------------------------------------------------------------- help
const help = $('help');
const openHelp = () => { help.hidden = false; $('helpGo').focus(); };
const closeHelp = () => { help.hidden = true; try { localStorage.setItem('sahel-help-seen', '2'); } catch (_) {} };
$('helpBtn').addEventListener('click', openHelp);
$('helpClose').addEventListener('click', closeHelp);
$('helpGo').addEventListener('click', () => { closeHelp(); goTo(0); });
help.addEventListener('click', (e) => { if (e.target === help) closeHelp(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (!help.hidden) closeHelp(); $('lightbox').hidden = true; $('orgModal').hidden = true; }
  if (e.target.matches('input, select, textarea, #chart')) return;
  if (e.key === 'ArrowRight' && e.altKey) goTo(state.step + 1);
  if (e.key === 'ArrowLeft' && e.altKey) goTo(state.step - 1);
});


// ---------------------------------------------------------------- research panel
const RQ = Object.fromEntries(RESEARCH.questions.map((q) => [q.id, q]));
$('leadQ').innerHTML = `<span class="kicker">Lead question</span>${esc(RESEARCH.lead)}`;
$('rqList').innerHTML = RESEARCH.questions.map((q) => `
  <article class="rq" id="rq-${q.id}">
    <header><span class="rqid">${q.id}</span><span class="status st-${q.status}">${esc(q.status_label)}</span></header>
    <h4>${esc(q.title)}</h4>
    <p class="rq-q">${esc(q.question)}</p>
    <details><summary>Findings (${q.findings.length}) · method · gaps</summary>
      <ul class="findings">${q.findings.map((f) => `<li><span class="chip k-${f.kind}">${f.kind}</span> <span class="conf ${f.conf}">${f.conf}</span><p>${esc(f.text)}</p></li>`).join('')}</ul>
      <p class="fine"><b>Method.</b> ${esc(q.method)}</p>
      <p class="fine"><b>Gaps.</b> ${esc(q.gaps.join(' '))}</p>
      <p class="fine"><b>Next.</b> ${esc(q.next.join(' '))}</p>
    </details>
    <div class="rq-actions"><button class="pill small" data-show-rq="${q.id}">Show on map</button><a class="pill small ghostpill" href="guide.html#${q.id.toLowerCase()}">In the guide</a></div>
  </article>`).join('');
function openTab(name) {
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x.dataset.tab === name));
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + name));
}
function showRQ(id) {
  const q = RQ[id], v = q.view; stopPlay(); map.closePopup();
  state.layer = v.imagery || 'ESRI'; state.swipe = !!v.swipe; if (v.L) state.L = v.L; if (v.R) state.R = v.R;
  renderImagery(); fit(v.bounds); setMonth(v.month || '2026-10');
  callouts = q.findings.flatMap((f) => f.ids).map((i) => [...POINTS, ...LINES].find((x) => x.id === i)).filter((x) => x && (x.at || x.path))
    .slice(0, 4).map((x) => ({ at: x.at || x.path[Math.floor(x.path.length / 2)], t: id + ' evidence', d: x.name }));
  renderCallouts();
}
document.addEventListener('click', (e) => {
  const c = e.target.closest('.rqchip'); if (c) { openTab('research'); const el = $('rq-' + c.dataset.rq); if (el) { el.querySelector('details').open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1400); } }
  const b = e.target.closest('[data-show-rq]'); if (b) showRQ(b.dataset.showRq);
});

// ---------------------------------------------------------------- who's who (organisation diagrams)
const ORGD = (window.ORG || { diagrams: [] }).diagrams;
$('orgBtns').innerHTML = ORGD.map((d) => `<button class="orgbtn org-${d.id}" data-org="${d.id}"><b>${esc(d.title)}</b><small>${esc(d.lede.split('.')[0])}.</small></button>`).join('');
function openOrg(id) { const d = ORGD.find((x) => x.id === id); if (!d || !window.renderOrg) return; $('orgBody').innerHTML = window.renderOrg(d, { S }) + `<p class="fine"><a href="guide.html#actors">Read the context in the research guide →</a></p>`; $('orgModal').hidden = false; }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-org]'); if (b) openOrg(b.dataset.org); });
$('orgClose').addEventListener('click', () => { $('orgModal').hidden = true; });
$('orgModal').addEventListener('click', (e) => { if (e.target.id === 'orgModal') $('orgModal').hidden = true; });

// ---------------------------------------------------------------- search
const INDEX = [
  ...ZONES.map((f) => ({ t: f.name, k: 'Zone', f, go: () => { const [w, so, e, n] = bbox(f); return [[so, w], [n, e]]; } })),
  ...POINTS.map((f) => ({ t: f.name, k: 'Place', f, go: () => [f.at[1], f.at[0]] })),
  ...LINES.filter((f) => f.path).map((f) => ({ t: f.name, k: 'Route', f, go: () => f.path.map(([x, y]) => [y, x]) })),
  ...PHOTOS.filter((p) => p.at).map((p) => ({ t: p.title + ' · ' + p.place, k: 'Photo', p, go: () => [p.at[1], p.at[0]] })),
  ...ENT.nodes.map((n) => ({ t: n.name, k: 'Company', n })),
  ...RESEARCH.questions.map((q) => ({ t: q.id + ' · ' + q.title, k: 'Question', q })),
];
function runSearch(q) {
  const box = $('results'); q = q.trim().toLowerCase();
  if (q.length < 2) { box.hidden = true; return; }
  const hits = INDEX.filter((x) => (x.t + ' ' + ((x.f && x.f.note) || (x.n && x.n.note) || '')).toLowerCase().includes(q)).slice(0, 9);
  box.innerHTML = hits.length ? hits.map((h, i) => `<button data-hit="${i}"><span>${esc(h.k)}</span>${esc(h.t)}</button>`).join('') : '<p class="fine">No matches.</p>';
  box.hidden = false; box._hits = hits;
}
$('search').addEventListener('input', (e) => runSearch(e.target.value));
$('search').addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = $('results').querySelector('button'); if (b) b.click(); } if (e.key === 'Escape') $('results').hidden = true; });
$('results').addEventListener('click', (e) => {
  const b = e.target.closest('[data-hit]'); if (!b) return; const h = $('results')._hits[+b.dataset.hit]; $('results').hidden = true;
  if (h.q) { openTab('research'); showRQ(h.q.id); return; }
  if (h.n) { location.href = 'flows.html?entity=' + encodeURIComponent(h.n.id); return; }
  const g = h.go(), html = h.p ? photoPopup(h.p) : popupHTML(h.f);
  const at = Array.isArray(g[0]) ? L.latLngBounds(g) : L.latLng(g);
  if (at.getCenter) map.fitBounds(at.pad(0.3), { paddingTopLeft: [20, 80], paddingBottomRight: [20, 170] }); else map.flyTo(at, Math.max(map.getZoom(), 7));
  setTimeout(() => L.popup({ maxWidth: 330 }).setLatLng(at.getCenter ? at.getCenter() : at).setContent(html).openOn(map), 700);
});
document.addEventListener('click', (e) => { if (!e.target.closest('.searchbox')) $('results').hidden = true; });

// ---------------------------------------------------------------- change detector (pixel comparison of the two dated images)
map.createPane('change').style.zIndex = 300;
let changeLayer = null, changeCache = null;
const WMS3857 = 'https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:3857&FORMAT=image/png';
function loadImg(url) { return new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = no; im.src = url; }); }
function detectEnabled() { const on = IMG[state.layer].dated && map.getZoom() >= 7.5; $('detectBtn').hidden = !IMG[state.layer].dated; $('detectBtn').disabled = !on; $('detectBtn').title = on ? 'Compare the Before and After images pixel by pixel' : 'Choose dated imagery (Sentinel-2 or Landsat) and zoom in to use'; }
map.on('zoomend', detectEnabled);
async function detectChange() {
  const c = IMG[state.layer]; if (!c.dated) return;
  const b = map.getBounds(), sw = L.CRS.EPSG3857.project(b.getSouthWest()), ne = L.CRS.EPSG3857.project(b.getNorthEast());
  const size = map.getSize(), k = Math.min(1, 900 / Math.max(size.x, size.y)), w = Math.round(size.x * k), h = Math.round(size.y * k);
  const url = (d) => `${WMS3857}&LAYERS=${c.id}&BBOX=${sw.x},${sw.y},${ne.x},${ne.y}&WIDTH=${w}&HEIGHT=${h}&TIME=${d}`;
  $('changeCard').hidden = false; $('changeBody').innerHTML = '<p class="fine">Fetching both images and comparing pixels…</p>';
  try {
    const [a, z] = await Promise.all([loadImg(url(state.L)), loadImg(url(state.R))]);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d');
    ctx.drawImage(a, 0, 0); const A = ctx.getImageData(0, 0, w, h).data; ctx.clearRect(0, 0, w, h); ctx.drawImage(z, 0, 0); const Z = ctx.getImageData(0, 0, w, h).data;
    changeCache = { A, Z, w, h, bounds: b, dates: [state.L, state.R] }; renderChange();
  } catch (_) { $('changeBody').innerHTML = '<p class="fine">Could not load imagery for this view. Try another date or zoom.</p>'; }
}
function renderChange() {
  if (!changeCache) return;
  const { A, Z, w, h, bounds, dates } = changeCache, thr = +$('changeThr').value;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d'), out = ctx.createImageData(w, h), O = out.data;
  let valid = 0, up = 0, down = 0;
  const lum = (D, i) => 0.299 * D[i] + 0.587 * D[i + 1] + 0.114 * D[i + 2];
  // radiometric normalisation: remove the scene-wide brightness shift (season, sun angle, haze)
  const diffs = [];
  for (let i = 0; i < A.length; i += 64) { if (A[i + 3] > 200 && Z[i + 3] > 200 && lum(A, i) > 8 && lum(Z, i) > 8) diffs.push(lum(Z, i) - lum(A, i)); }
  diffs.sort((x, y) => x - y); const shift = diffs.length ? diffs[diffs.length >> 1] : 0;
  for (let i = 0; i < A.length; i += 4) {
    if (A[i + 3] < 200 || Z[i + 3] < 200) continue;
    const la = lum(A, i), lz = lum(Z, i);
    if (la < 8 || lz < 8) continue;                                  // nodata / strip edges
    const cloud = (D) => D[i] > 215 && D[i + 1] > 215 && D[i + 2] > 215;
    if (cloud(A) || cloud(Z)) continue;                               // bright white = cloud
    valid++; const d = lz - la - shift;
    if (d > thr) { up++; O[i] = 143; O[i + 1] = 216; O[i + 2] = 245; O[i + 3] = Math.min(230, 90 + d * 3); }
    else if (d < -thr) { down++; O[i] = 255; O[i + 1] = 122; O[i + 2] = 77; O[i + 3] = Math.min(230, 90 - d * 3); }
  }
  ctx.putImageData(out, 0, 0);
  if (changeLayer) map.removeLayer(changeLayer);
  changeLayer = L.imageOverlay(cv.toDataURL(), bounds, { pane: 'change', opacity: 0.9 }).addTo(map);
  const pct = (n) => valid ? (100 * n / valid).toFixed(1) + '%' : '–';
  $('changeBody').innerHTML = `<p class="fine">${esc(dates[0])} → ${esc(dates[1])} · ${valid ? Math.round(100 * valid / (w * h)) : 0}% of pixels usable · brightness shift ${shift > 0 ? '+' : ''}${shift.toFixed(0)} removed</p>
    <div class="stat"><div><b>${pct(up)}</b><span>brighter</span></div><div><b>${pct(down)}</b><span>darker</span></div><div><b>${pct(valid - up - down)}</b><span>unchanged</span></div></div>`;
}
$('detectBtn').addEventListener('click', detectChange);
$('changeThr').addEventListener('input', renderChange);
$('changeClose').addEventListener('click', () => { $('changeCard').hidden = true; if (changeLayer) map.removeLayer(changeLayer); changeLayer = null; changeCache = null; });

// ---------------------------------------------------------------- shareable views
function viewHash() {
  const c = map.getCenter();
  return '#' + new URLSearchParams({ v: `${c.lat.toFixed(3)},${c.lng.toFixed(3)},${map.getZoom().toFixed(2)}`, m: ym(), img: state.layer, bw: state.bw ? 1 : 0, L: state.L, R: state.R, sw: state.swipe ? 1 : 0 }).toString();
}
$('shareBtn').addEventListener('click', () => {
  const url = location.href.split('#')[0] + viewHash();
  history.replaceState(null, '', viewHash());
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => { $('shareLbl').textContent = 'Copied'; }, () => { $('shareLbl').textContent = 'In address bar'; });
  setTimeout(() => { $('shareLbl').textContent = 'Share'; }, 1800);
});
function applyHash() {
  const h = new URLSearchParams(location.hash.slice(1)); if (!h.get('v')) return false;
  const [lat, lng, z] = h.get('v').split(',').map(Number);
  state.layer = IMG[h.get('img')] ? h.get('img') : state.layer; state.bw = h.get('bw') === '1'; state.L = h.get('L') || state.L; state.R = h.get('R') || state.R; state.swipe = h.get('sw') === '1';
  renderImagery(); map.setView([lat, lng], z); if (h.get('m')) setMonth(h.get('m'));
  return true;
}
if ($('built')) $('built').textContent = BUILT || '';

// ---------------------------------------------------------------- boot
refLabels.addTo(map); borders.addTo(map); renderPhotos();
const m = location.hash.match(/step-(\d+)/);
goTo(m ? +m[1] - 1 : 0);
const shared = applyHash();
detectEnabled(); map.on('moveend', detectEnabled);
let seen = false; try { seen = localStorage.getItem('sahel-help-seen') === '2'; } catch (_) {}
if (!seen && !m && !shared) openHelp();
})();
