# Recite System 2: LangHelper

**Repo:** https://github.com/NsLearning/LangHelper
**License:** MIT | **Stars:** ~348 | **Language:** Python + Tauri (Rust/React)
**Architecture:** Python HTTP server (TTS/STT/Assessment) + Tauri desktop app (ChatGPT client)

---

## Dimension Scores

### A. Learning Science Effectiveness — 3/5
**Supports:** Speaking practice (active recall via conversation), pronunciation feedback
**Missing:** No vocabulary SRS, no mastery gating, no test-driven word learning, no wrong-word recycling
**Notes:** Strong on spoken production practice. Weak on structured vocabulary acquisition. The "talk to ChatGPT" pattern is great for fluency but doesn't replace systematic vocab study.

### B. Vocabulary Organization Quality — 2/5
**Supports:** Contextual vocabulary (words encountered in conversation), IELTS speaking prompts
**Missing:** No word books, no topic grouping, no collocations/word-family, no multi-dimensional relations
**Notes:** Vocab learning is a side effect of conversation, not a structured system. This is complementary to LexNet, not competitive.

### C. Study Interaction Efficiency — 3/5
**Supports:** Voice-first interaction (low friction for speaking), real-time feedback
**Missing:** Separate app install, complex setup (espeak-ng + multiple API keys), two-program architecture
**Notes:** The dual-app architecture (ChatGPT desktop + LangHelper Python) creates friction. But the voice interaction pattern itself is efficient for speaking practice.

### D. Testing Mechanism Quality — 4/5
**Supports:** IELTS speaking simulation (question-by-question), dual assessment APIs (SpeechSuper + iFlytek), pronunciation scoring, combined scoring
**Missing:** No vocabulary production test, no writing test
**Notes:** The strongest dimension. The IELTS speaking simulation prompt design is excellent — ChatGPT asks questions one-by-one, receives spoken responses with pronunciation scores, then gives final IELTS-style score.

**Key prompt design (from README):**
> "I want you to ask me some questions for simulating IELTS speaking test... ask me question one by one... after all questions finished, combine the score to assess my answer, please give me the final score of IELTS speaking test."

This "one-by-one question → response → aggregate score" flow is exactly what LexNet speaking should do.

### E. Architectural Transferability — 3/5
**Transferable concepts:**
1. **Question-by-question speaking flow** → enhance our speaking module
2. **Dual assessment API pattern** → apply to AI provider (DeepSeek + fallback)
3. **HTTP server for session state** → study session state management
4. **TTS with accent variety** → future Web Speech API integration

**Hard to transfer:**
- Python TTS stack (too heavy for web MVP)
- Tauri desktop architecture (we're web-first)
- Multiple paid API dependencies

### F. Data & License Safety — 5/5
- **MIT License**: Fully permissive — can borrow ideas and code snippets freely
- **No word list data**: LangHelper doesn't ship vocabulary data, so no data licensing concerns
- **Clean architecture**: Python + Tauri separation is well-documented

### G. Product Completeness & Sustainability — 3/5
- Archived November 2023 (OpenAI shipped free voice features)
- Was functional for its time but too complex for long-term maintenance
- Lesson: Don't build what platform vendors are about to ship for free

---

## Specific Borrowings → LexNet

| LangHelper Feature | LexNet Action | Priority |
|---|---|---|
| IELTS speaking simulation prompt | Enhance our speaking scoring prompt with question-by-question flow | M5 |
| Dual assessment API fallback | Already have AI provider abstraction. Add explicit fallback logging | M5 |
| Real-time pronunciation feedback | Defer: Web Speech API for basic TTS when ready | Future |
| Accent variety for TTS | Defer: Not critical for vocabulary-focused MVP | Future |
| Session state via HTTP | Already have study session endpoints. Good reference for state machine | M3 |

## What NOT to Borrow
- **Python TTS stack** — too heavy, use Web Speech API when needed
- **Tauri desktop app** — we're web-first
- **Dual-app architecture** — adds complexity
- **Multiple paid assessment APIs** — start with free tier / LLM-based scoring
- **Celebrity voice TTS** — novelty, not learning value
