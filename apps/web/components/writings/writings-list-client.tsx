'use client';

import Link from 'next/link';
import { useWritingsQuery } from '../../lib/api/writings';
import { getApiErrorMessage } from '../../lib/api/client';

export function WritingsListClient() {
  const { data, isLoading, isError, error } = useWritingsQuery();

  if (isLoading) {
    return <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card"><p className="text-sm text-[var(--muted)]">Loading writings...</p></section>;
  }

  if (isError) {
    return <section className="rounded-[1.75rem] border border-red-200 bg-red-50 p-8 shadow-card"><p className="text-sm font-medium text-red-700">Failed to load writings.</p><p className="mt-2 text-sm text-red-600">{getApiErrorMessage(error)}</p></section>;
  }

  const items = data?.items ?? [];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--muted)]">{data?.total ?? 0} writing sessions</p>
        <Link href="/writings/new" className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-slate">New Writing</Link>
      </div>
      {items.length === 0 ? (
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card"><p className="text-sm text-[var(--muted)]">No writing sessions yet.</p></div>
      ) : (
        <div className="grid gap-4">
          {items.map((w) => (
            <Link key={w.id} href={`/writings/${w.id}`} className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card transition hover:-translate-y-0.5">
              <h3 className="text-lg font-semibold text-ink">{w.title}</h3>
              <div className="mt-2 flex gap-3 text-sm text-[var(--muted)]">
                <span>{w.wordCount} words</span>
                <span>{new Date(w.updatedAt).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
