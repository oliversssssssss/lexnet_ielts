export type SpeakingAiScore = {
  overallBand?: number;
  fluencyScore?: number;
  coherenceScore?: number;
  lexicalScore?: number;
  grammarScore?: number;
  pronunciationScore?: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
};

export type SpeakingSessionSummary = {
  id: string;
  title: string;
  promptText?: string | null;
  transcriptLength: number;
  createdAt: string;
  updatedAt: string;
};

export type SpeakingSessionDetail = SpeakingSessionSummary & {
  transcriptText?: string | null;
  aiScore?: SpeakingAiScore | null;
  wordMatches: Array<{ lexemeId: string; lemma: string; familiarity: number }>;
  notes?: string | null;
};

export type CreateSpeakingInput = {
  title: string;
  promptText?: string;
  transcriptText?: string;
  notes?: string;
};

export type UpdateSpeakingInput = {
  title?: string;
  transcriptText?: string;
  notes?: string | null;
};

export type SpeakingScoringResponse = {
  speakingId: string;
  score: SpeakingAiScore;
};

export type SpeakingListResponse = {
  items: SpeakingSessionSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
};
