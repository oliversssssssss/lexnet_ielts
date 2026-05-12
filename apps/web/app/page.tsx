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

            {/* Daily Study Plan */}
            {data.daily && (
              <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
                <h3 className="text-lg font-semibold text-ink">Today's Study Plan</h3>
                <div className="mt-4 grid grid-cols-4 gap-4">
                  <Link href="/study?book=today-new" className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-center hover:border-blue-300 transition">
                    <p className="text-2xl font-semibold text-blue-700">{data.daily.newWords}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-blue-600">New</p>
                  </Link>
                  <Link href="/study?book=today-review" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center hover:border-amber-300 transition">
                    <p className="text-2xl font-semibold text-amber-700">{data.daily.reviewed}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-amber-600">Reviewed</p>
                  </Link>
                  <div className="rounded-2xl border border-purple-200 bg-purple-50 p-4 text-center">
                    <p className="text-2xl font-semibold text-purple-700">{data.daily.tested}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-purple-600">Tested</p>
                  </div>
                  <Link href="/review" className="rounded-2xl border border-green-200 bg-green-50 p-4 text-center hover:border-green-300 transition">
                    <p className="text-2xl font-semibold text-green-700">{data.daily.remaining}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-green-600">Remaining</p>
                  </Link>
                </div>
                <div className="mt-4 flex gap-3">
                  <Link href="/study" className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-slate transition">
                    Start Studying
                  </Link>
                  <Link href="/words/new" className="rounded-full border border-[var(--line)] px-5 py-2.5 text-sm hover:border-[var(--accent)] transition">
                    + Add Words
                  </Link>
                </div>
              </div>
            )}

            {/* Test Coverage */}
            {data.test && (
              <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-ink">Test Progress</h3>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {data.test.tested} tested · {data.test.untested} untested
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-[var(--accent)]">
                      {data.totalWords > 0 ? Math.round((data.test.tested / data.totalWords) * 100) : 0}%
                    </p>
                    <p className="text-xs text-[var(--muted)]">Test Coverage</p>
                  </div>
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-purple-400 transition-all"
                    style={{ width: `${data.totalWords > 0 ? Math.min(100, Math.round((data.test.tested / data.totalWords) * 100)) : 0}%` }} />
                </div>
              </div>
            )}

            {/* System Coverage */}
            {data.system && (
              <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-ink">System Lexicon Coverage</h3>
                    <p className="mt-1 text-sm text-[var(--muted)]">{data.totalWords} of {data.system.lexiconTotal} core words studied</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-[var(--accent)]">{data.system.userCoverage}%</p>
                    <p className="text-xs text-[var(--muted)]">Coverage</p>
                  </div>
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-[var(--accent)] transition-all" style={{ width: `${Math.min(100, data.system.userCoverage)}%` }} />
                </div>
              </div>
            )}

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
