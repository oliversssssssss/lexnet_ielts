import type { Prisma } from '@prisma/client';
import type {
  CompletedWordEnrichmentState,
  EnrichWordResult,
  IdleWordEnrichmentState,
  WordDetail,
  WordEnrichmentState,
  WordListItem
} from '@lexnet/shared-types';
import type { WordRelationView } from '../relations/relations.service';

export type WordRecord = Prisma.UserWordGetPayload<{
  include: {
    lexeme: {
      include: {
        _count: {
          select: {
            outgoingRelations: true;
            incomingRelations: true;
          };
        };
      };
    };
  };
}>;

const DEFAULT_ENRICHMENT_STATE: IdleWordEnrichmentState = {
  status: 'idle'
};

export function toWordListItem(record: WordRecord): WordListItem {
  return {
    id: record.id,
    lexemeId: record.lexemeId,
    lemma: record.lexeme.lemma,
    language: record.lexeme.language,
    partOfSpeech: record.lexeme.partOfSpeech,
    cefrLevel: record.lexeme.cefrLevel,
    notes: record.lexeme.notes,
    familiarity: clampFamiliarity(record.familiarity),
    statusNote: record.statusNote,
    lastReviewedAt: record.lastReviewedAt?.toISOString() ?? null,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    relationCount: record.lexeme._count.outgoingRelations + record.lexeme._count.incomingRelations
  };
}

export function toWordDetail(
  record: WordRecord,
  relations: WordRelationView[],
  enrichment = mapWordEnrichment(record)
): WordDetail {
  return {
    ...toWordListItem(record),
    relations,
    enrichment
  };
}

export function mapWordEnrichment(record: WordRecord): WordEnrichmentState {
  if (record.enrichmentStatus === 'completed' && record.lexeme.enrichmentData) {
    return {
      status: 'completed',
      completedAt: record.updatedAt.toISOString(),
      data: record.lexeme.enrichmentData as unknown as EnrichWordResult
    } as CompletedWordEnrichmentState;
  }

  if (
    record.enrichmentStatus === 'queued-placeholder' &&
    record.enrichmentJobId &&
    record.enrichmentTaskName &&
    record.enrichmentSchemaName &&
    record.enrichmentRequestedAt
  ) {
    return {
      status: 'queued-placeholder' as const,
      jobId: record.enrichmentJobId,
      queueName: 'word-enrichment' as const,
      taskName: 'enrich-word' as const,
      promptVersion: 'enrich-word.v1',
      schemaName: record.enrichmentSchemaName,
      responseMode: 'json-only' as const,
      validationStatus: 'reserved' as const,
      requestedAt: record.enrichmentRequestedAt.toISOString()
    };
  }

  return DEFAULT_ENRICHMENT_STATE;
}

function clampFamiliarity(value: number): 1 | 2 | 3 | 4 {
  if (value <= 1) {
    return 1;
  }

  if (value === 2) {
    return 2;
  }

  if (value === 3) {
    return 3;
  }

  return 4;
}
