// Motion layer: hero flow map, count-up numbers, the animated "how it changed" story chart,
// the animated gold-gap chart, and reveal-on-scroll. Honours prefers-reduced-motion.
(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const { S, ACTORS, TIMELINE = [] } = window.SAHEL;
const F = window.FLOWS, U = window.UCDP, MIR = window.MIRROR;
const SKEYS = Object.keys(S);
const cite = (keys) => keys.filter((k) => S[k]).map((k) => `<a class="cite" href="#s-${k}" title="${esc(S[k].t)}">${SKEYS.indexOf(k) + 1}</a>`).join('');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ym = (m) => { const [y, mo] = m.split('-'); return `${MON[+mo - 1]} ${y}`; };
const onView = (el, fn, opts) => { if (!el) return; const io = new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting, e)), opts || { threshold: 0.25 }); io.observe(el); return io; };

// ---------------------------------------------------------------- hero: dot-matrix world with moving flows
function heroViz() {
  const box = $('heroViz'); if (!box || !window.LANDDOTS || !F) return;
  const W = 1000, H = 640, x0 = -52, x1 = 80, y0 = -10, y1 = 54;
  const P = (lon, lat) => [((lon - x0) / (x1 - x0)) * W, ((y1 - lat) / (y1 - y0)) * H];
  const sahel = (lon, lat) => lon > -12.5 && lon < 4.8 && lat > 9 && lat < 21.5;
  let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
    <radialGradient id="hvGlow"><stop offset="0" stop-color="#8fd8f5" stop-opacity=".55"/><stop offset="1" stop-color="#8fd8f5" stop-opacity="0"/></radialGradient></defs>`;
  const [gx, gy] = P(-4, 15); s += `<circle cx="${gx}" cy="${gy}" r="150" fill="url(#hvGlow)" opacity=".35"/>`;
  s += '<g class="hv-dots">' + window.LANDDOTS.map(([lon, lat]) => { const [x, y] = P(lon, lat); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${sahel(lon, lat) ? 2.3 : 1.7}" class="${sahel(lon, lat) ? 'hs' : ''}"/>`; }).join('') + '</g>';
  const routes = F.ROUTES.filter((r) => r.path.length > 1);
  let paths = '', parts = '';
  routes.forEach((r, i) => {
    const pts = r.path.map(([lon, lat]) => P(lon, lat));
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let k = 1; k < pts.length; k++) {
      const [ax, ay] = pts[k - 1], [bx, by] = pts[k], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
      const cx = (ax + bx) / 2 - (dy / len) * len * 0.2, cy = (ay + by) / 2 + (dx / len) * len * 0.2 * (dx < 0 ? -1 : 1) - len * 0.08;
      d += ` Q${cx.toFixed(1)},${cy.toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`;
    }
    const col = (F.C[r.c] || {}).color || '#fff', dur = (5 + (i % 5) * 1.3).toFixed(1);
    paths += `<path d="${d}" stroke="${col}" class="hv-route" style="--d:${i * 70}ms"/>`;
    if (!REDUCED) for (let k = 0; k < 2; k++) parts += `<circle r="${r.c === 'gold' ? 2.8 : 2.2}" fill="${col}" class="hv-p"><animateMotion dur="${dur}s" repeatCount="indefinite" begin="${(-(k * dur) / 2 - i * 0.37).toFixed(2)}s" path="${d}"/></circle>`;
  });
  s += `<g class="hv-routes">${paths}</g><g>${parts}</g>`;
  const HUBS = ['bamako', 'ouaga', 'niamey', 'dubai', 'entebbe', 'istanbul', 'mumbai', 'germany', 'lagos', 'accra', 'dakar', 'tripoli'];
  HUBS.forEach((h, i) => { const v = F.H[h]; if (!v) return; const [x, y] = P(v[0], v[1]); if (x < 0 || x > W || y < 0 || y > H) return;
    s += `<g class="hv-hub" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="9" class="hv-ring" style="animation-delay:${i * 0.4}s"/><circle r="3.2" fill="#fff"/>${['bamako', 'dubai', 'entebbe', 'istanbul', 'mumbai'].includes(h) ? `<text x="9" y="-8">${esc(v[2])}</text>` : ''}</g>`; });
  s += '</svg>';
  const goods = ['gold', 'fuel', 'drugs', 'arms', 'cattle', 'money'].filter((c) => F.C[c]);
  box.innerHTML = s + `<div class="hv-key">${goods.map((c) => `<span><i style="background:${F.C[c].color}"></i>${esc(F.C[c].name)}</span>`).join('')}<a href="#flows">${routes.length} mapped routes →</a></div>`;
}

// ---------------------------------------------------------------- count-up numbers
function countUps() {
  const els = document.querySelectorAll('.kpis.wide .kpi b');
  els.forEach((b) => {
    const raw = b.textContent, m = raw.match(/^([^0-9]*)([0-9][0-9,.]*)(.*)$/); if (!m) return;
    const target = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, comma = m[2].includes(',');
    const fmt = (v) => { let t = v.toFixed(dec); if (comma) t = Number(t).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); return m[1] + t + m[3]; };
    if (REDUCED) return;
    b.textContent = fmt(0); let done = false;
    onView(b, (vis) => { if (!vis || done) return; done = true; const t0 = performance.now(), D = 1400;
      const tick = (t) => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); b.textContent = fmt(target * e); if (k < 1) requestAnimationFrame(tick); else b.textContent = raw; };
      requestAnimationFrame(tick); });
  });
}

// ---------------------------------------------------------------- story chart: how it changed
function story() {
  const box = $('ovStory'); if (!box || !U) return;
  const M = U.months, n = M.length, SER = ['JNIM', 'STATE', 'ISSP'];
  const CH = [
    { m: '2023-11', a: 'STATE', title: 'The state retakes Kidal', d: '2023-11-14' },
    { m: '2025-06', a: 'STATE', title: 'Wagner leaves; Africa Corps arrives', d: '2025-06-06' },
    { m: '2025-09', a: 'JNIM', title: 'JNIM turns fuel into a weapon', d: '2025-09-03' },
    { m: '2026-04', a: 'JNIM', title: 'The April offensive', d: '2026-04-25' },
    { m: '2026-10', a: 'STATE', title: 'Kidal retaken, again', d: '2026-10-06' },
  ].filter((c) => M.includes(c.m)).map((c) => ({ ...c, ev: TIMELINE.find((e) => e.date === c.d) }));
  const W = 760, H = 400, pl = 34, pr = 132, pt = 26, pb = 30, pw = W - pl - pr, ph = H - pt - pb;
  const max = Math.ceil(Math.max(...SER.flatMap((a) => U.totals[a])) / 20) * 20;
  const X = (i) => pl + (i / (n - 1)) * pw, Y = (v) => pt + ph - (v / max) * ph;
  const line = (a) => U.totals[a].map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const avg = (a, i0, i1) => { const v = U.totals[a].slice(Math.max(0, i0), Math.min(n, i1)); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
  let g = `<svg viewBox="0 0 ${W} ${H}" class="stsvg" role="img" aria-label="Monthly conflict events involving JNIM, the state and ISSP, ${M[0]} to ${M[n - 1]}"><defs><clipPath id="stClip"><rect id="stClipR" x="0" y="0" width="${pl}" height="${H}"/></clipPath></defs>`;
  for (let v = 0; v <= max; v += max / 4) g += `<line x1="${pl}" x2="${pl + pw}" y1="${Y(v)}" y2="${Y(v)}" class="st-grid"/><text x="${pl - 8}" y="${Y(v) + 4}" class="st-ax" text-anchor="end">${v}</text>`;
  M.forEach((m, i) => { if (m.endsWith('-01')) g += `<text x="${X(i)}" y="${H - 8}" class="st-ax" text-anchor="middle">${m.slice(0, 4)}</text>`; });
  g += `<rect id="stBand" class="st-band" x="0" y="${pt}" width="0" height="${ph}"/>`;
  SER.forEach((a) => { g += `<path d="${line(a)}" class="st-ghost" stroke="${ACTORS[a].color}"/>`; });
  g += '<g clip-path="url(#stClip)">' + SER.map((a) => `<path d="${line(a)}" class="st-line" stroke="${ACTORS[a].color}"/>`).join('') + '</g>';
  SER.forEach((a) => { g += `<g class="st-end" id="stEnd-${a}"><circle r="4.5" fill="${ACTORS[a].color}" stroke="#05060c" stroke-width="2"/><text x="10" y="4" class="st-elab">${a === 'STATE' ? 'Juntas + Africa Corps' : a}</text></g>`; });
  g += `<g id="stMarkG" class="st-markg"><line class="st-mark" x1="0" x2="0" y1="${pt - 4}" y2="${pt + ph}"/><text id="stMarkT" class="st-markt" x="0" y="${pt - 9}" text-anchor="middle"></text></g></svg>`;
  box.innerHTML = `<div class="st-steps" id="stSteps">${CH.map((c, i) => `<button class="st-step" data-i="${i}"><span class="st-bar"><i></i></span><small>${ym(c.m)}</small><b>${esc(c.title)}</b></button>`).join('')}</div>
    <div class="st-stage"><div class="st-chart">${g}</div>
      <div class="st-card" id="stCard"></div></div>
    <div class="st-foot"><button class="pill small" id="stPlay">Pause</button><span class="fine">Monthly UCDP events involving each actor. More events means more recorded fighting, not more control. An event between two actors counts in both lines. ${cite(['ucdp'])}</span></div>`;
  const clipR = $('stClipR'), band = $('stBand'), markG = $('stMarkG'), markT = $('stMarkT'), card = $('stCard');
  let cur = -1, playing = !REDUCED, timer = null, visible = false;
  function go(i) {
    cur = i; const c = CH[i], mi = M.indexOf(c.m), upTo = Math.min(n - 1, mi + 3);
    clipR.style.width = (X(upTo) + 2) + 'px';
    const bx = X(Math.max(0, mi - 3)); band.style.transform = `translateX(${bx}px)`; band.style.width = (X(upTo) - bx) + 'px';
    markG.style.transform = `translateX(${X(mi)}px)`; markT.textContent = ym(c.m);
    SER.forEach((a) => { $('stEnd-' + a).style.transform = `translate(${X(upTo)}px,${Y(U.totals[a][upTo])}px)`; });
    const b = avg(c.a, mi - 3, mi), af = avg(c.a, mi, mi + 3), nm = c.a === 'STATE' ? 'juntas + Africa Corps' : c.a;
    const ch = b && af != null ? Math.round((af / b - 1) * 100) : null;
    const after = mi + 3 <= n ? 'the 3 months from' : 'months since';
    card.innerHTML = `<span class="st-date">${c.ev ? esc(new Date(c.ev.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })) : ym(c.m)}</span>
      <h4>${esc(c.title)}</h4><p>${esc(c.ev ? c.ev.note : '')}</p>
      ${ch != null ? `<div class="st-stat"><b class="${ch >= 0 ? 'up' : 'down'}">${ch >= 0 ? '+' : '−'}${Math.abs(ch)}%</b><span>monthly events involving ${esc(nm)}: ${b.toFixed(0)}/month in the 3 months before → ${af.toFixed(0)}/month in ${after} ${ym(c.m)}</span></div>` : ''}
      ${c.ev ? `<span class="st-src">${cite(c.ev.src)}</span>` : ''}`;
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    document.querySelectorAll('.st-step').forEach((s, j) => { s.classList.toggle('on', j === i); s.classList.toggle('done', j < i); });
    schedule();
  }
  function schedule() { clearTimeout(timer); if (playing && visible) timer = setTimeout(() => go((cur + 1) % CH.length), 6500); }
  $('stSteps').addEventListener('click', (e) => { const b = e.target.closest('.st-step'); if (!b) return; go(+b.dataset.i); });
  $('stPlay').addEventListener('click', () => { playing = !playing; $('stPlay').textContent = playing ? 'Pause' : 'Play'; box.classList.toggle('paused', !playing); schedule(); });
  if (REDUCED) { $('stPlay').textContent = 'Play'; box.classList.add('paused'); }
  onView(box, (vis) => { visible = vis; if (vis && cur < 0) go(0); else schedule(); }, { threshold: 0.3 });
}

// ---------------------------------------------------------------- gold gap chart
function gap() {
  const box = $('ovGap'); if (!box || !MIR) return;
  const REP = Object.entries(MIR.reporters).map(([code, r]) => ({ code, ...r }));
  const PARTNERS = [['United Arab Emirates', 'UAE'], ['Switzerland', 'Switzerland'], ['Uganda', 'Uganda']];
  const years = MIR.years;
  const st = { r: REP.findIndex((r) => r.name === 'Mali'), y: 0 };
  const get = (r, p, y) => REP[r].pairs.find((q) => q.partner === p && q.year === y);
  const max = Math.max(...REP.flatMap((r) => r.pairs.filter((q) => PARTNERS.some(([p]) => p === q.partner)).flatMap((q) => [q.declared_exports_usd, q.partner_imports_usd])));
  const money = (v) => v >= 1e9 ? `$${(v / 1e9).toFixed(2)}bn` : v >= 1e6 ? `$${Math.round(v / 1e6)}m` : v > 0 ? '<$1m' : '$0';
  box.innerHTML = `<div class="gp-ctl"><div class="seg" id="gpRep">${REP.map((r, i) => `<button data-r="${i}">${esc(r.name)}</button>`).join('')}</div>
      <div class="gp-years" id="gpYears">${years.map((y, i) => `<button data-y="${i}">${y}</button>`).join('')}</div></div>
    <div class="gp-rows" id="gpRows">${PARTNERS.map(([p, lab]) => `<div class="gp-row" data-p="${esc(p)}"><span class="gp-lab">${esc(lab)}</span>
      <div class="gp-bars"><div class="gp-b dec"><i></i><em></em></div><div class="gp-b rec"><i></i><em></em></div></div><span class="gp-gap"></span></div>`).join('')}</div>
    <div class="gp-key"><span><i class="dec"></i>What the exporter declared</span><span><i class="rec"></i>What the importer recorded</span><span class="fine">Gold, HS 7108 · UN Comtrade ${cite(['comtrade'])}</span></div>
    <p class="gp-note" id="gpNote"></p>`;
  function draw() {
    const r = REP[st.r], y = years[st.y];
    document.querySelectorAll('#gpRep button').forEach((b) => b.classList.toggle('on', +b.dataset.r === st.r));
    document.querySelectorAll('#gpYears button').forEach((b) => b.classList.toggle('on', +b.dataset.y === st.y));
    let note = '';
    document.querySelectorAll('.gp-row').forEach((row) => {
      const q = get(st.r, row.dataset.p, y), d = q ? q.declared_exports_usd : 0, rc = q ? q.partner_imports_usd : 0;
      const [bd, br] = row.querySelectorAll('.gp-b');
      bd.querySelector('i').style.width = (d / max * 100) + '%'; br.querySelector('i').style.width = (rc / max * 100) + '%';
      bd.querySelector('em').textContent = money(d);
      const pending = y === years[years.length - 1] && rc === 0 && d > 0;
      br.querySelector('em').textContent = pending ? 'not yet reported' : money(rc);
      const gp = rc - d; row.querySelector('.gp-gap').innerHTML = pending ? '' : Math.abs(gp) <= 0.1 * Math.max(d, rc) ? '<span class="ok">matches</span>' : `<span class="${gp > 0 ? 'bad' : ''}">${gp > 0 ? '+' : '−'}${money(Math.abs(gp))} unexplained</span>`;
    });
    const sw = get(st.r, 'Switzerland', y), ua = get(st.r, 'United Arab Emirates', y);
    if (sw && ua && ua.partner_imports_usd > 5 * Math.max(1, ua.declared_exports_usd)) note = `Switzerland’s figures roughly match ${r.name}’s, so the method works. The UAE recorded ${money(ua.partner_imports_usd)} of gold from ${r.name} that ${r.name} never declared.`;
    $('gpNote').textContent = note || 'Gaps can also come from transit, re-exports and valuation differences. A gap is a lead, not proof of smuggling.';
  }
  let t = null, playing = !REDUCED;
  const play = () => { clearInterval(t); if (playing) t = setInterval(() => { st.y = (st.y + 1) % years.length; draw(); }, 2200); };
  $('gpRep').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.r = +b.dataset.r; draw(); });
  $('gpYears').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.y = +b.dataset.y; playing = false; clearInterval(t); draw(); });
  draw();
  onView(box, (vis) => { if (vis) play(); else clearInterval(t); }, { threshold: 0.3 });
}

// ---------------------------------------------------------------- reveal on scroll
function reveal() {
  if (REDUCED) return;
  const sel = '.kpi, .ovph, .rqcard, .ovcase, .ovcard, .case, .acard, .glterm, .tl-list li, .fig, .org, .sec-h, .story-wrap, .gap-wrap, .evtop';
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  const arm = () => document.querySelectorAll(sel).forEach((el) => { if (el.dataset.rv) return; el.dataset.rv = 1; el.classList.add('rv');
    const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0; el.style.setProperty('--rvd', `${Math.min(sib, 8) * 60}ms`); io.observe(el); });
  arm(); let q = 0; const mo = new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; arm(); }); });
  ['tlList', 'glList', 'caseList', 'evMatrix'].forEach((id) => { const el = document.getElementById(id); if (el) mo.observe(el, { childList: true, subtree: true }); });
}

heroViz(); countUps(); story(); gap(); reveal();
})();
