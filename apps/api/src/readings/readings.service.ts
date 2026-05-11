import { Injectable, NotFoundException } from '@nestjs/common';
import type { ReadingMatchResponse, ReadingSessionDetail, ReadingSessionSummary, ReadingWordGroup } from '@lexnet/shared-types';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';
import type { CreateReadingDto } from './dto/create-reading.dto';
import type { UpdateReadingDto } from './dto/update-reading.dto';

@Injectable()
export class ReadingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateReadingDto): Promise<ReadingSessionDetail> {
    const owner = await this.ensureOwner();
    const wordCount = input.sourceText.split(/\s+/).filter(Boolean).length;

    const record = await this.prisma.readingSession.create({
      data: {
        userId: owner.id,
        title: input.title.trim(),
        sourceText: input.sourceText,
        sourceUrl: input.sourceUrl?.trim() || null,
        notes: input.notes?.trim() || null
      }
    });

    return this.toDetail(record, []);
  }

  async list(page = 1, pageSize = 10): Promise<{ items: ReadingSessionSummary[]; total: number; page: number; pageSize: number; totalPages: number; hasNextPage: boolean }> {
    const owner = await this.ensureOwner();
    const where = { userId: owner.id };

    const [total, records] = await Promise.all([
      this.prisma.readingSession.count({ where }),
      this.prisma.readingSession.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize
      })
    ]);

    const items = records.map((r) => this.toSummary(r));
    const totalPages = total === 0 ? 1 : Math.ceil(total / pageSize);

    return { items, total, page, pageSize, totalPages, hasNextPage: page < totalPages };
  }

  async getById(id: string): Promise<ReadingSessionDetail> {
    const owner = await this.ensureOwner();
    const record = await this.prisma.readingSession.findFirst({
      where: { id, userId: owner.id }
    });

    if (!record) {
      throw new NotFoundException({ errorCode: 'READING_NOT_FOUND', message: `Reading not found: ${id}` });
    }

    const matches = (record.wordMatches as unknown as ReadingSessionDetail['wordMatches']) ?? [];
    return this.toDetail(record, matches as ReadingSessionDetail['wordMatches']);
  }

  async update(id: string, input: UpdateReadingDto): Promise<ReadingSessionDetail> {
    const owner = await this.ensureOwner();
    const existing = await this.prisma.readingSession.findFirst({ where: { id, userId: owner.id } });

    if (!existing) {
      throw new NotFoundException({ errorCode: 'READING_NOT_FOUND', message: `Reading not found: ${id}` });
    }

    const record = await this.prisma.readingSession.update({
      where: { id },
      data: {
        title: input.title?.trim(),
        sourceText: input.sourceText,
        notes: input.notes !== undefined ? input.notes?.trim() ?? null : undefined
      }
    });

    const matches = (record.wordMatches as unknown as ReadingSessionDetail['wordMatches']) ?? [];
    return this.toDetail(record, matches as ReadingSessionDetail['wordMatches']);
  }

  async delete(id: string): Promise<{ id: string; deleted: boolean }> {
    const owner = await this.ensureOwner();
    const existing = await this.prisma.readingSession.findFirst({ where: { id, userId: owner.id } });

    if (!existing) {
      throw new NotFoundException({ errorCode: 'READING_NOT_FOUND', message: `Reading not found: ${id}` });
    }

    await this.prisma.readingSession.delete({ where: { id } });
    return { id, deleted: true };
  }

  async matchWords(id: string): Promise<ReadingMatchResponse> {
    const owner = await this.ensureOwner();
    const reading = await this.prisma.readingSession.findFirst({ where: { id, userId: owner.id } });

    if (!reading) {
      throw new NotFoundException({ errorCode: 'READING_NOT_FOUND', message: `Reading not found: ${id}` });
    }

    const text = reading.sourceText.toLowerCase();
    const textWords = text.split(/[^a-zA-Z-']+/).filter((w) => w.length > 1);

    // 1. Match against system lexicon baseline (IELTS + CET6 core words)
    const baselineLexemes = await this.prisma.lexeme.findMany({
      where: { isCoreBookWord: true }
    });

    const baselineMatches: ReadingWordGroup['words'] = [];
    const matchedLexemeIds = new Set<string>();

    for (const lexeme of baselineLexemes) {
      const lemma = lexeme.lemma.toLowerCase();
      if (textWords.includes(lemma) || text.includes(` ${lemma} `) || text.includes(` ${lemma}.`) || text.includes(` ${lemma},`)) {
        if (!matchedLexemeIds.has(lexeme.id)) {
          matchedLexemeIds.add(lexeme.id);
          baselineMatches.push({
            lexemeId: lexeme.id,
            lemma: lexeme.lemma,
            chineseGloss: lexeme.chineseGloss,
            partOfSpeech: lexeme.partOfSpeech,
            cefrLevel: lexeme.cefrLevel,
            sourceBookType: lexeme.sourceBookType,
            familiarity: 0,
            isInUserWords: false
          });
        }
      }
    }

    // 2. Get user word state for matched lexemes
    const lexemeIds = [...matchedLexemeIds];
    const userWords = await this.prisma.userWord.findMany({
      where: { userId: owner.id, lexemeId: { in: lexemeIds } }
    });
    const userWordMap = new Map(userWords.map((uw) => [uw.lexemeId, uw]));

    // 3. Classify into 4 groups
    const allLearned: ReadingWordGroup['words'] = [];
    const weakOnes: ReadingWordGroup['words'] = [];
    const suggestedNew: ReadingWordGroup['words'] = [];

    for (const word of baselineMatches) {
      const uw = userWordMap.get(word.lexemeId);
      if (uw) {
        word.familiarity = uw.familiarity;
        word.isInUserWords = true;
        if (uw.familiarity <= 2) {
          weakOnes.push(word);
        }
        allLearned.push(word);
      } else {
        suggestedNew.push(word);
      }
    }

    // Sort suggestions by priority (IELTS first, then by CEFR level)
    suggestedNew.sort((a, b) => {
      if (a.sourceBookType === 'IELTS' && b.sourceBookType !== 'IELTS') return -1;
      if (a.sourceBookType !== 'IELTS' && b.sourceBookType === 'IELTS') return 1;
      return 0;
    });

    const lexiconAnalysis = {
      baselineMatches: {
        label: 'Baseline Words',
        description: 'IELTS/CET6 core words found in this text',
        words: baselineMatches
      },
      userLearned: {
        label: 'Already Learned',
        description: 'Baseline words you have already studied',
        words: allLearned
      },
      userWeak: {
        label: 'Needs Reinforcement',
        description: 'Words you have studied but are not yet stable (familiarity ≤ 2)',
        words: weakOnes
      },
      suggestedNew: {
        label: 'Suggested to Learn',
        description: 'High-value baseline words not yet in your study list',
        words: suggestedNew
      }
    };

    // Also keep the old matches format for backward compatibility
    const matches: ReadingSessionDetail['wordMatches'] = baselineMatches.map((w) => ({
      lexemeId: w.lexemeId,
      lemma: w.lemma,
      positions: [],
      familiarity: w.familiarity
    }));

    await this.prisma.readingSession.update({
      where: { id },
      data: { wordMatches: matches as Prisma.InputJsonValue }
    });

    return {
      readingId: id,
      matches,
      totalWords: textWords.length,
      matchedCount: baselineMatches.length,
      coveragePercent: textWords.length > 0 ? Math.round((baselineMatches.length / textWords.length) * 100) : 0,
      lexiconAnalysis
    };
  }

  private async ensureOwner() {
    return this.prisma.user.upsert({
      where: { email: MOCK_CURRENT_USER.email },
      update: { displayName: MOCK_CURRENT_USER.displayName },
      create: { id: MOCK_CURRENT_USER.id, email: MOCK_CURRENT_USER.email, displayName: MOCK_CURRENT_USER.displayName }
    });
  }

  private toSummary(record: {
    id: string;
    title: string;
    sourceUrl: string | null;
    sourceText: string;
    wordMatches: unknown;
    createdAt: Date;
    updatedAt: Date;
  }): ReadingSessionSummary {
    const matches = (record.wordMatches as Array<unknown>) ?? [];
    const wordCount = record.sourceText.split(/\s+/).filter(Boolean).length;
    return {
      id: record.id,
      title: record.title,
      sourceUrl: record.sourceUrl,
      wordCount,
      matchedWordCount: matches.length,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString()
    };
  }

  private toDetail(
    record: {
      id: string;
      title: string;
      sourceText: string;
      sourceUrl: string | null;
      wordMatches: unknown;
      notes: string | null;
      createdAt: Date;
      updatedAt: Date;
    },
    matches: ReadingSessionDetail['wordMatches']
  ): ReadingSessionDetail {
    const wordCount = record.sourceText.split(/\s+/).filter(Boolean).length;
    return {
      id: record.id,
      title: record.title,
      sourceText: record.sourceText,
      sourceUrl: record.sourceUrl,
      wordCount,
      matchedWordCount: matches.length,
      wordMatches: matches,
      notes: record.notes,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString()
    };
  }
}
