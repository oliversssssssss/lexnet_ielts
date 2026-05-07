'use client';

import Link from 'next/link';
import { useSpeakingsQuery } from '../../lib/api/speakings';
import { getApiErrorMessage } from '../../lib/api/client';

export function SpeakingsListClient() {
  const { data, isLoading, isError, error } = useSpeakingsQuery();

  if (isLoading) return <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8"><p className="text-sm text-[var(--muted)]">Loading...</p></section>;
  if (isError) return <section className="rounded-[1.75rem] border border-red-200 bg-red-50 p-8"><p className="text-sm font-medium text-red-700">Failed to load.</p><p className="text-sm text-red-600">{getApiErrorMessage(error)}</p></section>;

  const items = data?.items ?? [];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--muted)]">{data?.total ?? 0} speaking sessions</p>
        <Link href="/speakings/new" className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-slate">New Speaking</Link>
      </div>
      {items.length === 0 ? (
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8"><p className="text-sm text-[var(--muted)]">No speaking sessions yet.</p></div>
      ) : (
        <div className="grid gap-4">
          {items.map((s) => (
            <Link key={s.id} href={`/speakings/${s.id}`} className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card hover:-translate-y-0.5">
              <h3 className="text-lg font-semibold text-ink">{s.title}</h3>
              <div className="mt-2 flex gap-3 text-sm text-[var(--muted)]">
                <span>{s.transcriptLength} chars</span>
                <span>{new Date(s.updatedAt).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
