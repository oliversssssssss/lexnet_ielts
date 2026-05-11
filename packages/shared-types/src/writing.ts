export type IeltsBandScore = {
  band: number;
  comment: string;
  keyIssues: string[];
};

export type WritingAiAnalysis = {
  overallBand: number;
  taskResponse: IeltsBandScore;
  coherenceAndCohesion: IeltsBandScore;
  lexicalResource: IeltsBandScore;
  grammaticalRangeAndAccuracy: IeltsBandScore;
  strengths: string[];
  weaknesses: string[];
  upgradeSuggestions: string[];
  keyProblemSentences: string[];
  unusedStudiedWords: Array<{ lemma: string; chineseGloss?: string | null }>;
  correctedText?: string;
};

export type WritingSessionSummary = {
  id: string;
  title: string;
  promptText?: string | null;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
};

export type WritingSessionDetail = WritingSessionSummary & {
  responseText: string;
  aiAnalysis?: WritingAiAnalysis | null;
  wordMatches: Array<{ lexemeId: string; lemma: string; familiarity: number }>;
  notes?: string | null;
};

export type CreateWritingInput = {
  title: string;
  promptText?: string;
  responseText: string;
  notes?: string;
};

export type UpdateWritingInput = {
  title?: string;
  responseText?: string;
  notes?: string | null;
};

export type WritingAnalysisResponse = {
  writingId: string;
  analysis: WritingAiAnalysis;
};

export type WritingListResponse = {
  items: WritingSessionSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
};
