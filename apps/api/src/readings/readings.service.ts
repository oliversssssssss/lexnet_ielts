import { Injectable, NotFoundException } from '@nestjs/common';
import type { ReadingMatchResponse, ReadingSessionDetail, ReadingSessionSummary } from '@lexnet/shared-types';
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

    const userWords = await this.prisma.userWord.findMany({
      where: { userId: owner.id },
      include: { lexeme: { select: { id: true, lemma: true } } }
    });

    const text = reading.sourceText.toLowerCase();
    const textWords = text.split(/\s+/).filter(Boolean);

    const matches: ReadingSessionDetail['wordMatches'] = [];

    for (const uw of userWords) {
      const lemma = uw.lexeme.lemma.toLowerCase();
      const positions: Array<{ start: number; end: number }> = [];
      let searchFrom = 0;

      while (searchFrom < text.length) {
        const idx = text.indexOf(lemma, searchFrom);
        if (idx === -1) break;
        positions.push({ start: idx, end: idx + lemma.length });
        searchFrom = idx + lemma.length;
      }

      if (positions.length > 0) {
        matches.push({
          lexemeId: uw.lexeme.id,
          lemma: uw.lexeme.lemma,
          positions,
          familiarity: uw.familiarity
        });
      }
    }

    await this.prisma.readingSession.update({
      where: { id },
      data: { wordMatches: matches as Prisma.InputJsonValue }
    });

    return {
      readingId: id,
      matches,
      totalWords: textWords.length,
      matchedCount: matches.length,
      coveragePercent: textWords.length > 0 ? Math.round((matches.length / textWords.length) * 100) : 0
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
