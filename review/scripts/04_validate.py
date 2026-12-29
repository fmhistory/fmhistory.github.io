"""Consistency checks on the milestones. Usage: python review/scripts/04_validate.py"""
import collections, glob, sys
import bibtexparser, frontmatter
nodes = {}
errors = []
for path in sorted(glob.glob('milestones/*.md')):
    if path.endswith('template.md'): continue
    m = frontmatter.load(path).metadata
    if m['id'] in nodes: errors.append(f"duplicated id {m['id']}")
    nodes[m['id']] = m
bib = bibtexparser.load(open('static/data/publications.bib', encoding='utf-8')).entries
year = {e['ID']: int(e['year']) for e in bib}
errors += [f'duplicated bib key {k}' for k, n in collections.Counter(e['ID'] for e in bib).items() if n > 1]
for k, m in nodes.items():
    if k not in year: errors.append(f'{k}: no BibTeX entry'); continue
    errors += [f'{k}: missing {f}' for f in ('title', 'longtitle', 'description', 'concepts', 'hierarchy') if not m.get(f)]
    if len(m['hierarchy']) < 1: errors.append(f'{k}: empty hierarchy')
    for p in m.get('parents') or []:
        if p not in nodes: errors.append(f'{k}: unknown parent {p}')
        elif year[p] > year[k]: errors.append(f'{k} ({year[k]}): later parent {p} ({year[p]})')
print(len(nodes), 'milestones;', sum(not m.get('reviewed', True) for m in nodes.values()), 'pending manual review')
print('\n'.join(errors) or 'no errors'); sys.exit(bool(errors))
