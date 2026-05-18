import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// ─── Word Net Dimension Types ───────────────────────────────────────────────

export const WORD_NET_DIMENSIONS = {
  topic: { label: 'Topic', description: 'Same topic/theme domain' },
  synonym: { label: 'Synonym/Substitution', description: 'Replaceable in writing/speaking' },
  confusable: { label: 'Confusable', description: 'Easy to mix up, similar form or meaning' },
  collocation: { label: 'Collocation Anchor', description: 'High-frequency co-occurring words' },
  word_family: { label: 'Word Family', description: 'Derivatives (noun/verb/adj/adv forms)' },
  semantic_function: { label: 'Semantic Function', description: 'Same discourse function (cause, contrast, etc.)' },
  register: { label: 'Register/Scene', description: 'Same register or usage scene' },
  difficulty: { label: 'Difficulty/Priority', description: 'Same priority tier for learning' },
} as const;

export type WordNetDimension = keyof typeof WORD_NET_DIMENSIONS;

export type WordNetNode = {
  lexemeId: string;
  lemma: string;
  chineseGloss: string | null;
  partOfSpeech: string | null;
  phonetic: string | null;
  cefrLevel: string | null;
  sourceBookType: string | null;
  exampleSentence: string | null;
  collocations: string[];
  topicTags: string[];
  relationType: string;
  role: string;
  isUserWord: boolean;
  familiarity: number;
  wordId: string | null;
};

export type WordNetView = {
  centerWord: WordNetNode;
  dimensions: Record<string, WordNetNode[]>;
};

export type StudyPack = {
  id: string;
  label: string;
  description: string;
  words: StudyPackWord[];
  generatedFrom?: string;
  generatedFromId?: string;
};

function jsonStrArr(val: unknown): string[] {
  return Array.isArray(val) ? (val as unknown as string[]) : [];
}

export type StudyPackWord = {
  lexemeId: string;
  lemma: string;
  chineseGloss: string | null;
  englishDefinition: string | null;
  partOfSpeech: string | null;
  phonetic: string | null;
  exampleSentence: string | null;
  cefrLevel: string | null;
  sourceBookType: string | null;
  role: 'target' | 'topic_sibling' | 'substitution' | 'confusable_or_collocate';
  roleLabel: string;
  whyTogether: string;
  isUserWord: boolean;
  familiarity: number;
  wordId: string | null;
  collocations: string[];
  confusables: string[];
  topicTags: string[];
  usageSceneTags: string[];
};

// ─── Semantic Function Groups ───────────────────────────────────────────────

const SEMANTIC_FUNCTION_MAP: Record<string, string[]> = {
  'increase': ['increase', 'rise', 'grow', 'surge', 'soar', 'climb', 'escalate', 'expand', 'boost', 'accelerate'],
  'decrease': ['decrease', 'decline', 'drop', 'fall', 'plunge', 'reduce', 'shrink', 'diminish', 'contract', 'collapse'],
  'cause': ['cause', 'trigger', 'lead', 'result', 'contribute', 'provoke', 'induce', 'generate', 'prompt', 'spark'],
  'effect': ['consequence', 'outcome', 'impact', 'result', 'effect', 'implication', 'ramification', 'repercussion'],
  'contrast': ['however', 'nevertheless', 'although', 'whereas', 'conversely', 'despite', 'nonetheless', 'yet'],
  'problem': ['problem', 'issue', 'challenge', 'difficulty', 'obstacle', 'barrier', 'dilemma', 'setback', 'crisis'],
  'solution': ['solve', 'resolve', 'address', 'tackle', 'overcome', 'mitigate', 'alleviate', 'remedy', 'fix'],
  'trend': ['trend', 'pattern', 'tendency', 'shift', 'movement', 'development', 'change', 'progression'],
  'importance': ['important', 'significant', 'crucial', 'vital', 'essential', 'critical', 'paramount', 'fundamental'],
  'opinion': ['argue', 'claim', 'assert', 'contend', 'maintain', 'suggest', 'propose', 'believe', 'consider'],
};

// ─── Topic Group Lists ──────────────────────────────────────────────────────

const TOPIC_GROUPS: Record<string, string> = {
  education: 'Education & Academic',
  environment: 'Environment & Nature',
  technology: 'Technology & Innovation',
  society: 'Society & Culture',
  health: 'Health & Medicine',
  economy: 'Economy & Business',
  government: 'Government & Policy',
  media: 'Media & Communication',
  travel: 'Travel & Transportation',
  work: 'Work & Career',
  science: 'Science & Research',
  arts: 'Arts & Entertainment',
  academic: 'Academic Core',
};

@Injectable()
export class WordNetService {
  private readonly logger = new Logger(WordNetService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ─── Word Net View ──────────────────────────────────────────────────────

  async getWordNet(lexemeId: string, userId?: string): Promise<WordNetView> {
    const lexeme = await this.prisma.lexeme.findUnique({
      where: { id: lexemeId },
      include: {
        outgoingRelations: { include: { targetLexeme: true } },
        incomingRelations: { include: { sourceLexeme: true } }
      }
    });

    if (!lexeme) throw new Error(`Lexeme not found: ${lexemeId}`);

    const centerNode = await this.lexemeToNode(lexeme, 'self', 'center', userId);

    const dimensions: Record<string, WordNetNode[]> = {};
    const allRelations = [
      ...lexeme.outgoingRelations.map((r) => ({ ...r, direction: 'outgoing' as const, counterpartLexeme: r.targetLexeme })),
      ...lexeme.incomingRelations.map((r) => ({ ...r, direction: 'incoming' as const, counterpartLexeme: r.sourceLexeme }))
    ];

    for (const rel of allRelations) {
      const dim = rel.relationType;
      if (!dimensions[dim]) dimensions[dim] = [];
      dimensions[dim].push(
        await this.lexemeToNode(rel.counterpartLexeme as any, dim, 'related', userId)
      );
    }

    return { centerWord: centerNode, dimensions };
  }

  // ─── Study Pack Generator ──────────────────────────────────────────────

  async generateStudyPack(lexemeId: string, userId?: string): Promise<StudyPack | null> {
    const lexeme = await this.prisma.lexeme.findUnique({
      where: { id: lexemeId },
      include: {
        outgoingRelations: { include: { targetLexeme: true } },
        incomingRelations: { include: { sourceLexeme: true } }
      }
    });

    if (!lexeme) return null;

    // Parse metadata
    let topicTags: string[] = [];
    try {
      topicTags = typeof lexeme.topicTags === 'string'
        ? JSON.parse(lexeme.topicTags)
        : (Array.isArray(lexeme.topicTags) ? lexeme.topicTags : []);
    } catch { topicTags = []; }
    const primaryTopic = topicTags[0] ?? 'academic';

    // Gather all relations and group by dimension
    const allRelations = [
      ...lexeme.outgoingRelations.map(r => ({ ...r, counterLexeme: r.targetLexeme, direction: 'out' })),
      ...lexeme.incomingRelations.map(r => ({ ...r, counterLexeme: r.sourceLexeme, direction: 'in' }))
    ];

    // Group relation candidates by role, scoring by dimension relevance
    const candidates: Record<string, Array<{ lexeme: any; relationType: string; score: number }>> = {
      topic_sibling: [],
      substitution: [],
      confusable_or_collocate: []
    };

    for (const rel of allRelations) {
      const counter = rel.counterLexeme;
      if (!counter?.id || counter.id === lexeme.id) continue;

      const score = this.scoreRelationForPack(rel.relationType);

      if (rel.relationType === 'topic' || rel.relationType === 'semantic_function') {
        candidates.topic_sibling.push({ lexeme: counter, relationType: rel.relationType, score });
      }
      if (rel.relationType === 'synonym' || rel.relationType === 'register') {
        candidates.substitution.push({ lexeme: counter, relationType: rel.relationType, score });
      }
      if (rel.relationType === 'word_family' || rel.relationType === 'difficulty') {
        candidates.confusable_or_collocate.push({ lexeme: counter, relationType: rel.relationType, score });
      }
      // Also add to confusable pool: same-PoS words from topic or semantic_function
      if (counter.partOfSpeech && lexeme.partOfSpeech &&
          counter.partOfSpeech === lexeme.partOfSpeech &&
          rel.relationType === 'topic') {
        candidates.confusable_or_collocate.push({ lexeme: counter, relationType: rel.relationType, score: score * 0.8 });
      }
    }

    const usedIds = new Set<string>([lexeme.id]);
    const packWords: StudyPackWord[] = [];

    // 1. Target word
    packWords.push({
      lexemeId: lexeme.id, lemma: lexeme.lemma,
      chineseGloss: lexeme.chineseGloss, englishDefinition: lexeme.englishDefinition,
      partOfSpeech: lexeme.partOfSpeech, phonetic: lexeme.phonetic,
      exampleSentence: lexeme.exampleSentence,
      cefrLevel: lexeme.cefrLevel, sourceBookType: lexeme.sourceBookType,
      role: 'target', roleLabel: 'Target Word',
      whyTogether: `Core word from ${TOPIC_GROUPS[primaryTopic] ?? primaryTopic}`,
      isUserWord: false, familiarity: 0, wordId: null,
      collocations: jsonStrArr(lexeme.collocationsData),
      confusables: jsonStrArr(lexeme.confusablesData),
      topicTags: jsonStrArr(lexeme.topicTags),
      usageSceneTags: jsonStrArr(lexeme.usageSceneTags),
    });

    // 2. Topic sibling — pick best scored from topic/semantic_function
    const topicPick = this.pickBestCandidate(candidates.topic_sibling, usedIds);
    if (topicPick) {
      usedIds.add(topicPick.lexeme.id);
      packWords.push(this.candidateToPackWord(topicPick, 'topic_sibling', 'Same Topic',
        `Belongs to the same topic area: ${TOPIC_GROUPS[primaryTopic] ?? primaryTopic}`));
    } else {
      // Fallback: query same-topic words directly
      const sibling = await this.findTopicSibling(lexeme.id, primaryTopic, usedIds, userId);
      if (sibling) { usedIds.add(sibling.lexemeId); packWords.push(sibling); }
      else packWords.push(this.fallbackWord('topic_sibling', `Same topic: ${TOPIC_GROUPS[primaryTopic] ?? primaryTopic}`));
    }

    // 3. Substitution — pick best scored from synonym/register
    const subPick = this.pickBestCandidate(candidates.substitution, usedIds);
    if (subPick) {
      usedIds.add(subPick.lexeme.id);
      const why = subPick.relationType === 'synonym'
        ? 'Can substitute in writing for variety and precision'
        : `Same register level — use "${subPick.lexeme.lemma}" in similar formal contexts`;
      packWords.push(this.candidateToPackWord(subPick, 'substitution', 'Substitution/Upgrade', why));
    } else {
      const sub = await this.findSubstitution(lexeme, usedIds, userId);
      if (sub) { usedIds.add(sub.lexemeId); packWords.push(sub); }
      else packWords.push(this.fallbackWord('substitution', 'A word you can use instead for better expression'));
    }

    // 4. Confusable/collocate — pick best from word_family/difficulty/same-PoS topic
    const confPick = this.pickBestCandidate(candidates.confusable_or_collocate, usedIds);
    if (confPick) {
      usedIds.add(confPick.lexeme.id);
      const why = confPick.relationType === 'word_family'
        ? `From the same word family — learn the different forms together`
        : confPick.relationType === 'difficulty'
        ? `Same CEFR level — learn words at a similar difficulty together`
        : `Often seen together with "${lexeme.lemma}" in texts`;
      packWords.push(this.candidateToPackWord(confPick, 'confusable_or_collocate', 'Compare/Combine', why));
    } else {
      const conf = await this.findConfusableOrCollocate(lexeme, usedIds, userId);
      if (conf) { usedIds.add(conf.lexemeId); packWords.push(conf); }
      else packWords.push(this.fallbackWord('confusable_or_collocate', 'A word to compare or combine with'));
    }

    const filledCount = packWords.filter(w => w.lexemeId).length;
    const topicLabel = TOPIC_GROUPS[primaryTopic] ?? primaryTopic;
    const relatedLemmas = packWords.slice(1).filter(w => w.lexemeId).map(w => w.lemma).join(', ');

    const description = filledCount >= 4
      ? `Target: "${lexeme.lemma}" (${topicLabel}) — learn together with "${relatedLemmas}" to build topic vocabulary and substitution skills.`
      : filledCount >= 3
      ? `"${lexeme.lemma}" + ${filledCount - 1} related words from ${topicLabel}`
      : `Learn "${lexeme.lemma}" with related vocabulary`;

    return {
      id: `pack-${lexeme.id}-${Date.now()}`,
      label: `Study Pack: ${lexeme.lemma}`,
      description,
      words: packWords
    };
  }

  async generateStudyPacksForLexemeIds(lexemeIds: string[], userId?: string): Promise<StudyPack[]> {
    const packs: StudyPack[] = [];
    for (const id of lexemeIds.slice(0, 10)) {
      const pack = await this.generateStudyPack(id, userId);
      if (pack && pack.words.filter((w) => w.lexemeId).length >= 3) {
        packs.push(pack);
      }
    }
    return packs;
  }

  // ─── Find Unused Studied Words ───────────────────────────────────────

  async findUnusedStudiedWords(
    userId: string,
    usedWords: string[],
    minFamiliarity = 2,
    limit = 10
  ): Promise<Array<{
    lexemeId: string; lemma: string; chineseGloss: string | null;
    partOfSpeech: string | null; cefrLevel: string | null; familiarity: number;
  }>> {
    const normalizedUsed = new Set(usedWords.map(w => w.toLowerCase().trim()));

    const userWords = await this.prisma.userWord.findMany({
      where: { userId, familiarity: { gte: minFamiliarity } },
      include: { lexeme: { select: { id: true, lemma: true, chineseGloss: true, partOfSpeech: true, cefrLevel: true, normalizedLemma: true } } },
      orderBy: { familiarity: 'desc' },
      take: 50
    });

    return userWords
      .filter(uw => !normalizedUsed.has(uw.lexeme.normalizedLemma))
      .slice(0, limit)
      .map(uw => ({
        lexemeId: uw.lexeme.id, lemma: uw.lexeme.lemma,
        chineseGloss: uw.lexeme.chineseGloss, partOfSpeech: uw.lexeme.partOfSpeech,
        cefrLevel: uw.lexeme.cefrLevel, familiarity: uw.familiarity
      }));
  }

  // ─── Find Lexemes by Text ─────────────────────────────────────────────

  async findLexemeIdsByWords(words: string[]): Promise<string[]> {
    const normalized = words.map((w) => w.trim().toLowerCase().replace(/\s+/g, ' '));
    const lexemes = await this.prisma.lexeme.findMany({
      where: {
        isCoreBookWord: true,
        normalizedLemma: { in: normalized }
      },
      select: { id: true },
      take: 30
    });
    return lexemes.map((l) => l.id);
  }

  // ─── N3: Graph entry & overview endpoints ──────────────────────────────

  /**
   * Lemma-prefix search for the graph entry box. Returns lemma + light metadata
   * for picking a starting node.
   */
  async searchLexemes(query: string, limit = 20): Promise<Array<{
    id: string;
    lemma: string;
    chineseGloss: string | null;
    partOfSpeech: string | null;
    cefrLevel: string | null;
    sourceBookType: string | null;
    neighborCount: number;
  }>> {
    const q = (query || '').trim().toLowerCase();
    if (!q) return [];
    const safeLimit = Math.min(Math.max(limit, 1), 50);

    const rows = await this.prisma.lexeme.findMany({
      where: {
        OR: [
          { normalizedLemma: { startsWith: q } },
          { lemma: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: safeLimit,
      orderBy: [{ isCoreBookWord: 'desc' }, { rank: 'asc' }, { lemma: 'asc' }],
      select: {
        id: true, lemma: true, chineseGloss: true, partOfSpeech: true,
        cefrLevel: true, sourceBookType: true,
        _count: { select: { outgoingRelations: true, incomingRelations: true } },
      },
    });

    return rows.map((r) => ({
      id: r.id,
      lemma: r.lemma,
      chineseGloss: r.chineseGloss,
      partOfSpeech: r.partOfSpeech,
      cefrLevel: r.cefrLevel,
      sourceBookType: r.sourceBookType,
      neighborCount: r._count.outgoingRelations + r._count.incomingRelations,
    }));
  }

  /**
   * Aggregate graph stats — total nodes, total edges, edges per dimension.
   * Used by the graph overview panel.
   */
  async getGraphStats(): Promise<{
    totalNodes: number;
    coreNodes: number;
    totalEdges: number;
    edgesPerDimension: Record<string, number>;
  }> {
    const [totalNodes, coreNodes, totalEdges, perDim] = await Promise.all([
      this.prisma.lexeme.count(),
      this.prisma.lexeme.count({ where: { isCoreBookWord: true } }),
      this.prisma.wordRelation.count(),
      this.prisma.wordRelation.groupBy({
        by: ['relationType'],
        _count: { _all: true },
      }),
    ]);
    const edgesPerDimension: Record<string, number> = {};
    for (const dim of Object.keys(WORD_NET_DIMENSIONS)) edgesPerDimension[dim] = 0;
    for (const row of perDim) {
      edgesPerDimension[row.relationType] = row._count._all;
    }
    return { totalNodes, coreNodes, totalEdges, edgesPerDimension };
  }

  // ─── Build Relations from Existing Data ────────────────────────────────

  async buildWordNetRelations(): Promise<{ created: number; skipped: number }> {
    const lexemes = await this.prisma.lexeme.findMany({
      where: { isCoreBookWord: true },
      take: 2000
    });

    let created = 0;
    let skipped = 0;

    // Build topic-based relations
    for (const lexeme of lexemes) {
      const topicTags: string[] = Array.isArray(lexeme.topicTags)
        ? (lexeme.topicTags as string[])
        : [];

      if (topicTags.length === 0) continue;

      // Find same-topic words
      const sameTopic = await this.prisma.lexeme.findMany({
        where: {
          isCoreBookWord: true,
          id: { not: lexeme.id },
          topicTags: { array_contains: [topicTags[0]] }
        },
        take: 5,
        orderBy: { rank: 'asc' }
      });

      for (const sibling of sameTopic) {
        try {
          await this.prisma.wordRelation.upsert({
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
        } catch {
          skipped++;
        }
      }

      // Find same-PoS words from different topics (for substitution)
      if (lexeme.partOfSpeech) {
        const samePos = await this.prisma.lexeme.findMany({
          where: {
            isCoreBookWord: true,
            id: { not: lexeme.id },
            partOfSpeech: lexeme.partOfSpeech,
            cefrLevel: { not: lexeme.cefrLevel ?? undefined }
          },
          take: 3,
          orderBy: { rank: 'asc' }
        });

        for (const sub of samePos) {
          try {
            await this.prisma.wordRelation.upsert({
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
                note: `Same part of speech, potential substitution`
              },
              update: {}
            });
            created++;
          } catch {
            skipped++;
          }
        }
      }
    }

    // Build word family relations (same lemma root)
    const lemmas = lexemes.map((l) => l.lemma.toLowerCase());
    for (const lexeme of lexemes) {
      const root = lexeme.lemma.toLowerCase().slice(0, 6);
      const family = lexemes.filter(
        (l) => l.id !== lexeme.id &&
          l.lemma.toLowerCase().startsWith(root) &&
          l.partOfSpeech !== lexeme.partOfSpeech
      ).slice(0, 3);

      for (const fam of family) {
        try {
          await this.prisma.wordRelation.upsert({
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
              note: `Derivative form`
            },
            update: {}
          });
          created++;
        } catch {
          skipped++;
        }
      }
    }

    this.logger.log(`WordNet relations built: ${created} created, ${skipped} skipped`);
    return { created, skipped };
  }

  // ─── Pack Generation Helpers ──────────────────────────────────────────

  private scoreRelationForPack(relationType: string): number {
    const scores: Record<string, number> = {
      topic: 1.0, synonym: 0.9, semantic_function: 0.85,
      register: 0.7, word_family: 0.65, difficulty: 0.5
    };
    return scores[relationType] ?? 0.3;
  }

  private pickBestCandidate(
    candidates: Array<{ lexeme: any; relationType: string; score: number }>,
    excludeIds: Set<string>
  ): { lexeme: any; relationType: string; score: number } | null {
    const filtered = candidates
      .filter(c => c.lexeme?.id && !excludeIds.has(c.lexeme.id))
      .sort((a, b) => b.score - a.score);
    return filtered[0] ?? null;
  }

  private candidateToPackWord(
    candidate: { lexeme: any; relationType: string; score: number },
    role: StudyPackWord['role'],
    roleLabel: string,
    whyTogether: string
  ): StudyPackWord {
    const lex = candidate.lexeme;
    return {
      lexemeId: lex.id, lemma: lex.lemma,
      chineseGloss: lex.chineseGloss ?? null,
      englishDefinition: lex.englishDefinition ?? null,
      partOfSpeech: lex.partOfSpeech ?? null,
      phonetic: lex.phonetic ?? null, exampleSentence: lex.exampleSentence ?? null,
      cefrLevel: lex.cefrLevel ?? null, sourceBookType: lex.sourceBookType ?? null,
      role, roleLabel, whyTogether,
      isUserWord: false, familiarity: 0, wordId: null,
      collocations: jsonStrArr(lex.collocationsData),
      confusables: jsonStrArr(lex.confusablesData),
      topicTags: jsonStrArr(lex.topicTags),
      usageSceneTags: jsonStrArr(lex.usageSceneTags),
    };
  }

  // ─── Private Helpers ───────────────────────────────────────────────────

  private async lexemeToNode(
    lexeme: any,
    relationType: string,
    role: string,
    userId?: string
  ): Promise<WordNetNode> {
    const collocations: string[] = Array.isArray(lexeme.collocationsData)
      ? (lexeme.collocationsData as string[])
      : [];
    const topicTags: string[] = Array.isArray(lexeme.topicTags)
      ? (lexeme.topicTags as string[])
      : [];

    let isUserWord = false;
    let familiarity = 0;
    let wordId: string | null = null;

    if (userId) {
      const uw = await this.prisma.userWord.findUnique({
        where: { userId_lexemeId: { userId, lexemeId: lexeme.id } }
      });
      if (uw) {
        isUserWord = true;
        familiarity = uw.familiarity;
        wordId = uw.id;
      }
    }

    return {
      lexemeId: lexeme.id,
      lemma: lexeme.lemma,
      chineseGloss: lexeme.chineseGloss ?? null,
      partOfSpeech: lexeme.partOfSpeech ?? null,
      phonetic: lexeme.phonetic ?? null,
      cefrLevel: lexeme.cefrLevel ?? null,
      sourceBookType: lexeme.sourceBookType ?? null,
      exampleSentence: lexeme.exampleSentence ?? null,
      collocations,
      topicTags,
      relationType,
      role,
      isUserWord,
      familiarity,
      wordId
    };
  }

  private async findTopicSibling(
    lexemeId: string,
    primaryTopic: string,
    excludeIds: Set<string>,
    userId?: string
  ): Promise<StudyPackWord | null> {
    const excludeList = [...excludeIds, lexemeId];
    const sibling = await this.prisma.lexeme.findFirst({
      where: {
        isCoreBookWord: true,
        id: { notIn: excludeList },
        topicTags: { array_contains: [primaryTopic] }
      },
      orderBy: { rank: 'asc' }
    });

    if (!sibling) return null;

    return {
      lexemeId: sibling.id,
      lemma: sibling.lemma,
      chineseGloss: sibling.chineseGloss,
      englishDefinition: sibling.englishDefinition,
      partOfSpeech: sibling.partOfSpeech,
      phonetic: sibling.phonetic,
      exampleSentence: sibling.exampleSentence,
      cefrLevel: sibling.cefrLevel,
      sourceBookType: sibling.sourceBookType,
      role: 'topic_sibling',
      roleLabel: 'Same Topic',
      whyTogether: `Both belong to "${TOPIC_GROUPS[primaryTopic] ?? primaryTopic}" — learn together to build topic vocabulary`,
      isUserWord: false,
      familiarity: 0,
      wordId: null,
      collocations: jsonStrArr(sibling.collocationsData),
      confusables: jsonStrArr(sibling.confusablesData),
      topicTags: jsonStrArr(sibling.topicTags),
      usageSceneTags: jsonStrArr(sibling.usageSceneTags),
    };
  }

  private async findSubstitution(
    lexeme: any,
    excludeIds: Set<string>,
    userId?: string
  ): Promise<StudyPackWord | null> {
    const topicTags: string[] = Array.isArray(lexeme.topicTags) ? lexeme.topicTags as string[] : [];
    const excludeList = [...excludeIds, lexeme.id];

    // Prefer same topic, same PoS, different CEFR
    const sub = await this.prisma.lexeme.findFirst({
      where: {
        isCoreBookWord: true,
        id: { notIn: excludeList },
        partOfSpeech: lexeme.partOfSpeech ?? undefined,
        ...(topicTags.length > 0 ? { topicTags: { array_contains: [topicTags[0]] } } : {})
      },
      orderBy: { rank: 'asc' }
    });

    if (!sub) return null;

    return {
      lexemeId: sub.id,
      lemma: sub.lemma,
      chineseGloss: sub.chineseGloss,
      englishDefinition: sub.englishDefinition,
      partOfSpeech: sub.partOfSpeech,
      phonetic: sub.phonetic,
      exampleSentence: sub.exampleSentence,
      cefrLevel: sub.cefrLevel,
      sourceBookType: sub.sourceBookType,
      role: 'substitution',
      roleLabel: 'Substitution/Upgrade',
      whyTogether: lexeme.cefrLevel && sub.cefrLevel && lexeme.cefrLevel < sub.cefrLevel
        ? `Use "${sub.lemma}" (${sub.cefrLevel}) to upgrade from "${lexeme.lemma}" (${lexeme.cefrLevel})`
        : `Alternative expression for "${lexeme.lemma}" in different contexts`,
      isUserWord: false,
      familiarity: 0,
      wordId: null,
      collocations: jsonStrArr(sub.collocationsData),
      confusables: jsonStrArr(sub.confusablesData),
      topicTags: jsonStrArr(sub.topicTags),
      usageSceneTags: jsonStrArr(sub.usageSceneTags),
    };
  }

  private async findConfusableOrCollocate(
    lexeme: any,
    excludeIds: Set<string>,
    userId?: string
  ): Promise<StudyPackWord | null> {
    const excludeList = [...excludeIds, lexeme.id];

    // Try confusable first — same PoS, different lemma but similar
    const confusable = await this.prisma.lexeme.findFirst({
      where: {
        isCoreBookWord: true,
        id: { notIn: excludeList },
        partOfSpeech: lexeme.partOfSpeech ?? undefined
      },
      orderBy: { rank: 'asc' }
    });

    if (confusable) {
      return {
        lexemeId: confusable.id,
        lemma: confusable.lemma,
        chineseGloss: confusable.chineseGloss,
        englishDefinition: confusable.englishDefinition,
        partOfSpeech: confusable.partOfSpeech,
        phonetic: confusable.phonetic,
        exampleSentence: confusable.exampleSentence,
        cefrLevel: confusable.cefrLevel,
        sourceBookType: confusable.sourceBookType,
        role: 'confusable_or_collocate',
        roleLabel: 'Compare With',
        whyTogether: `Compare with "${confusable.lemma}" — similar usage but different meaning/context`,
        isUserWord: false,
        familiarity: 0,
        wordId: null,
        collocations: jsonStrArr(confusable.collocationsData),
        confusables: jsonStrArr(confusable.confusablesData),
        topicTags: jsonStrArr(confusable.topicTags),
        usageSceneTags: jsonStrArr(confusable.usageSceneTags),
      };
    }

    return null;
  }

  private fallbackWord(role: StudyPackWord['role'], whyTogether: string): StudyPackWord {
    return {
      lexemeId: '',
      lemma: '(no match found)',
      chineseGloss: null,
      englishDefinition: null,
      partOfSpeech: null,
      phonetic: null,
      exampleSentence: null,
      cefrLevel: null,
      sourceBookType: null,
      role,
      roleLabel: role === 'topic_sibling' ? 'Same Topic' : role === 'substitution' ? 'Substitution' : 'Compare With',
      whyTogether,
      isUserWord: false,
      familiarity: 0,
      wordId: null,
      collocations: [],
      confusables: [],
      topicTags: [],
      usageSceneTags: [],
    };
  }
}
