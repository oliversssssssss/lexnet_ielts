import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { QueuedPlaceholderWordEnrichmentState } from '@lexnet/shared-types';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateWordDto } from './dto/create-word.dto';
import type { ListWordsQueryDto } from './dto/list-words-query.dto';
import type { UpdateWordProfileDto } from './dto/update-word-profile.dto';

@Injectable()
export class WordsRepository {
  constructor(private readonly prisma: PrismaService) {}

  listByUser(userId: string, query: Required<Pick<ListWordsQueryDto, 'page' | 'pageSize' | 'sort'>> & ListWordsQueryDto) {
    const where = this.buildWhereClause(userId, query);
    const skip = (query.page - 1) * query.pageSize;

    return this.prisma.$transaction([
      this.prisma.userWord.count({ where }),
      this.prisma.userWord.findMany({
        where,
        include: {
          lexeme: {
            include: {
              _count: {
                select: {
                  outgoingRelations: true,
                  incomingRelations: true
                }
              }
            }
          }
        },
        orderBy: this.buildOrderByClause(query.sort),
        skip,
        take: query.pageSize
      })
    ]);
  }

  findByIdForUser(userId: string, wordId: string) {
    return this.prisma.userWord.findFirst({
      where: {
        id: wordId,
        userId
      },
      include: {
        lexeme: {
          include: {
            _count: {
              select: {
                outgoingRelations: true,
                incomingRelations: true
              }
            }
          }
        }
      }
    });
  }

  findByUserAndLexeme(userId: string, lexemeId: string) {
    return this.prisma.userWord.findUnique({
      where: {
        userId_lexemeId: {
          userId,
          lexemeId
        }
      },
      include: {
        lexeme: {
          include: {
            _count: {
              select: {
                outgoingRelations: true,
                incomingRelations: true
              }
            }
          }
        }
      }
    });
  }

  createForUser(
    userId: string,
    lexemeId: string,
    input: CreateWordDto,
    enrichment?: QueuedPlaceholderWordEnrichmentState
  ) {
    return this.prisma.userWord.create({
      data: {
        userId,
        lexemeId,
        familiarity: input.familiarity ?? 1,
        statusNote: input.statusNote?.trim() || null,
        enrichmentStatus: enrichment?.status ?? null,
        enrichmentJobId: enrichment?.jobId ?? null,
        enrichmentTaskName: enrichment?.taskName ?? null,
        enrichmentSchemaName: enrichment?.schemaName ?? null,
        enrichmentRequestedAt: enrichment?.requestedAt ? new Date(enrichment.requestedAt) : null
      },
      include: {
        lexeme: {
          include: {
            _count: {
              select: {
                outgoingRelations: true,
                incomingRelations: true
              }
            }
          }
        }
      }
    });
  }

  updateProfile(userId: string, wordId: string, input: UpdateWordProfileDto) {
    const data: Prisma.UserWordUpdateInput = {};

    if (input.familiarity !== undefined) {
      data.familiarity = input.familiarity;
    }

    if (input.statusNote !== undefined) {
      data.statusNote = input.statusNote?.trim() || null;
    }

    return this.prisma.userWord.updateMany({
      where: {
        id: wordId,
        userId
      },
      data
    });
  }

  deleteById(userId: string, wordId: string) {
    return this.prisma.userWord.deleteMany({
      where: {
        id: wordId,
        userId
      }
    });
  }

  private buildWhereClause(userId: string, query: ListWordsQueryDto) {
    return {
      userId,
      ...(query.familiarity !== undefined ? { familiarity: query.familiarity } : {}),
      ...(query.q
        ? {
            lexeme: {
              OR: [
                {
                  lemma: {
                    contains: query.q,
                    mode: 'insensitive' as const
                  }
                },
                {
                  normalizedLemma: {
                    contains: query.q.trim().toLowerCase()
                  }
                }
              ]
            }
          }
        : {})
    } satisfies Prisma.UserWordWhereInput;
  }

  private buildOrderByClause(sort: 'latest' | 'alphabetical'): Prisma.UserWordOrderByWithRelationInput[] {
    if (sort === 'alphabetical') {
      return [{ lexeme: { normalizedLemma: 'asc' } }, { updatedAt: 'desc' }];
    }

    return [{ updatedAt: 'desc' }, { createdAt: 'desc' }];
  }
}
