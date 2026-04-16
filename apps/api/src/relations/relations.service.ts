import { Injectable } from '@nestjs/common';
import { RelationsRepository } from './relations.repository';

export type WordRelationView = {
  id: string;
  relationType: string;
  direction: 'incoming' | 'outgoing';
  counterpartLexemeId: string;
  counterpartLemma: string;
  note?: string | null;
};

@Injectable()
export class RelationsService {
  constructor(private readonly relationsRepository: RelationsRepository) {}

  async listForLexeme(lexemeId: string): Promise<WordRelationView[]> {
    const relations = await this.relationsRepository.listByLexemeId(lexemeId);

    return relations.map((relation) => {
      const isOutgoing = relation.sourceLexemeId === lexemeId;
      const counterpart = isOutgoing ? relation.targetLexeme : relation.sourceLexeme;

      return {
        id: relation.id,
        relationType: relation.relationType,
        direction: isOutgoing ? 'outgoing' : 'incoming',
        counterpartLexemeId: counterpart.id,
        counterpartLemma: counterpart.lemma,
        note: relation.note
      };
    });
  }
}
