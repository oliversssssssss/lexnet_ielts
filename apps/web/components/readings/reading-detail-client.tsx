'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  useReadingQuery,
  useDeleteReadingMutation,
  useMatchReadingWordsMutation
} from '../../lib/api/readings';
import { getApiErrorMessage } from '../../lib/api/client';

type ReadingDetailClientProps = {
  readingId: string;
};

export function ReadingDetailClient({ readingId }: ReadingDetailClientProps) {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useReadingQuery(readingId);
  const deleteMutation = useDeleteReadingMutation(readingId);
  const matchMutation = useMatchReadingWordsMutation(readingId);
  const [matching, setMatching] = useState(false);

  const handleMatch = async () => {
    setMatching(true);
    try {
      await matchMutation.mutateAsync();
      await refetch();
    } finally {
      setMatching(false);
    }
  };

  if (isLoading) {
    return (
      <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
        <p className="text-sm text-[var(--muted)]">Loading reading...</p>
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="rounded-[1.75rem] border border-red-200 bg-red-50 p-8 shadow-card">
        <p className="text-sm font-medium text-red-700">Failed to load reading.</p>
        <p className="mt-2 text-sm text-red-600">{getApiErrorMessage(error)}</p>
      </section>
    );
  }

  const coveragePercent = data.wordCount > 0 ? Math.round((data.matchedWordCount / data.wordCount) * 100) : 0;

  return (
    <section className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-3xl font-semibold text-ink">{data.title}</h2>
              {data.sourceUrl && (
                <a href={data.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-[var(--accent)] underline">
                  Source link
                </a>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-[var(--line)] bg-white/70 p-5">
            <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Passage</p>
            <div className="mt-3 text-sm leading-7 text-[var(--foreground)] whitespace-pre-wrap">
              {data.sourceText}
            </div>
          </div>

          {data.notes && (
            <div className="mt-4 rounded-2xl border border-[var(--line)] bg-white/50 p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Notes</p>
              <p className="mt-2 text-sm text-[var(--foreground)]">{data.notes}</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
            <h3 className="text-lg font-semibold text-ink">Coverage</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[var(--line)] bg-white/70 p-4 text-center">
                <p className="text-2xl font-semibold text-ink">{data.wordCount}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Total Words</p>
              </div>
              <div className="rounded-2xl border border-[var(--line)] bg-white/70 p-4 text-center">
                <p className="text-2xl font-semibold text-ink">{data.matchedWordCount}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Matched</p>
              </div>
            </div>
            <div className="mt-3 rounded-2xl border border-[var(--line)] bg-white/70 p-4 text-center">
              <p className="text-2xl font-semibold text-ink">{coveragePercent}%</p>
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Coverage</p>
            </div>

            <button
              type="button"
              onClick={handleMatch}
              disabled={matching || matchMutation.isPending}
              className="mt-4 w-full rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white transition hover:bg-slate disabled:opacity-50"
            >
              {matching ? 'Matching...' : 'Match Words'}
            </button>

            {matchMutation.isError && (
              <p className="mt-2 text-sm text-red-600">{getApiErrorMessage(matchMutation.error)}</p>
            )}
          </div>

          <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
            <h3 className="text-lg font-semibold text-ink">Matched Words</h3>
            {data.wordMatches.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--muted)]">No words matched yet. Click "Match Words" to scan the passage against your lexnet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {data.wordMatches.map((match) => (
                  <div key={match.lexemeId} className="rounded-2xl border border-[var(--line)] bg-white/70 p-3">
                    <div className="flex items-center justify-between">
                      <Link href={`/words/${match.lexemeId}`} className="font-medium text-sm text-ink hover:text-[var(--accent)]">
                        {match.lemma}
                      </Link>
                      <span className="text-xs text-[var(--muted)]">L{match.familiarity} · {match.positions.length}x</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={deleteMutation.isPending}
            onClick={() => {
              if (!window.confirm('Delete this reading?')) return;
              deleteMutation.mutateAsync().then(() => router.push('/readings'));
            }}
            className="w-full rounded-2xl border border-red-200 px-5 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete Reading'}
          </button>
        </div>
      </div>
    </section>
  );
}
