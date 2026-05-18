'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';

export type StudyPackWord = {
  lexemeId: string;
  lemma: string;
  chineseGloss: string | null;
  englishDefinition: string | null;
  partOfSpeech: string | null;
  phonetic: string | null;
  exampleSentence: string | null;
  cefrLevel: string | null;
  sourceBookType: string | null;
  role: 'target' | 'topic_sibling' | 'substitution' | 'confusable_or_collocate';
  roleLabel: string;
  whyTogether: string;
  isUserWord: boolean;
  familiarity: number;
  wordId: string | null;
  collocations: string[];
  confusables: string[];
  topicTags: string[];
  usageSceneTags: string[];
};

export type StudyPack = {
  id: string;
  label: string;
  description: string;
  words: StudyPackWord[];
  generatedFrom?: string;
  generatedFromId?: string;
};

export function getWordNet(lexemeId: string) {
  return apiClient<{ centerWord: any; dimensions: Record<string, any[]> }>(
    `wordnet/lexeme/${lexemeId}`, { method: 'GET' }
  );
}

export function generateStudyPack(lexemeId: string) {
  return apiClient<StudyPack>(`wordnet/study-pack/${lexemeId}`, { method: 'GET' });
}

export function generateStudyPacks(lexemeIds: string[]) {
  return apiClient<StudyPack[]>('wordnet/study-packs', {
    method: 'GET',
    query: { ids: lexemeIds.join(',') }
  });
}

export function useStudyPackQuery(lexemeId: string) {
  return useQuery({
    queryKey: ['study-pack', lexemeId],
    queryFn: () => generateStudyPack(lexemeId),
    enabled: Boolean(lexemeId)
  });
}

export function useStudyPacksQuery(lexemeIds: string[]) {
  return useQuery({
    queryKey: ['study-packs', lexemeIds],
    queryFn: () => generateStudyPacks(lexemeIds),
    enabled: lexemeIds.length > 0
  });
}

// N3 — Graph entry + overview

export type GraphSearchResult = {
  id: string;
  lemma: string;
  chineseGloss: string | null;
  partOfSpeech: string | null;
  cefrLevel: string | null;
  sourceBookType: string | null;
  neighborCount: number;
};

export type GraphStats = {
  totalNodes: number;
  coreNodes: number;
  totalEdges: number;
  edgesPerDimension: Record<string, number>;
};

export type GraphNode = {
  lexemeId: string;
  lemma: string;
  chineseGloss: string | null;
  partOfSpeech: string | null;
  phonetic: string | null;
  cefrLevel: string | null;
  sourceBookType: string | null;
  exampleSentence: string | null;
  collocations: string[];
  topicTags: string[];
  relationType: string;
  role: string;
  isUserWord: boolean;
  familiarity: number;
  wordId: string | null;
};

export type GraphView = {
  centerWord: GraphNode;
  dimensions: Record<string, GraphNode[]>;
};

export function searchLexemes(q: string, limit = 20) {
  return apiClient<GraphSearchResult[]>('wordnet/search', {
    method: 'GET',
    query: { q, limit: String(limit) },
  });
}

export function getGraphStats() {
  return apiClient<GraphStats>('wordnet/stats', { method: 'GET' });
}

export function getGraphView(lexemeId: string) {
  return apiClient<GraphView>(`wordnet/lexeme/${lexemeId}`, { method: 'GET' });
}

export function useGraphStatsQuery() {
  return useQuery({
    queryKey: ['graph-stats'],
    queryFn: getGraphStats,
    staleTime: 60_000,
  });
}

export function useGraphViewQuery(lexemeId: string | null) {
  return useQuery({
    queryKey: ['graph-view', lexemeId],
    queryFn: () => getGraphView(lexemeId!),
    enabled: Boolean(lexemeId),
  });
}
