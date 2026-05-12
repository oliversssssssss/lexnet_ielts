'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';

export type WordBook = {
  id: string;
  label: string;
  description: string;
  wordCount: number;
  newWords: number;
  dueWords: number;
};

export type StudySessionWord = {
  wordId?: string;
  lexemeId: string;
  lemma: string;
  chineseGloss?: string | null;
  partOfSpeech?: string | null;
  phonetic?: string | null;
  exampleSentence?: string | null;
  cefrLevel?: string | null;
  familiarity: number;
  sourceBookType?: string | null;
  isNew: boolean;
};

export type StudySession = {
  bookId: string;
  words: StudySessionWord[];
  totalNewToday: number;
  totalReviewToday: number;
};

export function listStudyBooks() {
  return apiClient<{ books: WordBook[] }>('studies/books', { method: 'GET' });
}

export function getStudySession(bookId: string, newWordsLimit?: number, reviewLimit?: number) {
  return apiClient<StudySession>(`studies/session/${bookId}`, {
    method: 'GET',
    query: {
      ...(newWordsLimit !== undefined ? { newWordsLimit } : {}),
      ...(reviewLimit !== undefined ? { reviewLimit } : {})
    }
  });
}

export function submitFeedback(input: { lexemeId: string; feedback: 'forgot' | 'fuzzy' | 'knew' | 'mastered' }) {
  return apiClient<{ success: boolean; newFamiliarity: number }>('studies/feedback', {
    method: 'POST',
    json: input
  });
}

export function useStudyBooksQuery() {
  return useQuery({
    queryKey: ['study-books'],
    queryFn: () => listStudyBooks()
  });
}

export function useStudySessionQuery(bookId: string) {
  return useQuery({
    queryKey: ['study-session', bookId],
    queryFn: () => getStudySession(bookId),
    enabled: Boolean(bookId)
  });
}

export function useSubmitFeedbackMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitFeedback,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-books'] });
      queryClient.invalidateQueries({ queryKey: ['review'] });
    }
  });
}

// ─── Test Phase ───

export type TestAnswerInput = {
  lexemeId: string;
  userAnswer: string;
  correctAnswer: string;
};

export type TestResult = {
  lexemeId: string;
  lemma: string;
  correct: boolean;
  userAnswer: string;
  correctAnswer: string;
  newFamiliarity: number;
  masteryDimensions: { recognize: number; produce: number };
};

export type TestBatchResponse = {
  results: TestResult[];
  passedCount: number;
  totalCount: number;
};

export function submitTestAnswer(input: TestAnswerInput) {
  return apiClient<TestResult>('studies/submit-test', {
    method: 'POST',
    json: input
  });
}

export function submitTestBatch(answers: TestAnswerInput[]) {
  return apiClient<TestBatchResponse>('studies/submit-test-batch', {
    method: 'POST',
    json: { answers }
  });
}

export function useSubmitTestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitTestAnswer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-books'] });
      queryClient.invalidateQueries({ queryKey: ['review'] });
    }
  });
}

export function useSubmitTestBatchMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitTestBatch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-books'] });
      queryClient.invalidateQueries({ queryKey: ['review'] });
    }
  });
}
