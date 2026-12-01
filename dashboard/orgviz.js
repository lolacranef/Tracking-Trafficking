// Renders organisation diagrams (data/global/org.json → window.ORG) as SVG.
// Shared by the research guide and the dashboard. Every edge style encodes evidence strength.
(() => {
'use strict';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TONE = {
  aq: ['rgba(210,142,5,.15)', '#d28e05', ''], aqgroup: ['rgba(210,142,5,.07)', 'rgba(210,142,5,.75)', ''],
  is: ['rgba(226,77,139,.15)', '#e24d8b', ''], state: ['rgba(51,140,237,.15)', '#338ced', ''], stategroup: ['rgba(51,140,237,.07)', 'rgba(51,140,237,.75)', ''],
  fla: ['rgba(207,212,222,.08)', '#cfd4de', '5 4'], rev: ['rgba(255,255,255,.05)', 'rgba(255,255,255,.3)', ''],
  revinf: ['rgba(255,255,255,.03)', '#f0cf7a', '5 4'], revnone: ['transparent', '#6f7891', '3 5'],
};
const EDGE = {
  command:          { c: 'rgba(255,255,255,.5)', w: 1.4, d: '', m: 'w', name: 'Command or allegiance' },
  alliance:         { c: '#8fd8f5', w: 1.8, d: '6 4', m: '', name: 'Alliance or partnership' },
  money_documented: { c: '#ff8a65', w: 2.4, d: '', m: 'o', name: 'Money, documented' },
  money_reported:   { c: '#ff8a65', w: 2.2, d: '8 5', m: 'o', name: 'Money, reported or “likely” (UN, Treasury)' },
  money_disputed:   { c: '#ff8a65', w: 2, d: '2 5', m: 'o', name: 'Money, disputed' },
  revenue:          { c: '#c9ced9', w: 1.7, d: '', m: 'g', name: 'Revenue source, documented' },
  revenue_reported: { c: '#c9ced9', w: 1.6, d: '5 5', m: 'g', name: 'Revenue source, thinly documented' },
  none:             { c: '#6f7891', w: 1.4, d: '2 6', m: '', name: 'Claimed elsewhere, not supported here' },
};
function route(A, B, e) {
  const dx = e.dx || 0, cx = (n) => n.x + n.w / 2, clampX = (x, n) => Math.max(n.x + 18, Math.min(n.x + n.w - 18, x));
  if (A.y > B.y + B.h) { // upward
    const ax = clampX(cx(A) + dx, A), bx = clampX(ax, B) === ax ? ax : clampX(cx(B) + dx, B), my = (A.y + B.y + B.h) / 2 + (e.dy || 0);
    return { d: `M${ax},${A.y} V${my} H${bx} V${B.y + B.h + 2}`, lx: (ax + bx) / 2, ly: my };
  }
  if (A.y + A.h < B.y) { // downward
    const ax = clampX(cx(A) + dx, A), bx = clampX(ax, B) === ax ? ax : clampX(cx(B) + dx, B), my = (A.y + A.h + B.y) / 2 + (e.dy || 0);
    return { d: `M${ax},${A.y + A.h} V${my} H${bx} V${B.y - 2}`, lx: (ax + bx) / 2, ly: my };
  }
  const y = Math.max(A.y, B.y) + Math.min(A.h, B.h) / 2 + (e.dy || 0) + (e.type === 'money_disputed' ? 14 : e.type === 'alliance' ? -10 : 0);
  return A.x > B.x ? { d: `M${A.x},${y} H${B.x + B.w + 2}`, lx: (A.x + B.x + B.w) / 2, ly: y } : { d: `M${A.x + A.w},${y} H${B.x - 2}`, lx: (A.x + A.w + B.x) / 2, ly: y };
}
function wrap(text, max) { const words = String(text).split(' '), lines = ['']; words.forEach((w) => { if ((lines[lines.length - 1] + ' ' + w).trim().length > max) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); }); return lines; }

window.renderOrg = function renderOrg(dg, opts = {}) {
  const S = opts.S || {}, cite = opts.cite || null, uid = 'o' + dg.id;
  const N = Object.fromEntries(dg.nodes.map((n) => [n.id, n]));
  let s = `<svg class="orgsvg" viewBox="0 0 1000 ${dg.height}" role="img" aria-label="${esc(dg.title)}"><defs>
    <marker id="${uid}-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="rgba(255,255,255,.6)"/></marker>
    <marker id="${uid}-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#ff8a65"/></marker>
    <marker id="${uid}-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#c9ced9"/></marker></defs>`;
  dg.edges.forEach((e) => {
    const st = EDGE[e.type], r = route(N[e.from], N[e.to], e);
    const tip = `${N[e.from].label} → ${N[e.to].label}: ${st.name}${e.label ? ' · ' + e.label : ''}${(e.src || []).length ? ' · ' + e.src.map((k) => (S[k] || {}).t || k).join('; ') : ''}`;
    s += `<g class="oedge oe-${e.type}"><title>${esc(tip)}</title><path d="${r.d}" fill="none" stroke="transparent" stroke-width="14"/>
      <path d="${r.d}" fill="none" stroke="${st.c}" stroke-width="${st.w}" ${st.d ? `stroke-dasharray="${st.d}"` : ''} ${st.m ? `marker-end="url(#${uid}-${st.m})"` : ''} stroke-linejoin="round"/>`;
    if (e.type === 'none') s += `<g transform="translate(${r.lx},${r.ly})"><circle r="9" fill="#0b1124" stroke="#6f7891"/><path d="M-4,-4L4,4M4,-4L-4,4" stroke="#c9ced9" stroke-width="1.6"/></g>`;
    if (e.type === 'money_disputed') s += `<g transform="translate(${r.lx},${r.ly})"><circle r="9" fill="#0b1124" stroke="#ff8a65"/><text y="4" text-anchor="middle" class="oq">?</text></g>`;
    if (e.label) { const lw = e.label.length * 6.2 + 14, ly = r.ly + (e.type === 'none' || e.type === 'money_disputed' ? 20 : 0);
      s += `<g transform="translate(${r.lx - lw / 2},${ly - 10})"><rect width="${lw}" height="19" rx="9.5" class="olab-bg"/><text x="${lw / 2}" y="13" text-anchor="middle" class="olab">${esc(e.label)}</text></g>`; }
    s += '</g>';
  });
  dg.nodes.forEach((n) => {
    const [fill, stroke, dash] = TONE[n.tone] || TONE.rev, grey = n.tone === 'revnone';
    s += `<g class="onode"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="16" fill="${fill}" stroke="${stroke}" stroke-width="1.4" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
    const tx = n.x + n.w / 2;
    s += `<text x="${tx}" y="${n.y + (n.children ? 28 : n.h / 2 - 3)}" text-anchor="middle" class="olabel${grey ? ' dim' : ''}">${esc(n.label)}</text>`;
    wrap(n.sub || '', Math.floor(n.w / 6.6)).forEach((ln, i) => { s += `<text x="${tx}" y="${n.y + (n.children ? 48 : n.h / 2 + 15) + i * 14}" text-anchor="middle" class="osub">${esc(ln)}</text>`; });
    if (n.children) {
      const k = n.children.length, gap = 14, cw = (n.w - 40 - gap * (k - 1)) / k;
      n.children.forEach((c, i) => { const x = n.x + 20 + i * (cw + gap); s += `<rect x="${x}" y="${n.y + n.h - 50}" width="${cw}" height="36" rx="10" class="ochild"/><text x="${x + cw / 2}" y="${n.y + n.h - 27}" text-anchor="middle" class="ochildt">${esc(c)}</text>`; });
    }
    s += '</g>';
  });
  s += '</svg>';
  const used = [...new Set(dg.edges.map((e) => e.type))];
  const legend = `<div class="olegend">${used.map((t) => { const st = EDGE[t]; return `<span><svg width="34" height="10"><line x1="2" y1="5" x2="32" y2="5" stroke="${st.c}" stroke-width="${st.w}" ${st.d ? `stroke-dasharray="${st.d}"` : ''}/></svg>${esc(st.name)}</span>`; }).join('')}</div>`;
  const keys = [...new Set([...dg.nodes.flatMap((n) => n.src || []), ...dg.edges.flatMap((e) => e.src || [])])].filter((k) => S[k]);
  const srcs = cite ? `<span class="osrc">Sources ${cite(keys)}</span>` : `<p class="osrc">Sources: ${keys.map((k) => `<a href="${S[k].u}" target="_blank" rel="noopener">${esc(S[k].t)}</a>`).join(' · ')}</p>`;
  return `<div class="org"><div class="org-head"><b>${esc(dg.title)}</b><p>${esc(dg.lede)}</p></div>${s}${legend}${srcs}</div>`;
};
})();
