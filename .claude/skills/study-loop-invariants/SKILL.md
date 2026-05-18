---
name: study-loop-invariants
description: The LexNet IELTS study state machine — learning → test → mastery — and its invariants. Use this skill whenever the task touches study flow (single card or 4-card pack), test phase, mastery dimensions, review scheduling, familiarity updates, or anything that promotes a word from "seen" to "mastered". Trigger whenever working in `apps/api/src/studies/`, `apps/api/src/reviews/`, `apps/web/app/study/`, or whenever the user says "test", "master", "review", "feedback button", "familiarity", or asks why a word came back after they marked it done.
---

# Study loop invariants

## The state machine

```
[seen] ──know-it──▶ [test-ready] ──test-pass──▶ [mastered] ──interval──▶ [review-due] ──┐
   ▲                                                                                     │
   └──────────────────test-fail────────────────────────────────────────────────────────┘
```

Five states, all encoded in `UserWord`:

| State | `familiarity` | `masteryDimensions.recognize` | `masteryDimensions.produce` | `lastTestedAt` |
|---|---|---|---|---|
| seen | 1 | 0 | 0 | null |
| test-ready | 2–3 | ≥1 | 0 | null |
| mastered | 3–4 | ≥1 | ≥1 | non-null |
| review-due | 3–4 | ≥1 | ≥1 | older than interval |
| relearning | 1–2 | 0–1 | 0 | non-null (failed) |

**The hard invariant:** `mastered` requires `produce ≥ 1`, which only happens by passing a typed CN→EN test. Self-rating ("I know this") cannot mint mastery.

## Feedback button semantics

In the study UI (`StudyClient`, `StudyPackClient`):

| Button | Effect | What it does NOT do |
|---|---|---|
| `Forgot` | familiarity = max(1, fam-1), recognize = 0 | Does not mark for review next session — review engine decides |
| `Vague` | familiarity unchanged, recognize unchanged | No-op for mastery, just logs the interaction |
| `Know It` | familiarity += 1, recognize = min(2, recognize+1) | Does NOT set produce. Word goes to test phase, not mastered |
| `Test Ready` | familiarity = 3, recognize = 2 | Same as Know It but signals "ready to test now" |

After the learning phase, the test phase fires:

| Test result | Effect |
|---|---|
| Correct (exact / fuzzy match) | produce = min(2, produce+1), familiarity += 1, `lastTestedAt = now()` |
| Wrong | produce = 0, familiarity = max(1, fam-1), `lastTestedAt = now()`, word re-queued for next session |

## Review engine

`apps/api/src/reviews/` schedules a word for review based on:

```
baseInterval = [1, 1d, 2d, 5d, 10d][familiarity - 1]
testPenalty = produce === 0 ? 0.5 : produce === 1 ? 0.7 : 1.0
interval = baseInterval * testPenalty
nextReviewDue = (lastReviewedAt ?? lastTestedAt ?? createdAt) + interval
```

Words that never got tested (`produce === 0`) are scheduled at half the normal cadence — they're suspect until proven.

## Implementation rules

1. **Never bypass the test for production credit.** If a code path increments `produce` without going through `studies/submit-test`, that's a bug. Search for `produce:` assignments before adding new ones.
2. **Always update `familiarity` and `masteryDimensions` together.** They are coupled. If you change one path, audit the other.
3. **`familiarity` is capped at 4.** Beyond that doesn't change scheduling; just floor at 4 silently.
4. **`statusNote` is a debug field, not a state machine input.** Use it for "user typed `dont know` here" diagnostics, never branch on it.
5. **`sourceContext` records where the word entered learning** (`study-pack` | `reading` | `writing` | `speaking` | `manual`). Used by analytics, not by scheduling.

## Wrong-word recycling

When `submit-test` records a wrong answer, the word is automatically eligible for the next review pull because its `familiarity` dropped and `produce = 0`. There is no separate "wrong words queue" — the scheduler handles it. Don't build one.

## Common bugs to watch for

- Setting `produce` from self-rating buttons (should only come from test).
- Forgetting `lastTestedAt = new Date()` in test submission (review engine will think word was never tested).
- Treating `masteryDimensions === null` as "not mastered" — it can be null for new words, treat as `{recognize: 0, produce: 0}`.
- Updating `familiarity` without bounding to `[1, 4]`.

## UI labels (frozen)

Don't rename these without updating audits — they encode the semantic contract:

- "Know It" — recognize credit only
- "Test Ready" — recognize credit, signals readiness for test
- "Forgot" — relearn
- "Vague" — no credit
- Test phase prompt: "Type the English word for: [Chinese gloss]"
- Failed test message: "These words will appear more frequently until you pass the test."
