'use client';

import {
  type CreateWordInput,
  type DeleteWordResponse,
  type ListWordsQuery,
  type UpdateWordProfileInput,
  type WordDetail,
  type WordsListResponse
} from '@lexnet/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';

const WORDS_QUERY_KEY = ['words'] as const;

export function listWords(query: ListWordsQuery = {}) {
  return apiClient<WordsListResponse>('words', {
    method: 'GET',
    query
  });
}

export function getWord(wordId: string) {
  return apiClient<WordDetail>(`words/${wordId}`, {
    method: 'GET'
  });
}

export function createWord(input: CreateWordInput) {
  return apiClient<WordDetail>('words', {
    method: 'POST',
    json: input
  });
}

export function updateWordProfile(wordId: string, input: UpdateWordProfileInput) {
  return apiClient<WordDetail>(`words/${wordId}/profile`, {
    method: 'PATCH',
    json: input
  });
}

export function deleteWord(wordId: string) {
  return apiClient<DeleteWordResponse>(`words/${wordId}`, {
    method: 'DELETE'
  });
}

export function batchCreateWords(input: { words: string; language?: string }) {
  return apiClient<{
    created: Array<{ id: string; lemma: string; lexemeId: string; familiarity: number }>;
    skipped: Array<{ lemma: string; reason: string }>;
    errors: Array<{ lemma: string; error: string }>;
    totalSubmitted: number;
    totalCreated: number;
    totalSkipped: number;
    totalErrors: number;
  }>('words/batch', {
    method: 'POST',
    json: input
  });
}

export function enrichWord(input: { lemma: string; language?: string; partOfSpeech?: string; cefrLevel?: string; notes?: string }) {
  return apiClient<import('@lexnet/shared-types').EnrichWordApiResponse>('ai/enrich-word', {
    method: 'POST',
    json: input
  });
}

export function useWordsQuery(query: ListWordsQuery = {}) {
  return useQuery({
    queryKey: [...WORDS_QUERY_KEY, query],
    queryFn: () => listWords(query)
  });
}

export function useWordQuery(wordId: string) {
  return useQuery({
    queryKey: ['word', wordId],
    queryFn: () => getWord(wordId),
    enabled: Boolean(wordId)
  });
}

export function useCreateWordMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createWord,
    onSuccess: async (createdWord) => {
      await queryClient.invalidateQueries({ queryKey: WORDS_QUERY_KEY });
      queryClient.setQueryData(['word', createdWord.id], createdWord);
    }
  });
}

export function useUpdateWordProfileMutation(wordId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateWordProfileInput) => updateWordProfile(wordId, input),
    onSuccess: async (updatedWord) => {
      await queryClient.invalidateQueries({ queryKey: WORDS_QUERY_KEY });
      queryClient.setQueryData(['word', wordId], updatedWord);
    }
  });
}

export function useDeleteWordMutation(wordId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteWord(wordId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: WORDS_QUERY_KEY });
      queryClient.removeQueries({ queryKey: ['word', wordId] });
    }
  });
}
