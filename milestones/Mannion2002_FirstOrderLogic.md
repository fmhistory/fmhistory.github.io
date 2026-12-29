---
id: "Mannion2002_FirstOrderLogic"
title: "First-Order Logic"
longtitle: "First-order logic for product line model validation"
description: "Expresses the variability and dependencies between the requirements of a product line with propositional connectives, which yields a single logical expression for the model. The expression makes it possible to validate the model as a whole, for instance to check whether any product satisfies it. It is the first step from the diagram to logic."
concepts: ["Logical expression of a product line", "Model validation", "Propositional connectives"]
hierarchy: ["Automated Analysis", "Propositional logic based analyses"]
parents: ["Kang1990_FODA"]
openalex: "W1509367797"
evidence: "summary"
reviewed: false
---

### Historical Significance
While earlier methods like FODA (1990) provided the graphical notation for feature modeling, they lacked a rigorous mathematical engine for validation. Mannion’s 2002 paper addressed this by treating a product line as a set of logical constraints. Even though the title refers to 'First-Order Logic,' the core contribution focuses on using propositional connectives to model variability, making it computationally accessible.

### Key Contributions
* **Formalization of Constraints**: Defined how to translate natural language requirements and their relationships (e.g., "if feature A is selected, feature B must be excluded") into Boolean logic.
* **Automated Validation**: Established that a configuration is valid if and only if the truth values assigned to its features satisfy the overall model's logical formula.
* **Precursor to SAT-based AAFM**: This paper directly influenced later milestones, most notably Batory (2005), which refined these ideas to use off-the-shelf SAT solvers for much larger and more complex models.

### Internal Notes
* **The "First-Order" Label**: It is a common point of discussion in SPL history that while Mannion titled the paper "First-Order Logic," the implementation and examples primarily utilize propositional logic, which is simpler and more efficient for the described validation tasks.
* **Focus on Requirements**: Unlike later works that focus on "Features" as architectural units, Mannion focuses on "Requirements," showing the early integration of variability management into the earliest stages of the software lifecycle.

### Related works merged into this milestone
* Using First Order Logic to Validate Feature Model (2009)
