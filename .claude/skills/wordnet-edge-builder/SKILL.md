---
name: wordnet-edge-builder
description: How to build LexNet IELTS WordRelation graph edges (topic / synonym / confusable / collocation / word_family / semantic_function / register / difficulty). Use this skill whenever the task involves adding or curating relations between Lexemes, expanding the multi-dimensional word net, generating new graph dimensions, writing a `prisma/build-wordnet-*.mjs` script, debugging study-pack quality issues that trace back to weak relations, or implementing Obsidian-style graph visualization features.
---

# Wordnet edge builder

The `WordRelation` table (`prisma/schema.prisma`) models LexNet's "Obsidian-style" vocabulary graph. Each edge is `(sourceLexemeId, targetLexemeId, relationType)` and is unique on that triple.

## The 8 canonical dimensions

| `relationType` | Meaning | Direction | Example |
|---|---|---|---|
| `topic` | Same topic cluster | undirected (insert both ways) | `economy` ↔ `inflation` |
| `synonym` | Substitutable in most contexts | undirected | `big` ↔ `large` |
| `confusable` | Easily confused (form or meaning) | undirected | `effect` ↔ `affect` |
| `collocation` | Frequently co-occurring lexeme anchors | directed | `make` → `decision` |
| `word_family` | Same root / morphology | undirected | `decide` ↔ `decision` |
| `semantic_function` | Plays the same rhetorical role | undirected | `increase` ↔ `rise` (both = upward change) |
| `register` | Same register/scene tag | undirected | `academic` cluster |
| `difficulty` | Same CEFR / output-priority band | undirected | C1 cluster |

Only these 8 strings are accepted. Anything else breaks `WordNetService` and the study pack generator (`apps/api/src/wordnet/`).

## Mental model

Edges fall into two camps:

1. **Curated edges** — synonym, confusable, collocation, word_family. High signal, low volume. Hand-authored or DeepSeek-validated.
2. **Derived edges** — topic, register, difficulty, semantic_function. Bulk-computed from Lexeme tags (`topicTags`, `usageSceneTags`, `cefrLevel`, etc.). Cheap to regenerate.

Treat them differently: curated edges should not be wiped on rebuild; derived edges can be dropped + recreated.

## Builder script skeleton

`prisma/build-wordnet-*.mjs`. Pattern from `build-wordnet-l3.mjs`:

```js
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function buildTopicEdges() {
  // Pull lexemes with topic tags
  const lexemes = await prisma.lexeme.findMany({
    where: { topicTags: { not: null } },
    select: { id: true, topicTags: true },
  });
  // Group by topic
  const byTopic = new Map();
  for (const l of lexemes) {
    const tags = Array.isArray(l.topicTags) ? l.topicTags : [];
    for (const t of tags) {
      if (!byTopic.has(t)) byTopic.set(t, []);
      byTopic.get(t).push(l.id);
    }
  }
  // Emit pairs
  const rows = [];
  for (const [topic, ids] of byTopic) {
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        rows.push({ sourceLexemeId: ids[i], targetLexemeId: ids[j], relationType: 'topic', note: topic });
        rows.push({ sourceLexemeId: ids[j], targetLexemeId: ids[i], relationType: 'topic', note: topic });
      }
    }
  }
  // Idempotent insert
  await prisma.wordRelation.createMany({ data: rows, skipDuplicates: true });
}
```

## Idempotency

- Use `createMany({ skipDuplicates: true })` — the `@@unique([sourceLexemeId, targetLexemeId, relationType])` constraint handles dedup.
- For derived edges only, you may `deleteMany({ where: { relationType: 'topic' } })` before re-inserting. Never touch curated relation types in bulk.
- For curated edges, prefer `upsert` keyed on the unique triple.

## Volume targets

Reference points from the L3 build:

- `topic`: 5,000+ edges across major IELTS topics
- `synonym`: 2,500+
- `word_family`: 400+
- `semantic_function`: 250+
- `register` / `difficulty`: ~1,000–2,000

When study pack quality degrades, check `WordRelation` counts per dimension first — that's almost always the root cause.

## Quality audit

After building, sample 30 random words and inspect outgoing edges. A good word has ≥5 relations spread across ≥3 dimensions. Add a `audit-wordnet.mjs` invocation at the end of every build script that prints this summary.

## Graph visualization

For Obsidian-style graph views, query patterns are:

- Neighbors of word X (1-hop): `WordRelation where sourceLexemeId = X`, group by `relationType`.
- Path between X and Y (2-hop): two joins on `WordRelation`.
- Cluster around X: BFS to depth 2, cap at 50 nodes.

Filter by `relationType IN (...)` on the API side, not the DB side, so users can toggle dimensions cheaply.

## What NOT to do

- Don't store relation strength as a separate column — bake it into `note` if you must (`note: 'topic:economy,score:0.8'`).
- Don't create self-loops (`source === target`).
- Don't put more than one type between the same pair without explicit reason — most semantic_function edges are also topic edges; pick one or document why both.
