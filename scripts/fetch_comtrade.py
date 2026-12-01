"""Mirror statistics for gold (HS 7108): what Sahel countries report exporting vs what partners report importing.

Usage: python3 scripts/fetch_comtrade.py data/sahel/config.json data/derived/comtrade_gold.json
Uses the UN Comtrade public preview API (no key; rate-limited).
"""
import json, sys, time, urllib.request, urllib.parse, collections
UA = {'User-Agent': 'tracking-trafficking-dashboard/1.0 (research)'}
BASE = 'https://comtradeapi.un.org/public/v1/preview/C/A/HS?'
def get(params):
    for k in range(8):
        time.sleep(2.5)
        try:
            with urllib.request.urlopen(urllib.request.Request(BASE + urllib.parse.urlencode(params), headers=UA), timeout=60) as r:
                j = json.load(r)
            if 'data' in j: return j['data']
        except Exception as e:  # noqa: BLE001 - retry on rate limits / transient errors
            print('retry', params, e, file=sys.stderr)
        time.sleep(5 * (k + 1))
    raise SystemExit('Comtrade unavailable')
def clean(rows):
    return [r for r in rows if r.get('customsCode') == 'C00' and r.get('motCode') == 0 and r.get('partner2Code') == 0]

def main(cfg_path, out_path):
    cfg = json.load(open(cfg_path, encoding='utf-8'))['comtrade']
    ref = json.load(urllib.request.urlopen(urllib.request.Request('https://comtradeapi.un.org/files/v1/app/reference/partnerAreas.json', headers=UA), timeout=60))
    names = {str(x['id']): x['text'] for x in ref['results']}
    out = {'hs': cfg['hs'], 'years': cfg['years'], 'reporters': {}}
    for code, name in cfg['reporters'].items():
        exp, mir = [], []
        for y in cfg['years']:  # the preview API takes one period per request
            exp += clean(get({'reporterCode': code, 'period': y, 'cmdCode': cfg['hs'], 'flowCode': 'X'}))
            mir += clean(get({'partnerCode': code, 'period': y, 'cmdCode': cfg['hs'], 'flowCode': 'M'}))
        by = collections.defaultdict(lambda: {'declared_exports_usd': 0, 'declared_exports_kg': 0, 'partner_imports_usd': 0, 'partner_imports_kg': 0})
        for r in exp:
            if r['partnerCode'] == 0: continue
            k = (str(r['partnerCode']), r['refYear']); by[k]['declared_exports_usd'] += r.get('primaryValue') or 0; by[k]['declared_exports_kg'] += r.get('netWgt') or 0
        for r in mir:
            k = (str(r['reporterCode']), r['refYear']); by[k]['partner_imports_usd'] += r.get('primaryValue') or 0; by[k]['partner_imports_kg'] += r.get('netWgt') or 0
        world = {r['refYear']: r.get('primaryValue') or 0 for r in exp if r['partnerCode'] == 0}
        out['reporters'][code] = {'name': name, 'world_exports_usd': world,
            'pairs': [{'partner': names.get(p, p), 'partner_code': p, 'year': y, **v} for (p, y), v in sorted(by.items(), key=lambda kv: (kv[0][1], -kv[1]['partner_imports_usd']))]}
        print(name, len(exp), 'export rows,', len(mir), 'mirror rows')
    json.dump(out, open(out_path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

if __name__ == '__main__':
    main(*sys.argv[1:3])
