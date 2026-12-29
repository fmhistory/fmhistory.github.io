"""Audit of the selection: citation main path, survey recall, uncovered terms, support of the links, stories.

Usage: python review/scripts/05_audit.py <corpus.jsonl>     (corpus.jsonl is written by 03_screen_and_snowball.py)
Writes review/data/links.csv. Exits with an error if a work required by IC2, IC4 or IC5 has no decision or a story is broken.
"""
import collections, csv, json, re, sys
import bibtexparser, frontmatter, glob
SURVEY = re.compile(r'survey|literature review|mapping study|systematic (review|mapping)|state of the art|roadmap|overview|years (of|later)|tertiary|landscape|taxonomy|histor', re.I)

def main_path(W, n=30):
    """Key-route main path: search path count over the citation graph, expanded from the n heaviest links."""
    S = {i: w for i, w in W.items() if w['level'] == 'A' and w['year']}
    out, inn = collections.defaultdict(set), collections.defaultdict(set)
    rank = lambda i: (S[i]['year'], i)
    for k in S:
        for p in W[k]['refs']:
            if p in S and rank(p) < rank(k): out[p].add(k); inn[k].add(p)
    a, b, order = {}, {}, sorted(S, key=rank)
    for i in order: a[i] = sum(a[p] for p in inn[i]) or 1
    for i in reversed(order): b[i] = sum(b[k] for k in out[i]) or 1
    e = {(p, k): a[p] * b[k] for p in out for k in out[p]}
    path = set()
    for p, k in sorted(e, key=lambda x: (-e[x], x))[:n]:
        path |= {p, k}
        x = p
        while inn[x]: x = max(sorted(inn[x]), key=lambda q: e[q, x]); path.add(x)
        x = k
        while out[x]: x = max(sorted(out[x]), key=lambda q: e[x, q]); path.add(x)
    return path

def survey_core(W, n=100):
    """The n on-topic works most cited by the secondary studies of the corpus."""
    sv = [i for i, w in W.items() if w['level'] and w['year'] and SURVEY.search(w['title'] or '') and len(w['refs']) >= 15]
    c = collections.Counter(r for s in sv for r in set(W[s]['refs']))
    return len(sv), set([i for i, _ in sorted(c.items(), key=lambda x: (-x[1], x[0])) if i in W and W[i]['level']][:n])

if __name__ == '__main__':
    W = {w['oa']: w for w in map(json.loads, open(sys.argv[1]))}
    dec = {r['openalex']: r for r in csv.DictReader(open('review/data/decisions.csv'))}
    ms = {m['id']: m for m in (frontmatter.load(p).metadata for p in glob.glob('milestones/*.md') if 'template' not in p)}
    year = {e['ID']: int(e['year']) for e in bibtexparser.load(open('static/data/publications.bib', encoding='utf-8')).entries}
    errors = []
    nsv, core = survey_core(W)
    required = {'IC2 (>= 100 local citations, any topic)': {i for i, w in W.items() if w['local'] >= 100},
                'IC4 (main path)': main_path(W), f'IC5 (100 works most cited by {nsv} surveys)': core}
    for name, ids in required.items():
        miss = [i for i in ids if i not in dec]
        n = collections.Counter(dec[i]['decision'] for i in ids if i in dec)
        print(f'{name}: {len(ids)} works, {dict(n)}, undecided {len(miss)}')
        errors += [f'undecided {i} {W[i]["title"]}' for i in miss]
    # links: does the child (or a work merged into it) cite the parent (or a work merged into it)?
    own, oa = collections.defaultdict(set), {}
    for i, r in dec.items():
        if r['decision'] != 'excluded': own[r['milestone_or_reason']].add(i)
        if r['decision'] == 'included': oa[r['milestone_or_reason']] = i
    errors += [f'decision points to unknown milestone {k}' for k in own if k not in ms]
    errors += [f'milestone without decision {k}' for k in ms if k not in oa and k not in ('Lubars1988_ROSE', 'Moore1989_KAPTUR')]
    rows = []
    for k, m in sorted(ms.items()):
        main = set(W[oa[k]]['refs']) if oa.get(k) in W else set()
        rest = {r for i in own[k] if i in W for r in W[i]['refs']}
        for p in m.get('parents') or []:
            s = 'cited' if own[p] & main else 'cited by merged work' if own[p] & rest else 'proposed' if main else 'proposed (no references in OpenAlex)'
            rows.append([p, k, s, m.get('reviewed', 'pre-existing')])
    csv.writer(open('review/data/links.csv', 'w')).writerows([['source', 'target', 'support', 'reviewed']] + rows)
    print('links', len(rows), dict(collections.Counter(r[2] for r in rows)))
    linked = {x for r in rows for x in r[:2]}
    print('isolated milestones:', sorted(set(ms) - linked) or 'none')
    # stories
    stories = json.load(open('static/data/stories.json', encoding='utf-8'))
    for s in stories:
        key = s['key']
        errors += [f'{s["id"]}: unknown milestone {m}' for m in key + s['supporting'] if m not in ms]
        errors += [f'{s["id"]}: {b} precedes {a}' for a, b in zip(key, key[1:]) if year.get(a, 0) > year.get(b, 0)]
        print(f'story {s["id"]} {s["title"]}: {len(key)} key, {len(s["supporting"])} supporting')
    told = {m for s in stories for m in s['key'] + s['supporting']}
    errors += [f'milestone in no story {k}' for k in ms if k not in told]
    print('key milestones overall:', len({m for s in stories for m in s['key']}))
    print('\n'.join(errors) or 'no errors'); sys.exit(bool(errors))
