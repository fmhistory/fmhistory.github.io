# fmhistory
Timeline with a Historical Perspective of the Feature Models.

# How to execute the timeline
1. Execute `python -m http.server` in the main directory containing the index.html file.
2. Open `http://[::1]:8000/` in a web browser.

# How to update the timeline
1. Add a new milestone (a new .md file in milestones/).
2. Execute the script: python scripts/generate_json.py).


# How to update citations (from OpenAlex)
1. Create a virtual environment with Python: `python -m venv env`
2. Activate the virtual enviroment:
    - Linux: `. env/bin/activate`
    - Windows: `.\env\Scripts\Activate`
3. Install dependencies: `pip install -r requirements.txt`
4. Execute `python scripts/update_citations.py`

To update only missing citations execute: `python scripts/update_citations.py --only-missing`

A milestone without DOI can declare its OpenAlex id in the front matter: `openalex: "W2099213660"`.

# How to update the stories
The selector at the bottom of the page reads `static/data/stories.json`. `key` lists the milestones that tell the story, in
chronological order, and `supporting` the ones that give context. A story can be linked: `index.html#S1`.

# Systematic process
The search, selection criteria and decisions behind the milestones are documented in [review/PROTOCOL.md](review/PROTOCOL.md).
Milestones with `reviewed: false` are drafts pending of manual review.
