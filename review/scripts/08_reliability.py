"""Reliability figures of the article: initial expert list, sensitivity of IC2 and works selected only by judgement.
Usage: python 08_reliability.py <corpus.jsonl>"""
import csv, json, os, re, subprocess, sys
import frontmatter

BEFORE = '61b2edc'  # Last commit before the systematic process
works = [json.loads(l) for l in open(sys.argv[1], encoding='utf-8')]
decisions = {r['openalex']: r for r in csv.DictReader(open('review/data/decisions.csv', encoding='utf-8'))}
criteria = lambda r: set(re.findall(r'IC\d', r['criteria']))

files = subprocess.run(['git', '-c', 'core.quotepath=off', 'ls-tree', '--name-only', BEFORE, 'milestones/'],
                       capture_output=True, text=True, check=True).stdout.splitlines()
files = [f for f in files if f.endswith('.md') and 'template' not in f]
kept = [f for f in files if os.path.exists(f)]
found = [decisions.get(str(frontmatter.load(f).get('openalex'))) for f in kept]
computed = sum(bool(r and criteria(r) & {'IC2', 'IC4', 'IC5'}) for r in found)
print(f'initial list: {len(files)}, kept {len(kept)}, retrieved by the search {sum(r is not None for r in found)} of the kept ones, '
      f'computed criteria {computed}, only award {sum(bool(r and "IC1" in criteria(r) and not criteria(r) & {"IC2", "IC4", "IC5"}) for r in found)}, '
      f'only judgement {sum(bool(r and criteria(r) == {"IC3"}) for r in found)}')
for limit in (100, 75, 50):
    above = [w['oa'] for w in works if int(w['local'] or 0) >= limit]
    print(f'local citations >= {limit}: {len(above)} works, {sum(o in decisions for o in above)} with a decision')
included = [r for r in decisions.values() if r['decision'] == 'included']
print(f'selected only by judgement: {sum(criteria(r) == {"IC3"} for r in included)} of {len(included)}')
