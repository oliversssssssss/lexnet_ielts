import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// ─── Semantic Function grouping ────────────────────────────────────────────

const SEMANTIC_GROUPS = {
  'increase': ['increase', 'rise', 'grow', 'surge', 'soar', 'climb', 'escalate', 'expand', 'boost', 'accelerate', 'surge', 'skyrocket', 'proliferate', 'burgeon', 'mushroom', 'intensify', 'amplify', 'magnify', 'propel'],
  'decrease': ['decrease', 'decline', 'drop', 'fall', 'plunge', 'reduce', 'shrink', 'diminish', 'contract', 'collapse', 'dwindle', 'plummet', 'slump', 'dip', 'recede', 'wane', 'subside'],
  'cause_effect': ['cause', 'trigger', 'lead', 'result', 'contribute', 'provoke', 'induce', 'generate', 'prompt', 'spark', 'catalyst', 'stimulus', 'impetus', 'precipitate', 'engender', 'elicit', 'evoke', 'instigate'],
  'contrast': ['however', 'nevertheless', 'although', 'whereas', 'conversely', 'despite', 'nonetheless', 'yet', 'but', 'contrast', 'while', 'differ', 'divergence', 'discrepancy'],
  'problem': ['problem', 'issue', 'challenge', 'difficulty', 'obstacle', 'barrier', 'dilemma', 'setback', 'crisis', 'conundrum', 'quandary', 'impasse', 'stalemate', 'deadlock', 'gridlock'],
  'solution': ['solve', 'resolve', 'address', 'tackle', 'overcome', 'mitigate', 'alleviate', 'remedy', 'fix', 'solution', 'resolution', 'panacea', 'breakthrough', 'answer'],
  'importance': ['important', 'significant', 'crucial', 'vital', 'essential', 'critical', 'paramount', 'fundamental', 'key', 'pivotal', 'indispensable', 'imperative', 'profound'],
  'opinion_argue': ['argue', 'claim', 'assert', 'contend', 'maintain', 'suggest', 'propose', 'believe', 'consider', 'advocate', 'postulate', 'surmise', 'posit'],
  'change': ['change', 'alter', 'modify', 'transform', 'convert', 'shift', 'transition', 'evolution', 'revolution', 'adapt', 'adjust', 'amend', 'revise', 'reform'],
  'evidence': ['evidence', 'data', 'research', 'study', 'finding', 'statistics', 'survey', 'analysis', 'proof', 'indication', 'corroboration', 'verification'],
};

const REGISTER_MAP = {
  'academic': ['academic', 'education', 'science'],
  'formal': ['government', 'business', 'economy', 'academic'],
  'spoken': ['speaking'],
  'writing_task2': ['writing', 'academic'],
};

async function buildSemanticFunctionRelations() {
  console.log('Building semantic_function relations...');
  let created = 0, skipped = 0;

  const allLexemes = await prisma.lexeme.findMany({
    where: { isCoreBookWord: true },
    select: { id: true, lemma: true, normalizedLemma: true }
  });

  const lemmaMap = new Map(allLexemes.map(l => [l.normalizedLemma, l]));

  for (const [funcName, lemmas] of Object.entries(SEMANTIC_GROUPS)) {
    const matched = [];
    for (const lemma of lemmas) {
      const normalized = lemma.toLowerCase().trim();
      const lexeme = lemmaMap.get(normalized);
      if (lexeme) matched.push(lexeme);
    }

    // Create relations between matched lexemes in same semantic group
    for (let i = 0; i < matched.length; i++) {
      for (let j = i + 1; j < matched.length; j++) {
        try {
          await prisma.wordRelation.upsert({
            where: {
              sourceLexemeId_targetLexemeId_relationType: {
                sourceLexemeId: matched[i].id,
                targetLexemeId: matched[j].id,
                relationType: 'semantic_function'
              }
            },
            create: {
              sourceLexemeId: matched[i].id,
              targetLexemeId: matched[j].id,
              relationType: 'semantic_function',
              note: `Same discourse function: ${funcName}`
            },
            update: {}
          });
          created++;
        } catch { skipped++; }
      }
    }
  }

  console.log(`semantic_function: ${created} created, ${skipped} skipped`);
  return { created, skipped };
}

async function buildRegisterRelations() {
  console.log('Building register relations...');
  let created = 0, skipped = 0;

  const lexemes = await prisma.lexeme.findMany({
    where: { isCoreBookWord: true, usageSceneTags: { not: null } },
    select: { id: true, usageSceneTags: true, normalizedLemma: true }
  });

  for (const [register, tags] of Object.entries(REGISTER_MAP)) {
    const groupLexemes = lexemes.filter(l => {
      try {
        const sceneTags = typeof l.usageSceneTags === 'string'
          ? JSON.parse(l.usageSceneTags)
          : (Array.isArray(l.usageSceneTags) ? l.usageSceneTags : []);
        return sceneTags.some(tag => tags.includes(tag));
      } catch { return false; }
    });

    for (let i = 0; i < groupLexemes.length; i++) {
      for (let j = i + 1; j < Math.min(groupLexemes.length, i + 5); j++) {
        try {
          await prisma.wordRelation.upsert({
            where: {
              sourceLexemeId_targetLexemeId_relationType: {
                sourceLexemeId: groupLexemes[i].id,
                targetLexemeId: groupLexemes[j].id,
                relationType: 'register'
              }
            },
            create: {
              sourceLexemeId: groupLexemes[i].id,
              targetLexemeId: groupLexemes[j].id,
              relationType: 'register',
              note: `Same register/scene: ${register}`
            },
            update: {}
          });
          created++;
        } catch { skipped++; }
      }
    }
  }

  console.log(`register: ${created} created, ${skipped} skipped`);
  return { created, skipped };
}

async function buildDifficultyRelations() {
  console.log('Building difficulty/priority relations...');
  let created = 0, skipped = 0;

  const levels = await prisma.lexeme.groupBy({
    by: ['cefrLevel'],
    where: { isCoreBookWord: true, cefrLevel: { not: null } },
    _count: true
  });

  for (const level of levels) {
    if (!level.cefrLevel) continue;
    const lexemes = await prisma.lexeme.findMany({
      where: { isCoreBookWord: true, cefrLevel: level.cefrLevel },
      select: { id: true },
      take: 100
    });

    for (let i = 0; i < lexemes.length; i++) {
      for (let j = i + 1; j < Math.min(lexemes.length, i + 3); j++) {
        try {
          await prisma.wordRelation.upsert({
            where: {
              sourceLexemeId_targetLexemeId_relationType: {
                sourceLexemeId: lexemes[i].id,
                targetLexemeId: lexemes[j].id,
                relationType: 'difficulty'
              }
            },
            create: {
              sourceLexemeId: lexemes[i].id,
              targetLexemeId: lexemes[j].id,
              relationType: 'difficulty',
              note: `Same difficulty: ${level.cefrLevel}`
            },
            update: {}
          });
          created++;
        } catch { skipped++; }
      }
    }
  }

  console.log(`difficulty: ${created} created, ${skipped} skipped`);
  return { created, skipped };
}

async function showDimensionStats() {
  const counts = await prisma.wordRelation.groupBy({
    by: ['relationType'],
    _count: true
  });
  console.log('\n=== Word Net Dimensions ===');
  for (const c of counts) {
    console.log(`  ${c.relationType}: ${c._count} relations`);
  }

  const dimensions = ['topic', 'synonym', 'word_family', 'semantic_function', 'register', 'difficulty', 'collocation', 'confusable'];
  const covered = new Set(counts.map(c => c.relationType));
  const missing = dimensions.filter(d => !covered.has(d));
  if (missing.length > 0) console.log(`\nMissing dimensions: ${missing.join(', ')}`);
}

async function qualityAudit() {
  // Sample 30 random lexemes with relations and check quality
  console.log('\n=== Quality Audit (30 samples) ===');
  const lexemes = await prisma.lexeme.findMany({
    where: { isCoreBookWord: true },
    include: {
      outgoingRelations: { take: 5, include: { targetLexeme: { select: { lemma: true, chineseGloss: true } } } }
    },
    take: 30,
    orderBy: { id: 'asc' }
  });

  let totalRelations = 0;
  const dimensionCounts = {};

  for (const lex of lexemes) {
    totalRelations += lex.outgoingRelations.length;
    for (const rel of lex.outgoingRelations) {
      dimensionCounts[rel.relationType] = (dimensionCounts[rel.relationType] || 0) + 1;
    }
  }

  console.log(`Sampled ${lexemes.length} words, avg ${(totalRelations / lexemes.length).toFixed(1)} outgoing relations each`);
  console.log('Dimension distribution:', JSON.stringify(dimensionCounts));
}

async function main() {
  console.log('=== L3 Word Net Substantiation ===\n');

  await buildSemanticFunctionRelations();
  await buildRegisterRelations();
  await buildDifficultyRelations();
  await showDimensionStats();
  await qualityAudit();

  console.log('\n=== L3 Complete ===');
}

main()
  .catch(e => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
