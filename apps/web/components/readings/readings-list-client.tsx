'use client';

import Link from 'next/link';
import { useReadingsQuery } from '../../lib/api/readings';
import { getApiErrorMessage } from '../../lib/api/client';

export function ReadingsListClient() {
  const { data, isLoading, isError, error } = useReadingsQuery();

  if (isLoading) {
    return (
      <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
        <p className="text-sm text-[var(--muted)]">Loading readings...</p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="rounded-[1.75rem] border border-red-200 bg-red-50 p-8 shadow-card">
        <p className="text-sm font-medium text-red-700">Failed to load readings.</p>
        <p className="mt-2 text-sm text-red-600">{getApiErrorMessage(error)}</p>
      </section>
    );
  }

  const items = data?.items ?? [];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--muted)]">{data?.total ?? 0} reading sessions</p>
        <Link
          href="/readings/new"
          className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-slate"
        >
          New Reading
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          <p className="text-sm text-[var(--muted)]">No reading sessions yet. Add your first passage to start matching words.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((reading) => (
            <Link
              key={reading.id}
              href={`/readings/${reading.id}`}
              className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card transition hover:-translate-y-0.5"
            >
              <h3 className="text-lg font-semibold text-ink">{reading.title}</h3>
              <div className="mt-2 flex flex-wrap gap-3 text-sm text-[var(--muted)]">
                <span>{reading.wordCount} words</span>
                <span>{reading.matchedWordCount} matched</span>
                <span>Updated: {new Date(reading.updatedAt).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
