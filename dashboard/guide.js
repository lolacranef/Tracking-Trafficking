(() => {
'use strict';
const { S, ACTORS, ZONES, LINES, POINTS, RESEARCH, BUILT } = window.SAHEL;
const F = window.FLOWS, U = window.UCDP, M = window.MIRROR;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RQ = Object.fromEntries(RESEARCH.questions.map((q) => [q.id, q]));
const ACOL = { JNIM: ACTORS.JNIM.color, ISSP: ACTORS.ISSP.color, STATE: ACTORS.STATE.color, FLA: '#cfd4de' };
const fmtYM = (ym) => new Date(ym + '-15T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const cite = (...k) => `<sup data-cite="${k.join(',')}"></sup>`;
$('gBuilt').textContent = new Date(BUILT + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// ---------------------------------------------------------------- cover
const KEY = [
  ['RQ5', 'Mali’s gold partners recorded billions more than Mali declared: the UAE recorded <b>$5.57bn</b> from Mali in 2022 against <b>$19m</b> declared.', 'comtrade'],
  ['RQ1', '<b>186</b> gold shipments from Mali and Burkina Faso went to one Ugandan refinery that Sayari links to a US-sanctioned network, and Uganda’s own import statistics independently show the same flow.', 'sayariThaba,comtrade'],
  ['RQ3', 'Fuel is JNIM’s revenue and its weapon: it taxes smuggled fuel and has blockaded southern Mali since September 2025, destroying <b>300+</b> tankers.', 'blockadeWiki,unodcFuelFull'],
  ['RQ3', 'JNIM moved south and west: its events in western Mali rose from <b>6</b> (2023) to <b>43</b> (2025).', 'ucdp'],
  ['RQ1', 'The state–Russia side leaves a physical trace: a new perimeter at the Yadran–SOROMA refinery site near Bamako airport, visible from space.', 'bbcRefinery'],
  ['RQ6', 'There is <b>no public on-chain trail</b>: none of the 52 OFAC entries for Sahel groups, Wagner or the gold network carries a crypto address.', 'ofacSDN'],
];
$('keyFindings').innerHTML = KEY.map(([rq, t, c]) => `<li><a class="rqtag" href="#${rq.toLowerCase()}">${rq}</a><span>${t}${cite(...c.split(','))}</span></li>`).join('');
$('leadQ').textContent = RESEARCH.lead;

// ---------------------------------------------------------------- RQ table
const strongest = (q) => q.findings.slice().sort((a, b) => ['high', 'medium', 'low'].indexOf(a.conf) - ['high', 'medium', 'low'].indexOf(b.conf))[0];
$('rqTable').innerHTML = `<table><thead><tr><th>#</th><th>Question</th><th>Method</th><th>Status</th></tr></thead><tbody>${RESEARCH.questions.map((q) => `
  <tr><td><a class="rqtag" href="#${q.id.toLowerCase()}">${q.id}</a></td><td><b>${esc(q.title)}</b><small>${esc(strongest(q).text)}</small></td><td>${esc(q.method.split(':')[0].split('.')[0])}</td><td><span class="status st-${q.status}">${esc(q.status_label)}</span></td></tr>`).join('')}</tbody></table>`;

// ---------------------------------------------------------------- per-RQ sections
const DORI = 'index.html#v=13.700,0.250,9.00&m=2026-10&img=HLS_S30&t=natural&L=2024-11-11&R=2026-11-01&sw=1';
const SENOU = 'index.html#v=12.540,-7.960,12.25&m=2026-10&img=HLS_S30&t=natural&L=2024-11-10&R=2026-11-07&sw=1';
const EXTRA = {
  RQ1: { layers: ['zones', 'tax', 'bases'], intro: `Gold is the baseline case: the best-studied commodity, and the one where both sides’ revenue is most visible. JNIM taxes artisanal miners where it governs${cite('jied', 'gitocJNIM')}; the juntas and their Russian partner are centralising the industry above ground${cite('bbcRefinery', 'biRefinery')}.`,
    fig: () => compare('../assets/satellite/senou-bamako_2024-11-10_hls-s30.jpg', '../assets/satellite/senou-bamako_2026-11-07_hls-s30.jpg', '10 Nov 2024', '7 Nov 2026',
      `<b>Figure 2.</b> Senou, Bamako: site of the Yadran–SOROMA refinery. Drag to compare. A new perimeter track appears north-west of the runway; the building itself is below 30 m resolution. <a href="${SENOU}">Open this comparison in the map →</a>`) },
  RQ2: { layers: ['lines', 'activity'], intro: `The causal question: if JNIM taking an area causes mining or logging to expand, it should show up as new bare ground after the takeover date, compared with places not yet taken. The guide builds the tools for that test without yet claiming a result.`,
    fig: () => compare('../assets/satellite/dori-sebba_2024-11-11_hls-s30.jpg', '../assets/satellite/dori-sebba_2026-11-01_hls-s30.jpg', '11 Nov 2024', '1 Nov 2026',
      `<b>Figure 3.</b> Dori–Sebba convoy route, Burkina Faso. Dark patches are dry-season burn scars whose footprint shifts between years. Human Rights Watch documented burned hamlets here at higher resolution${cite('hrw')}. <a href="${DORI}">Run the change detector on this view →</a>`) },
  RQ3: { layers: ['activity', 'lines', 'tax'], intro: `If gold is the baseline, the more original question is how JNIM earns from goods that are harder to see: herds, fuel and timber, and whether that revenue follows the group’s expansion toward the coast.`,
    fig: () => `<figure class="fig"><figcaption><b>Figure 4.</b> JNIM events by region and year (UCDP; 2026 = Jan–Oct). Growth is fastest in the west and the coastal south.${cite('ucdp')}</figcaption><div class="figbox">${regionBars()}</div></figure>` },
  RQ4: { layers: ['routes'], goods: ['money'], intro: `The franchise literature assumes money flows from al-Qaeda’s core down to affiliates. A transfer in the other direction would be a meaningful change.`,
    fig: () => chain([['Ransom paid to JNIM', 'documented', '~$50m (UN)'], ['JNIM finances its Mali offensive', 'documented', 'UN S/2026/651'], ['Share passed to AQIM, AQAP, core', 'reported', '“likely channelled”'], ['Commodity revenue in the same pipe', 'none', 'no evidence yet']],
      `<b>Figure 5.</b> The affiliate-to-core chain and the evidence for each link.${cite('unMT38', 'ransom')}`) },
  RQ5: { layers: ['routes'], goods: ['gold'], intro: `Customs records show individual shipments; mirror statistics show what is missing from them. If a country declares far less gold than its partners record receiving, the difference is gold that left undeclared.`,
    fig: () => `<figure class="fig"><figcaption><b>Figure 6.</b> Gold (HS 7108): what each country declared exporting (grey) vs what its partners recorded importing from it (gold), US$ bn. Hover for values.${cite('comtrade')}</figcaption><div class="figbox" id="figMirror"></div></figure>` },
  RQ6: { layers: ['routes'], goods: ['gold', 'money'], intro: `Public blockchains record every transfer, but not who made it, and they hold no IP addresses. Identities attach only at exchanges (with KYC, available to authorities under legal process), in sanctions designations that publish wallet addresses, and in seizure records. The question is where along the chain, if anywhere, Sahel revenue touches crypto.`,
    fig: () => chain([['Mine, herd, fuel stop', 'documented', 'cash, zakat, goods'], ['Local trader', 'documented', 'cash, mobile money'], ['Exporter', 'reported', 'banks, hawala'], ['Hub: Entebbe, Dubai, Istanbul', 'documented', 'customs records'], ['Settlement in stablecoins (USDT)', 'reported', 'DMCC–Tether pilot, 2026'], ['Exchange cash-out (KYC)', 'none', 'no Sahel case public']],
      `<b>Figure 7.</b> Where conversion to crypto could happen. Solid = documented for Sahel commodities; striped = reported in the wider trade; hollow = no public evidence.${cite('itiJNIM', 'dmccTether', 'ofacSDN')}`) },
};
const TITLES = { RQ1: '4.1', RQ2: '4.2', RQ3: '4.3', RQ4: '4.4', RQ5: '4.5', RQ6: '4.6' };
$('rqSections').innerHTML = RESEARCH.questions.map((q) => {
  const x = EXTRA[q.id], v = { ...q.view, layers: x.layers, goods: x.goods };
  return `<section id="${q.id.toLowerCase()}" class="rqsec" data-view='${JSON.stringify(v)}'>
    <p class="kicker">${TITLES[q.id]} · Findings</p>
    <h2><span class="rqid">${q.id}</span> ${esc(q.title)}</h2>
    <p class="qline">${esc(q.question)}</p>
    <div class="meta-row"><span class="status st-${q.status}">${esc(q.status_label)}</span><span class="method"><b>Method</b> ${esc(q.method)}</span></div>
    <p>${x.intro}</p>
    <h3>What the evidence shows</h3>
    <ul class="gfind">${q.findings.map((f) => `<li><span class="chip k-${f.kind}">${f.kind}</span><span class="conf ${f.conf}">${f.conf}</span><p>${esc(f.text)}${cite(...(f.src || []))}</p></li>`).join('')}</ul>
    ${x.fig()}
    <div class="gapsnext"><div><h4>Gaps</h4><ul>${q.gaps.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div><div><h4>Next</h4><ul>${q.next.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div></div>
  </section>`;
}).join('');
$('agendaList').innerHTML = RESEARCH.questions.flatMap((q) => q.next.map((n) => `<li><a class="rqtag" href="#${q.id.toLowerCase()}">${q.id}</a> ${esc(n)}</li>`)).join('');

// ---------------------------------------------------------------- figures
function compare(a, b, la, lb, cap) {
  return `<figure class="fig"><div class="cmp" style="--p:50%"><img src="${b}" alt="${esc(lb)}"><div class="cmp-a"><img src="${a}" alt="${esc(la)}"></div>
    <span class="cmp-l">${esc(la)}</span><span class="cmp-r">${esc(lb)}</span><input type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div><figcaption>${cap}</figcaption></figure>`;
}
document.addEventListener('input', (e) => { if (e.target.closest('.cmp')) e.target.closest('.cmp').style.setProperty('--p', e.target.value + '%'); });
function chain(steps, cap) {
  return `<figure class="fig"><div class="chain">${steps.map(([t, ev, n], i) => `<div class="link ev-${ev}"><b>${esc(t)}</b><small>${esc(n)}</small></div>${i < steps.length - 1 ? '<span class="arr">→</span>' : ''}`).join('')}</div><figcaption>${cap}</figcaption></figure>`;
}
function regionBars() {
  const reg = (x, y) => y < 11.5 ? 'Coastal south (below 11.5°N)' : x < -8 ? 'Western Mali (west of 8°W)' : x > 0.5 && y < 15 ? 'SW Niger & eastern Burkina' : y > 17 ? 'Far north (above 17°N)' : 'Central Sahel core';
  const years = ['2023', '2024', '2025', '2026'], agg = {};
  U.cells.forEach(([a, i, x, y, n]) => { if (U.actors[a] !== 'JNIM') return; const r = reg(x, y), yr = U.months[i].slice(0, 4); (agg[r] = agg[r] || {})[yr] = (agg[r][yr] || 0) + n; });
  const order = ['Central Sahel core', 'Coastal south (below 11.5°N)', 'SW Niger & eastern Burkina', 'Western Mali (west of 8°W)', 'Far north (above 17°N)'];
  const max = Math.max(...order.flatMap((r) => years.map((y) => (agg[r] || {})[y] || 0)));
  return `<div class="rbars">${order.map((r) => `<div class="rrow"><span>${r}</span><div class="rb">${years.map((y) => { const v = (agg[r] || {})[y] || 0; return `<i title="${y}: ${v} events" style="height:${Math.max(2, 46 * v / max)}px"><em>${v}</em></i>`; }).join('')}</div></div>`).join('')}
    <div class="rrow axis"><span></span><div class="rb">${years.map((y) => `<i class="lab">${y === '2026' ? '2026*' : y}</i>`).join('')}</div></div></div>`;
}
function activityChart() {
  const box = $('figActivity'), w = box.clientWidth || 600, h = 180, pad = 28, n = U.months.length;
  const ser = ['JNIM', 'STATE', 'ISSP', 'FLA'], max = Math.max(...ser.flatMap((k) => U.totals[k]));
  const x = (i) => pad + i * (w - pad - 10) / (n - 1), y = (v) => h - 22 - (v / max) * (h - 40);
  let s = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}">`;
  [0, 0.5, 1].forEach((f) => { s += `<line x1="${pad}" x2="${w - 10}" y1="${y(max * f)}" y2="${y(max * f)}" class="g"/><text x="${pad - 4}" y="${y(max * f) + 3}" text-anchor="end" class="ax">${Math.round(max * f)}</text>`; });
  ser.forEach((k) => { s += `<polyline points="${U.totals[k].map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${ACOL[k]}" stroke-width="2" ${k === 'FLA' ? 'stroke-dasharray="3 3"' : ''}/>`; });
  U.months.forEach((m, i) => { if (m.endsWith('-01')) s += `<text x="${x(i)}" y="${h - 6}" class="ax">${m.slice(0, 4)}</text>`; });
  s += `<line id="actHover" class="hv" x1="-9" x2="-9" y1="10" y2="${h - 22}"/></svg>`;
  box.innerHTML = s + `<div class="legend-inline">${ser.map((k) => `<span><i style="background:${ACOL[k]}"></i>${esc(ACTORS[k].name)}</span>`).join('')}</div><div class="tip" hidden></div>`;
  const svg = box.querySelector('svg'), tip = box.querySelector('.tip');
  svg.addEventListener('mousemove', (e) => {
    const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) * w / r.width - pad) / ((w - pad - 10) / (n - 1)))));
    const hv = svg.querySelector('#actHover'); hv.setAttribute('x1', x(i)); hv.setAttribute('x2', x(i));
    tip.hidden = false; tip.style.left = (x(i) * r.width / w) + 'px';
    tip.innerHTML = `<b>${fmtYM(U.months[i])}</b>${ser.map((k) => `<span><i style="background:${ACOL[k]}"></i>${k === 'STATE' ? 'State' : k} ${U.totals[k][i]}</span>`).join('')}`;
  });
  svg.addEventListener('mouseleave', () => { tip.hidden = true; });
}
function mirrorChart() {
  const box = $('figMirror'); if (!box || !M) return;
  const yrs = M.years, rs = Object.values(M.reporters).map((r) => {
    const by = Object.fromEntries(yrs.map((y) => [y, { d: 0, p: 0 }])); r.pairs.forEach((p) => { if (by[p.year]) { by[p.year].d += p.declared_exports_usd; by[p.year].p += p.partner_imports_usd; } }); return { name: r.name, by };
  });
  const max = Math.max(...rs.flatMap((r) => yrs.map((y) => Math.max(r.by[y].d, r.by[y].p)))), H = 120;
  box.innerHTML = `<div class="mgrid">${rs.map((r) => `<div><b>${esc(r.name)}</b><div class="mbars">${yrs.map((y) => {
    const d = r.by[y].d, p = r.by[y].p; return `<div class="yr" title="${y}: declared $${(d / 1e9).toFixed(2)}bn · partners recorded $${(p / 1e9).toFixed(2)}bn"><i class="d" style="height:${Math.max(1, H * d / max)}px"></i><i class="p" style="height:${Math.max(1, H * p / max)}px"></i><em>${String(y).slice(2)}</em></div>`; }).join('')}</div></div>`).join('')}</div>
    <p class="fine"><span class="lg" style="background:#9aa3b5"></span> declared exports · <span class="lg" style="background:#f6e3a7"></span> partner-recorded imports · shared scale, max $${(max / 1e9).toFixed(1)}bn · 2024 partner data incomplete. <a href="downloads/gold-mirror-statistics.csv" download>Download</a></p>`;
}

// ---------------------------------------------------------------- citations
function numberCitations() {
  const order = [];
  document.querySelectorAll('sup[data-cite]').forEach((s) => {
    const nums = s.dataset.cite.split(',').filter((k) => S[k] || F.S[k]).map((k) => { if (!order.includes(k)) order.push(k); return order.indexOf(k) + 1; });
    s.innerHTML = nums.length ? `[${nums.map((n) => `<a href="#ref-${n}">${n}</a>`).join(', ')}]` : '';
  });
  $('refs').innerHTML = order.map((k, i) => { const r = S[k] || F.S[k]; return `<li id="ref-${i + 1}"><a href="${r.u}" target="_blank" rel="noopener">${esc(r.t)}</a></li>`; }).join('');
}
$('howCite').innerHTML = `Crane-Flores, L. (${BUILT.slice(0, 4)}). <i>Sahel War Economies: a research guide to commodity flows, territorial control and conflict finance in the central Sahel</i>. Tracking Trafficking. https://lolacranef.github.io/Tracking-Trafficking/dashboard/guide.html (version ${esc(BUILT)}).`;

// ---------------------------------------------------------------- table of contents
const secs = [...document.querySelectorAll('.gtext section[id]')];
$('toc').innerHTML = secs.map((s) => `<li><a href="#${s.id}">${esc(s.querySelector('h2').textContent.trim())}</a></li>`).join('');

// ---------------------------------------------------------------- the map that follows the text
const map = L.map('gmap', { zoomControl: false, attributionControl: true, scrollWheelZoom: false, zoomSnap: 0.25 });
map.attributionControl.setPrefix(false);
const ip = map.createPane('img'); ip.style.zIndex = 210; ip.classList.add('img-pane');
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { pane: 'img', maxZoom: 15, attribution: 'Esri, Maxar · UCDP · NASA' }).addTo(map);
map.getContainer().classList.add('tone-midnight');
L.layerGroup((window.BORDERS || []).map((ln) => L.polyline(ln.map(([x, y]) => [y, x]), { color: '#e8eefc', weight: 1, opacity: .4, dashArray: '4 4', interactive: false }))).addTo(map);
map.setView([14.5, -3.5], 5);
const layer = L.layerGroup().addTo(map);
const CELL = 0.25, FILL = { control: .3, influence: .1, contested: .45 };
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const inZ = (z, x, y) => z.circle ? Math.hypot((x - z.circle[0]) * 111 * Math.cos(z.circle[1] * Math.PI / 180), (y - z.circle[1]) * 111) <= z.circle[2] : inPoly(x, y, z.poly);
const active = (f, d) => (!f.since || f.since <= d) && (!f.until || d < f.until);
function draw(v) {
  layer.clearLayers(); const d = (v.month || '2026-10') + '-28', L_ = v.layers || [];
  if (L_.includes('zones')) {
    const taken = new Set();
    ZONES.filter((z) => active(z, d)).forEach((z) => {
      const xs = z.poly ? z.poly.map((p) => p[0]) : [z.circle[0] - 2, z.circle[0] + 2], ys = z.poly ? z.poly.map((p) => p[1]) : [z.circle[1] - 2, z.circle[1] + 2];
      for (let x = Math.floor(Math.min(...xs) / CELL) * CELL; x < Math.max(...xs); x += CELL) for (let y = Math.floor(Math.min(...ys) / CELL) * CELL; y < Math.max(...ys); y += CELL) {
        const k = x.toFixed(2) + ',' + y.toFixed(2); if (taken.has(k) || !inZ(z, x + CELL / 2, y + CELL / 2)) continue; taken.add(k);
        layer.addLayer(L.rectangle([[y, x], [y + CELL, x + CELL]], { stroke: false, fillColor: ACTORS[z.actors[0]].color, fillOpacity: FILL[z.level], interactive: false }));
      }
    });
  }
  if (L_.includes('activity')) {
    const i = U.months.indexOf(v.month || U.months[U.months.length - 1]), off = { JNIM: [-.11, .11], ISSP: [.11, .11], STATE: [-.11, -.11], FLA: [.11, -.11] };
    U.cells.filter((c) => c[1] === i).forEach(([a, , x, y, n, , , nw]) => { const k = U.actors[a];
      if (nw) layer.addLayer(L.circleMarker([y + off[k][1], x + off[k][0]], { radius: Math.min(20, 3 + 3.1 * Math.sqrt(n)) + 4, color: '#fff', weight: 1.2, fill: false, interactive: false }));
      layer.addLayer(L.circleMarker([y + off[k][1], x + off[k][0]], { radius: Math.min(20, 3 + 3.1 * Math.sqrt(n)), color: '#070c1e', weight: 1.2, fillColor: ACOL[k], fillOpacity: .9, interactive: false })); });
  }
  if (L_.includes('lines')) LINES.filter((l) => l.path && active(l, d)).forEach((l) => layer.addLayer(L.polyline(l.path.map(([x, y]) => [y, x]), { color: { 'fuel-block': '#ff7a4d', 'fuel-smuggle': '#ff7a4d', cattle: '#7fd18b', timber: '#c9a274', convoy: '#fff' }[l.type] || '#fff', weight: 2.4, dashArray: '8 6', className: 'flow' }).bindTooltip(esc(l.name), { className: 'lbl hover', sticky: true })));
  const pts = POINTS.filter((p) => active(p, d) && !p.ring && ((L_.includes('tax') && /tax-|market/.test(p.type)) || (L_.includes('bases') && /base|town|refinery/.test(p.type))));
  pts.forEach((p) => layer.addLayer(L.circleMarker([p.at[1], p.at[0]], { radius: 5, color: '#fff', weight: 1.5, fillColor: p.actor ? ACTORS[p.actor].color : '#f6d77a', fillOpacity: 1 }).bindTooltip(esc(p.name), { className: 'lbl hover' })));
  if (L_.includes('routes')) F.ROUTES.filter((r) => !v.goods || v.goods.includes(r.c)).forEach((r) => {
    let ll = []; for (let i = 0; i < r.path.length - 1; i++) { const [a, b] = [r.path[i], r.path[i + 1]], n = 24; for (let t = 0; t <= n; t++) { const f = t / n, bow = Math.sin(Math.PI * f) * Math.min(8, Math.hypot(b[0] - a[0], b[1] - a[1]) * .12); ll.push([a[1] + (b[1] - a[1]) * f + bow, a[0] + (b[0] - a[0]) * f]); } }
    layer.addLayer(L.polyline(ll, { color: F.C[r.c].color, weight: r.weight * .8, dashArray: F.C[r.c].dash || '10 8', className: 'flow', opacity: .95 }).bindTooltip(`${esc(r.name)} · ${esc(r.stat)}`, { className: 'lbl hover', sticky: true }));
  });
  const b = v.bounds; map.flyToBounds([[b[1], b[0]], [b[3], b[2]]], { padding: [20, 20], duration: 1.1 });
  $('gmapCap').innerHTML = `${v.month ? `<b>${fmtYM(v.month)}</b> · ` : ''}${L_.map((x) => ({ zones: 'assessed control', activity: 'monthly events (UCDP)', lines: 'corridors', tax: 'taxation points', bases: 'state & Russian sites', routes: 'global routes' }[x])).join(' · ')}`;
  const c = map.getCenter();
  $('gmapOpen').href = v.layers && v.layers.includes('routes') ? 'flows.html' + (v.goods ? '?good=' + v.goods[0] : '') : `index.html#v=${((b[1] + b[3]) / 2).toFixed(3)},${((b[0] + b[2]) / 2).toFixed(3)},6.5&m=${v.month || '2026-10'}`;
}
let current = null;
const viewSecs = [...document.querySelectorAll('.gtext section[data-view]')];
function pickSection() {
  const mid = window.innerHeight * 0.4;
  const sec = viewSecs.find((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }) || viewSecs[0];
  if (sec === current) return;
  current = sec; draw(JSON.parse(sec.dataset.view));
  document.querySelectorAll('.toc a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + sec.id));
}
let ticking = false;
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; pickSection(); }); } }, { passive: true });
window.addEventListener('scroll', () => { const h = document.documentElement; $('progress').style.width = (100 * h.scrollTop / (h.scrollHeight - h.clientHeight)) + '%'; }, { passive: true });

if (window.ORG && window.renderOrg) $('orgFigs').innerHTML = window.ORG.diagrams.map((dg, i) => `<figure class="fig orgfig"><figcaption><b>Figure ${8 + i}.</b></figcaption>${window.renderOrg(dg, { S, cite: (keys) => cite(...keys) })}</figure>`).join('');
activityChart(); mirrorChart(); numberCitations();
window.addEventListener('resize', () => { activityChart(); });
pickSection();
// sections are built by script, so honour #anchors once they exist
if (location.hash && document.querySelector(location.hash)) setTimeout(() => document.querySelector(location.hash).scrollIntoView(), 60);
})();
