import { Injectable } from '@nestjs/common';
import type { Lexeme } from '@prisma/client';
import { LexemesRepository } from './lexemes.repository';

type FindOrCreateLexemeInput = {
  lemma: string;
  language?: string;
  partOfSpeech?: string | null;
  cefrLevel?: string | null;
  notes?: string | null;
};

@Injectable()
export class LexemesService {
  constructor(private readonly lexemesRepository: LexemesRepository) {}

  async findOrCreate(input: FindOrCreateLexemeInput): Promise<Lexeme> {
    const lemma = input.lemma.trim();
    const language = (input.language ?? 'en').trim().toLowerCase();
    const normalizedLemma = this.normalizeLemma(lemma);

    const existing = await this.lexemesRepository.findByNormalizedLemma(normalizedLemma, language);

    if (!existing) {
      return this.lexemesRepository.create({
        lemma,
        normalizedLemma,
        language,
        partOfSpeech: input.partOfSpeech ?? null,
        cefrLevel: input.cefrLevel ?? null,
        notes: input.notes ?? null
      });
    }

    const nextPartOfSpeech = existing.partOfSpeech ?? input.partOfSpeech ?? null;
    const nextCefrLevel = existing.cefrLevel ?? input.cefrLevel ?? null;
    const nextNotes = existing.notes ?? input.notes ?? null;

    const shouldUpdate =
      nextPartOfSpeech !== existing.partOfSpeech || nextCefrLevel !== existing.cefrLevel || nextNotes !== existing.notes;

    if (!shouldUpdate) {
      return existing;
    }

    return this.lexemesRepository.updateMetadata(existing.id, {
      partOfSpeech: nextPartOfSpeech,
      cefrLevel: nextCefrLevel,
      notes: nextNotes
    });
  }

  private normalizeLemma(lemma: string) {
    return lemma.trim().toLowerCase().replace(/\s+/g, ' ');
  }
}
