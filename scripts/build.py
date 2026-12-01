"""Validate the editable data and generate the files the dashboard loads.

    python3 scripts/build.py            # validate + build
    python3 scripts/build.py --check    # validate only (used in CI)

Source of truth: data/<region>/*.json|geojson, data/global/*.json, data/derived/*.json.
Generated (do not edit by hand): dashboard/data.js, flows-data.js, ucdp.js, mirror.js, entities.js, dashboard/downloads/*.
"""
import csv, json, os, re, sys, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda *p: os.path.join(ROOT, *p)
load = lambda *p: json.load(open(J(*p), encoding='utf-8'))
REGION = 'sahel'
KINDS = {'satellite', 'records', 'reporting', 'inferred'}; CONFS = {'high', 'medium', 'low'}
errors = []
def err(msg): errors.append(msg)
def date_ok(s): return re.fullmatch(r'\d{4}-\d{2}-\d{2}', s or '') is not None

cfg = load('data', REGION, 'config.json')
S = {**load('data', REGION, 'sources.json'), **load('data', 'global', 'sources.json')}
actors = load('data', REGION, 'actors.json')
zones_g = load('data', REGION, 'zones.geojson'); lines_g = load('data', REGION, 'lines.geojson'); points_g = load('data', REGION, 'points.geojson')
photos = load('data', REGION, 'photos.json'); events = load('data', REGION, 'events.json'); kpis = load('data', REGION, 'kpis.json')
research = load('data', REGION, 'research.json'); flows = load('data', 'global', 'flows.json'); ents = load('data', 'global', 'entities.json'); org = load('data', 'global', 'org.json')
ucdp = load('data', 'derived', 'ucdp_monthly.json')
cases = load('data', REGION, 'cases.json'); glossary = load('data', REGION, 'glossary.json')
mirror = load('data', 'derived', 'comtrade_gold.json') if os.path.exists(J('data', 'derived', 'comtrade_gold.json')) else None

W, So, E, N = cfg['validate_bbox']
def check_feature(f, where, coords=None):
    p = f.get('properties', f); fid = p.get('id', '?')
    for k in p.get('src', []):
        if k not in S: err(f'{where} {fid}: unknown source "{k}"')
    if not p.get('src'): err(f'{where} {fid}: no sources')
    if p.get('kind') and p['kind'] not in KINDS: err(f'{where} {fid}: bad kind {p["kind"]}')
    if p.get('conf') and p['conf'] not in CONFS: err(f'{where} {fid}: bad conf {p["conf"]}')
    for d in ('since', 'until'):
        if p.get(d) and not date_ok(p[d]): err(f'{where} {fid}: bad date {d}={p[d]}')
    for x, y in coords or []:
        if not (W <= x <= E and So <= y <= N): err(f'{where} {fid}: coordinate outside region {x},{y}')

def coords_of(g):
    t = g['type']; c = g['coordinates']
    return [c] if t == 'Point' else c if t == 'LineString' else c[0] if t == 'Polygon' else []

ZONES, LINES, POINTS = [], [], []
for f in zones_g['features']:
    p = dict(f['properties']); check_feature(f, 'zone', coords_of(f['geometry']))
    if f['geometry']['type'] == 'Point': p['circle'] = [*f['geometry']['coordinates'], p.pop('radius_km')]
    else: p['poly'] = f['geometry']['coordinates'][0][:-1]
    ZONES.append(p)
for f in lines_g['features']:
    p = dict(f['properties']); gc = p.pop('greatCircle', False)
    check_feature(f, 'line', [] if gc else coords_of(f['geometry']))
    p['gc' if gc else 'path'] = f['geometry']['coordinates']; LINES.append(p)
for f in points_g['features']:
    p = dict(f['properties']); check_feature(f, 'point', coords_of(f['geometry'])); p['at'] = f['geometry']['coordinates']; POINTS.append(p)
for a in [z for z in ZONES for a in z['actors']] and [a for z in ZONES for a in z['actors']]:
    if a not in actors: err(f'zone actor {a} unknown')
ids = {x['id'] for x in ZONES + LINES + POINTS} | {r['id'] for r in flows['routes']}
for e in events:
    if not date_ok(e['date']): err(f'event bad date {e}')
    if e.get('kind') not in KINDS or e.get('conf') not in CONFS: err(f'event {e["date"]}: bad kind/conf')
    if not e.get('src'): err(f'event {e["date"]}: needs a source')
    for k in e.get('src', []):
        if k not in S: err(f'event {e["date"]}: unknown source {k}')
    if e.get('actor') and e['actor'] not in actors: err(f'event {e["date"]}: unknown actor')
    if e.get('id') and e['id'] not in ids: err(f'event {e["date"]}: unknown feature id {e["id"]}')
for c in cases:
    for st in c['chain']:
        if st['kind'] not in KINDS or st['conf'] not in CONFS: err(f'case {c["id"]}: bad kind/conf')
        for k in st['src']:
            if k not in S: err(f'case {c["id"]}: unknown source {k}')
    for a in c['actors']:
        if a not in actors: err(f'case {c["id"]}: unknown actor {a}')
    if c.get('photo') and c['photo'] not in {p['key'] for p in photos}: err(f'case {c["id"]}: unknown photo')
for g in glossary:
    for k in g.get('src', []):
        if k not in S: err(f'glossary {g["term"]}: unknown source {k}')
for a, v in actors.items():
    for k in v.get('profile', {}).get('src', []):
        if k not in S: err(f'actor {a}: unknown source {k}')
for k in kpis:
    if k['s'] not in S: err(f'kpi source {k["s"]} unknown')

# research: validate and back-annotate features with the questions they inform
rq_of = {}
for q in research['questions']:
    for f in q['findings']:
        if f['kind'] not in KINDS or f['conf'] not in CONFS: err(f'{q["id"]}: bad kind/conf')
        for k in f.get('src', []):
            if k not in S: err(f'{q["id"]}: unknown source {k}')
        for i in f['ids']:
            if i not in ids: err(f'{q["id"]}: unknown feature id {i}')
            rq_of.setdefault(i, set()).add(q['id'])
for x in ZONES + LINES + POINTS: x['rq'] = sorted(rq_of.get(x['id'], []))

# flows
H = {k: v for k, v in flows['hubs'].items()}
for r in flows['routes']:
    check_feature(r, 'route')
    for h in r['path']:
        if h not in H: err(f'route {r["id"]}: unknown hub {h}')
    if r['c'] not in flows['commodities']: err(f'route {r["id"]}: unknown good {r["c"]}')
    r['rq'] = sorted(rq_of.get(r['id'], []))
for s_ in flows.get('sites', []):
    check_feature(s_, 'site')
    if s_['c'] not in flows['commodities']: err(f'site {s_["id"]}: unknown good')
for c_ in flows['commodities'].values():
    for k in c_.get('context_src', []):
        if k not in S: err(f'commodity context source {k} unknown')
for l in flows['links']:
    for k in l['src']:
        if k not in S: err(f'link {l["good"]}->{l["actor"]}: unknown source {k}')
nodes = {n['id'] for n in ents['nodes']}
for e in ents['edges']:
    if e['from'] not in nodes or e['to'] not in nodes: err(f'entity edge {e["from"]}->{e["to"]} unknown node')
    for k in e['src']:
        if k not in S: err(f'entity edge source {k} unknown')

ETYPES = {'command', 'alliance', 'money_documented', 'money_reported', 'money_disputed', 'revenue', 'revenue_reported', 'none'}
for dg in org['diagrams']:
    nid = {n['id'] for n in dg['nodes']}
    for n in dg['nodes']:
        for k in n.get('src', []):
            if k not in S: err(f'org {dg["id"]}/{n["id"]}: unknown source {k}')
    for e in dg['edges']:
        if e['from'] not in nid or e['to'] not in nid: err(f'org {dg["id"]}: edge {e["from"]}->{e["to"]} unknown node')
        if e['type'] not in ETYPES: err(f'org {dg["id"]}: bad edge type {e["type"]}')
        if e['type'] not in ('command',) and not e.get('src'): err(f'org {dg["id"]}: {e["from"]}->{e["to"]} ({e["type"]}) needs a source')
        for k in e.get('src', []):
            if k not in S: err(f'org {dg["id"]}: unknown source {k}')
if errors:
    print('\n'.join('✗ ' + e for e in errors)); print(f'{len(errors)} problem(s)'); sys.exit(1)
print(f'✓ valid: {len(ZONES)} zones, {len(LINES)} lines, {len(POINTS)} points, {len(flows["routes"])} routes, {len(S)} sources, {len(research["questions"])} research questions')
if '--check' in sys.argv: sys.exit(0)

stamp = datetime.date.today().isoformat()
HDR = f'// GENERATED by scripts/build.py on {stamp}. Do not edit: change data/ and rebuild.\n'
def js(path, name, obj):
    open(J('dashboard', path), 'w', encoding='utf-8').write(HDR + f'window.{name} = ' + json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + ';\n')
js('data.js', 'SAHEL', {'S': S, 'ACTORS': actors, 'ZONES': ZONES, 'LINES': LINES, 'POINTS': POINTS, 'EVENTS': [[e['date'], e['label']] for e in events], 'TIMELINE': events, 'CASES': cases, 'GLOSSARY': glossary,
    'KPIS': kpis, 'PHOTOS': photos, 'CONFIG': cfg, 'RESEARCH': research, 'BUILT': stamp})
js('flows-data.js', 'FLOWS', {'S': S, 'C': flows['commodities'], 'H': {k: [v[0], v[1], v[2]] for k, v in H.items()},
    'ROUTES': [{**r, 'path': [H[h] for h in r['path']]} for r in flows['routes']], 'SITES': flows.get('sites', []), 'MECH': flows['mechanisms'], 'ACT': flows['beneficiaries'],
    'LINKS': [[l['good'], l['mechanism'], l['actor'], l['conf'], l['note'], l['src']] for l in flows['links']], 'KPIS': flows['kpis']})
js('ucdp.js', 'UCDP', ucdp)
js('entities.js', 'ENTITIES', ents)
js('org.js', 'ORG', org)
if mirror: js('mirror.js', 'MIRROR', mirror)

# downloads
D = J('dashboard', 'downloads'); os.makedirs(D, exist_ok=True)
for name in ('zones.geojson', 'lines.geojson', 'points.geojson'):
    open(os.path.join(D, name), 'w', encoding='utf-8').write(open(J('data', REGION, name), encoding='utf-8').read())
json.dump({'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {k: v for k, v in r.items() if k != 'path'},
    'geometry': {'type': 'LineString', 'coordinates': [H[h][:2] for h in r['path']]}} for r in flows['routes']]},
    open(os.path.join(D, 'global-flows.geojson'), 'w', encoding='utf-8'), ensure_ascii=False)
with open(os.path.join(D, 'ucdp-monthly-cells.csv'), 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['actor', 'month', 'cell_lon', 'cell_lat', 'events', 'deaths_best', 'events_with_russia', 'new_ground'])
    for a, i, x, y, n, d, ru, nw in ucdp['cells']: w.writerow([ucdp['actors'][a], ucdp['months'][i], x, y, n, d, ru, nw])
if mirror:
    with open(os.path.join(D, 'gold-mirror-statistics.csv'), 'w', newline='') as f:
        w = csv.writer(f); w.writerow(['exporter', 'partner', 'year', 'declared_exports_usd', 'partner_reported_imports_usd', 'gap_usd', 'declared_exports_kg', 'partner_reported_imports_kg'])
        for r in mirror['reporters'].values():
            for p in r['pairs']: w.writerow([r['name'], p['partner'], p['year'], round(p['declared_exports_usd']), round(p['partner_imports_usd']), round(p['partner_imports_usd'] - p['declared_exports_usd']), round(p['declared_exports_kg']), round(p['partner_imports_kg'])])
with open(os.path.join(D, 'sources.csv'), 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['key', 'title', 'url']); [w.writerow([k, v['t'], v['u']]) for k, v in S.items()]
with open(os.path.join(D, 'entities.csv'), 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['from', 'to', 'type', 'detail', 'sources'])
    nm = {n['id']: n['name'] for n in ents['nodes']}
    for e in ents['edges']: w.writerow([nm[e['from']], nm[e['to']], e['type'], e['detail'], ';'.join(e['src'])])
json.dump(research, open(os.path.join(D, 'research-questions.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print('✓ built dashboard bundles and downloads/')
