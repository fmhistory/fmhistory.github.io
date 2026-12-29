"""Citations between product configuration and feature models / product lines (table of story S5 in the article).
Usage: python 07_communities.py <corpus.jsonl>"""
import json,sys,re
W={}
for l in open(sys.argv[1]):
    r=json.loads(l); W[r['oa']]=r
Y=lambda o:int(W[o]['year'] or 0)
C={o for o,r in W.items() if re.search(r'product configur|configurator|knowledge[- ]based configur|configuration (system|problem|task|knowledge)|configuration workshop|mass custom',(r['title']+' '+str(r['venue'])).lower()) and not re.search('feature|product[ -]line|variability|software',r['title'].lower())}
F={o for o,r in W.items() if re.search(r'feature[- ](model|diagram)|product[ -]line|variability',r['title'].lower())}-C
print('config',len(C),'fm/spl',len(F))
for a,b in((1980,2004),(2005,2011),(2012,2018),(2019,2026)):
    row=[]
    for X,Z in((C,C),(C,F),(F,F),(F,C)):
        src=[o for o in X if a<=Y(o)<=b and W[o]['refs']]
        row.append((len(src),sum(len(set(W[o]['refs'])&Z) for o in src),sum(bool(set(W[o]['refs'])&Z) for o in src)))
    print(a,b,'C>C C>F F>F F>C (n,refs,works>=1)',row)
