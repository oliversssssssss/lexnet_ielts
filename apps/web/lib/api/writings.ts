'use client';

import type {
  CreateWritingInput,
  UpdateWritingInput,
  WritingSessionDetail,
  WritingListResponse
} from '@lexnet/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';

const WRITINGS_KEY = ['writings'] as const;

export function listWritings(page = 1, pageSize = 10) {
  return apiClient<WritingListResponse>('writings', { method: 'GET', query: { page, pageSize } });
}

export function getWriting(id: string) {
  return apiClient<WritingSessionDetail>(`writings/${id}`, { method: 'GET' });
}

export function createWriting(input: CreateWritingInput) {
  return apiClient<WritingSessionDetail>('writings', { method: 'POST', json: input });
}

export function updateWriting(id: string, input: UpdateWritingInput) {
  return apiClient<WritingSessionDetail>(`writings/${id}`, { method: 'PATCH', json: input });
}

export function deleteWriting(id: string) {
  return apiClient<{ id: string; deleted: boolean }>(`writings/${id}`, { method: 'DELETE' });
}

export function analyzeWriting(id: string) {
  return apiClient<WritingSessionDetail>(`writings/${id}/analyze`, { method: 'POST' });
}

export function useWritingsQuery(page = 1, pageSize = 10) {
  return useQuery({ queryKey: [...WRITINGS_KEY, { page, pageSize }], queryFn: () => listWritings(page, pageSize) });
}

export function useWritingQuery(id: string) {
  return useQuery({ queryKey: ['writing', id], queryFn: () => getWriting(id), enabled: Boolean(id) });
}

export function useCreateWritingMutation() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createWriting, onSuccess: () => qc.invalidateQueries({ queryKey: WRITINGS_KEY }) });
}

export function useUpdateWritingMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateWritingInput) => updateWriting(id, input),
    onSuccess: (data) => { qc.invalidateQueries({ queryKey: WRITINGS_KEY }); qc.setQueryData(['writing', id], data); }
  });
}

export function useDeleteWritingMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => deleteWriting(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: WRITINGS_KEY }); qc.removeQueries({ queryKey: ['writing', id] }); }
  });
}

export function useAnalyzeWritingMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => analyzeWriting(id),
    onSuccess: (data) => qc.setQueryData(['writing', id], data)
  });
}
