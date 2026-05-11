import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function buildRelations() {
  const lexemes = await prisma.lexeme.findMany({
    where: { isCoreBookWord: true },
    take: 2000
  });

  let created = 0;
  let skipped = 0;

  for (const lexeme of lexemes) {
    let topicTags = [];
    try {
      topicTags = typeof lexeme.topicTags === 'string'
        ? JSON.parse(lexeme.topicTags)
        : (Array.isArray(lexeme.topicTags) ? lexeme.topicTags : []);
    } catch { topicTags = []; }
    if (topicTags.length === 0) continue;

    const primaryTopic = topicTags[0];

    // Same-topic relations — find in memory
    const sameTopic = lexemes.filter(
      (l) => {
        if (l.id === lexeme.id) return false;
        let lTags = [];
        try {
          lTags = typeof l.topicTags === 'string'
            ? JSON.parse(l.topicTags)
            : (Array.isArray(l.topicTags) ? l.topicTags : []);
        } catch { return false; }
        return lTags[0] === primaryTopic;
      }
    ).slice(0, 4);

    for (const sibling of sameTopic) {
      try {
        await prisma.wordRelation.upsert({
          where: {
            sourceLexemeId_targetLexemeId_relationType: {
              sourceLexemeId: lexeme.id,
              targetLexemeId: sibling.id,
              relationType: 'topic'
            }
          },
          create: {
            sourceLexemeId: lexeme.id,
            targetLexemeId: sibling.id,
            relationType: 'topic',
            note: `Same topic: ${topicTags[0]}`
          },
          update: {}
        });
        created++;
      } catch { skipped++; }
    }

    // Same-PoS relations for substitution
    if (lexeme.partOfSpeech) {
      const samePos = await prisma.lexeme.findMany({
        where: {
          isCoreBookWord: true,
          id: { not: lexeme.id },
          partOfSpeech: lexeme.partOfSpeech,
        },
        take: 2,
        orderBy: { rank: 'asc' }
      });

      for (const sub of samePos) {
        try {
          await prisma.wordRelation.upsert({
            where: {
              sourceLexemeId_targetLexemeId_relationType: {
                sourceLexemeId: lexeme.id,
                targetLexemeId: sub.id,
                relationType: 'synonym'
              }
            },
            create: {
              sourceLexemeId: lexeme.id,
              targetLexemeId: sub.id,
              relationType: 'synonym',
              note: 'Same part of speech, potential substitution'
            },
            update: {}
          });
          created++;
        } catch { skipped++; }
      }
    }

    // Word family (same lemma root, different PoS)
    const root = lexeme.lemma.toLowerCase().slice(0, 5);
    const family = lexemes.filter(
      (l) => l.id !== lexeme.id &&
        l.lemma.toLowerCase().startsWith(root) &&
        l.partOfSpeech !== lexeme.partOfSpeech
    ).slice(0, 2);

    for (const fam of family) {
      try {
        await prisma.wordRelation.upsert({
          where: {
            sourceLexemeId_targetLexemeId_relationType: {
              sourceLexemeId: lexeme.id,
              targetLexemeId: fam.id,
              relationType: 'word_family'
            }
          },
          create: {
            sourceLexemeId: lexeme.id,
            targetLexemeId: fam.id,
            relationType: 'word_family',
            note: 'Derivative / same word family'
          },
          update: {}
        });
        created++;
      } catch { skipped++; }
    }
  }

  console.log(`WordNet relations: ${created} created, ${skipped} skipped`);

  // Also count existing relations by type
  const counts = await prisma.wordRelation.groupBy({
    by: ['relationType'],
    _count: true
  });
  console.log('Relation counts by type:', JSON.stringify(counts, null, 2));

  return { created, skipped };
}

buildRelations()
  .then((r) => { console.log(`Done: ${r.created} relations`); })
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
