import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';

export type WordBook = {
  id: string;
  label: string;
  description: string;
  wordCount: number;
  newWords: number;
  dueWords: number;
};

export type StudySessionWord = {
  wordId?: string;
  lexemeId: string;
  lemma: string;
  chineseGloss?: string | null;
  partOfSpeech?: string | null;
  phonetic?: string | null;
  exampleSentence?: string | null;
  cefrLevel?: string | null;
  familiarity: number;
  sourceBookType?: string | null;
  isNew: boolean;
};

export type StudySession = {
  bookId: string;
  words: StudySessionWord[];
  totalNewToday: number;
  totalReviewToday: number;
};

export type FeedbackInput = {
  lexemeId: string;
  feedback: 'forgot' | 'fuzzy' | 'knew' | 'mastered';
};

const FAMILIARITY_ADJUST: Record<string, number> = {
  forgot: -1,
  fuzzy: 0,
  knew: 1,
  mastered: 2,
};

@Injectable()
export class StudiesService {
  private readonly logger = new Logger(StudiesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async listBooks(): Promise<{ books: WordBook[] }> {
    const owner = await this.ensureOwner();

    const [userWordCount, dueReviewCount, ieltsTotal, cet6Total, userNewToday] = await Promise.all([
      this.prisma.userWord.count({ where: { userId: owner.id } }),
      this.getDueCount(owner.id),
      this.prisma.lexeme.count({ where: { sourceBookType: 'IELTS', isCoreBookWord: true } }),
      this.prisma.lexeme.count({ where: { sourceBookType: 'CET6', isCoreBookWord: true } }),
      this.prisma.userWord.count({
        where: {
          userId: owner.id,
          createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        }
      })
    ]);

    const books: WordBook[] = [
      {
        id: 'ielts-core',
        label: 'IELTS Core',
        description: '~3000 high-frequency IELTS words from the system baseline',
        wordCount: ieltsTotal,
        newWords: ieltsTotal - await this.prisma.userWord.count({
          where: { userId: owner.id, lexeme: { sourceBookType: 'IELTS', isCoreBookWord: true } }
        }),
        dueWords: dueReviewCount
      },
      {
        id: 'cet6-core',
        label: 'CET-6 Core',
        description: 'CET-6 examination core vocabulary',
        wordCount: cet6Total,
        newWords: cet6Total - await this.prisma.userWord.count({
          where: { userId: owner.id, lexeme: { sourceBookType: 'CET6', isCoreBookWord: true } }
        }),
        dueWords: dueReviewCount
      },
      {
        id: 'my-words',
        label: 'My Words',
        description: 'All words you have added or studied',
        wordCount: userWordCount,
        newWords: 0,
        dueWords: dueReviewCount
      },
      {
        id: 'today-new',
        label: "Today's New Words",
        description: 'Words added today',
        wordCount: userNewToday,
        newWords: userNewToday,
        dueWords: 0
      },
      {
        id: 'today-review',
        label: "Today's Review",
        description: 'Words due for review today',
        wordCount: dueReviewCount,
        newWords: 0,
        dueWords: dueReviewCount
      }
    ];

    return { books };
  }

  async getSession(bookId: string, newWordsLimit = 20, reviewLimit = 30): Promise<StudySession> {
    const owner = await this.ensureOwner();

    let lexemeIds: string[] = [];
    const isNew = bookId === 'today-new';

    if (bookId === 'ielts-core' || bookId === 'cet6-core') {
      const sourceType = bookId === 'ielts-core' ? 'IELTS' : 'CET6';
      const allLexemes = await this.prisma.lexeme.findMany({
        where: { sourceBookType: sourceType, isCoreBookWord: true },
        orderBy: { rank: 'asc' },
        take: newWordsLimit + reviewLimit
      });
      lexemeIds = allLexemes.map((l) => l.id);
    } else if (bookId === 'my-words') {
      const userWords = await this.prisma.userWord.findMany({
        where: { userId: owner.id },
        include: { lexeme: true },
        orderBy: { familiarity: 'asc' },
        take: newWordsLimit + reviewLimit
      });
      lexemeIds = userWords.map((uw) => uw.lexemeId);
    } else if (bookId === 'today-review') {
      const dueWords = await this.getDueWords(owner.id, reviewLimit);
      lexemeIds = dueWords.map((uw) => uw.lexemeId);
    } else if (bookId === 'today-new') {
      const newWords = await this.prisma.userWord.findMany({
        where: {
          userId: owner.id,
          createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        },
        include: { lexeme: true },
        orderBy: { createdAt: 'desc' },
        take: newWordsLimit
      });
      lexemeIds = newWords.map((uw) => uw.lexemeId);
    }

    if (lexemeIds.length === 0) {
      return { bookId, words: [], totalNewToday: 0, totalReviewToday: 0 };
    }

    const lexemes = await this.prisma.lexeme.findMany({
      where: { id: { in: lexemeIds } }
    });

    const userWords = await this.prisma.userWord.findMany({
      where: { userId: owner.id, lexemeId: { in: lexemeIds } }
    });

    const userWordMap = new Map(userWords.map((uw) => [uw.lexemeId, uw]));

    const words: StudySessionWord[] = lexemes.map((lex) => {
      const uw = userWordMap.get(lex.id);
      return {
        wordId: uw?.id,
        lexemeId: lex.id,
        lemma: lex.lemma,
        chineseGloss: lex.chineseGloss,
        partOfSpeech: lex.partOfSpeech,
        phonetic: lex.phonetic,
        exampleSentence: lex.exampleSentence,
        cefrLevel: lex.cefrLevel,
        familiarity: uw?.familiarity ?? 0,
        sourceBookType: lex.sourceBookType,
        isNew: !uw
      };
    });

    const unstudied = words.filter((w) => w.isNew);
    const studied = words.filter((w) => !w.isNew);

    // Mix: prioritize new words first, then review
    const mixed = [...unstudied.slice(0, newWordsLimit), ...studied.slice(0, reviewLimit)];

    return {
      bookId,
      words: mixed,
      totalNewToday: unstudied.length,
      totalReviewToday: studied.length
    };
  }

  async submitFeedback(
    input: FeedbackInput & { sourceContext?: string; sourceId?: string }
  ): Promise<{ success: boolean; newFamiliarity: number }> {
    const owner = await this.ensureOwner();

    let userWord = await this.prisma.userWord.findFirst({
      where: { userId: owner.id, lexemeId: input.lexemeId }
    });

    if (!userWord) {
      userWord = await this.prisma.userWord.create({
        data: { userId: owner.id, lexemeId: input.lexemeId, familiarity: 1 }
      });
    }

    const currentFamiliarity = userWord.familiarity;
    const adjustment = FAMILIARITY_ADJUST[input.feedback] ?? 0;
    const newFamiliarity = Math.max(1, Math.min(4, currentFamiliarity + adjustment));

    // Build source context
    const existingContext = (userWord.sourceContext as Record<string, unknown>[]) ?? [];
    const sources: Set<string> = new Set(existingContext.map((s: any) => s.source));
    if (input.sourceContext && !sources.has(input.sourceContext)) {
      existingContext.push({
        source: input.sourceContext,
        sourceId: input.sourceId ?? null,
        timestamp: new Date().toISOString()
      });
    }

    // Build mastery dimensions
    const mastery = (userWord.masteryDimensions as Record<string, number>) ?? {};
    if (!mastery.recognize) mastery.recognize = 0;
    if (!mastery.produce) mastery.produce = 0;
    if (['knew', 'mastered'].includes(input.feedback)) {
      mastery.recognize = Math.min(4, (mastery.recognize as number) + 1);
    }
    if (input.feedback === 'mastered') {
      mastery.produce = Math.min(4, (mastery.produce as number) + 1);
    }

    await this.prisma.userWord.update({
      where: { id: userWord.id },
      data: {
        familiarity: newFamiliarity,
        lastReviewedAt: new Date(),
        sourceContext: existingContext.length > 0 ? (existingContext as any) : undefined,
        masteryDimensions: mastery as any
      }
    });

    return { success: true, newFamiliarity };
  }

  private async getDueCount(userId: string): Promise<number> {
    const words = await this.prisma.userWord.findMany({
      where: { userId },
      select: { familiarity: true, lastReviewedAt: true }
    });

    const intervals: Record<number, number> = { 1: 1, 2: 3, 3: 7, 4: 14 };
    const now = new Date();

    return words.filter((w) => {
      const interval = intervals[w.familiarity] ?? 7;
      const daysSince = w.lastReviewedAt
        ? Math.floor((now.getTime() - w.lastReviewedAt.getTime()) / (1000 * 60 * 60 * 24))
        : null;
      return daysSince === null || daysSince >= interval;
    }).length;
  }

  private async getDueWords(userId: string, limit: number) {
    const words = await this.prisma.userWord.findMany({
      where: { userId },
      include: { lexeme: true }
    });

    const intervals: Record<number, number> = { 1: 1, 2: 3, 3: 7, 4: 14 };
    const now = new Date();

    return words
      .filter((w) => {
        const interval = intervals[w.familiarity] ?? 7;
        const daysSince = w.lastReviewedAt
          ? Math.floor((now.getTime() - w.lastReviewedAt.getTime()) / (1000 * 60 * 60 * 24))
          : null;
        return daysSince === null || daysSince >= interval;
      })
      .sort((a, b) => {
        const aDays = a.lastReviewedAt
          ? Math.floor((now.getTime() - a.lastReviewedAt.getTime()) / (1000 * 60 * 60 * 24))
          : 999;
        const bDays = b.lastReviewedAt
          ? Math.floor((now.getTime() - b.lastReviewedAt.getTime()) / (1000 * 60 * 60 * 24))
          : 999;
        return bDays - aDays;
      })
      .slice(0, limit);
  }

  private async ensureOwner() {
    return this.prisma.user.upsert({
      where: { email: MOCK_CURRENT_USER.email },
      update: { displayName: MOCK_CURRENT_USER.displayName },
      create: { id: MOCK_CURRENT_USER.id, email: MOCK_CURRENT_USER.email, displayName: MOCK_CURRENT_USER.displayName }
    });
  }
}
