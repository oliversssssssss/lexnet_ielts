import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { MOCK_CURRENT_USER } from './auth/mock-current-user';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  getStatus() {
    return {
      name: 'lexnet-ielts-api',
      phase: 'MVP',
      status: 'local-run-ready',
      apiBasePath: '/api',
      healthPath: '/api/health',
      modules: ['auth', 'users', 'prisma', 'words', 'lexemes', 'relations', 'ai', 'queue', 'readings', 'writings', 'speakings', 'review']
    };
  }

  getHealth() {
    return {
      ok: true,
      name: 'lexnet-ielts-api',
      phase: 'MVP',
      timestamp: new Date().toISOString()
    };
  }

  async getStats() {
    const userId = MOCK_CURRENT_USER.id;
    const [wordCounts, sessions] = await Promise.all([
      this.prisma.userWord.groupBy({
        by: ['familiarity'],
        where: { userId },
        _count: true
      }),
      Promise.all([
        this.prisma.readingSession.count({ where: { userId } }),
        this.prisma.writingSession.count({ where: { userId } }),
        this.prisma.speakingSession.count({ where: { userId } })
      ])
    ]);

    const byFamiliarity: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    let totalWords = 0;
    for (const g of wordCounts) {
      byFamiliarity[g.familiarity] = g._count;
      totalWords += g._count;
    }

    const words = await this.prisma.userWord.findMany({
      where: { userId },
      select: { familiarity: true, lastReviewedAt: true }
    });

    const intervals: Record<number, number> = { 1: 1, 2: 3, 3: 7, 4: 14 };
    const now = new Date();
    let dueReview = 0;

    for (const w of words) {
      const interval = intervals[w.familiarity] ?? 7;
      const daysSince = w.lastReviewedAt
        ? Math.floor((now.getTime() - w.lastReviewedAt.getTime()) / (1000 * 60 * 60 * 24))
        : null;
      if (daysSince === null || daysSince >= interval) {
        dueReview++;
      }
    }

    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayNew = await this.prisma.userWord.count({
      where: { userId, createdAt: { gte: todayStart } }
    });
    const todayReviewed = await this.prisma.userWord.count({
      where: { userId, lastReviewedAt: { gte: todayStart } }
    });

    // System lexicon stats
    const systemLexiconCount = await this.prisma.lexeme.count({
      where: { isCoreBookWord: true }
    });
    const userCoverage = systemLexiconCount > 0
      ? Math.round((totalWords / systemLexiconCount) * 100)
      : 0;

    return {
      totalWords,
      byFamiliarity,
      dueReview,
      readingsCount: sessions[0],
      writingsCount: sessions[1],
      speakingsCount: sessions[2],
      daily: {
        newWords: todayNew,
        reviewed: todayReviewed,
        remaining: Math.max(0, dueReview - todayReviewed)
      },
      system: {
        lexiconTotal: systemLexiconCount,
        userCoverage
      },
      timestamp: now.toISOString()
    };
  }
}
