'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';

type DashboardStats = {
  totalWords: number;
  byFamiliarity: Record<number, number>;
  dueReview: number;
  readingsCount: number;
  writingsCount: number;
  speakingsCount: number;
  timestamp: string;
};

export function getStats() {
  return apiClient<DashboardStats>('stats', { method: 'GET' });
}

export function useStatsQuery() {
  return useQuery({ queryKey: ['stats'], queryFn: getStats, refetchInterval: 30_000 });
}
