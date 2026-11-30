(() => {
'use strict';
const { S, C, H, ROUTES, MECH, ACT, LINKS, KPIS } = window.FLOWS;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const srcList = (keys) => (keys || []).filter((k) => S[k]).map((k) => `<li><a href="${S[k].u}" target="_blank" rel="noopener">${esc(S[k].t)}</a></li>`).join('');
const state = { c: null, route: null };

// ---------------------------------------------------------------- map
const map = L.map('map', { minZoom: 2, maxZoom: 9, worldCopyJump: true, zoomSnap: 0.25, attributionControl: true, zoomControl: true });
map.attributionControl.setPrefix(false);
const img = map.createPane('img'); img.style.zIndex = 210; img.classList.add('img-pane');
map.createPane('routes').style.zIndex = 420;
map.createPane('hubs').style.zIndex = 640;
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { pane: 'img', maxZoom: 9, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.getContainer().classList.add('tone-midnight');
const SCOPES = { world: [[-38, -90], [60, 125]], africa: [[-8, -28], [44, 60]], sahel: [[3, -20], [26, 18]] };
const PAD = { paddingTopLeft: [30, 70], paddingBottomRight: [30, 300] };
map.fitBounds(SCOPES.world, PAD);

// curved segments: great circle with a bow so flows read as flows, straight for short hops
function arc([lon1, lat1], [lon2, lat2]) {
  const r = Math.PI / 180, v = (lo, la) => [Math.cos(la * r) * Math.cos(lo * r), Math.cos(la * r) * Math.sin(lo * r), Math.sin(la * r)];
  const a = v(lon1, lat1), b = v(lon2, lat2), om = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const n = Math.max(8, Math.round(om / r)), bow = Math.min(9, (om / r) * 0.12), out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om), p = [s1 * a[0] + s2 * b[0], s1 * a[1] + s2 * b[1], s1 * a[2] + s2 * b[2]];
    out.push([Math.atan2(p[2], Math.hypot(p[0], p[1])) / r + Math.sin(Math.PI * t) * bow, Math.atan2(p[1], p[0]) / r]);
  }
  return out;
}
function routeLatLngs(path) { let pts = []; for (let i = 0; i < path.length - 1; i++) { const seg = arc(path[i], path[i + 1]); pts = pts.concat(i ? seg.slice(1) : seg); } return pts; }

const routeLayer = L.layerGroup().addTo(map), hubLayer = L.layerGroup().addTo(map);
const routeRefs = {};
function routePopup(r) {
  const c = C[r.c];
  return `<div class="pp"><span class="pp-actor"><i style="background:${c.color}"></i>${esc(c.name)}</span><h4>${esc(r.name)}</h4>
    <div class="stat1">${esc(r.stat)}</div>
    <div class="meta"><span class="chip k-${r.kind}">${esc(r.kind)}</span><span>Confidence <span class="conf ${r.conf}">${esc(r.conf)}</span></span></div>
    <p>${esc(r.note)}</p><ul>${srcList(r.src)}</ul></div>`;
}
function render() {
  routeLayer.clearLayers(); hubLayer.clearLayers();
  const used = new Map();
  for (const r of ROUTES) {
    const on = !state.c || state.c === r.c, c = C[r.c], ll = routeLatLngs(r.path), w = r.weight * 0.9;
    const dim = on ? 1 : 0.07;
    routeLayer.addLayer(L.polyline(ll, { pane: 'routes', color: c.color, weight: w + 8, opacity: 0.12 * dim, interactive: false }));
    const line = L.polyline(ll, { pane: 'routes', color: c.color, weight: w, opacity: 0.95 * dim, dashArray: c.dash || '10 8', lineCap: 'round', className: on ? (r.kind === 'inferred' ? 'flow slow' : 'flow') : '', interactive: false });
    routeLayer.addLayer(line);
    if (!on) continue;
    const hit = L.polyline(ll, { pane: 'routes', color: '#000', opacity: 0, weight: 16 });
    hit.bindPopup(routePopup(r), { maxWidth: 330 });
    hit.bindTooltip(`${esc(r.name)} · ${esc(r.stat)}`, { sticky: true, className: 'lbl hover', direction: 'top', opacity: 1 });
    hit.on('mouseover', () => line.setStyle({ weight: w + 2 })).on('mouseout', () => line.setStyle({ weight: w }));
    hit.on('click', () => { state.route = r.id; detail(); });
    routeLayer.addLayer(hit);
    routeRefs[r.id] = { hit, ll };
    const end = r.path[r.path.length - 1];
    routeLayer.addLayer(L.circleMarker([end[1], end[0]], { pane: 'routes', radius: 4 + w / 2, color: '#070c1e', weight: 2, fillColor: c.color, fillOpacity: 1, interactive: false }));
    r.path.forEach((h) => used.set(h[2], h));
  }
  for (const [name, [x, y]] of used) {
    hubLayer.addLayer(L.marker([y, x], { pane: 'hubs', interactive: false, icon: L.divIcon({ className: 'lbl capital hub', html: `<i></i>${esc(name)}`, iconSize: null, iconAnchor: [4, 4] }) }));
  }
  hubLabels();
}
function hubLabels() { const z = map.getZoom(); document.querySelectorAll('.lbl.hub').forEach((t) => { t.style.display = (state.c || z >= 3.25) ? '' : 'none'; }); }
map.on('zoomend', hubLabels);

// ---------------------------------------------------------------- sidebar
$('kpis').innerHTML = KPIS.map((k) => `<a class="kpi" href="${S[k.s].u}" target="_blank" rel="noopener" title="Source"><b>${esc(k.v)}</b><span>${esc(k.short)}</span></a>`).join('');
function swatch(c, w = 30) { return `<svg width="${w}" height="10"><line x1="2" y1="5" x2="${w - 2}" y2="5" stroke="${c.color}" stroke-width="3" stroke-dasharray="${c.dash || '10 8'}" stroke-linecap="round"/></svg>`; }
function list() {
  $('clist').innerHTML = Object.entries(C).map(([k, c]) => {
    const n = ROUTES.filter((r) => r.c === k).length, acts = [...new Set(LINKS.filter((l) => l[0] === k).map((l) => ACT[l[2]].name))];
    return `<li><button data-c="${k}" class="${state.c === k ? 'on' : ''}${state.c && state.c !== k ? ' off' : ''}">
      <span class="ico">${swatch(c)}</span><span class="cname">${esc(c.name)}<small>${n} route${n > 1 ? 's' : ''} · ${esc(acts.join(', '))}</small></span></button></li>`;
  }).join('');
}
$('clist').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; select(state.c === b.dataset.c ? null : b.dataset.c); });
$('showAll').addEventListener('click', () => select(null));
function select(c) { state.c = c; state.route = null; list(); render(); detail(); drawNet(); if (c) fitTo(ROUTES.filter((r) => r.c === c)); }
function fitTo(rs) { const ll = rs.flatMap((r) => r.path.map(([x, y]) => [y, x])); if (ll.length) map.fitBounds(L.latLngBounds(ll).pad(0.15), PAD); }
function detail() {
  const box = $('detail');
  if (!state.c) {
    box.innerHTML = `<div class="dcard"><b>Start with a good</b><p>Pick one above to isolate its routes on the map and its links to the groups below. Or click any route for its numbers and sources.</p>
      <p class="fine">Strongest evidence: customs records for gold and motorbikes (Sayari), UNODC for drugs and fuel, EIA for rosewood. Weakest: the cattle corridor and Russia’s payment channel, both inferred.</p></div>`;
    return;
  }
  const c = C[state.c], rs = ROUTES.filter((r) => r.c === state.c), ls = LINKS.filter((l) => l[0] === state.c);
  box.innerHTML = `<div class="dcard"><span class="pp-actor"><i style="background:${c.color}"></i>${esc(c.name)}</span>
    <h4>Routes</h4><ol class="rlist">${rs.map((r) => `<li><button data-r="${r.id}" class="${state.route === r.id ? 'on' : ''}"><b>${esc(r.name)}</b><small>${esc(r.stat)}</small></button></li>`).join('')}</ol>
    <h4>How it reaches the groups</h4><ul class="llist">${ls.map(([, m, a, conf, note]) => `<li><span class="dot" style="background:${ACT[a].color}"></span><div><b>${esc(ACT[a].name)}</b> · ${esc(MECH[m])} <span class="conf ${conf}">${conf}</span><small>${esc(note)}</small></div></li>`).join('')}</ul></div>`;
}
$('detail').addEventListener('click', (e) => {
  const b = e.target.closest('[data-r]'); if (!b) return;
  const r = ROUTES.find((x) => x.id === b.dataset.r); state.route = r.id; detail();
  fitTo([r]); setTimeout(() => { const ref = routeRefs[r.id]; if (ref) ref.hit.openPopup(ref.ll[Math.floor(ref.ll.length / 2)]); }, 500);
});

// ---------------------------------------------------------------- connections diagram
function drawNet() {
  const box = $('net'), w = box.clientWidth, h = box.clientHeight;
  const cols = { c: Object.keys(C), m: Object.keys(MECH), a: Object.keys(ACT) };
  const X = { c: 8, m: w * 0.42, a: w - 8 }, NW = { c: Math.min(200, w * 0.2), m: Math.min(210, w * 0.22), a: Math.min(190, w * 0.19) };
  const pos = {};
  for (const [k, ids] of Object.entries(cols)) {
    const top = 20, gap = (h - top) / ids.length;
    ids.forEach((id, i) => { pos[k + ':' + id] = { y: top + gap * i + gap / 2, x: k === 'c' ? X.c : k === 'a' ? X.a - NW.a : X.m - NW.m / 2, w: NW[k] }; });
  }
  const W = { high: 2.8, medium: 1.8, low: 1.1 };
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
  const curve = (x1, y1, x2, y2) => `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;
  LINKS.forEach(([c, m, a, conf, note, src], i) => {
    const pc = pos['c:' + c], pm = pos['m:' + m], pa = pos['a:' + a], col = C[c].color;
    const on = !state.c || state.c === c, op = on ? 0.85 : 0.06;
    const dash = conf === 'low' ? 'stroke-dasharray="3 4"' : '';
    s += `<g class="lk" data-i="${i}" data-a="${a}" data-c="${c}" style="opacity:${op}">
      <path d="${curve(pc.x + pc.w, pc.y, pm.x, pm.y)}" stroke="${col}" stroke-width="${W[conf]}" fill="none" ${dash}/>
      <path d="${curve(pm.x + pm.w, pm.y, pa.x, pa.y)}" stroke="${col}" stroke-width="${W[conf]}" fill="none" ${dash}/>
      <path d="${curve(pc.x + pc.w, pc.y, pm.x, pm.y)}" stroke="transparent" stroke-width="12" fill="none"/>
      <path d="${curve(pm.x + pm.w, pm.y, pa.x, pa.y)}" stroke="transparent" stroke-width="12" fill="none"/></g>`;
  });
  const node = (k, id, label, color) => {
    const p = pos[k + ':' + id], dim = state.c && k === 'c' && state.c !== id ? ' dim' : '';
    return `<g class="nd nd-${k}${dim}" data-k="${k}" data-id="${id}"><rect x="${p.x}" y="${p.y - 11}" width="${p.w}" height="22" rx="11"/>
      ${color ? `<circle cx="${p.x + 13}" cy="${p.y}" r="4.5" fill="${color}"/>` : ''}<text x="${p.x + (color ? 24 : 12)}" y="${p.y + 4}">${esc(label)}</text></g>`;
  };
  cols.c.forEach((id) => { s += node('c', id, C[id].name, C[id].color); });
  cols.m.forEach((id) => { s += node('m', id, MECH[id], null); });
  cols.a.forEach((id) => { s += node('a', id, ACT[id].name, ACT[id].color); });
  s += `<text class="colh" x="${X.c}" y="10">GOODS</text><text class="colh" x="${X.m - NW.m / 2}" y="10">MECHANISM</text><text class="colh" x="${X.a - NW.a}" y="10">WHO BENEFITS</text></svg>`;
  box.innerHTML = s;
}
(() => {
  const box = $('net'); let tip = null;
  const hide = () => { if (tip) { tip.remove(); tip = null; } box.querySelectorAll('.lk').forEach((g) => g.classList.remove('hl', 'fade')); };
  box.addEventListener('mousemove', (e) => {
    const g = e.target.closest('.lk'), n = e.target.closest('.nd');
    box.querySelectorAll('.lk').forEach((x) => x.classList.remove('hl', 'fade'));
    if (n && n.dataset.k !== 'm') {
      const key = n.dataset.k === 'a' ? 'a' : 'c';
      box.querySelectorAll('.lk').forEach((x) => x.classList.add(x.dataset[key] === n.dataset.id ? 'hl' : 'fade'));
    }
    if (!g) { if (tip) { tip.remove(); tip = null; } return; }
    g.classList.add('hl');
    const [c, m, a, conf, note, src] = LINKS[+g.dataset.i];
    if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip net-tip'; box.appendChild(tip); }
    tip.innerHTML = `<b>${esc(C[c].name)} → ${esc(MECH[m])} → ${esc(ACT[a].name)}</b><em>${esc(note)}</em><span class="fine">Confidence: ${conf} · ${esc(src.map((k) => S[k] ? S[k].t.split(',')[0] : k).join('; '))}</span>`;
    const r = box.getBoundingClientRect(); tip.style.left = Math.min(r.width - 170, Math.max(170, e.clientX - r.left)) + 'px'; tip.style.top = (e.clientY - r.top - 10) + 'px';
  });
  box.addEventListener('mouseleave', hide);
  box.addEventListener('click', (e) => { const n = e.target.closest('.nd-c'); if (n) select(state.c === n.dataset.id ? null : n.dataset.id); });
  window.addEventListener('resize', drawNet);
})();

// ---------------------------------------------------------------- toolbar
$('tone').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tone]'); if (!b) return;
  const el = map.getContainer(); el.classList.remove('tone-midnight', 'tone-mono', 'tone-natural'); el.classList.add('tone-' + b.dataset.tone);
  document.querySelectorAll('#tone button').forEach((x) => x.classList.toggle('on', x === b));
});
$('scope').addEventListener('click', (e) => {
  const b = e.target.closest('[data-scope]'); if (!b) return;
  map.fitBounds(SCOPES[b.dataset.scope], PAD);
  document.querySelectorAll('#scope button').forEach((x) => x.classList.toggle('on', x === b));
});

list(); render(); detail(); drawNet();
const q = new URLSearchParams(location.search).get('good'); if (q && C[q]) select(q);
})();
