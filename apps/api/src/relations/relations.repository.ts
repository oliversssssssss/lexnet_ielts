import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RelationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  listByLexemeId(lexemeId: string) {
    return this.prisma.wordRelation.findMany({
      where: {
        OR: [{ sourceLexemeId: lexemeId }, { targetLexemeId: lexemeId }]
      },
      include: {
        sourceLexeme: true,
        targetLexeme: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }
}
