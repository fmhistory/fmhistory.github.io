"""Step 3 - Enrich candidates with OpenAlex metadata (abstract, citations, references).

Usage: python -I 02_enrich_openalex.py <candidates.jsonl> <out.jsonl>
Resumable: DOIs already present in <out.jsonl> are not requested again.
"""
import json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
API = 'https://api.openalex.org/works'
SELECT = 'id,doi,title,publication_year,cited_by_count,referenced_works,abstract_inverted_index,primary_location,type,authorships'
STRICT = re.compile(r"""feature[\s-]*(oriented\s+)?(model|diagram|configurat|cardinal|constraint|interaction|toggle|locali?[sz]?ation|location)
 |feature[\s-]oriented|product[\s-]+(line|famil)|software\s+famil|variabilit|variation\s+point|configurable\s+(soft|sys)|[\s-]configurable\s
 |configuration\s+space|staged\s+config|(knowledge[\s-]based|product|software)\s+configurat|uniform\s+(random\s+)?sampling|\#\s*sat\b|knowledge\s+compil
 |delta[\s-]oriented|domain\s+(analysis|engineering)|generative\s+(program|software)|kconfig|\#ifdef|preprocessor|software\s+(reuse|factor)|mass\s+customi""", re.I | re.X)
NOISE = re.compile(r'journals/(remotesensing|sensors|staeors|tgrs|bspc|neuroimage|ijon|tim|eswa|asc|access|lgrs|tip|pami|mta|corr|bmc|cbm|jbhi|entropy)|conf/(icassp|embc|fpl|icra|iros|iscas|igarss|interspeech|smc|nips|ipps|cinc|ijcnn|icip|cvpr|eccv|iccv|date|isca|icpr|bibm|dac|miccai|globecom|icc)/')
FMSPL = re.compile(r'feature (model(s|l?ing)?|diagram)s?\b.*(product|configur|variab|analy|sat|constraint|reason)|product line|software variab|variability (model|manag|lang)|configurable s|software product', re.I)

def text(inv):
    if not inv: return ''
    pos = sorted((p, w) for w, ps in inv.items() for p in ps)
    return ' '.join(w for _, w in pos)

def slim(w):
    src = ((w.get('primary_location') or {}).get('source') or {})
    return {'oa': w['id'].rsplit('/', 1)[1], 'doi': (w.get('doi') or '').replace('https://doi.org/', '').lower() or None,
            'title': w.get('title'), 'year': w.get('publication_year'), 'cites': w.get('cited_by_count'), 'type': w.get('type'),
            'venue': src.get('display_name'), 'authors': [a['author']['display_name'] for a in w.get('authorships', [])][:12],
            'refs': [r.rsplit('/', 1)[1] for r in w.get('referenced_works') or []], 'abstract': text(w.get('abstract_inverted_index'))}

def get(params, tries=4):
    url = API + '?' + urllib.parse.urlencode(params, safe=':|,*')
    for t in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=50) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(2 ** t * 2); continue
            print('HTTP', e.code, url[:150]); return None
        except Exception as e: time.sleep(2 ** t)
    print('gave up', url[:120]); return None

def batch(kind, ids):
    d = get({'filter': f'{kind}:' + '|'.join(ids), 'per-page': 100, 'select': SELECT})
    return [slim(w) for w in d['results']] if d else []

if __name__ == '__main__':
    src, dst = sys.argv[1:3]
    recs = [json.loads(l) for l in open(src)]
    want = {r['doi'] for r in recs if r['doi'] and not re.search(r'[|,&]', r['doi']) and
            (r['dedicated'] or (STRICT.search(r['title']) and (not NOISE.search(r['key']) or FMSPL.search(r['title']))))}
    try: have = {json.loads(l)['doi'] for l in open(dst)}
    except FileNotFoundError: have = set()
    todo = sorted(want - have); print('wanted', len(want), 'to fetch', len(todo))
    with ThreadPoolExecutor(6) as ex, open(dst, 'a') as f:
        n = 0
        for res in ex.map(lambda i: batch('doi', todo[i:i + 50]), range(0, len(todo), 50)):
            for w in res: f.write(json.dumps(w, ensure_ascii=False) + '\n'); n += 1
    print('fetched', n)
