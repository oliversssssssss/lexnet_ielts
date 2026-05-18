export const WORD_FAMILIARITY_LEVELS = [1, 2, 3, 4] as const;
export const WORDS_SORT_OPTIONS = ['latest', 'alphabetical'] as const;

export type WordFamiliarityLevel = (typeof WORD_FAMILIARITY_LEVELS)[number];
export type WordsSortBy = (typeof WORDS_SORT_OPTIONS)[number];

export type WordRelationType =
  | 'synonym'
  | 'antonym'
  | 'collocation'
  | 'confusable'
  | 'derivative';

export type LexemeSummary = {
  id: string;
  lemma: string;
  language: string;
  partOfSpeech?: string | null;
  cefrLevel?: string | null;
  notes?: string | null;
  familiarity?: WordFamiliarityLevel;
};

export type UserWordRecord = {
  id: string;
  userId: string;
  lexemeId: string;
  familiarity: WordFamiliarityLevel;
  statusNote?: string | null;
  lastReviewedAt?: string | null;
};

export type CreateWordInput = {
  lemma: string;
  language?: string;
  partOfSpeech?: string;
  cefrLevel?: string;
  notes?: string;
  familiarity?: WordFamiliarityLevel;
  statusNote?: string;
  requestEnrichment?: boolean;
};

export type UpdateWordProfileInput = {
  familiarity?: WordFamiliarityLevel;
  statusNote?: string | null;
};

export type ListWordsQuery = {
  q?: string;
  familiarity?: WordFamiliarityLevel;
  page?: number;
  pageSize?: number;
  sort?: WordsSortBy;
};

export type WordRelationRecord = {
  id: string;
  relationType: WordRelationType | string;
  direction: 'incoming' | 'outgoing';
  counterpartLexemeId: string;
  counterpartLemma: string;
  note?: string | null;
};

export type IdleWordEnrichmentState = {
  status: 'idle';
};

export type QueuedPlaceholderWordEnrichmentState = {
  status: 'queued-placeholder';
  jobId: string;
  queueName: 'word-enrichment';
  taskName: 'enrich-word';
  promptVersion: string;
  schemaName: string;
  responseMode: 'json-only';
  validationStatus: 'reserved';
  requestedAt: string;
};

export type CompletedWordEnrichmentState = {
  status: 'completed';
  completedAt: string;
  data: EnrichWordResult;
};

export type WordEnrichmentState =
  | IdleWordEnrichmentState
  | QueuedPlaceholderWordEnrichmentState
  | CompletedWordEnrichmentState;

export type WordListItem = {
  id: string;
  lexemeId: string;
  lemma: string;
  language: string;
  partOfSpeech?: string | null;
  cefrLevel?: string | null;
  notes?: string | null;
  familiarity: WordFamiliarityLevel;
  statusNote?: string | null;
  lastReviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  relationCount: number;
};

export type WordDetail = WordListItem & {
  relations: WordRelationRecord[];
  enrichment: WordEnrichmentState;
};

export type WordsListResponse = {
  items: WordListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  sort: WordsSortBy;
  q?: string;
  familiarity?: WordFamiliarityLevel;
};

export type DeleteWordResponse = {
  id: string;
  deleted: true;
};

export type EnrichWordMeaning = {
  partOfSpeech: string;
  gloss: string;
};

export type EnrichWordResult = {
  lemma: string;
  summary: string;
  meanings: EnrichWordMeaning[];
  collocations: string[];
  synonyms: string[];
  confusables: string[];
  wordFormation: string;
  exampleSentence: string;
  // N2 — additional structured fields the prompt now returns
  phonetic?: string;
  chineseGloss?: string;
  englishDefinition?: string;
  cefrLevel?: string;
  topicTags?: string[];
  usageScenes?: string[];
};

export type EnrichWordApiResponse = {
  wordId?: string;
  lexemeId: string;
  lemma: string;
  enrichment: EnrichWordResult;
};
