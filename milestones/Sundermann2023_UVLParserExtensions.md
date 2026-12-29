---
id: "Sundermann2023_UVLParserExtensions"
title: "UVL Extensions"
longtitle: "UVLParser: language levels and conversion strategies"
description: "Enriches UVL with optional extensions, so that the language is expressive without forcing all tools to support everything. The conversion strategies replace complex constructs with simpler equivalent ones, and each tool chooses the levels it supports. It puts into practice the idea of language levels."
concepts: ["Language level", "Conversion strategy", "UVLParser"]
hierarchy: ["Variability Modeling", "Textual Variability Languages", "UVL"]
parents: ["Sundermann2021_UVL", "Thum2019_LanguageLevels"]
openalex: "W4386156416"
evidence: "abstract"
reviewed: false
---

### Key Contributions
* **Language Levels**: Formalized the categorization of UVL features into specific tiers of expressiveness, such as Boolean or Arithmetic constraints.
* **Automated Conversion**: Developed strategies that replace complex constructs with simpler equivalent ones, so that a wider range of tools can process UVL models.
* **Standardized Parsing**: Provided the reference parser implementation (UVLParser) that serves as the technical backbone for the language's adoption.

### Related works merged into this milestone
* Generating Feature Models with UVL's Full Expressiveness (2024). https://doi.org/10.1145/3646548.3676602
* UVL.js: Experiences on using UVL in the JavaScript Ecosystem (2025). https://doi.org/10.1145/3715340.3715437
