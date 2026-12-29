"""Update the citation counts of the timeline from OpenAlex.

Usage: python scripts/update_citations.py [--only-missing]
"""
import argparse
import json

import bibtexparser

from citations import doi_map, fetch_citations

JSON_FILE = 'static/data/timeline_data.json'
BIB_FILE = 'static/data/publications.bib'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--only-missing', action='store_true', help='only milestones without citations')
    args = parser.parse_args()
    with open(BIB_FILE, encoding='utf-8') as f:
        dois = doi_map(bibtexparser.load(f).entries)
    with open(JSON_FILE, encoding='utf-8') as f:
        data = json.load(f)
    nodes = [n for n in data['nodes'] if not (args.only_missing and n.get('citations'))]
    counts = fetch_citations(nodes, dois)
    for node in nodes:
        if node['id'] in counts:
            node['citations'] = counts[node['id']]
        else:
            print(f"⚠️ No OpenAlex record for {node['id']} (kept: {node.get('citations', 0)})")
    with open(JSON_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=4, ensure_ascii=False)
    print(f'✅ {len(counts)}/{len(nodes)} citation counts updated')


if __name__ == '__main__':
    main()
