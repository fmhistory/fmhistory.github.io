---
id: "Batory2005_FMsGrammarsAndPropositionalFormulas"
title: "FMs, Grammars, and Propositional Formulas"
longtitle: "Feature models, grammars, and propositional formulas"
description: "Integrates previous results to connect feature models, grammars and propositional formulas. The connection allows arbitrary propositional constraints among features, constraint propagation during configuration with logic truth maintenance systems, and the use of off-the-shelf SAT solvers to debug feature models. It made propositional logic the most common basis of automated analysis."
concepts: ["Propositional formula of a feature model", "Correspondence with grammars", "SAT solvers for debugging", "Logic truth maintenance system (LTMS)"]
hierarchy: ["Automated Analysis", "Propositional logic based analyses"]
parents: ["Czarnecki2005_StagedConfiguration", "Benavides2005_AutomatedReasoning", "Mannion2002_FirstOrderLogic"]
awards: ["🏆SPLC Test-of-Time Award 2017"]
openalex: "W2113201637"
evidence: "summary"
reviewed: false
---

### Historical Significance
Before this publication, feature models were primarily treated as graphical diagrams or structured text with limited automated support for complex constraints. Batory's work acted as a bridge between the Software Product Line (SPL) community and the field of Automated Reasoning.

### Key Contributions
* **Automation**: Proposed off-the-shelf SAT solvers to debug feature models.
* **Consistency**: Showed how arbitrary cross-tree constraints (often represented as "requires" or "excludes" in FODA) could be represented as simple propositional clauses (e.g., $A \Rightarrow B$ or $\neg (A \land C)$).

### Relationship to Future Works
This paper is the direct ancestor of the entire **Automated Analysis of Feature Models (AAFM)** subfield. It provided the logical basis that later researchers—including the Monte Carlo and statistical approaches seen in **Heradio2019** and **Horcas2021**—built upon. While Batory focused on exact logic, the later works expanded these concepts to handle the "colossal spaces" where pure SAT solving might become computationally expensive.
