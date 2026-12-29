"""Citation counts from OpenAlex (https://openalex.org), requested in batches of 50 works."""
import re
import requests

API = 'https://api.openalex.org/works'


def clean_doi(doi):
    doi = doi.strip().replace('\\', '').lower()
    return re.sub(r'^https?://(dx\.)?doi\.org/', '', doi)


def doi_map(entries):
    """BibTeX entries -> {citation key: normalised DOI}."""
    return {e['ID']: clean_doi(e.get('doi') or e.get('DOI')) for e in entries if (e.get('doi') or e.get('DOI'))}


def _query(field, ids):
    # Quoting is not needed; DOIs containing separators of the filter syntax are skipped by the caller.
    res = requests.get(API, timeout=30, params={
        'filter': f'{field}:' + '|'.join(ids), 'per-page': 100, 'select': 'id,doi,cited_by_count'})
    res.raise_for_status()
    return res.json()['results']


def fetch_citations(nodes, dois):
    """Return {node id: citations}. The explicit `openalex` id of a milestone has priority over its DOI."""
    by_oa = {n['openalex']: n['id'] for n in nodes if n.get('openalex')}
    by_doi = {dois[n['id']]: n['id'] for n in nodes
              if not n.get('openalex') and n['id'] in dois and not re.search(r'[|,]', dois[n['id']])}
    counts = {}
    for field, index in (('openalex', by_oa), ('doi', by_doi)):
        ids = sorted(index)
        for i in range(0, len(ids), 50):
            for work in _query(field, ids[i:i + 50]):
                key = work['id'].rsplit('/', 1)[1] if field == 'openalex' else clean_doi(work['doi'])
                if key in index:
                    # A DOI may have duplicated records in OpenAlex: keep the most cited one.
                    counts[index[key]] = max(counts.get(index[key], 0), work['cited_by_count'])
    return counts
