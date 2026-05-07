'use client';

import Link from 'next/link';
import { PageShell } from '../components/page-shell';
import { useStatsQuery } from '../lib/api/stats';

const familiarityLabels: Record<number, string> = {
  1: 'New',
  2: 'Recognize',
  3: 'Understand',
  4: 'Active Use'
};

export default function HomePage() {
  const { data, isLoading } = useStatsQuery();

  return (
    <PageShell
      title="Dashboard"
      description="Your IELTS study overview — words, sessions, and review status."
    >
      <section className="space-y-6">
        {isLoading || !data ? (
          <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
            <p className="text-sm text-[var(--muted)]">Loading stats...</p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Total Words" value={data.totalWords} />
              <StatCard label="Due Review" value={data.dueReview} highlight={data.dueReview > 0} />
              <StatCard label="Readings" value={data.readingsCount} />
              <StatCard label="Writings" value={data.writingsCount} />
            </div>

            <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
              <h3 className="text-lg font-semibold text-ink">Words by Familiarity</h3>
              <div className="mt-4 grid grid-cols-4 gap-3">
                {([1, 2, 3, 4] as const).map((level) => (
                  <div key={level} className="rounded-2xl border border-[var(--line)] bg-white/70 p-4 text-center">
                    <p className="text-2xl font-semibold text-ink">{data.byFamiliarity[level] ?? 0}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                      L{level} — {familiarityLabels[level]}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Link href="/review" className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card transition hover:-translate-y-0.5">
                <h3 className="text-xl font-semibold text-ink">Review</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">{data.dueReview} words due</p>
              </Link>
              <Link href="/readings" className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card transition hover:-translate-y-0.5">
                <h3 className="text-xl font-semibold text-ink">Readings</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">{data.readingsCount} sessions</p>
              </Link>
              <Link href="/speakings" className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card transition hover:-translate-y-0.5">
                <h3 className="text-xl font-semibold text-ink">Speakings</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">{data.speakingsCount} sessions</p>
              </Link>
            </div>
          </>
        )}
      </section>
    </PageShell>
  );
}

function StatCard({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`rounded-[1.75rem] border p-6 shadow-card transition ${
      highlight ? 'border-amber-300 bg-amber-50' : 'border-[var(--line)] bg-[var(--surface)]'
    }`}>
      <p className="text-3xl font-semibold text-ink">{value}</p>
      <p className="mt-1 text-sm uppercase tracking-[0.2em] text-[var(--muted)]">{label}</p>
    </div>
  );
}
