# External Audits — Research Directory

Research on open-source language learning / vocabulary / flashcard systems for LexNet IELTS reference.

## Methodology

1. Identify promising OSS projects via GitHub search
2. Audit README, directory structure, key implementation points
3. Record: what to borrow, what to avoid, license boundaries
4. Map external ideas → concrete LexNet implementation tasks

## License & Copyright Policy

- **Safe to borrow:** Architecture patterns, interaction flows, workflow designs, public word lists with clear open licenses (MIT, Apache 2.0, CC0, GPL), data format ideas
- **Requires verification:** Public repos with unclear or missing licenses — audit only, no code/data copying
- **DO NOT copy:** Proprietary/paid content, unverified-license bulk data, copyrighted test prep books

## Repos Audited

| Repo | Status | Key Value |
|---|---|---|
| wordsta (surajk95) | Audited | Word book organization, flashcard flow, JS word list format |
| LangHelper (NsLearning) | Audited | AI-assisted learning architecture, speaking assessment workflow, TTS/STT integration |
| bayesian-flashcards | Noted | Bayesian memory modeling, FSRS alternative |
| vocage | Noted | Minimalist terminal SRS, Leitner algorithm |
| language-practice | Noted | SuperMemo 2, inflection tables |

## How to Use This Research

Each audit doc maps findings to concrete LexNet implementation items. The `open-source-learning-systems.md` doc aggregates patterns across all audited systems.

When implementing a feature, check here first for prior art — there's almost always a reference implementation worth studying.
