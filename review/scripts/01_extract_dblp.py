"""Step 1.1/1.2 - Extract candidate records from the official DBLP XML dump.

Usage: python -I 01_extract_dblp.py <dblp.xml> <out.jsonl>

Keeps a record when (V) it belongs to a dedicated venue, whose proceedings are taken
complete, or (T) its title matches the search string, whatever the venue.
"""
import html, json, os, re, sys
from multiprocessing import Pool

DEDICATED = {  # DBLP key prefix -> venue
    'conf/splc': 'SPLC', 'conf/vamos': 'VaMoS', 'conf/confws': 'ConfWS', 'conf/icsr': 'ICSR',
    'conf/pfe': 'PFE', 'conf/variability': 'VARIABILITY', 'conf/fosd': 'FOSD', 'conf/ssr': 'SSR',
    'conf/models/modevar': 'MODEVAR', 'conf/gpce': 'GPCE',
}
TITLE = re.compile(r"""
    feature[\s-]*(oriented|based)?[\s-]*(model(?!s?\s+(selection|fusion|extract))|diagram|tree\s+grammar|configur)
  | feature[\s-]oriented | feature\s+(interaction|localization|location|cardinalit|constraint|toggle)
  | product[\s-]+(line|famil) | software\s+famil(y|ies) | famil(y|ies)\s+of\s+(software|programs|systems)
  | variabilit(y|ies)\s*(-|\s)*(model|manag|language|aware|analy|mechanism|in\s+(software|space|time|the)|implement|bug|extract|descri|spec|evol|reali|mining|bind|info|requir|resol|handl|point|driven|intensive|support|and)
  | software\s+variabilit | (runtime|dynamic|orthogonal|textual|common|universal|process|architectur\w*)\s+variabilit
  | variation\s+point | (highly[\s-]|software[\s-])configurable | configurable\s+(software|systems)
  | configuration\s+space | (staged|knowledge[\s-]based|product|software)\s+configurat(ion|or)
  | uniform\s+(random\s+)?sampling | \#\s*sat\b | knowledge\s+compil
  | decision\s+model(l?ing)?\b.*(variab|product) | delta[\s-](oriented|model)
  | domain\s+(analysis|engineering) | generative\s+(program|software) | \bkconfig\b
  | (linux|kernel)\b.*(variab|configur|feature) | \#ifdef | preprocessor | transfer.*(performance).*config
  | performance.*(configurable|configurations) | mass\s+customi[sz]ation | software\s+(reuse|factor(y|ies))
""", re.I | re.X)
START = re.compile(rb'<(article|inproceedings|proceedings|incollection|phdthesis|book) ([^>]*)>')
KINDS = (b'article', b'inproceedings', b'incollection', b'phdthesis', b'book')
FIELD = re.compile(r'<(title|author|year|month|journal|booktitle|volume|number|pages|ee|publisher|school|crossref|isbn)(?: [^>]*)?>(.*?)</\1>', re.S)

def parse(kind, attrs, body):
    key = re.search(rb'key="([^"]+)"', attrs).group(1).decode()
    venue = next((v for p, v in DEDICATED.items() if key.startswith(p + '/')), None)
    text = body.decode('latin-1')
    m = re.search(r'<title[^>]*>(.*?)</title>', text, re.S)
    if not m: return None
    title = html.unescape(re.sub('<[^>]+>', '', m.group(1))).strip().rstrip('.')
    if not venue and not TITLE.search(title): return None
    rec = {'key': key, 'kind': kind.decode(), 'dedicated': venue, 'title_match': bool(TITLE.search(title)), 'title': title, 'authors': [], 'ee': []}
    for tag, val in FIELD.findall(text):
        val = html.unescape(re.sub('<[^>]+>', '', val)).strip()
        if tag == 'author': rec['authors'].append(re.sub(r' \d{4}$', '', val))
        elif tag == 'ee': rec['ee'].append(val)
        elif tag != 'title': rec.setdefault(tag, val)
    doi = next((e.split('doi.org/', 1)[1] for e in rec['ee'] if 'doi.org/' in e), None)
    rec['doi'] = doi.lower() if doi else None
    return rec

def work(a):
    path, lo, hi = a
    out, n = [], 0
    with open(path, 'rb') as f:
        f.seek(lo); buf = b''; pos = lo
        while True:
            chunk = f.read(1 << 24)
            if not chunk and not buf: break
            buf += chunk; base = pos; pos += len(chunk); i = 0
            start_abs = pos - len(buf); stop = False
            while True:
                m = START.search(buf, i)
                if not m: i = max(i, len(buf) - 400); break
                if start_abs + m.start() >= hi: stop = True; break
                end = buf.find(b'</' + m.group(1) + b'>', m.end())
                if end < 0: i = m.start(); break
                n += 1
                if m.group(1) in KINDS and b'key="homepages' not in m.group(2):
                    r = parse(m.group(1), m.group(2), buf[m.end():end])
                    if r: out.append(r)
                i = end
            buf = buf[i:]
            if stop or not chunk: break
    return n, out

if __name__ == '__main__':
    src, dst = sys.argv[1:3]
    size, k = os.path.getsize(src), 40
    step = size // k + 1
    total, recs = 0, {}
    with Pool(8) as p:
        for n, out in p.imap(work, [(src, i * step, min(size, (i + 1) * step)) for i in range(k)]):
            total += n; recs.update((r['key'], r) for r in out)
    with open(dst, 'w') as f:
        for k_ in sorted(recs): f.write(json.dumps(recs[k_], ensure_ascii=False) + '\n')
    print('records scanned', total, 'kept', len(recs))
