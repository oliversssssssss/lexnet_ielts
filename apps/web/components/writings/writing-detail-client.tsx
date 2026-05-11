'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useWritingQuery, useDeleteWritingMutation, useAnalyzeWritingMutation } from '../../lib/api/writings';
import { getWritingStudyPacks } from '../../lib/api/readings';
import { getApiErrorMessage } from '../../lib/api/client';
import type { WritingAiAnalysis, IeltsBandScore } from '@lexnet/shared-types';
import type { StudyPack } from '../../lib/api/wordnet';

type Props = { writingId: string };

const BAND_COLORS: Record<number, string> = {
  0: 'bg-slate-100', 5: 'bg-red-100', 6: 'bg-amber-100', 7: 'bg-blue-100', 8: 'bg-green-100', 9: 'bg-emerald-100'
};

function bandColor(band: number): string {
  if (band >= 8) return 'bg-emerald-100 text-emerald-800';
  if (band >= 7) return 'bg-blue-100 text-blue-800';
  if (band >= 6) return 'bg-amber-100 text-amber-800';
  return 'bg-red-100 text-red-800';
}

function BandCard({ label, score }: { label: string; score: IeltsBandScore }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white/70 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-ink">{label}</p>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${bandColor(score.band)}`}>
          Band {score.band}
        </span>
      </div>
      <p className="mt-2 text-xs text-[var(--muted)]">{score.comment}</p>
      {score.keyIssues.length > 0 && (
        <ul className="mt-2 space-y-1">
          {score.keyIssues.map((issue, i) => (
            <li key={i} className="text-xs text-[var(--muted)] pl-3 border-l-2 border-[var(--line)]">{issue}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function WritingDetailClient({ writingId }: Props) {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useWritingQuery(writingId);
  const deleteMutation = useDeleteWritingMutation(writingId);
  const analyzeMutation = useAnalyzeWritingMutation(writingId);
  const [analyzing, setAnalyzing] = useState(false);
  const [packs, setPacks] = useState<StudyPack[] | null>(null);
  const [loadingPacks, setLoadingPacks] = useState(false);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try { await analyzeMutation.mutateAsync(); await refetch(); } finally { setAnalyzing(false); }
  };

  const handleGeneratePacks = async () => {
    setLoadingPacks(true);
    try {
      const result = await getWritingStudyPacks(writingId);
      setPacks(result.packs);
    } catch { /* ignore */ }
    finally { setLoadingPacks(false); }
  };

  if (isLoading) return <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8"><p className="text-sm text-[var(--muted)]">Loading...</p></section>;
  if (isError || !data) return <section className="rounded-[1.75rem] border border-red-200 bg-red-50 p-8"><p className="text-sm font-medium text-red-700">Failed to load.</p><p className="text-sm text-red-600">{getApiErrorMessage(error)}</p></section>;

  const analysis = data.aiAnalysis as WritingAiAnalysis | null;

  return (
    <section className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          <h2 className="text-3xl font-semibold text-ink">{data.title}</h2>
          {data.promptText && (
            <div className="mt-4 rounded-2xl border border-[var(--line)] bg-white/50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Prompt</p>
              <p className="mt-2 text-sm text-[var(--foreground)]">{data.promptText}</p>
            </div>
          )}
          <div className="mt-4 rounded-3xl border border-[var(--line)] bg-white/70 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Response ({data.wordCount} words)</p>
            <div className="mt-3 text-sm leading-7 text-[var(--foreground)] whitespace-pre-wrap">{data.responseText}</div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
            <h3 className="text-lg font-semibold text-ink">IELTS Analysis</h3>

            {analysis?.overallBand ? (
              <div className="mt-4 space-y-3">
                <div className="rounded-2xl border-2 border-[var(--accent)] bg-[var(--accent)]/5 p-4 text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Overall Band</p>
                  <p className="text-4xl font-bold text-[var(--accent)]">{analysis.overallBand}</p>
                </div>

                <BandCard label="Task Response" score={analysis.taskResponse} />
                <BandCard label="Coherence & Cohesion" score={analysis.coherenceAndCohesion} />
                <BandCard label="Lexical Resource" score={analysis.lexicalResource} />
                <BandCard label="Grammatical Range & Accuracy" score={analysis.grammaticalRangeAndAccuracy} />

                {analysis.strengths?.length > 0 && (
                  <div className="rounded-2xl border border-green-200 bg-green-50 p-3">
                    <p className="text-xs font-medium text-green-800">Strengths</p>
                    <ul className="mt-1 list-disc pl-4 text-xs text-green-700">
                      {analysis.strengths.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                )}

                {analysis.upgradeSuggestions?.length > 0 && (
                  <div className="rounded-2xl border border-blue-200 bg-blue-50 p-3">
                    <p className="text-xs font-medium text-blue-800">Upgrade Suggestions</p>
                    <ul className="mt-1 list-disc pl-4 text-xs text-blue-700">
                      {analysis.upgradeSuggestions.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                )}

                {analysis.keyProblemSentences?.length > 0 && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 p-3">
                    <p className="text-xs font-medium text-red-800">Key Problem Sentences</p>
                    <ul className="mt-1 list-disc pl-4 text-xs text-red-700">
                      {analysis.keyProblemSentences.map((s, i) => <li key={i} className="italic">&ldquo;{s}&rdquo;</li>)}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[var(--muted)]">No analysis yet. Click below for IELTS band scoring with AI feedback.</p>
            )}

            <button
              onClick={handleAnalyze}
              disabled={analyzing || analyzeMutation.isPending}
              className="mt-4 w-full rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white transition hover:bg-slate disabled:opacity-50"
            >
              {analyzing ? 'Analyzing...' : 'Analyze with AI'}
            </button>
            {analyzeMutation.isError && (
              <p className="mt-2 text-sm text-red-600">{getApiErrorMessage(analyzeMutation.error)}</p>
            )}
          </div>

          <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          {analysis?.unusedStudiedWords && (analysis.unusedStudiedWords as any[]).length > 0 && (
            <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
              <h3 className="text-lg font-semibold text-ink">Words You Could Have Used</h3>
              <p className="mt-1 text-xs text-[var(--muted)]">These are words you have studied but didn't use in this essay. Try incorporating them next time.</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(analysis.unusedStudiedWords as any[]).map((w: any, i: number) => (
                  <span key={i} className="rounded-full bg-purple-50 border border-purple-200 px-3 py-1 text-xs text-purple-700">
                    {w.lemma}
                    <span className="ml-1 opacity-60">{w.chineseGloss ? `(${w.chineseGloss})` : ''}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

            <h3 className="text-lg font-semibold text-ink">Topic Study Packs</h3>
            {!packs ? (
              <div className="mt-3">
                <p className="text-sm text-[var(--muted)]">Generate 4-word study packs based on the vocabulary used in this writing.</p>
                <button onClick={handleGeneratePacks} disabled={loadingPacks}
                  className="mt-3 w-full rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white hover:bg-slate disabled:opacity-50">
                  {loadingPacks ? 'Generating...' : 'Generate Study Packs'}
                </button>
              </div>
            ) : packs.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--muted)]">No study packs could be generated. Try adding more varied vocabulary.</p>
            ) : (
              <div className="mt-3 space-y-3 max-h-[400px] overflow-y-auto">
                {packs.slice(0, 3).map((pack, i) => (
                  <div key={pack.id || i} className="rounded-2xl border border-[var(--line)] bg-white/70 p-4">
                    <p className="text-sm font-medium text-ink">{pack.label}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {pack.words.map((w, j) => (
                        <span key={j} className={`rounded-full px-2.5 py-0.5 text-xs ${
                          w.role === 'target' ? 'bg-[var(--accent)]/10 text-[var(--accent)]' : 'bg-slate-100 text-[var(--muted)]'
                        }`}>
                          {w.lemma} <span className="opacity-60">({w.roleLabel})</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => { if (!confirm('Delete this writing?')) return; deleteMutation.mutateAsync().then(() => router.push('/writings')); }}
            disabled={deleteMutation.isPending}
            className="w-full rounded-2xl border border-red-200 px-5 py-3 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete Writing'}
          </button>
        </div>
      </div>
    </section>
  );
}
