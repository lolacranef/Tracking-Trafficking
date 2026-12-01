"""Download the latest UCDP event releases and aggregate them to monthly grid cells for a region.

Usage: python3 scripts/fetch_ucdp.py data/sahel/config.json data/derived/ucdp_monthly.json
Downloads go to a temporary directory and are treated as data only.
"""
import csv, io, json, math, re, sys, tempfile, urllib.request, zipfile, collections, os

UA = {'User-Agent': 'tracking-trafficking-dashboard/1.0 (research)'}
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300) as r:
        return r.read()

def latest_links():
    html = get('https://ucdp.uu.se/downloads/').decode('utf-8', 'replace')
    ged = sorted(set(re.findall(r'https://ucdp\.uu\.se/downloads/ged/ged\d+-csv\.zip', html)))
    cand = sorted(set(re.findall(r'https://ucdp\.uu\.se/downloads/candidateged/GEDEvent_v[\w.]+?\.csv', html)))
    if not ged: raise SystemExit('No GED download link found')
    return ged[-1], cand

def rows_from(blob, is_zip):
    if is_zip:
        z = zipfile.ZipFile(io.BytesIO(blob)); name = [n for n in z.namelist() if n.endswith('.csv')][0]
        text = z.read(name).decode('utf-8')
    else:
        text = blob.decode('utf-8')
    return csv.DictReader(io.StringIO(text))

def main(cfg_path, out_path):
    cfg = json.load(open(cfg_path, encoding='utf-8'))
    W, S, E, N = cfg['events_bbox']; start = cfg['events_start']; CELL = cfg['grid_deg']['events']
    rules = cfg['event_actors']; A = list(rules)
    def actors(a, b):
        out = set()
        for k, r in rules.items():
            if any(m in a or m in b for m in r.get('match_any', [])) or any(m in (a, b) for m in r.get('match_exact', [])): out.add(k)
        return out
    ged_url, cand_urls = latest_links()
    print('GED:', ged_url); print('Candidate files:', len(cand_urls))
    events = {}; ged_max = '0000'
    for r in rows_from(get(ged_url), True):
        d = r['date_start'][:10]
        ged_max = max(ged_max, d)
        events[('g', r['id'])] = r
    for u in cand_urls:
        for r in rows_from(get(u), False):
            if r['date_start'][:10] > ged_max: events[('c', r['id'])] = r  # candidate data only after the final release ends
    rows = []
    for r in events.values():
        try: lat, lon = float(r['latitude']), float(r['longitude'])
        except ValueError: continue
        if not (W <= lon <= E and S <= lat <= N): continue
        d = r['date_start'][:10]
        if d < start or int(r['where_prec'] or 9) > 3: continue
        acts = actors(r['side_a'], r['side_b'])
        if not acts: continue
        ru = 'Russia' in r['side_a'] or 'Russia' in r['side_b']
        rows.append((d[:7], lon, lat, acts, int(float(r['best'] or 0)), ru))
    months = sorted({m for m, *_ in rows}); y, mo = map(int, months[0].split('-')); allm = []
    while True:
        k = f'{y}-{mo:02d}'; allm.append(k)
        if k == months[-1]: break
        mo += 1
        if mo == 13: y, mo = y + 1, 1
    idx = {m: i for i, m in enumerate(allm)}
    cells = collections.defaultdict(lambda: [0, 0, 0]); totals = {a: [0] * len(allm) for a in A}; deaths = {a: [0] * len(allm) for a in A}
    for m, lon, lat, acts, best, ru in rows:
        cx = round(math.floor(lon / CELL) * CELL + CELL / 2, 2); cy = round(math.floor(lat / CELL) * CELL + CELL / 2, 2)
        for a in acts:
            c = cells[(a, idx[m], cx, cy)]; c[0] += 1; c[1] += best; c[2] += 1 if (ru and a == 'STATE') else 0
            totals[a][idx[m]] += 1; deaths[a][idx[m]] += best
    hist = collections.defaultdict(list)
    for (a, i, cx, cy) in cells: hist[(a, cx, cy)].append(i)
    out = []
    for (a, i, cx, cy), (n, dth, ru) in sorted(cells.items(), key=lambda kv: (kv[0][1], kv[0][0])):
        new = 1 if (i >= 12 and not [j for j in hist[(a, cx, cy)] if i - 12 <= j < i]) else 0
        out.append([A.index(a), i, cx, cy, n, dth, ru, new])
    data = {'cell': CELL, 'months': allm, 'actors': A, 'cells': out, 'totals': totals, 'deaths': deaths, 'n_events': len(rows),
            'source': f'UCDP GED ({os.path.basename(ged_url)}) + UCDP Candidate Events to {allm[-1]}', 'ged_end': ged_max}
    json.dump(data, open(out_path, 'w', encoding='utf-8'), separators=(',', ':'))
    print(len(rows), 'events', allm[0], '→', allm[-1])

if __name__ == '__main__':
    main(*sys.argv[1:3])
