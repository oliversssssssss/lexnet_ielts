# Open-Source Learning Systems — Cross-System Analysis

Aggregated findings from auditing multiple OSS vocabulary/learning systems.

## Common Patterns Across All Systems

### 1. Spaced Repetition is Universal
Every serious vocabulary app implements SRS. The question is which algorithm:
- **SM-2 (SuperMemo 2):** Most common, simple, well-understood. Used by Anki, language-practice, and many others.
- **FSRS (Free Spaced Repetition Scheduler):** Modern alternative, now in Anki. Bayesian approach, more personalized.
- **Leitner System:** Simpler box-based approach. Used by vocage.
- **Bayesian modeling:** Research-grade (bayesian-flashcards). Per-card Beta posterior.

**LexNet status:** We have basic interval-based review (1/3/7/14 days based on familiarity 1-4). This is functional but could be upgraded to SM-2 or FSRS.

### 2. Flashcard Flow Pattern
Almost every system follows: Show front → Reveal back → Rate recall → Next card.

**LexNet status:** We have this. The upgrade needed is adding a **test phase** (active recall via typing) after the passive review phase.

### 3. Word Organization
- **By source/test:** IELTS, GRE, TOEFL (wordsta)
- **By frequency:** Most common words first (many systems)
- **By topic/theme:** Thematic groups (some systems)
- **By user state:** New, learning, reviewing, mastered (all SRS systems)

**LexNet status:** We have test-type books + user state. Could add topic-based and frequency-based organization.

### 4. Progress Tracking
- Session-level: words studied, correct/incorrect ratio
- Daily: streak, new words, reviews done
- Per-word: familiarity level, last reviewed, next review date
- Aggregate: total mastered, total in progress

**LexNet status:** We have dashboard stats + per-word familiarity. Could add streak tracking and more detailed session stats.

### 5. AI Integration (2024-2025 Trend)
- Auto-generate flashcards from text/PDF
- AI-powered example sentences
- Speaking/writing assessment
- Personalized study recommendations

**LexNet status:** We have AI enrich + writing/speaking assessment. Ahead of most OSS systems here.

## Gaps We Should Fill

| Gap | Current State | Target |
|---|---|---|
| Active recall testing | Passive flashcard only (tap to reveal) | CN→EN typing test after learning phase |
| Mastery gating | "Knew it" = mastered | "Passed test" = mastered |
| Streak/consistency | Not tracked | Daily streak, study calendar |
| Pronunciation | Not implemented | Web Speech API TTS (free, browser-native) |
| Word detail richness | Inconsistent fields | Full card: phonetic, POS, gloss, definition, examples, collocations, confusables |
| Study session variety | 2 modes (single, 4-card) | Add: typing test, listening test, speed round |
| Learning source tracking | Partially implemented | Full trace: word learned from which reading/writing |

## Algorithm Reference: SM-2 Spaced Repetition

```
EF = 2.5 (initial easiness factor)
interval = 1, 6, ... days (after each review)

Quality 0-2 (forgot): interval = 1, EF -= 0.2
Quality 3 (fuzzy): interval = 1, EF unchanged
Quality 4 (knew): interval = interval * EF
Quality 5 (mastered): interval = interval * EF, EF += 0.1

EF = max(1.3, EF)
```

**Recommendation:** Keep our current familiarity 1-4 model for simplicity, but adjust intervals based on feedback quality rather than just familiarity level. This is a lighter-weight improvement over full SM-2.

## Algorithm Reference: FSRS (Key Ideas)

FSRS uses machine learning to predict recall probability:
- Each review is a data point (interval, grade, outcome)
- Model learns per-user memory decay curves
- Schedules reviews just before predicted forgetting

**Recommendation:** Too heavy for current MVP. Stick with rule-based intervals, upgrade to FSRS only when we have enough user data.

## Best-in-Class UX Patterns

From auditing multiple systems:

1. **Progress bar always visible** — user always knows where they are in a session
2. **Keyboard shortcuts** — 1-4 for feedback levels (we have this)
3. **Immediate feedback** — show correct answer immediately after user response
4. **Session summary** — show stats after completing a session (we have this)
5. **"Study now" CTA** — prominent button on dashboard (we have this via "Quick Actions")
6. **Word detail on demand** — basic info on card, full detail one click away
7. **Dark/light mode** — not critical for MVP but expected in 2025

## Recommendations for LexNet

### Immediate (This Round)
1. Add active recall testing phase (J2)
2. Enrich word cards with all available fields (J4)
3. Improve review scheduling with feedback-quality-aware intervals (J5)

### Near Future
1. Web Speech API for pronunciation
2. Streak tracking + study calendar
3. Topic-based word browsing
4. FSRS evaluation (collect data first)

### Defer
1. Mobile app (PWA first)
2. Multi-user/classroom features
3. Gamification beyond basic progress
4. OCR/image import
