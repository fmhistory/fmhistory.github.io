# Stories of the feature models

The timeline is the raw material; a historical perspective needs a plot. These seven stories cross the themes. Each one has a
chain of **key** milestones, in chronological order, meant to be told in the article, and **supporting** milestones that stay in
the timeline. The full assignment is in `static/data/stories.json`, which also feeds the story selector of the
web (`index.html#S1`…`#S7`); every milestone belongs to at least one story.

The arcs are a proposal drafted from titles and abstracts. They have to be confirmed by reading the key papers.

| Story | Question it answers | Arc | Still open |
|---|---|---|---|
| **S1 A common language** | Why did it take three decades to agree on a notation? | FODA (1990) → extensions that compete → formal semantics shows that many are redundant (2006-07) → textual languages → CVL and MODEVAR → UVL (2021-25) | Bosch et al. asked for a standard notation in 2001. How far does UVL answer that request in industry? |
| **S2 From diagram to logic** | How did a drawing become something a machine can reason about? | First-order logic (2002) → propositional formulas and CSP (2005) → the AAFM community and its tools → "SAT is easy" (2009) → why it is easy (2015), and models that do not fit the assumptions (2017) → the cost of the CNF transformation (2022) | Reasoning beyond Booleans: attributes, numbers, clones |
| **S3 A space too large to enumerate** | What can be known about products that nobody will ever build? | Few options cause most failures (2004) → t-wise → similarity and sampling → uniform sampling → counting. BDDs work until Linux (2020) → #SAT and d-DNNF | Which properties need the exact count and which only a good sample? |
| **S4 Features reach the code** | Is a feature a module or an annotation? | GenVoca, FOP, AOP → AHEAD vs. preprocessors → CIDE and deltas → family-based analysis. In parallel, the feature interaction problem travels from telecommunications (2003) to optional features (2009) and to measuring real interactions (2016) | The debate between composition and annotation has no winner; practice kept `#ifdef` |
| **S5 Two communities configure** | Why did product configuration (AI) and feature modeling (SE) grow apart? | R1 (1982) and the configuration task (1989), before FODA → first bridges (Kumbang, 2007) → diagnosis and optimization → learning performance (2012-) → transfer, deep variability, LLMs | Do they converge now? The VARIABILITY conference (2026) joins reuse, product lines and configuration |
| **S6 Promise and practice** | Did industry use feature models as research imagined? | Program families (1976) → FAST, SEI, scoping and ROI → success stories → surveys find other practices: Kconfig, clone-and-own → research turns to reverse engineering | Proactive adoption is the textbook case and extractive adoption the common one |
| **S7 Variability in motion** | What happens when the model itself changes? | Version models (1998) and binding times (2001) → edits and safe evolution → variability at runtime → Linux as a natural experiment → unification of space and time (2017-22) | Few tools manage revisions and variants together |

## Transversal readings

* **Turning points shared by several stories**: 2005 (cardinality, formalisation and automated reasoning in the same year),
  Linux as the case that repeatedly breaks assumptions (2008-2026), and the community effort that starts with MODEVAR.
* **Transhistorical elements** (first question of Lawrence in Section 2): feature, commonality/variability, constraint,
  configuration, binding time.
* **Temporal boundaries** (second question): "SAT-based analysis is easy" (2009) holds for the models of that time; "a BDD can be
  built" stops at Linux; notations of 1998-2005 are superseded by textual languages.

## Events without a paper

Venues and standards are part of the history but are not milestones, because the unit of analysis is a paper. Candidates for a
separate band in the figure of the article: first SPLC (2000), first VaMoS (2007), the CVL standardisation attempt, the ISO/IEC
product line standards, and VARIABILITY (2026). Dates have to be taken from primary sources.
