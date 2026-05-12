# LangHelper Audit

**Repo:** https://github.com/NsLearning/LangHelper
**Stars:** ~348 | **License:** Not explicitly stated (archived repo)
**Status:** Archived November 2023 (creator cited OpenAI free voice features as making it less necessary)

## What It Is

A comprehensive AI-assisted language learning app integrating ChatGPT, TTS, STT, speaking assessment, and contextual vocabulary memorization. Windows-only, Python + modified ChatGPT desktop client.

## Key Features

1. **Speaking Assessment** — IELTS/TOEFL-style scoring via SpeechSuper + iFlytek APIs
2. **ChatGPT Conversation** — Multi-voice TTS, bilingual speech recognition
3. **Word Memorization with Context** — Words learned in conversational context
4. **Listening Tests** — AI-generated listening comprehension
5. **Custom TTS** — eSpeak-NG integration, celebrity voice options

## What to Borrow (Architecture & Design)

### Speaking Assessment Workflow
- ChatGPT asks questions sequentially → user speaks response → pronunciation scored → final IELTS-style score
- **Action:** Our speaking module already has transcript-based scoring. The next step: add structured question flow + per-question assessment. See J6.

### Contextual Vocabulary Learning
- Words are not learned in isolation — they appear in conversation context
- **Action:** This validates our "reading/writing → study pack" loop. We should strengthen the context → word → study connection.

### AI Service Architecture
- Separate concerns: TTS service, STT service, Assessment service, Chat service
- Each AI capability is independently configured with its own API keys
- **Action:** Our `AiService` + `LlmProviderService` is already a good abstraction. Consider adding TTS/STT as separate services when ready.

### Multi-API Integration Pattern
- Multiple assessment APIs (SpeechSuper, iFlytek) with fallback
- **Action:** Good pattern for when we add pronunciation. Start with Web Speech API (free, no key needed) as default.

## What NOT to Borrow

- **Code:** Archived, no clear license — do not copy
- **Windows-only architecture:** We're building web-first
- **Modified ChatGPT desktop:** Security concern, not our approach
- **Heavy TTS/STT stack:** Premature for current MVP scope — keep it light
- **Multiple paid API dependencies:** We should prefer free tier / open alternatives first

## Implementation Mapping

| LangHelper Feature | LexNet Status | Action |
|---|---|---|
| Speaking assessment | Basic transcript scoring exists | Add structured Q&A flow, per-question feedback (J6) |
| Contextual vocabulary | Reading/Writing → study packs exist | Strengthen the loop, add "words encountered" tracking |
| TTS pronunciation | Not implemented | Use Web Speech API for basic pronunciation (future) |
| STT speech input | Not implemented | Use Web Speech API for browser-based recording (future) |
| Multi-API fallback | Graceful AI fallback exists | Apply same pattern to future TTS/STT services |

## Verdict

LangHelper is architecturally ambitious — it shows what a full-featured AI language learning app looks like. But it's also a cautionary tale: the project became too heavy (Windows app, multiple paid APIs, modified desktop clients) and was archived when OpenAI shipped free voice features.

**Lesson for LexNet:** Stay web-first, use free browser APIs where possible, keep AI provider abstraction clean, and don't build features that platform vendors are likely to ship for free.
