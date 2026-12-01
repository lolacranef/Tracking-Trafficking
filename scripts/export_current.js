// One-time migration: turn the hand-written JS data into editable JSON / GeoJSON.
const fs = require('fs'), path = require('path');
global.window = {};
require(path.resolve('dashboard/data.js'));
require(path.resolve('dashboard/flows-data.js'));
const { S, ACTORS, ZONES, LINES, POINTS, EVENTS, KPIS, PHOTOS } = window.SAHEL;
const F = window.FLOWS;
const w = (p, o) => fs.writeFileSync(p, JSON.stringify(o, null, 1) + '\n');
const props = (o, drop) => Object.fromEntries(Object.entries(o).filter(([k]) => !drop.includes(k)));
w('data/sahel/sources.json', S);
w('data/sahel/actors.json', ACTORS);
w('data/sahel/zones.geojson', { type: 'FeatureCollection', features: ZONES.map((z) => ({ type: 'Feature', properties: props(z, ['poly', 'circle']),
  geometry: z.circle ? { type: 'Point', coordinates: z.circle.slice(0, 2) } : { type: 'Polygon', coordinates: [[...z.poly, z.poly[0]]] },
  ...(z.circle ? { properties: { ...props(z, ['poly', 'circle']), radius_km: z.circle[2] } } : {}) })) });
w('data/sahel/lines.geojson', { type: 'FeatureCollection', features: LINES.map((l) => ({ type: 'Feature', properties: { ...props(l, ['path', 'gc']), greatCircle: !!l.gc },
  geometry: { type: 'LineString', coordinates: l.gc || l.path } })) });
w('data/sahel/points.geojson', { type: 'FeatureCollection', features: POINTS.map((p) => ({ type: 'Feature', properties: props(p, ['at']), geometry: { type: 'Point', coordinates: p.at } })) });
w('data/sahel/photos.json', PHOTOS);
w('data/sahel/events.json', EVENTS.map(([date, label]) => ({ date, label })));
w('data/sahel/kpis.json', KPIS);
const globalOnly = Object.fromEntries(Object.entries(F.S).filter(([k]) => !(k in S)));
w('data/global/sources.json', globalOnly);
w('data/global/flows.json', { commodities: F.C, hubs: F.H, routes: F.ROUTES.map((r) => ({ ...r, path: r.path.map((h) => Object.keys(F.H).find((k) => F.H[k] === h)) })),
  mechanisms: F.MECH, beneficiaries: Object.fromEntries(Object.entries(F.ACT).map(([k, v]) => [k, { name: v.name, color: v.color }])),
  links: F.LINKS.map(([c, m, a, conf, note, src]) => ({ good: c, mechanism: m, actor: a, conf, note, src })), kpis: F.KPIS });
console.log('zones', ZONES.length, 'lines', LINES.length, 'points', POINTS.length, 'photos', PHOTOS.length, 'routes', F.ROUTES.length, 'links', F.LINKS.length);
