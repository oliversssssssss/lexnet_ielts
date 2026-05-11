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

export type StudyPackWord = {
  lexemeId: string;
  lemma: string;
  chineseGloss: string | null;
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

    const topicTags: string[] = Array.isArray(lexeme.topicTags) ? lexeme.topicTags as string[] : [];
    const primaryTopic = topicTags[0] ?? 'academic';
    const pos = lexeme.partOfSpeech ?? '';

    const relatedLexemeIds = new Set<string>();
    const allRelations = [
      ...lexeme.outgoingRelations,
      ...lexeme.incomingRelations.map((r) => ({ ...r, counterpartLexeme: r.sourceLexeme } as any))
    ];

    for (const rel of allRelations) {
      relatedLexemeIds.add(rel.targetLexeme?.id ?? rel.counterpartLexeme?.id ?? '');
    }

    // Build the 4-word pack
    const packWords: StudyPackWord[] = [];

    // 1. Target word
    packWords.push({
      lexemeId: lexeme.id,
      lemma: lexeme.lemma,
      chineseGloss: lexeme.chineseGloss,
      partOfSpeech: lexeme.partOfSpeech,
      phonetic: lexeme.phonetic,
      exampleSentence: lexeme.exampleSentence,
      cefrLevel: lexeme.cefrLevel,
      sourceBookType: lexeme.sourceBookType,
      role: 'target',
      roleLabel: 'Target Word',
      whyTogether: `Core word to learn from ${TOPIC_GROUPS[primaryTopic] ?? primaryTopic}`,
      isUserWord: false,
      familiarity: 0,
      wordId: null
    });

    // 2. Topic sibling — same topic, different word
    const topicSibling = await this.findTopicSibling(lexeme.id, primaryTopic, relatedLexemeIds, userId);
    if (topicSibling) {
      relatedLexemeIds.add(topicSibling.lexemeId);
      packWords.push(topicSibling);
    } else {
      packWords.push(this.fallbackWord('topic_sibling', `A word from the same topic area: ${TOPIC_GROUPS[primaryTopic] ?? primaryTopic}`));
    }

    // 3. Substitution/upgrade word — same pos, higher CEFR
    const substitution = await this.findSubstitution(lexeme, relatedLexemeIds, userId);
    if (substitution) {
      relatedLexemeIds.add(substitution.lexemeId);
      packWords.push(substitution);
    } else {
      packWords.push(this.fallbackWord('substitution', 'A more advanced word you could use instead'));
    }

    // 4. Confusable or collocation anchor
    const confusable = await this.findConfusableOrCollocate(lexeme, relatedLexemeIds, userId);
    if (confusable) {
      relatedLexemeIds.add(confusable.lexemeId);
      packWords.push(confusable);
    } else {
      packWords.push(this.fallbackWord('confusable_or_collocate', 'A word often used together with or easily confused with this word'));
    }

    return {
      id: `pack-${lexeme.id}-${Date.now()}`,
      label: `Study Pack: ${lexeme.lemma}`,
      description: `Learn "${lexeme.lemma}" together with 3 related words`,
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
      wordId: null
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
      wordId: null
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
        wordId: null
      };
    }

    return null;
  }

  private fallbackWord(role: StudyPackWord['role'], whyTogether: string): StudyPackWord {
    return {
      lexemeId: '',
      lemma: '(no match found)',
      chineseGloss: null,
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
      wordId: null
    };
  }
}
