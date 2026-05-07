import { Injectable, NotFoundException } from '@nestjs/common';
import type { SpeakingSessionDetail, SpeakingSessionSummary } from '@lexnet/shared-types';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';
import type { CreateSpeakingDto } from './dto/create-speaking.dto';
import type { UpdateSpeakingDto } from './dto/update-speaking.dto';

@Injectable()
export class SpeakingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateSpeakingDto): Promise<SpeakingSessionDetail> {
    const owner = await this.ensureOwner();
    const record = await this.prisma.speakingSession.create({
      data: {
        userId: owner.id,
        title: input.title.trim(),
        promptText: input.promptText?.trim() || null,
        transcriptText: input.transcriptText || null,
        notes: input.notes?.trim() || null
      }
    });
    return this.toDetail(record, []);
  }

  async list(page = 1, pageSize = 10) {
    const owner = await this.ensureOwner();
    const where = { userId: owner.id };
    const [total, records] = await Promise.all([
      this.prisma.speakingSession.count({ where }),
      this.prisma.speakingSession.findMany({
        where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize
      })
    ]);
    const items = records.map((r) => this.toSummary(r));
    const totalPages = total === 0 ? 1 : Math.ceil(total / pageSize);
    return { items, total, page, pageSize, totalPages, hasNextPage: page < totalPages };
  }

  async getById(id: string): Promise<SpeakingSessionDetail> {
    const owner = await this.ensureOwner();
    const record = await this.prisma.speakingSession.findFirst({ where: { id, userId: owner.id } });
    if (!record) throw new NotFoundException({ errorCode: 'SPEAKING_NOT_FOUND', message: `Speaking not found: ${id}` });
    const matches = (record.wordMatches as unknown as SpeakingSessionDetail['wordMatches']) ?? [];
    return this.toDetail(record, matches);
  }

  async update(id: string, input: UpdateSpeakingDto): Promise<SpeakingSessionDetail> {
    const owner = await this.ensureOwner();
    const existing = await this.prisma.speakingSession.findFirst({ where: { id, userId: owner.id } });
    if (!existing) throw new NotFoundException({ errorCode: 'SPEAKING_NOT_FOUND', message: `Speaking not found: ${id}` });
    const record = await this.prisma.speakingSession.update({
      where: { id },
      data: {
        title: input.title?.trim(),
        transcriptText: input.transcriptText,
        notes: input.notes !== undefined ? input.notes?.trim() ?? null : undefined
      }
    });
    const matches = (record.wordMatches as unknown as SpeakingSessionDetail['wordMatches']) ?? [];
    return this.toDetail(record, matches);
  }

  async delete(id: string) {
    const owner = await this.ensureOwner();
    const existing = await this.prisma.speakingSession.findFirst({ where: { id, userId: owner.id } });
    if (!existing) throw new NotFoundException({ errorCode: 'SPEAKING_NOT_FOUND', message: `Speaking not found: ${id}` });
    await this.prisma.speakingSession.delete({ where: { id } });
    return { id, deleted: true };
  }

  async saveScore(id: string, aiScore: Record<string, unknown>) {
    await this.prisma.speakingSession.update({
      where: { id },
      data: { aiScore: aiScore as Prisma.InputJsonValue }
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

  private toSummary(r: { id: string; title: string; promptText: string | null; transcriptText: string | null; createdAt: Date; updatedAt: Date }): SpeakingSessionSummary {
    return {
      id: r.id, title: r.title, promptText: r.promptText,
      transcriptLength: (r.transcriptText ?? '').length,
      createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString()
    };
  }

  private toDetail(r: { id: string; title: string; promptText: string | null; transcriptText: string | null; aiScore: unknown; notes: string | null; createdAt: Date; updatedAt: Date }, matches: SpeakingSessionDetail['wordMatches']): SpeakingSessionDetail {
    return {
      id: r.id, title: r.title, promptText: r.promptText, transcriptText: r.transcriptText,
      transcriptLength: (r.transcriptText ?? '').length,
      aiScore: (r.aiScore as unknown as SpeakingSessionDetail['aiScore']) ?? null,
      wordMatches: matches, notes: r.notes,
      createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString()
    };
  }
}
