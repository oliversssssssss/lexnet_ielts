'use client';

import type {
  CreateReadingInput,
  ReadingListResponse,
  ReadingMatchResponse,
  ReadingSessionDetail,
  UpdateReadingInput
} from '@lexnet/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';

const READINGS_KEY = ['readings'] as const;

export function listReadings(page = 1, pageSize = 10) {
  return apiClient<ReadingListResponse>('readings', {
    method: 'GET',
    query: { page, pageSize }
  });
}

export function getReading(id: string) {
  return apiClient<ReadingSessionDetail>(`readings/${id}`, { method: 'GET' });
}

export function createReading(input: CreateReadingInput) {
  return apiClient<ReadingSessionDetail>('readings', { method: 'POST', json: input });
}

export function updateReading(id: string, input: UpdateReadingInput) {
  return apiClient<ReadingSessionDetail>(`readings/${id}`, { method: 'PATCH', json: input });
}

export function deleteReading(id: string) {
  return apiClient<{ id: string; deleted: boolean }>(`readings/${id}`, { method: 'DELETE' });
}

export function matchReadingWords(id: string) {
  return apiClient<ReadingMatchResponse>(`readings/${id}/match-words`, { method: 'POST' });
}

export function useReadingsQuery(page = 1, pageSize = 10) {
  return useQuery({
    queryKey: [...READINGS_KEY, { page, pageSize }],
    queryFn: () => listReadings(page, pageSize)
  });
}

export function useReadingQuery(id: string) {
  return useQuery({
    queryKey: ['reading', id],
    queryFn: () => getReading(id),
    enabled: Boolean(id)
  });
}

export function useCreateReadingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createReading,
    onSuccess: () => qc.invalidateQueries({ queryKey: READINGS_KEY })
  });
}

export function useUpdateReadingMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateReadingInput) => updateReading(id, input),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: READINGS_KEY });
      qc.setQueryData(['reading', id], data);
    }
  });
}

export function useDeleteReadingMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => deleteReading(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: READINGS_KEY });
      qc.removeQueries({ queryKey: ['reading', id] });
    }
  });
}

export function getReadingStudyPacks(id: string) {
  return apiClient<{ readingId: string; packs: any[]; topWords: number }>(
    `readings/${id}/study-packs`, { method: 'POST' }
  );
}

export function getWritingStudyPacks(id: string) {
  return apiClient<{ writingId: string; packs: any[]; matchedWords: number }>(
    `writings/${id}/study-packs`, { method: 'POST' }
  );
}

export function useMatchReadingWordsMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => matchReadingWords(id),
    onSuccess: (data) => {
      qc.setQueryData(['reading', id], (old: ReadingSessionDetail | undefined) => {
        if (!old) return old;
        return { ...old, wordMatches: data.matches, matchedWordCount: data.matchedCount };
      });
    }
  });
}
