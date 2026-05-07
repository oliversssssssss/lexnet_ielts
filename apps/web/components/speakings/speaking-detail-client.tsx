'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useSpeakingQuery, useDeleteSpeakingMutation, useScoreSpeakingMutation } from '../../lib/api/speakings';
import { getApiErrorMessage } from '../../lib/api/client';

type Props = { speakingId: string };

export function SpeakingDetailClient({ speakingId }: Props) {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useSpeakingQuery(speakingId);
  const deleteMutation = useDeleteSpeakingMutation(speakingId);
  const scoreMutation = useScoreSpeakingMutation(speakingId);
  const [scoring, setScoring] = useState(false);

  const handleScore = async () => {
    setScoring(true);
    try { await scoreMutation.mutateAsync(); await refetch(); } finally { setScoring(false); }
  };

  if (isLoading) return <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8"><p className="text-sm text-[var(--muted)]">Loading...</p></section>;
  if (isError || !data) return <section className="rounded-[1.75rem] border border-red-200 bg-red-50 p-8"><p className="text-sm font-medium text-red-700">Failed to load.</p><p className="text-sm text-red-600">{getApiErrorMessage(error)}</p></section>;

  return (
    <section className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          <h2 className="text-3xl font-semibold text-ink">{data.title}</h2>
          {data.promptText && <div className="mt-4 rounded-2xl border border-[var(--line)] bg-white/50 p-4"><p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Prompt</p><p className="mt-2 text-sm text-[var(--foreground)]">{data.promptText}</p></div>}
          <div className="mt-4 rounded-3xl border border-[var(--line)] bg-white/70 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Transcript ({data.transcriptLength} chars)</p>
            <div className="mt-3 text-sm leading-7 text-[var(--foreground)] whitespace-pre-wrap">{data.transcriptText || 'No transcript provided.'}</div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
            <h3 className="text-lg font-semibold text-ink">AI Score</h3>
            {data.aiScore ? (
              <div className="mt-3 space-y-3 text-sm">
                <p className="text-[var(--muted)]">{(data.aiScore as Record<string,unknown>).summary as string}</p>
                {((data.aiScore as Record<string,unknown>).strengths as string[])?.length > 0 && (
                  <div><p className="font-medium text-ink">Strengths</p><ul className="list-disc pl-4 text-[var(--muted)]">{((data.aiScore as Record<string,unknown>).strengths as string[]).map((s,i) => <li key={i}>{s}</li>)}</ul></div>
                )}
                {((data.aiScore as Record<string,unknown>).weaknesses as string[])?.length > 0 && (
                  <div><p className="font-medium text-ink">Areas to Improve</p><ul className="list-disc pl-4 text-[var(--muted)]">{((data.aiScore as Record<string,unknown>).weaknesses as string[]).map((w,i) => <li key={i}>{w}</li>)}</ul></div>
                )}
                {((data.aiScore as Record<string,unknown>).suggestions as string[])?.length > 0 && (
                  <div><p className="font-medium text-ink">Suggestions</p><ul className="list-disc pl-4 text-[var(--muted)]">{((data.aiScore as Record<string,unknown>).suggestions as string[]).map((s,i) => <li key={i}>{s}</li>)}</ul></div>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[var(--muted)]">No score yet. Click below to get AI scoring on your speaking.</p>
            )}
            <button onClick={handleScore} disabled={scoring || scoreMutation.isPending} className="mt-4 w-full rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white hover:bg-slate disabled:opacity-50">
              {scoring ? 'Scoring...' : 'Score with AI'}
            </button>
            {scoreMutation.isError && <p className="mt-2 text-sm text-red-600">{getApiErrorMessage(scoreMutation.error)}</p>}
          </div>
          <button onClick={() => { if (!confirm('Delete?')) return; deleteMutation.mutateAsync().then(() => router.push('/speakings')); }} disabled={deleteMutation.isPending} className="w-full rounded-2xl border border-red-200 px-5 py-3 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50">
            {deleteMutation.isPending ? 'Deleting...' : 'Delete Speaking'}
          </button>
        </div>
      </div>
    </section>
  );
}
