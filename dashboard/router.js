// One-page shell: numbered section tabs, hash routing, and the Overview / Actors pages.
// Views register an onShow callback so their maps can resize when they become visible.
(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const VIEWS = [
  ['overview', 'Overview', 'The question, headline numbers and where to start'],
  ['map', 'Map', 'Territory, monthly activity, taxation and satellite comparison'],
  ['flows', 'Flows', 'Gold, drugs, arms, fuel, cattle, timber, motorbikes and money worldwide'],
  ['actors', 'Actors', 'Profiles of JNIM, the Islamic State, the juntas and the FLA, and how each is organised'],
  ['cases', 'Case files', 'Eight evidence chains, including crypto, traced step by step, with what is known and unknown'],
  ['timeline', 'Timeline', 'Monthly conflict activity and thirty dated turning points, 2017–2026'],
  ['research', 'Research', 'Six research questions, their status and evidence'],
  ['report', 'Report', 'The full research guide with figures and citations'],
  ['photos', 'Photos', 'Freely licensed photographs of the places'],
  ['evidence', 'Evidence', 'Every claim graded by evidence type and confidence, sources and downloads'],
  ['glossary', 'Glossary', 'Groups, trade, money and method terms in plain language'],
];
const ids = VIEWS.map((v) => v[0]);
const onShow = {}, shown = {};
let current = null;

function setHeaderVar() { document.documentElement.style.setProperty('--hdr', $('siteTop').offsetHeight + 'px'); }
function show(id, anchor) {
  if (!ids.includes(id)) id = 'overview';
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('on', v.dataset.view === id));
  document.querySelectorAll('#siteTabs a').forEach((a) => a.setAttribute('aria-current', a.dataset.v === id ? 'page' : 'false'));
  const first = !shown[id]; shown[id] = true; current = id;
  setHeaderVar();
  requestAnimationFrame(() => {
    window.dispatchEvent(new Event('resize'));
    (onShow[id] || []).forEach((f) => { try { f(first); } catch (e) { console.error(e); } });
    if (anchor) { const el = document.getElementById(anchor); if (el) el.scrollIntoView({ block: 'start' }); }
    else window.scrollTo({ top: 0 });
  });
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) return show('overview');
  if (ids.includes(h)) return show(h);
  const el = document.getElementById(h);                       // e.g. #rq3 or #methods inside a view
  if (el) { const v = el.closest('.view'); if (v) return show(v.dataset.view, h); }
  show('overview');
}
function go(id, anchor) {
  const target = anchor || id;
  if (location.hash.slice(1) !== target) history.pushState(null, '', location.pathname + location.search + '#' + target);
  show(id, anchor);
}

window.ROUTER = {
  go, onShow: (id, f) => { (onShow[id] = onShow[id] || []).push(f); },
  get current() { return current; },
  start() {
    $('siteTabs').innerHTML = VIEWS.map(([id, label], i) => `<a href="#${id}" data-v="${id}"><span class="tabnum">${String(i + 1).padStart(2, '0')}</span>${label}</a>`).join('');
    $('footLinks').innerHTML = VIEWS.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');
    overview(); actors();
    window.addEventListener('hashchange', route);
    window.addEventListener('resize', setHeaderVar);
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-tour]'); if (t && window.MAPAPI) { e.preventDefault(); go('map'); window.MAPAPI.tour(+t.dataset.tour - 1); }
    });
    $('copyLink').addEventListener('click', async () => {
      const url = window.MAPAPI && current === 'map' ? window.MAPAPI.shareURL() : location.href;
      try { await navigator.clipboard.writeText(url); $('copyLink').textContent = 'Link copied'; } catch (_) { $('copyLink').textContent = 'Copy the address bar'; }
      setTimeout(() => { $('copyLink').textContent = 'Copy link'; }, 2200);
    });
    $('resetAll').addEventListener('click', () => { location.href = location.pathname + '#overview'; location.reload(); });
    route();
  },
};

// ---------------------------------------------------------------- Overview
function overview() {
  const R = window.SAHEL.RESEARCH;
  $('ovRQ').innerHTML = R.questions.map((q) => `<a class="rqcard" href="#rq-${q.id}" data-rqlink="${q.id}">
    <span class="rqid">${q.id}</span><span class="status st-${q.status}">${esc(q.status_label)}</span>
    <b>${esc(q.title)}</b><small>${esc(q.findings[0].text)}</small></a>`).join('');
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-rqlink]'); if (a) { e.preventDefault(); go('research', 'rq-' + a.dataset.rqlink); } });
  const P = window.SAHEL.PHOTOS.filter((p) => ['patrol', 'cattle', 'fada', 'kidal', 'fuel'].includes(p.key));
  $('ovPhotos').innerHTML = P.map((p) => `<button class="ovph" data-lb="${p.key}"><img src="photos/${p.key}.jpg" alt="${esc(p.title)}" loading="lazy"><span>${esc(p.title)}<small>${esc(p.place)}</small></span></button>`).join('');
  $('ovSections').innerHTML = VIEWS.slice(1).map(([id, label, d], i) => `<a class="ovcard" href="#${id}"><span class="tabnum">${String(i + 2).padStart(2, '0')}</span><b>${label}</b><small>${esc(d)}</small></a>`).join('');
}

// ---------------------------------------------------------------- Actors
function actors() {
  const O = window.ORG; if (!O || !window.renderOrg) return;
  $('actorFigs').innerHTML = O.diagrams.map((dg) => `<figure class="fig">${window.renderOrg(dg, { S: window.SAHEL.S })}</figure>`).join('');
}
})();
