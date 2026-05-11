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

export function getStudySession(bookId: string) {
  return apiClient<StudySession>(`studies/session/${bookId}`, { method: 'GET' });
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
