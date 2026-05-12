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
