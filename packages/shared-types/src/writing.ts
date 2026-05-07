export type WritingAiAnalysis = {
  overallScore?: number;
  vocabularyScore?: number;
  grammarScore?: number;
  coherenceScore?: number;
  taskScore?: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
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
