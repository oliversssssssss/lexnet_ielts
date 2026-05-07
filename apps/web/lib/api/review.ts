'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';

type ReviewTask = {
  wordId: string;
  lexemeId: string;
  lemma: string;
  familiarity: number;
  lastReviewedAt: string | null;
  daysSinceReview: number | null;
  priority: 'high' | 'medium' | 'low';
};

type ReviewTasksResponse = { tasks: ReviewTask[]; total: number };

type CompleteTaskResponse = { wordId: string; reviewed: boolean };

export function getReviewTasks() {
  return apiClient<ReviewTasksResponse>('review/tasks', { method: 'GET' });
}

export function completeReviewTask(wordId: string) {
  return apiClient<CompleteTaskResponse>(`review/tasks/${wordId}/complete`, { method: 'POST' });
}

export function useReviewTasksQuery() {
  return useQuery({ queryKey: ['review', 'tasks'], queryFn: getReviewTasks });
}

export function useCompleteReviewTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: completeReviewTask,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['review', 'tasks'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
    }
  });
}
