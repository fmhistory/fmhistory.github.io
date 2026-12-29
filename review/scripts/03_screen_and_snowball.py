"""Steps 1-2 - Topic screening and backward/forward snowballing.

Usage: python -I 03_screen_and_snowball.py <dblp.jsonl> <oa_core.jsonl> <workdir>
Topic levels: A = feature/variability model is explicit in title or abstract; B = SPL/variability
context only; None = off topic (EC2). Local citations = citations received from A+B papers.
"""
import collections, importlib, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
oa = importlib.import_module('02_enrich_openalex')
A = re.compile(r'feature[\s-]+(model|diagram|tree|configuration model|cardinalit)|variability[\s-]+(model|language|specification)|cardinality-based feature|orthogonal variability|\bFODA\b|\bUVL\b|decision model(ing|ling)? .*(product line|variab)|feature-oriented domain', re.I)
CTX = re.compile(r'product[\s-]+(line|famil)|variabilit|configurable (soft|sys)|highly[\s-]configurable|software famil|program famil|feature[\s-]oriented (program|soft|domain|reuse)|domain (engineering|analysis)|(product|knowledge-based|software) configurat|variation point|preprocessor|kconfig|configuration space|mass customi|software reuse', re.I)
OFF = re.compile(r'heart rate|climate|genom|EEG|image (classif|segment|retriev)|speech|gait|cardiac|gene express|natural variability|interannual|clinical|patient|rainfall|galax', re.I)

def level(title, abstract):
    t = f'{title or ""} . {abstract or ""}'
    if OFF.search(t) and not re.search(r'product line|feature model', t, re.I): return None
    if A.search(t) and (CTX.search(t) or re.search(r'feature (model|diagram)', title or '', re.I)): return 'A'
    return 'B' if CTX.search(t) else None

def dump(path, rows):
    with open(path, 'w') as f:
        for r in rows: f.write(json.dumps(r, ensure_ascii=False) + '\n')

if __name__ == '__main__':
    dblp, core, wd = sys.argv[1:4]
    D = {r['doi']: r for r in map(json.loads, open(dblp)) if r['doi']}
    W = {}
    for w in map(json.loads, open(core)):
        d = D.get(w['doi'])
        if d: w.update(key=d['key'], dedicated=d['dedicated'], title=d['title'], authors=d['authors'] or w['authors'], year=int(d['year']),
                       venue=d.get('journal') or d.get('booktitle') or w['venue'])
        w['source'] = 'manual' if w.get('dedicated') else 'automatic'
        W[w['oa']] = w
    for w in W.values(): w['level'] = level(w['title'], w['abstract'])
    print('initial', len(W), collections.Counter((w['source'], w['level']) for w in W.values()))
    # backward: works outside the corpus referenced by >= 8 on-topic papers
    def local():
        return collections.Counter(r for w in W.values() if w['level'] for r in set(w['refs']))
    cache = f'{wd}/snowball.jsonl'
    if not os.path.exists(cache):
        lc = local(); ids = [i for i, n in lc.items() if n >= 8 and i not in W]
        print('backward: distinct refs', len(lc), 'to resolve', len(ids)); new = {}
        with ThreadPoolExecutor(6) as ex:
            for res in ex.map(lambda i: oa.batch('openalex', ids[i:i + 50]), range(0, len(ids), 50)):
                for w in res: new[w['oa']] = dict(w, source='backward')
            # forward: citing works of the most locally cited level-A papers
            seeds = [i for i, n in lc.most_common(1200) if (W.get(i) or {}).get('level') == 'A' or (i in new and A.search(new[i]['title'] or ''))][:60]
            def fwd(s):
                out, page = [], 1  # keyless access: page=N (cursor paging requires an API key)
                while page <= 10:
                    d = oa.get({'filter': f'cites:{s}', 'per-page': 200, 'page': page, 'select': oa.SELECT})
                    if d is None: raise RuntimeError(f'forward snowballing incomplete for {s}, page {page}')
                    out += [oa.slim(w) for w in d['results']]
                    if page * 200 >= d['meta']['count']: break
                    page += 1
                return out
            for s, res in zip(seeds, ex.map(fwd, seeds)):
                for w in res:
                    if w['oa'] not in W and w['oa'] not in new: new[w['oa']] = dict(w, source='forward')
        json.dump(seeds, open(f'{wd}/forward_seeds.json', 'w')); dump(cache, new.values())
    for w in map(json.loads, open(cache)):
        w['level'] = level(w['title'], w['abstract']); W.setdefault(w['oa'], w)
    print('after snowballing', len(W), collections.Counter((w['source'], w['level']) for w in W.values()))
    lc = local()
    for w in W.values(): w['local'] = lc[w['oa']]
    dump(f'{wd}/corpus.jsonl', W.values())
