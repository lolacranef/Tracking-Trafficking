// Case files, Timeline, graded Evidence table, Glossary and actor profiles.
// All content comes from data/ via scripts/build.py (window.SAHEL, window.FLOWS, window.UCDP).
(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const { S, ACTORS, ZONES, LINES, POINTS, TIMELINE = [], CASES = [], GLOSSARY = [], RESEARCH, PHOTOS } = window.SAHEL;
const F = window.FLOWS || { ROUTES: [], LINKS: [], C: [] };
const U = window.UCDP;
const SKEYS = Object.keys(S), SNUM = Object.fromEntries(SKEYS.map((k, i) => [k, i + 1]));
const cite = (keys) => (keys || []).filter((k) => S[k]).map((k) => `<a class="cite" href="#s-${k}" title="${esc(S[k].t)}">${SNUM[k]}</a>`).join('');
const chip = (k) => `<span class="chip k-${k}">${k}</span>`;
const conf = (c) => `<span class="conf ${c}">${c}</span>`;
const dot = (a) => a && ACTORS[a] ? `<i class="adot a-${a}" style="--c:${ACTORS[a].color}" title="${esc(ACTORS[a].name)}"></i>` : '<i class="adot a-none" title="No single actor"></i>';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (d, p) => { const [y, m, dd] = d.split('-').map(Number); return p === 'year' ? String(y) : p === 'month' ? `${MON[m - 1]} ${y}` : `${dd} ${MON[m - 1]} ${y}`; };
const ACT_ORDER = ['JNIM', 'ISSP', 'STATE', 'FLA'];
const CAT = { control: 'Territory', conflict: 'Violence', economy: 'Economy', finance: 'Money & sanctions', policy: 'Policy' };
const GOODS = F.C || {};

// shared click handling: map views, flows goods, research questions
document.addEventListener('click', (e) => {
  const m = e.target.closest('[data-mapview]');
  if (m && window.MAPAPI && window.MAPAPI.view) { e.preventDefault(); const [lat, lng, z, mo] = m.dataset.mapview.split(','); window.MAPAPI.view(+lat, +lng, +z, mo); return; }
  const g = e.target.closest('[data-good]');
  if (g && window.FLOWSAPI) { e.preventDefault(); window.ROUTER.go('flows'); setTimeout(() => window.FLOWSAPI.select(g.dataset.good), 60); return; }
  const r = e.target.closest('[data-rq]');
  if (r) { e.preventDefault(); window.ROUTER.go('research', 'rq-' + r.dataset.rq); }
});

// ---------------------------------------------------------------- Case files
function cases() {
  if (!$('caseList')) return;
  const GR = { strong: 'st-strong', partly: 'st-partly', open: 'st-open', method: 'st-method' };
  $('caseIndex').innerHTML = CASES.map((c, i) => `<a href="#case-${c.id}" data-case="${c.id}"><span class="cnum">${String(i + 1).padStart(2, '0')}</span><span><b>${esc(c.title)}</b><small>${c.actors.map(dot).join('')} ${esc(c.period)}</small></span></a>`).join('');
  $('caseList').innerHTML = CASES.map((c, i) => {
    const ph = c.photo ? PHOTOS.find((p) => p.key === c.photo) : null;
    const img = ph ? `<figure class="case-img"><img src="photos/${ph.key}.jpg" alt="${esc(ph.title)}" loading="lazy" data-lb="${ph.key}"><figcaption>${esc(ph.title)} · ${esc(ph.place)}. Illustrative, not evidence.</figcaption></figure>`
      : c.img ? `<figure class="case-img"><img src="${esc(c.img)}" alt="${esc(c.img_caption || '')}" loading="lazy"><figcaption>${esc(c.img_caption || '')}</figcaption></figure>` : '';
    const good = c.good && GOODS[c.good] ? `<button class="pill" data-good="${c.good}">Follow ${esc((GOODS[c.good].name || c.good).toLowerCase())} worldwide →</button>` : '';
    return `<article class="case" id="case-${c.id}">
      <header class="case-head">
        <span class="cnum big">${String(i + 1).padStart(2, '0')}</span>
        <div><p class="case-meta">${c.actors.map((a) => `${dot(a)}${esc(a === 'STATE' ? 'Juntas + Africa Corps' : a)}`).join(' &nbsp;')} · ${esc(c.period)}</p>
        <h3>${esc(c.title)}</h3><p class="case-dek">${esc(c.dek)}</p></div>
        <span class="status ${GR[c.grade] || 'st-open'}">${esc(c.grade_label)}</span>
      </header>
      <div class="case-body">
        <div class="case-main">
          <p class="case-lede">${esc(c.lede)}</p>
          <ol class="chain">${c.chain.map((s, j) => `<li class="ch-${s.kind}"><span class="chn">${j + 1}</span><div><p>${esc(s.t)}</p><span class="chmeta">${chip(s.kind)} ${conf(s.conf)} confidence ${cite(s.src)}</span></div></li>`).join('')}</ol>
        </div>
        <aside class="case-side">${img}
          <div class="kuk"><h4>Known</h4><ul>${c.known.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="kuk unk"><h4>Unknown</h4><ul>${c.unknown.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="kuk nxt"><h4>Next step</h4><ul>${c.next.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        </aside>
      </div>
      <footer class="case-foot"><p class="fine">⚑ ${esc(c.caution)}</p>
        <div class="case-acts">${c.map ? `<button class="pill solid" data-mapview="${c.map.join(',')}">See it on the map →</button>` : ''}${good}${c.rq.map((q) => `<button class="pill ghostpill" data-rq="${q}">${q}</button>`).join('')}</div></footer>
    </article>`;
  }).join('');
  // highlight the case in view
  const links = [...document.querySelectorAll('#caseIndex a')];
  window.addEventListener('scroll', () => {
    if (window.ROUTER.current !== 'cases') return;
    const top = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) + 80;
    let cur = CASES[0].id; document.querySelectorAll('.case').forEach((a) => { if (a.getBoundingClientRect().top < top) cur = a.id.slice(5); });
    links.forEach((l) => l.classList.toggle('on', l.dataset.case === cur));
  }, { passive: true });
  links[0] && links[0].classList.add('on');
  $('caseIndex').addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); window.ROUTER.go('cases', 'case-' + a.dataset.case); });
}

// ---------------------------------------------------------------- Timeline
function timeline() {
  if (!$('tlChart') || !U) return;
  const st = { actors: new Set(ACT_ORDER.concat([''])), cats: new Set(Object.keys(CAT)) };
  const M = U.months, n = M.length, max = Math.max(...ACT_ORDER.flatMap((a) => U.totals[a]));
  const W = 1000, padL = 150, padR = 14, rowH = 52, gap = 12, top = 30, plotW = W - padL - padR, bw = plotW / n;
  const H = top + ACT_ORDER.length * (rowH + gap) + 26;
  const x = (i) => padL + i * bw;
  const mIdx = (d) => M.indexOf(d.slice(0, 7));
  let s = `<svg viewBox="0 0 ${W} ${H}" class="tlsvg" role="img" aria-label="Monthly conflict events by actor, ${M[0]} to ${M[n - 1]}, with dated events">`;
  // year bands
  M.forEach((m, i) => { if (m.endsWith('-01')) s += `<line x1="${x(i)}" x2="${x(i)}" y1="${top - 8}" y2="${H - 22}" class="tl-year"/><text x="${x(i) + 4}" y="${H - 8}" class="tl-ax">${m.slice(0, 4)}</text>`; });
  ACT_ORDER.forEach((a, r) => {
    const y0 = top + r * (rowH + gap), base = y0 + rowH, c = ACTORS[a].color;
    s += `<text x="0" y="${y0 + 18}" class="tl-lab">${esc(a === 'STATE' ? 'Juntas + Africa Corps' : a)}</text><text x="0" y="${y0 + 34}" class="tl-sub">${U.totals[a].reduce((p, q) => p + q, 0).toLocaleString()} events</text>`;
    s += `<line x1="${padL}" x2="${W - padR}" y1="${base}" y2="${base}" class="tl-base"/>`;
    U.totals[a].forEach((v, i) => {
      const h = v ? Math.max(1.5, (v / max) * (rowH - 4)) : 0;
      s += `<rect class="tl-bar" style="--i:${i}" data-m="${i}" x="${x(i) + 1}" y="${base - h}" width="${Math.max(1, bw - 2)}" height="${h}" rx="${Math.min(2, h / 2)}" fill="${c}" ${a === 'FLA' ? 'fill-opacity=".85"' : ''}/>`;
      s += `<rect class="tl-hit" x="${x(i)}" y="${y0}" width="${bw}" height="${rowH}" data-a="${a}" data-i="${i}"/>`;
    });
  });
  // event markers
  TIMELINE.forEach((e, k) => { const i = mIdx(e.date); if (i < 0) return;
    const cx = x(i) + bw / 2, col = e.actor && ACTORS[e.actor] ? ACTORS[e.actor].color : '#c9ced9';
    s += `<g class="tl-ev" data-k="${k}" data-m="${i}"><line x1="${cx}" x2="${cx}" y1="${top - 4}" y2="${H - 22}" stroke="${col}" stroke-opacity=".28" stroke-dasharray="2 3"/><circle cx="${cx}" cy="${top - 12}" r="5" fill="${col}" stroke="#05060c" stroke-width="2"/><title>${esc(fmtDate(e.date, e.prec) + ' · ' + e.label)}</title></g>`; });
  s += `<g class="tl-head" id="tlHead"><line x1="0" x2="0" y1="${top - 22}" y2="${H - 22}"/><rect x="-34" y="${H - 21}" width="68" height="18" rx="9"/><text id="tlHeadT" x="0" y="${H - 8}" text-anchor="middle"></text></g>`;
  s += '</svg>';
  $('tlChart').innerHTML = s + '<div class="tl-tip" id="tlTip" hidden></div>';
  player();
  $('tlNote').innerHTML = `Bars: monthly UCDP events involving each actor (same scale in every row). An event between two actors counts in both rows, so rows overlap and should not be added. Dots: the dated events listed below. ${esc(U.source)}. ${cite(['ucdp'])}`;
  const tip = $('tlTip');
  $('tlChart').addEventListener('mousemove', (e) => {
    const h = e.target.closest('.tl-hit'); if (!h) { tip.hidden = true; return; }
    const a = h.dataset.a, i = +h.dataset.i, [yy, mm] = M[i].split('-');
    tip.innerHTML = `<b>${MON[+mm - 1]} ${yy}</b><span>${dot(a)}${esc(ACTORS[a].name)}</span><span>${U.totals[a][i]} events · ${U.deaths[a][i].toLocaleString()} deaths (best estimate)</span>${TIMELINE.filter((ev) => ev.date.slice(0, 7) === M[i]).map((ev) => `<span class="tt-ev">● ${esc(ev.label)}</span>`).join('')}`;
    const r = $('tlChart').getBoundingClientRect(); tip.hidden = false;
    tip.style.left = Math.min(r.width - 260, e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px';
  });
  $('tlChart').addEventListener('mouseleave', () => { tip.hidden = true; });
  $('tlChart').addEventListener('click', (e) => { const g = e.target.closest('.tl-ev'); if (!g) return; const el = $('ev-' + g.dataset.k); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); } });

  // filters
  const fa = ACT_ORDER.map((a) => `<button class="fchip on" data-fa="${a}">${dot(a)}${esc(a === 'STATE' ? 'Juntas + Africa Corps' : a)}</button>`).join('') + `<button class="fchip on" data-fa="">${dot('')}No single actor</button>`;
  const fc = Object.entries(CAT).map(([k, v]) => `<button class="fchip on" data-fc="${k}">${esc(v)}</button>`).join('');
  $('tlFilters').innerHTML = `<div class="frow"><span class="flab">Actor</span>${fa}</div><div class="frow"><span class="flab">Type</span>${fc}</div>`;
  $('tlFilters').addEventListener('click', (e) => {
    const b = e.target.closest('.fchip'); if (!b) return;
    const set = b.dataset.fa !== undefined ? st.actors : st.cats, key = b.dataset.fa !== undefined ? b.dataset.fa : b.dataset.fc;
    set.has(key) ? set.delete(key) : set.add(key); b.classList.toggle('on', set.has(key)); list();
  });
  function player() {
    const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const svg = $('tlChart').querySelector('svg'), bars = [...svg.querySelectorAll('.tl-bar')], evs = [...svg.querySelectorAll('.tl-ev')];
    const el = document.createElement('div'); el.className = 'tl-player';
    el.innerHTML = `<button class="tl-pp" id="tlPP" aria-label="Play the timeline"><svg viewBox="0 0 20 20"><path id="tlPPi" d="M6 4l10 6-10 6z"/></svg></button>
      <div class="tl-scrub"><input type="range" id="tlRange" min="0" max="${n - 1}" value="${n - 1}" aria-label="Month"><div class="tl-yrs">${M.map((m, i) => m.endsWith('-01') ? `<span style="left:${(i / (n - 1)) * 100}%">${m.slice(0, 4)}</span>` : '').join('')}</div></div>
      <div class="tl-now" id="tlNow"></div>`;
    $('tlChart').after(el);
    let cur = n - 1, playing = false, t = null, lastEv = null;
    const evAt = (i) => TIMELINE.filter((e) => mIdx(e.date) === i);
    function setM(i, fromPlay) {
      cur = i;
      bars.forEach((b) => { const m = +b.dataset.m; b.classList.toggle('fut', m > i); b.classList.toggle('now', m === i && (playing || i < n - 1)); });
      evs.forEach((g) => { const m = +g.dataset.m; g.classList.toggle('past', m <= i); g.classList.remove('pop'); });
      const here = evAt(i);
      if (here.length) { lastEv = here[here.length - 1]; if (fromPlay) evs.filter((g) => +g.dataset.m === i).forEach((g) => { void g.getBBox(); g.classList.add('pop'); }); }
      else if (!lastEv || mIdx(lastEv.date) > i) lastEv = [...TIMELINE].reverse().find((e) => { const k = mIdx(e.date); return k >= 0 && k <= i; }) || null;
      $('tlHead').style.transform = `translateX(${x(i) + bw / 2}px)`; $('tlHeadT').textContent = `${MON[+M[i].slice(5) - 1]} ${M[i].slice(2, 4)}`;
      svg.classList.toggle('tl-idle', i === n - 1 && !playing);
      $('tlRange').value = i;
      const [yy, mm] = M[i].split('-');
      const ev = lastEv, fresh = ev && mIdx(ev.date) === i;
      $('tlNow').innerHTML = `<div class="tn-m"><b>${MON[+mm - 1]}</b><span>${yy}</span></div>
        <div class="tn-c">${ACT_ORDER.map((a) => `<span>${dot(a)}<b>${U.totals[a][i]}</b></span>`).join('')}<small>events this month</small></div>
        <div class="tn-e${fresh ? ' fresh' : ''}">${ev ? `<small>${fresh ? 'This month' : 'Latest turning point · ' + esc(fmtDate(ev.date, ev.prec))}</small><b>${dot(ev.actor)}${esc(ev.label)}</b>${fresh ? `<p>${esc(ev.note)}</p>` : ''}` : '<small>No turning point yet</small>'}</div>`;
    }
    function step() {
      if (!playing) return;
      if (window.ROUTER.current !== 'timeline') { stop(); return; }
      if (cur >= n - 1) { stop(); return; }
      setM(cur + 1, true);
      t = setTimeout(step, evAt(cur).length ? 2200 : 360);
    }
    function play() { if (cur >= n - 1) { lastEv = null; setM(0, true); } playing = true; el.classList.add('on'); $('tlPPi').setAttribute('d', 'M5 4h3.5v12H5zM11.5 4H15v12h-3.5z'); clearTimeout(t); t = setTimeout(step, 500); }
    function stop() { playing = false; clearTimeout(t); el.classList.remove('on'); $('tlPPi').setAttribute('d', 'M6 4l10 6-10 6z'); setM(cur); }
    $('tlPP').addEventListener('click', () => (playing ? stop() : play()));
    $('tlRange').addEventListener('input', (e) => { if (playing) stop(); setM(+e.target.value); });
    setM(n - 1);
    window.ROUTER.onShow('timeline', (first) => { if (first && !REDUCED) setTimeout(play, 700); else if (!playing) setM(cur); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
  }
  function list() {
    const rows = TIMELINE.map((e, k) => [e, k]).filter(([e]) => st.actors.has(e.actor || '') && st.cats.has(e.cat));
    let yr = '', h = '';
    rows.forEach(([e, k]) => {
      const y = e.date.slice(0, 4); if (y !== yr) { if (yr) h += '</ol>'; h += `<h4 class="tl-yr">${y}</h4><ol class="tl-list">`; yr = y; }
      const col = e.actor && ACTORS[e.actor] ? ACTORS[e.actor].color : '#c9ced9';
      const feat = e.id ? [...ZONES, ...POINTS, ...LINES].find((f) => f.id === e.id) : null;
      const center = feat ? featCenter(feat) : null;
      const mapBtn = center && mIdx(e.date) >= 0 ? `<button class="lnk" data-mapview="${center[0]},${center[1]},7,${e.date.slice(0, 7)}">On the map, ${esc(fmtDate(e.date, 'month'))} →</button>` : '';
      h += `<li id="ev-${k}" style="--c:${col}"><time>${esc(fmtDate(e.date, e.prec))}</time><div><b>${esc(e.label)}</b><p>${esc(e.note)}</p>
        <span class="chmeta"><span class="tcat">${esc(CAT[e.cat] || e.cat)}</span>${chip(e.kind)} ${conf(e.conf)} ${cite(e.src)} ${mapBtn}</span></div></li>`;
    });
    $('tlList').innerHTML = (h ? h + '</ol>' : '<p class="fine">No events match these filters.</p>');
    $('tlCount').textContent = `${rows.length} of ${TIMELINE.length} events`;
  }
  list();
}
function featCenter(f) {
  if (f.at) return [f.at[1], f.at[0]];
  if (f.circle) return [f.circle[1], f.circle[0]];
  const pts = []; const walk = (c) => { if (typeof c[0] === 'number') pts.push(c); else c.forEach(walk); };
  if (f.gc) return null;
  const g = f.poly || f.path; if (g) walk(g);
  if (!pts.length) return null;
  const lon = pts.reduce((a, p) => a + p[0], 0) / pts.length, lat = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return [lat.toFixed(2), lon.toFixed(2)];
}

// ---------------------------------------------------------------- Evidence table
function evidence() {
  if (!$('evTable')) return;
  const rows = [];
  const add = (claim, where, link, kind, cf, src, actor) => { if (kind && cf) rows.push({ claim, where, link, kind, conf: cf, src: src || [], actor: actor || '' }); };
  RESEARCH.questions.forEach((q) => q.findings.forEach((f) => add(f.text, `Research · ${q.id}`, `#rq-${q.id}`, f.kind, f.conf, f.src)));
  CASES.forEach((c) => c.chain.forEach((s, j) => add(s.t, `Case · ${c.title} (step ${j + 1})`, `#case-${c.id}`, s.kind, s.conf, s.src, c.actors[0])));
  ZONES.forEach((z) => add(`${z.name}: ${z.note}`, 'Map · zone', '#map', z.kind, z.conf, z.src, (z.actors || [])[0]));
  POINTS.forEach((p) => add(`${p.name}: ${p.note}`, 'Map · place', '#map', p.kind, p.conf, p.src, p.actor));
  LINES.forEach((l) => add(`${l.name}: ${l.note}`, 'Map · corridor', '#map', l.kind, l.conf, l.src, l.actor));
  F.ROUTES.forEach((r) => add(`${r.name}${r.stat ? ' (' + r.stat + ')' : ''}: ${r.note}`, `Flows · ${r.c}`, '#flows', r.kind, r.conf, r.src));
  F.LINKS.forEach(([good, mech, actor, cf, note, src]) => add(`${good} → ${actor} (${mech}): ${note}`, 'Flows · link to group', '#flows', 'reporting', cf, src, actor));
  TIMELINE.forEach((e) => add(`${fmtDate(e.date, e.prec)}: ${e.label}. ${e.note}`, 'Timeline', '#timeline', e.kind, e.conf, e.src, e.actor));
  const KINDS = ['satellite', 'records', 'reporting', 'inferred'], CONFS = ['high', 'medium', 'low'];
  const st = { k: null, c: null, q: '', where: '' };
  // matrix
  function matrix() {
    const cnt = (k, c) => rows.filter((r) => r.kind === k && r.conf === c).length, mx = Math.max(...KINDS.flatMap((k) => CONFS.map((c) => cnt(k, c))));
    $('evMatrix').innerHTML = `<table class="evm"><thead><tr><th></th>${CONFS.map((c) => `<th>${conf(c)}</th>`).join('')}<th>All</th></tr></thead><tbody>${KINDS.map((k) => `<tr><th>${chip(k)}</th>${CONFS.map((c) => { const v = cnt(k, c); return `<td><button class="evcell${st.k === k && st.c === c ? ' on' : ''}" data-k="${k}" data-c="${c}" style="--f:${(v / mx).toFixed(2)}" ${v ? '' : 'disabled'}>${v}</button></td>`; }).join('')}<td class="evtot">${rows.filter((r) => r.kind === k).length}</td></tr>`).join('')}</tbody></table>`;
  }
  const wheres = [...new Set(rows.map((r) => r.where.split(' · ')[0]))];
  $('evWhere').innerHTML = '<option value="">All sections</option>' + wheres.map((w) => `<option>${w}</option>`).join('');
  function table() {
    const q = st.q.toLowerCase();
    const R = rows.filter((r) => (!st.k || r.kind === st.k) && (!st.c || r.conf === st.c) && (!st.where || r.where.startsWith(st.where)) && (!q || (r.claim + ' ' + r.where).toLowerCase().includes(q)));
    $('evCount').textContent = `${R.length} of ${rows.length} claims${st.k ? ` · ${st.k}` : ''}${st.c ? ` · ${st.c} confidence` : ''}`;
    $('evClear').hidden = !(st.k || st.c || st.q || st.where);
    $('evTable').innerHTML = `<thead><tr><th>Claim</th><th>Where</th><th>Evidence</th><th>Confidence</th><th>Sources</th></tr></thead><tbody>${R.map((r) => `<tr><td>${r.actor ? dot(r.actor) : ''}${esc(r.claim)}</td><td><a href="${r.link}">${esc(r.where)}</a></td><td>${chip(r.kind)}</td><td>${conf(r.conf)}</td><td class="evsrc">${cite(r.src)}</td></tr>`).join('')}</tbody>`;
  }
  $('evMatrix').addEventListener('click', (e) => { const b = e.target.closest('.evcell'); if (!b) return; const same = st.k === b.dataset.k && st.c === b.dataset.c; st.k = same ? null : b.dataset.k; st.c = same ? null : b.dataset.c; matrix(); table(); });
  $('evSearch').addEventListener('input', (e) => { st.q = e.target.value; table(); });
  $('evWhere').addEventListener('change', (e) => { st.where = e.target.value; table(); });
  $('evClear').addEventListener('click', () => { Object.assign(st, { k: null, c: null, q: '', where: '' }); $('evSearch').value = ''; $('evWhere').value = ''; matrix(); table(); });
  matrix(); table();
}

// ---------------------------------------------------------------- Glossary
function glossary() {
  if (!$('glList')) return;
  const groups = [...new Set(GLOSSARY.map((g) => g.group))];
  const render = (q) => {
    q = (q || '').toLowerCase();
    $('glList').innerHTML = groups.map((gr) => {
      const T = GLOSSARY.filter((g) => g.group === gr && (!q || (g.term + ' ' + g.def).toLowerCase().includes(q))).sort((a, b) => a.term.localeCompare(b.term));
      return T.length ? `<section class="glgroup"><h3 class="sec-h">${esc(gr)}</h3><dl>${T.map((g) => `<div class="glterm" id="g-${g.term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}"><dt>${esc(g.term)}</dt><dd>${esc(g.def)} ${cite(g.src)}</dd></div>`).join('')}</dl></section>` : '';
    }).join('') || '<p class="fine">No terms match.</p>';
  };
  $('glSearch').addEventListener('input', (e) => render(e.target.value));
  render('');
}

// ---------------------------------------------------------------- Actor profiles
function actorProfiles() {
  if (!$('actorCards')) return;
  const spark = (a) => {
    if (!U) return ''; const v = U.totals[a], mx = Math.max(...ACT_ORDER.flatMap((b) => U.totals[b])), w = 220, h = 40;
    const pts = v.map((y, i) => `${(i / (v.length - 1) * w).toFixed(1)},${(h - 2 - y / mx * (h - 4)).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-label="Monthly events involving ${esc(a)}"><polyline points="0,${h - 2} ${pts} ${w},${h - 2}" fill="${ACTORS[a].color}" fill-opacity=".14" stroke="none"/><polyline class="spk-line" pathLength="1" points="${pts}" fill="none" stroke="${ACTORS[a].color}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
      <small class="sparkcap">Monthly events, ${U.months[0].slice(0, 4)}–${U.months[U.months.length - 1].slice(0, 4)} (shared scale) · ${v.reduce((p, q) => p + q, 0).toLocaleString()} total</small>`;
  };
  $('actorCards').innerHTML = ACT_ORDER.filter((a) => ACTORS[a] && ACTORS[a].profile).map((a) => {
    const p = ACTORS[a].profile;
    return `<article class="acard" style="--c:${ACTORS[a].color}">
      <header><span class="acode">${esc(a === 'STATE' ? 'STATE' : a)}</span><h3>${esc(ACTORS[a].name)}</h3><p>${esc(p.full)}</p><span class="atype">${esc(p.type)}</span></header>
      ${spark(a)}
      <dl>
        <dt>Formed</dt><dd>${esc(p.formed)}</dd>
        <dt>Leadership</dt><dd>${esc(p.leaders)}</dd>
        <dt>Where</dt><dd>${esc(p.areas)}</dd>
        <dt>Money</dt><dd><ul>${p.revenue.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></dd>
        <dt>Allies</dt><dd>${esc(p.allies)}</dd>
        <dt>Rivals</dt><dd>${esc(p.rivals)}</dd>
        <dt>Designations</dt><dd>${esc(p.designations)}</dd>
        <dt>Trend</dt><dd>${esc(p.trend)}</dd>
      </dl>
      <p class="asrc">Sources ${cite(p.src)}</p>
    </article>`;
  }).join('');
}

// ---------------------------------------------------------------- Overview: case strip
function overviewCases() {
  if (!$('ovCases')) return;
  $('ovCases').innerHTML = CASES.slice(0, 4).map((c, i) => `<a class="ovcase" href="#case-${c.id}" style="--c:${ACTORS[c.actors[0]].color}"><span class="tabnum">CASE ${String(i + 1).padStart(2, '0')}</span><b>${esc(c.title)}</b><small>${esc(c.dek)}</small><span class="status ${c.grade === 'strong' ? 'st-strong' : c.grade === 'partly' ? 'st-partly' : 'st-open'}">${esc(c.grade_label)}</span></a>`).join('');
}

// Source list ids so citations can jump to them
function sourceIds() { const ol = $('sourceList'); if (!ol) return; [...ol.children].forEach((li, i) => { if (SKEYS[i]) li.id = 's-' + SKEYS[i]; }); }

cases(); timeline(); evidence(); glossary(); actorProfiles(); overviewCases(); sourceIds();
document.addEventListener('click', (e) => { const a = e.target.closest('a.cite'); if (!a) return; const li = document.getElementById(a.getAttribute('href').slice(1)); if (li) setTimeout(() => { li.classList.add('flash'); setTimeout(() => li.classList.remove('flash'), 1600); }, 80); });
})();
