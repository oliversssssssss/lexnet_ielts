export type ReadingWordPosition = {
  start: number;
  end: number;
};

export type ReadingWordMatch = {
  lexemeId: string;
  lemma: string;
  positions: ReadingWordPosition[];
  familiarity: number;
};

export type ReadingSessionSummary = {
  id: string;
  title: string;
  sourceUrl?: string | null;
  wordCount: number;
  matchedWordCount: number;
  createdAt: string;
  updatedAt: string;
};

export type ReadingSessionDetail = ReadingSessionSummary & {
  sourceText: string;
  wordMatches: ReadingWordMatch[];
  notes?: string | null;
};

export type CreateReadingInput = {
  title: string;
  sourceText: string;
  sourceUrl?: string;
  notes?: string;
};

export type UpdateReadingInput = {
  title?: string;
  sourceText?: string;
  notes?: string | null;
};

export type ReadingWordGroup = {
  label: string;
  description: string;
  words: Array<{
    lexemeId: string;
    lemma: string;
    chineseGloss?: string | null;
    partOfSpeech?: string | null;
    cefrLevel?: string | null;
    sourceBookType?: string | null;
    familiarity: number;
    isInUserWords: boolean;
  }>;
};

export type ReadingMatchResponse = {
  readingId: string;
  matches: ReadingWordMatch[];
  totalWords: number;
  matchedCount: number;
  coveragePercent: number;
  lexiconAnalysis?: {
    baselineMatches: ReadingWordGroup;
    userLearned: ReadingWordGroup;
    userWeak: ReadingWordGroup;
    suggestedNew: ReadingWordGroup;
  };
};

export type ReadingListResponse = {
  items: ReadingSessionSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
};
