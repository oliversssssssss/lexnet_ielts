import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { CreateWordInput, DeleteWordResponse, WordDetail, WordsListResponse } from '@lexnet/shared-types';
import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
import { RelationsService } from '../relations/relations.service';
import { LexemesService } from '../lexemes/lexemes.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';
import { CreateWordDto } from './dto/create-word.dto';
import { ListWordsQueryDto } from './dto/list-words-query.dto';
import { UpdateWordProfileDto } from './dto/update-word-profile.dto';
import { BatchCreateWordsDto, BatchCreateWordsResult } from './dto/batch-create-words.dto';
import { toWordDetail, toWordListItem } from './words.mapper';
import { WordsRepository } from './words.repository';

@Injectable()
export class WordsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly wordsRepository: WordsRepository,
    private readonly lexemesService: LexemesService,
    private readonly relationsService: RelationsService,
    private readonly queueService: QueueService
  ) {}

  async createWord(input: CreateWordDto): Promise<WordDetail> {
    const owner = await this.ensureOwnerUser();
    const payload = this.sanitizeCreateInput(input);
    const lexeme = await this.lexemesService.findOrCreate({
      lemma: payload.lemma,
      language: payload.language,
      partOfSpeech: payload.partOfSpeech ?? null,
      cefrLevel: payload.cefrLevel ?? null,
      notes: payload.notes ?? null
    });

    const existing = await this.wordsRepository.findByUserAndLexeme(owner.id, lexeme.id);
    if (existing) {
      throw new ConflictException({
        errorCode: 'WORD_DUPLICATE',
        message: `Word already exists for user: ${lexeme.lemma}`
      });
    }

    const queuedEnrichment = payload.requestEnrichment
      ? this.queueService.enqueueEnrichWord({
          lexemeId: lexeme.id,
          lemma: lexeme.lemma,
          language: lexeme.language,
          partOfSpeech: lexeme.partOfSpeech,
          notes: lexeme.notes
        })
      : null;

    const record = await this.wordsRepository.createForUser(
      owner.id,
      lexeme.id,
      payload,
      queuedEnrichment ? queuedEnrichment.publicState : undefined
    );
    const relations = await this.relationsService.listForLexeme(record.lexemeId);

    return toWordDetail(record, relations, queuedEnrichment?.publicState);
  }

  async batchCreateWords(input: BatchCreateWordsDto): Promise<BatchCreateWordsResult> {
    const owner = await this.ensureOwnerUser();
    const language = (input.language ?? 'en').trim().toLowerCase();

    const rawWords = input.words
      .split(/[\n,]+/)
      .map((w) => w.trim().toLowerCase().replace(/[^a-z\-'\s]/g, '').trim())
      .filter((w) => w.length > 0 && w.length <= 120);

    const uniqueWords = [...new Set(rawWords)];

    const result: BatchCreateWordsResult = {
      created: [],
      skipped: [],
      errors: [],
      totalSubmitted: uniqueWords.length,
      totalCreated: 0,
      totalSkipped: 0,
      totalErrors: 0
    };

    for (const lemma of uniqueWords) {
      try {
        const lexeme = await this.lexemesService.findOrCreate({
          lemma,
          language,
          partOfSpeech: null,
          cefrLevel: null,
          notes: null
        });

        const existing = await this.wordsRepository.findByUserAndLexeme(owner.id, lexeme.id);
        if (existing) {
          result.skipped.push({ lemma, reason: 'ALREADY_EXISTS' });
          result.totalSkipped++;
          continue;
        }

        const record = await this.wordsRepository.createForUser(owner.id, lexeme.id, {
          lemma,
          language,
          familiarity: 1,
          requestEnrichment: true
        });

        result.created.push({
          id: record.id,
          lemma,
          lexemeId: lexeme.id,
          familiarity: 1
        });
        result.totalCreated++;
      } catch (error) {
        result.errors.push({ lemma, error: (error as Error).message.slice(0, 200) });
        result.totalErrors++;
      }
    }

    return result;
  }

  async listWords(query: ListWordsQueryDto): Promise<WordsListResponse> {
    const owner = await this.ensureOwnerUser();
    const normalizedQuery = this.normalizeListQuery(query);
    const [total, records] = await this.wordsRepository.listByUser(owner.id, normalizedQuery);
    const items = records.map((record) => toWordListItem(record));
    const totalPages = total === 0 ? 1 : Math.ceil(total / normalizedQuery.pageSize);

    return {
      items,
      total,
      page: normalizedQuery.page,
      pageSize: normalizedQuery.pageSize,
      totalPages,
      hasNextPage: normalizedQuery.page < totalPages,
      sort: normalizedQuery.sort,
      q: normalizedQuery.q?.trim() || undefined,
      familiarity: normalizedQuery.familiarity
    };
  }

  async getWordById(wordId: string): Promise<WordDetail> {
    const owner = await this.ensureOwnerUser();
    const record = await this.wordsRepository.findByIdForUser(owner.id, wordId);

    if (!record) {
      throw new NotFoundException({
        errorCode: 'WORD_NOT_FOUND',
        message: `Word not found: ${wordId}`
      });
    }

    const relations = await this.relationsService.listForLexeme(record.lexemeId);
    return toWordDetail(record, relations);
  }

  async updateWordProfile(wordId: string, input: UpdateWordProfileDto): Promise<WordDetail> {
    const owner = await this.ensureOwnerUser();
    const payload = this.sanitizeProfileInput(input);
    const result = await this.wordsRepository.updateProfile(owner.id, wordId, payload);

    if (result.count === 0) {
      throw new NotFoundException({
        errorCode: 'WORD_NOT_FOUND',
        message: `Word not found: ${wordId}`
      });
    }

    return this.getWordById(wordId);
  }

  async deleteWord(wordId: string): Promise<DeleteWordResponse> {
    const owner = await this.ensureOwnerUser();
    const result = await this.wordsRepository.deleteById(owner.id, wordId);

    if (result.count === 0) {
      throw new NotFoundException({
        errorCode: 'WORD_NOT_FOUND',
        message: `Word not found: ${wordId}`
      });
    }

    return {
      id: wordId,
      deleted: true
    };
  }

  private async ensureOwnerUser() {
    return this.prisma.user.upsert({
      where: {
        email: MOCK_CURRENT_USER.email
      },
      update: {
        displayName: MOCK_CURRENT_USER.displayName
      },
      create: {
        id: MOCK_CURRENT_USER.id,
        email: MOCK_CURRENT_USER.email,
        displayName: MOCK_CURRENT_USER.displayName
      }
    });
  }

  private sanitizeCreateInput(input: CreateWordDto): CreateWordInput {
    const lemma = input.lemma?.trim();

    if (!lemma) {
      throw new BadRequestException({
        errorCode: 'WORD_LEMMA_REQUIRED',
        message: 'lemma is required'
      });
    }

    const familiarity = this.parseFamiliarity(input.familiarity ?? 1);

    return {
      lemma,
      language: input.language?.trim() || 'en',
      partOfSpeech: input.partOfSpeech?.trim() || undefined,
      cefrLevel: input.cefrLevel?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
      familiarity,
      statusNote: input.statusNote?.trim() || undefined,
      requestEnrichment: Boolean(input.requestEnrichment)
    };
  }

  private sanitizeProfileInput(input: UpdateWordProfileDto): UpdateWordProfileDto {
    if (input.familiarity === undefined && input.statusNote === undefined) {
      throw new BadRequestException({
        errorCode: 'WORD_PROFILE_EMPTY',
        message: 'At least one profile field must be provided'
      });
    }

    return {
      familiarity: input.familiarity === undefined ? undefined : this.parseFamiliarity(input.familiarity),
      statusNote: input.statusNote === undefined ? undefined : input.statusNote
    };
  }

  private normalizeListQuery(query: ListWordsQueryDto) {
    return {
      q: query.q?.trim() || undefined,
      familiarity: query.familiarity,
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 10,
      sort: query.sort ?? 'latest'
    };
  }

  private parseFamiliarity(value: number): 1 | 2 | 3 | 4 {
    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 4) {
      throw new BadRequestException({
        errorCode: 'INVALID_FAMILIARITY',
        message: 'familiarity must be an integer between 1 and 4'
      });
    }

    return parsed as 1 | 2 | 3 | 4;
  }
}
