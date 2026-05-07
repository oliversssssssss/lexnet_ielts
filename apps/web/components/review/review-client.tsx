'use client';

import Link from 'next/link';
import { useReviewTasksQuery, useCompleteReviewTaskMutation } from '../../lib/api/review';
import { getApiErrorMessage } from '../../lib/api/client';

const priorityColors: Record<string, string> = {
  high: 'border-l-red-400 bg-red-50/50',
  medium: 'border-l-amber-400 bg-amber-50/50',
  low: 'border-l-green-400 bg-green-50/50'
};

export function ReviewClient() {
  const { data, isLoading, isError, error, refetch } = useReviewTasksQuery();
  const completeMutation = useCompleteReviewTaskMutation();

  const handleComplete = async (wordId: string) => {
    await completeMutation.mutateAsync(wordId);
    await refetch();
  };

  if (isLoading) {
    return <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8"><p className="text-sm text-[var(--muted)]">Generating review tasks...</p></section>;
  }

  if (isError) {
    return <section className="rounded-[1.75rem] border border-red-200 bg-red-50 p-8"><p className="text-sm font-medium text-red-700">Failed to load review tasks.</p><p className="text-sm text-red-600">{getApiErrorMessage(error)}</p></section>;
  }

  const tasks = data?.tasks ?? [];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--muted)]">{data?.total ?? 0} words due for review</p>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          <p className="text-sm text-[var(--muted)]">All caught up! No words are currently due for review.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {tasks.map((task) => (
            <div
              key={task.wordId}
              className={`rounded-2xl border border-[var(--line)] border-l-4 p-4 shadow-card transition ${priorityColors[task.priority]}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <Link href={`/words/${task.wordId}`} className="text-lg font-semibold text-ink hover:text-[var(--accent)]">
                      {task.lemma}
                    </Link>
                    <span className="rounded-full bg-[var(--line)] px-2 py-0.5 text-xs text-[var(--muted)]">L{task.familiarity}</span>
                    <span className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{task.priority}</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {task.daysSinceReview === null
                      ? 'Never reviewed'
                      : `Last reviewed ${task.daysSinceReview} day${task.daysSinceReview === 1 ? '' : 's'} ago`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleComplete(task.wordId)}
                  disabled={completeMutation.isPending}
                  className="rounded-xl bg-ink px-4 py-2 text-xs font-medium text-white transition hover:bg-slate disabled:opacity-50"
                >
                  Mark Reviewed
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
