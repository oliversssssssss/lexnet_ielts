import { Injectable } from '@nestjs/common';
import { Prisma, type Lexeme } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type CreateLexemeInput = {
  lemma: string;
  normalizedLemma: string;
  language: string;
  partOfSpeech?: string | null;
  cefrLevel?: string | null;
  notes?: string | null;
};

type UpdateLexemeMetadataInput = {
  partOfSpeech?: string | null;
  cefrLevel?: string | null;
  notes?: string | null;
};

@Injectable()
export class LexemesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByNormalizedLemma(normalizedLemma: string, language: string) {
    return this.prisma.lexeme.findUnique({
      where: {
        normalizedLemma_language: {
          normalizedLemma,
          language
        }
      }
    });
  }

  create(input: CreateLexemeInput) {
    return this.prisma.lexeme.create({
      data: {
        lemma: input.lemma,
        normalizedLemma: input.normalizedLemma,
        language: input.language,
        partOfSpeech: input.partOfSpeech ?? null,
        cefrLevel: input.cefrLevel ?? null,
        notes: input.notes ?? null
      }
    });
  }

  updateMetadata(id: string, input: UpdateLexemeMetadataInput) {
    const data: Prisma.LexemeUpdateInput = {};

    if (input.partOfSpeech !== undefined) {
      data.partOfSpeech = input.partOfSpeech;
    }

    if (input.cefrLevel !== undefined) {
      data.cefrLevel = input.cefrLevel;
    }

    if (input.notes !== undefined) {
      data.notes = input.notes;
    }

    return this.prisma.lexeme.update({
      where: { id },
      data
    });
  }

  findById(id: string): Promise<Lexeme | null> {
    return this.prisma.lexeme.findUnique({
      where: { id }
    });
  }
}
