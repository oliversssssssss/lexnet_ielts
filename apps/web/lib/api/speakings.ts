'use client';

import type {
  CreateSpeakingInput,
  UpdateSpeakingInput,
  SpeakingSessionDetail,
  SpeakingListResponse
} from '@lexnet/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';

const SPEAKINGS_KEY = ['speakings'] as const;

export function listSpeakings(page = 1, pageSize = 10) {
  return apiClient<SpeakingListResponse>('speakings', { method: 'GET', query: { page, pageSize } });
}

export function getSpeaking(id: string) {
  return apiClient<SpeakingSessionDetail>(`speakings/${id}`, { method: 'GET' });
}

export function createSpeaking(input: CreateSpeakingInput) {
  return apiClient<SpeakingSessionDetail>('speakings', { method: 'POST', json: input });
}

export function updateSpeaking(id: string, input: UpdateSpeakingInput) {
  return apiClient<SpeakingSessionDetail>(`speakings/${id}`, { method: 'PATCH', json: input });
}

export function deleteSpeaking(id: string) {
  return apiClient<{ id: string; deleted: boolean }>(`speakings/${id}`, { method: 'DELETE' });
}

export function scoreSpeaking(id: string) {
  return apiClient<SpeakingSessionDetail>(`speakings/${id}/score`, { method: 'POST' });
}

export function useSpeakingsQuery(page = 1, pageSize = 10) {
  return useQuery({ queryKey: [...SPEAKINGS_KEY, { page, pageSize }], queryFn: () => listSpeakings(page, pageSize) });
}

export function useSpeakingQuery(id: string) {
  return useQuery({ queryKey: ['speaking', id], queryFn: () => getSpeaking(id), enabled: Boolean(id) });
}

export function useCreateSpeakingMutation() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createSpeaking, onSuccess: () => qc.invalidateQueries({ queryKey: SPEAKINGS_KEY }) });
}

export function useUpdateSpeakingMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateSpeakingInput) => updateSpeaking(id, input),
    onSuccess: (data) => { qc.invalidateQueries({ queryKey: SPEAKINGS_KEY }); qc.setQueryData(['speaking', id], data); }
  });
}

export function useDeleteSpeakingMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => deleteSpeaking(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: SPEAKINGS_KEY }); qc.removeQueries({ queryKey: ['speaking', id] }); }
  });
}

export function useScoreSpeakingMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => scoreSpeaking(id),
    onSuccess: (data) => qc.setQueryData(['speaking', id], data)
  });
}
