import { Injectable, NotFoundException } from '@nestjs/common';
import type { WritingSessionDetail, WritingSessionSummary } from '@lexnet/shared-types';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';
import type { CreateWritingDto } from './dto/create-writing.dto';
import type { UpdateWritingDto } from './dto/update-writing.dto';

@Injectable()
export class WritingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateWritingDto): Promise<WritingSessionDetail> {
    const owner = await this.ensureOwner();
    const record = await this.prisma.writingSession.create({
      data: {
        userId: owner.id,
        title: input.title.trim(),
        promptText: input.promptText?.trim() || null,
        responseText: input.responseText,
        notes: input.notes?.trim() || null
      }
    });
    return this.toDetail(record, []);
  }

  async list(page = 1, pageSize = 10) {
    const owner = await this.ensureOwner();
    const where = { userId: owner.id };
    const [total, records] = await Promise.all([
      this.prisma.writingSession.count({ where }),
      this.prisma.writingSession.findMany({
        where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize
      })
    ]);
    const items = records.map((r) => this.toSummary(r));
    const totalPages = total === 0 ? 1 : Math.ceil(total / pageSize);
    return { items, total, page, pageSize, totalPages, hasNextPage: page < totalPages };
  }

  async getById(id: string): Promise<WritingSessionDetail> {
    const owner = await this.ensureOwner();
    const record = await this.prisma.writingSession.findFirst({ where: { id, userId: owner.id } });
    if (!record) throw new NotFoundException({ errorCode: 'WRITING_NOT_FOUND', message: `Writing not found: ${id}` });
    const matches = (record.wordMatches as unknown as WritingSessionDetail['wordMatches']) ?? [];
    return this.toDetail(record, matches);
  }

  async update(id: string, input: UpdateWritingDto): Promise<WritingSessionDetail> {
    const owner = await this.ensureOwner();
    const existing = await this.prisma.writingSession.findFirst({ where: { id, userId: owner.id } });
    if (!existing) throw new NotFoundException({ errorCode: 'WRITING_NOT_FOUND', message: `Writing not found: ${id}` });
    const record = await this.prisma.writingSession.update({
      where: { id },
      data: {
        title: input.title?.trim(),
        responseText: input.responseText,
        notes: input.notes !== undefined ? input.notes?.trim() ?? null : undefined
      }
    });
    const matches = (record.wordMatches as unknown as WritingSessionDetail['wordMatches']) ?? [];
    return this.toDetail(record, matches);
  }

  async delete(id: string) {
    const owner = await this.ensureOwner();
    const existing = await this.prisma.writingSession.findFirst({ where: { id, userId: owner.id } });
    if (!existing) throw new NotFoundException({ errorCode: 'WRITING_NOT_FOUND', message: `Writing not found: ${id}` });
    await this.prisma.writingSession.delete({ where: { id } });
    return { id, deleted: true };
  }

  async getAnalysis(id: string, aiAnalysis: Record<string, unknown>) {
    await this.prisma.writingSession.update({
      where: { id },
      data: { aiAnalysis: aiAnalysis as Prisma.InputJsonValue }
    });
    return this.getById(id);
  }

  private async ensureOwner() {
    return this.prisma.user.upsert({
      where: { email: MOCK_CURRENT_USER.email },
      update: { displayName: MOCK_CURRENT_USER.displayName },
      create: { id: MOCK_CURRENT_USER.id, email: MOCK_CURRENT_USER.email, displayName: MOCK_CURRENT_USER.displayName }
    });
  }

  private toSummary(r: { id: string; title: string; promptText: string | null; responseText: string; createdAt: Date; updatedAt: Date }): WritingSessionSummary {
    return {
      id: r.id, title: r.title, promptText: r.promptText,
      wordCount: r.responseText.split(/\s+/).filter(Boolean).length,
      createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString()
    };
  }

  private toDetail(r: { id: string; title: string; promptText: string | null; responseText: string; aiAnalysis: unknown; notes: string | null; createdAt: Date; updatedAt: Date }, matches: WritingSessionDetail['wordMatches']): WritingSessionDetail {
    return {
      id: r.id, title: r.title, promptText: r.promptText, responseText: r.responseText,
      wordCount: r.responseText.split(/\s+/).filter(Boolean).length,
      aiAnalysis: (r.aiAnalysis as unknown as WritingSessionDetail['aiAnalysis']) ?? null,
      wordMatches: matches, notes: r.notes,
      createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString()
    };
  }
}
