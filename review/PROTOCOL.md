# Systematic process behind the timeline

Record of how the milestones were obtained (search date: 29 December 2026), organised by the phases and steps of
Section 2 of the article. Everything below can be copied into the article once the pending decisions are closed.

## Phase I. Study selection

| Step | What was done | Result |
|---|---|---|
| 1.1 Manual search | Complete proceedings of SPLC (2000-2025), PFE (2001, 2003), VaMoS (2007-2025), ICSR (1993-2025), ConfWS, SSR, GPCE and VARIABILITY 2026, from the official DBLP XML dump (MD5 `ce66edc89f1f9e0db472aa5543e5bd46`, 8,916,042 records) | 3,373 records |
| 1.2 Automatic search | Search string applied to every title in DBLP (all journals and conferences, incl. TSE, SoSyM, JSS, IST, EMSE, TOSEM, SCP) | 14,369 further records |
| Enrichment | Abstract, references and citations from OpenAlex, by DOI | 11,862 works after excluding titles of other fields |
| 2.1 Backward snowballing | Works outside the corpus referenced by at least 8 on-topic works | 1,655 works |
| 2.2 Forward snowballing | All works citing the 60 level-A papers most cited inside the corpus | 3,959 works |
| Screening | Title and abstract. Level A: feature/variability models are explicit. Level B: product line or variability context | 17,476 screened; 2,641 A + 8,855 B = 11,496 kept |

**Local citations** are the citations a work receives from on-topic works of the corpus. They measure influence within the
field, unlike total citations (e.g. aspect-oriented programming).

### Criteria

* **IC1**: award (most influential / test of time / best paper).
* **IC2**: at least 100 local citations, **whatever its topic**, or among the 5 level-A works with most local citations of its year
  (minimum 10; 3 from 2025). Ranking by year avoids penalising recent work.
* **IC3**: introduces a concept, tool or approach that explains the evolution of the field (judgement).
* **IC4** *(second round)*: lies on the main path of the citation network of level-A works (key-route search path count, 30 links).
* **IC5** *(second round)*: among the 100 on-topic works most cited by the 219 secondary studies of the corpus.
* **EC1** duplicate; **EC2** unrelated or homonym (e.g. geometric feature models in CAD); **EC3** no new concept (application
  reports, tool surveys, secondary studies); **EC4** 2025 or later without an award, impact cannot be assessed yet;
  **EC5** general foundation or research method, not specific to variability (e.g. design patterns, NSGA-II).

IC2, IC4 and IC5 oblige to take a decision, not to include: 169, 56 and 100 works, all of them decided. `data/decisions.csv` has the
589 decisions: 224 main papers, 335 merged and 30 excluded with a reason. The screened corpus is in `data/corpus.csv`.

## Second round: audit of the protocol

The first round followed the protocol of the article. It was then audited with `scripts/05_audit.py`:

| Weakness found | Evidence | Correction |
|---|---|---|
| IC2 only looked at works classified as on-topic, so influences from other fields were dropped without a decision | *Scaling step-wise refinement* (375 local citations) and the review of feature interaction (123) had no decision | IC2 applies to any topic; EC5 added |
| Selection by citations favours popular topics and says nothing about the thread that joins them | 16 works of the main path without a decision | IC4 |
| Omissions were never measured | 22 of the 100 works most cited by secondary studies had no decision | IC5 |
| No check that every topic has a voice | Frequent title terms without any milestone: services, traceability, visualisation, scoping, behaviour, non-functional properties, version control | One milestone per uncovered topic with a concept of its own |
| Links were only proposed influences | 65 of 251 without a citation behind | `data/links.csv` states whether each link is backed by a citation |
| Nothing tied the milestones to a narrative | 5 isolated milestones | Seven stories (`STORIES.md`, `static/data/stories.json`); every milestone must belong to one |

Result: 29 milestones added and 7 withdrawn (6 merged into a milestone with the same concept; `Horcas2026_LLMsKnowUVL` excluded by
EC4, the same rule already applied to other works of 2025-26). Only milestones drafted in the first round were withdrawn.

## Third round: the milestones that existed before the process

The 48 milestones written before this process were reviewed with the same criteria. Four were withdrawn:

| Withdrawn | Reason |
|---|---|
| `Prehofer2001_FOP` | Same concept as `Prehofer1997_FOP`, which keeps the award |
| `Horcas2023_MCTSFramework` | Extension of `Horcas2021_MCTS` |
| `Agh2024_SPLTestingSLR` | Secondary study with the same topic as `CarmoMachado2014_SPLTestingSLR` |
| `Biggerstaff1989_ROSE` | Its paper is about design recovery (the Desire system), not about ROSE, which is covered by `Lubars1988_ROSE` |

The other 44 were rewritten (text, concepts, parents, awards) and are pending of review like the rest. The main paper of
`Batory2004_AHEAD` is now *Scaling step-wise refinement* (IEEE TSE 2004). The previous texts are in the git history.

Topics considered and left out: agile product lines, teaching, energy and quantum computing (no concept of feature models of
their own yet, or too recent), and application domains (robotics, games, video), better suited to a section of the article.

## Phase II. Milestone extraction

* Unit of analysis: a milestone is a concept, associated with one main paper; follow-ups are listed in its file as merged works.
* 182 new milestones + 44 previous ones = 226, with 338 links: 314 backed by a citation and 24 proposed.
* Drafted by an LLM (Claude Opus 5.6) from title and abstract, **not from the full PDF**. The `evidence` field says what was
  available: `abstract` (174), `summary` (41, automatic one-sentence summary of Semantic Scholar) or `metadata`
  (11, background knowledge only: check these first).
* `parents` are conceptual influences. `data/links.csv` tells which ones are also citations.
* `reviewed: false` marks what is pending of the manual refinement (step 4.2). Set it to `true` after checking a milestone.
* Awards were taken from https://splc.net/awardee/ (SPLC), the
  [University of Waterloo](https://uwaterloo.ca/computer-science/news/jo-atlee-krzysztof-czarnecki-students-receive-ten-year-most-influential-paper-award-vamos-2023)
  (VaMoS 2023), a [UMA awards catalogue](https://bestpapersawards.adabyron.uma.es/) (VaMoS 2020, secondary source) and
  [DiversoLab](https://diversolab.us.es/2026/10/06/jose-a-galindo-receives-a-most-influential-paper-award-at-variability-2026/) (VARIABILITY 2026).

## Phase III. Timeline

Twelve themes (lanes) with subcategories (boxes). Node size is the number of citations in OpenAlex, capped at 5,000.
OpenAlex replaces Semantic Scholar because it is queried in batches and also covers works without DOI.

## Threats to validity

* 483 records of the dedicated venues have no DOI in DBLP (mostly SPLC and VaMoS up to 2010, and ConfWS) and were not enriched
  automatically; the relevant ones enter through snowballing or were seen by title only.
* DBLP has no contents for some ConfWS editions (before 2011, and 2016, 2017, 2020, 2022).
* References in OpenAlex are incomplete, above all for books, reports and old workshops, so local citations are a lower bound.
* The main path depends on the references available in OpenAlex and on how ties are broken: it prompts decisions, it is not a ranking.
* The automatic search only matches titles. Selection by IC3, merging, links and stories are judgements of a single (LLM) rater.

## Correspondence with Section 2 of the article

Section 2 and its figure were aligned with this process (DBLP + OpenAlex, criteria IC1-IC5 and EC1-EC5, stories as a fourth
phase). One gap remains: the article describes a manual revision of the milestones that is still pending.

## Reproduce

```
python -I review/scripts/01_extract_dblp.py dblp.xml candidates.jsonl
python -I review/scripts/02_enrich_openalex.py candidates.jsonl oa_core.jsonl
python review/scripts/03_screen_and_snowball.py candidates.jsonl oa_core.jsonl <workdir>
python review/scripts/04_validate.py      # consistency of milestones, BibTeX and links
python review/scripts/05_audit.py <workdir>/corpus.jsonl   # coverage, main path, support of links, stories
python review/scripts/06_article_figure.py <article>/images/stories.tex   # figure of the stories
python review/scripts/07_communities.py <workdir>/corpus.jsonl           # table of story S5
python review/scripts/08_reliability.py <workdir>/corpus.jsonl           # reliability figures of the article
```
Selection decisions (`decisions.csv`) are manual and have no script.
