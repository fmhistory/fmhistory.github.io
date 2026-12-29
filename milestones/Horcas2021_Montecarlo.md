---
id: "Horcas2021_Montecarlo"
title: "MC Simulations"
longtitle: "Monte Carlo simulations for variability analyses"
description: "Uses Monte Carlo simulations to estimate how each decision made during configuration influences the properties of the resulting products, such as the probability of a defect. Treating variation points one by one, it needs to evaluate only a small part of the configurations, and it is illustrated with JHipster."
concepts: ["Monte Carlo simulation", "Influence of a feature selection"]
hierarchy: ["Automated Analysis", "Search-based and Simulation Methods"]
parents: ["Horcas2021_MCTS", "Czarnecki2008_ProbabilisticFMs", "Heradio2019_StatisticalAnalysisVM"]
awards: ["🏆Best Paper Award"]
openalex: "W3201701487"
evidence: "metadata"
reviewed: false
---

### Internal Notes
* **Problem addressed**: Traditional sampling (e.g., t-wise) often faces scalability issues in "colossal" configuration spaces or produces samples too large to be effectively analyzed by a human user during configuration.
* **Key Innovation**: Instead of analyzing the entire space at once, it breaks the analysis down into individual "decisions" (variation points) and uses Monte Carlo simulations to approximate results by evaluating only a small percentage (e.g., 1%) of configurations for each choice.
* **Practical Application**: The framework was validated using the JHipster Web development stack, demonstrating its ability to identify which specific features (like the 'Uaa' authentication variant) are statistically more likely to lead to defective configurations.
* **Integration**: It relies on the "product distribution" (the number of valid products containing specific features) to determine the necessary number of simulations, a concept built upon the statistical analysis work of Heradio et al.
