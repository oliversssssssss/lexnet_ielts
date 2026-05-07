import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';

type ReviewTask = {
  wordId: string;
  lexemeId: string;
  lemma: string;
  familiarity: number;
  lastReviewedAt: string | null;
  daysSinceReview: number | null;
  priority: 'high' | 'medium' | 'low';
};

@Injectable()
export class ReviewService {
  constructor(private readonly prisma: PrismaService) {}

  private reviewIntervals: Record<number, number> = {
    1: 1,  // every day
    2: 3,  // every 3 days
    3: 7,  // every 7 days
    4: 14  // every 14 days
  };

  async getTasks(): Promise<{ tasks: ReviewTask[]; total: number }> {
    const owner = await this.ensureOwner();
    const words = await this.prisma.userWord.findMany({
      where: { userId: owner.id },
      include: { lexeme: { select: { lemma: true } } }
    });

    const now = new Date();
    const tasks: ReviewTask[] = [];

    for (const w of words) {
      const interval = this.reviewIntervals[w.familiarity] ?? 7;
      const daysSinceReview = w.lastReviewedAt
        ? Math.floor((now.getTime() - w.lastReviewedAt.getTime()) / (1000 * 60 * 60 * 24))
        : null;

      const isDue = daysSinceReview === null || daysSinceReview >= interval;

      if (isDue) {
        const priority =
          daysSinceReview === null ? 'high' :
          daysSinceReview >= interval * 3 ? 'high' :
          daysSinceReview >= interval * 2 ? 'medium' : 'low';

        tasks.push({
          wordId: w.id,
          lexemeId: w.lexemeId,
          lemma: w.lexeme.lemma,
          familiarity: w.familiarity,
          lastReviewedAt: w.lastReviewedAt?.toISOString() ?? null,
          daysSinceReview,
          priority
        });
      }
    }

    tasks.sort((a, b) => {
      const p = { high: 0, medium: 1, low: 2 };
      return (p[a.priority] - p[b.priority]) || ((a.daysSinceReview ?? 999) - (b.daysSinceReview ?? 999)) * -1;
    });

    return { tasks, total: tasks.length };
  }

  async completeTask(wordId: string): Promise<{ wordId: string; reviewed: boolean }> {
    const owner = await this.ensureOwner();
    const word = await this.prisma.userWord.findFirst({
      where: { id: wordId, userId: owner.id }
    });

    if (!word) {
      throw new NotFoundException({ errorCode: 'WORD_NOT_FOUND', message: `Word not found: ${wordId}` });
    }

    await this.prisma.userWord.update({
      where: { id: wordId },
      data: { lastReviewedAt: new Date() }
    });

    return { wordId, reviewed: true };
  }

  private async ensureOwner() {
    return this.prisma.user.upsert({
      where: { email: MOCK_CURRENT_USER.email },
      update: { displayName: MOCK_CURRENT_USER.displayName },
      create: { id: MOCK_CURRENT_USER.id, email: MOCK_CURRENT_USER.email, displayName: MOCK_CURRENT_USER.displayName }
    });
  }
}
