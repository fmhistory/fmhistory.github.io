---
id: "Heradio2019_StatisticalAnalysisVM"
title: "Statistical Analysis"
longtitle: "Supporting the statistical analysis of variability models"
description: "Provides a probabilistic foundation to reason statistically about variability models. Two algorithms based on binary decision diagrams compute exactly the probability that a feature is included in a valid product and the distribution of the products by size, on models with up to 17,365 features. Analysis goes from yes/no questions to \"how much\" and \"how likely\"."
concepts: ["Feature inclusion probability", "Product distribution"]
hierarchy: ["Automated Analysis", "Statistical and Probabilistic Methods"]
parents: ["Bryant1986_GraphBasedBDD", "Czarnecki2008_ProbabilisticFMs"]
openalex: "W2954326695"
evidence: "abstract"
reviewed: false
---

### Internal Notes
* **Paradigm Shift**: Before this work, most Automated Analysis of Feature Models (AAFM) focused on Boolean questions (e.g., "Is this model valid?" or "Is this feature dead?"). This paper introduced the ability to ask "How much?" or "How likely?", providing a continuous range of values for analysis.
* **Scalability**: By leveraging BDD technology, the authors demonstrated that exact statistical calculations are feasible even for "colossal" models like the Linux Kernel (KConfig) or industrial automotive models containing over 17,000 features.
* **Dual Support**: The milestone identifies specific benefits for two roles:
    * **Domain Engineers**: Can identify SPL complexity and refactor "highly dispensable" features (those with reusability close to zero).
    * **Application Engineers**: Receive real-time feedback on how each configuration decision shrinks the remaining search space and impacts the potential size of the final product.
* **Relationship to Horcas 2021/2023**: This paper provides the mathematical "ground truth" (the exact FIP and PD values). The subsequent MCTS and MCS papers build on these concepts but focus on using simulation/heuristics to approximate these values when models are so large that even BDD-based exact methods might struggle with memory or time constraints.
