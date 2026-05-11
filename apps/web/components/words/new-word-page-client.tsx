'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { batchCreateWords } from '../../lib/api/words';
import { getApiErrorMessage } from '../../lib/api/client';
import { NewWordForm } from './new-word-form';

export function NewWordPageClient() {
  const router = useRouter();
  const [mode, setMode] = useState<'speed' | 'advanced'>('speed');
  const [wordsText, setWordsText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    created: Array<{ id: string; lemma: string }>;
    skipped: Array<{ lemma: string; reason: string }>;
    errors: Array<{ lemma: string; error: string }>;
    totalSubmitted: number;
    totalCreated: number;
    totalSkipped: number;
    totalErrors: number;
  } | null>(null);
  const [error, setError] = useState('');

  const handleSpeedSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!wordsText.trim()) return;

    setSubmitting(true);
    setError('');
    setResult(null);

    try {
      const res = await batchCreateWords({ words: wordsText });
      setResult(res);
      if (res.totalCreated > 0) {
        setWordsText('');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add words'));
    } finally {
      setSubmitting(false);
    }
  };

  if (mode === 'advanced') {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => setMode('speed')}
            className="rounded-full border border-[var(--line)] px-4 py-2 text-sm transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Switch to Speed Mode
          </button>
        </div>
        <NewWordForm />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-[var(--muted)]">
          Paste one or more English words, one per line. System will auto-detect, enrich, and add to your study list.
        </p>
        <button
          onClick={() => setMode('advanced')}
          className="rounded-full border border-[var(--line)] px-4 py-2 text-sm transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Advanced Mode
        </button>
      </div>

      <form
        onSubmit={handleSpeedSubmit}
        className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card"
      >
        <textarea
          value={wordsText}
          onChange={(e) => setWordsText(e.target.value)}
          placeholder={'abandon\nsignificant\nimplement\n\nOne word per line...'}
          rows={12}
          className="w-full rounded-3xl border border-[var(--line)] bg-white px-5 py-4 text-sm outline-none transition focus:border-[var(--accent)] resize-y"
        />

        <div className="mt-5 flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting || !wordsText.trim()}
            className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? 'Adding...' : 'Add to My Words'}
          </button>
        </div>

        {error ? (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
        ) : null}

        {result ? (
          <div className="mt-6 space-y-3">
            <div className="flex gap-4 text-sm">
              <span className="text-green-700">{result.totalCreated} created</span>
              {result.totalSkipped > 0 && <span className="text-amber-600">{result.totalSkipped} already existed</span>}
              {result.totalErrors > 0 && <span className="text-red-600">{result.totalErrors} errors</span>}
            </div>

            {result.created.length > 0 && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
                <p className="mb-2 text-sm font-medium text-green-800">
                  Created ({result.created.length}):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {result.created.map((w) => (
                    <span
                      key={w.id}
                      onClick={() => router.push(`/words/${w.id}`)}
                      className="cursor-pointer rounded-full bg-green-200 px-3 py-1 text-xs text-green-800 transition hover:bg-green-300"
                    >
                      {w.lemma}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {result.skipped.length > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="mb-2 text-sm font-medium text-amber-800">
                  Already in your words ({result.skipped.length}):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {result.skipped.map((w, idx) => (
                    <span key={idx} className="rounded-full bg-amber-200 px-3 py-1 text-xs text-amber-800">
                      {w.lemma}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </form>
    </div>
  );
}
