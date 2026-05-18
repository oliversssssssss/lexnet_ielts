'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  searchLexemes,
  useGraphStatsQuery,
  useGraphViewQuery,
  type GraphSearchResult,
  type GraphNode,
} from '../../lib/api/wordnet';

// 8 canonical dimensions from WordNetService.WORD_NET_DIMENSIONS — keep in sync.
const DIMENSION_LABELS: Record<string, { label: string; color: string; description: string }> = {
  topic: { label: 'Same Topic', color: 'bg-emerald-50 border-emerald-200 text-emerald-700', description: 'Same topic/theme domain' },
  synonym: { label: 'Synonym', color: 'bg-blue-50 border-blue-200 text-blue-700', description: 'Replaceable in writing/speaking' },
  confusable: { label: 'Confusable', color: 'bg-amber-50 border-amber-200 text-amber-700', description: 'Easy to mix up' },
  collocation: { label: 'Collocation', color: 'bg-indigo-50 border-indigo-200 text-indigo-700', description: 'High-frequency co-occurring words' },
  word_family: { label: 'Word Family', color: 'bg-rose-50 border-rose-200 text-rose-700', description: 'Same root / morphology' },
  semantic_function: { label: 'Semantic Function', color: 'bg-purple-50 border-purple-200 text-purple-700', description: 'Same discourse function' },
  register: { label: 'Register / Scene', color: 'bg-slate-50 border-slate-200 text-slate-700', description: 'Same register or scene' },
  difficulty: { label: 'Difficulty Tier', color: 'bg-orange-50 border-orange-200 text-orange-700', description: 'Same CEFR / priority band' },
};
const DIMENSION_ORDER = Object.keys(DIMENSION_LABELS);

export function GraphClient() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GraphSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [centerId, setCenterId] = useState<string | null>(null);
  const [enabledDims, setEnabledDims] = useState<Set<string>>(new Set(DIMENSION_ORDER));

  const statsQuery = useGraphStatsQuery();
  const viewQuery = useGraphViewQuery(centerId);

  // Debounced lemma search
  useEffect(() => {
    const q = query.trim();
    if (!q || q.length < 1) {
      setResults([]);
      return;
    }
    setSearching(true);
    const id = setTimeout(async () => {
      try {
        const r = await searchLexemes(q, 12);
        setResults(r);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 200);
    return () => clearTimeout(id);
  }, [query]);

  const dimensions = viewQuery.data?.dimensions ?? {};
  const totalNeighbors = useMemo(
    () => Object.values(dimensions).reduce((n, list) => n + list.length, 0),
    [dimensions]
  );

  function toggleDim(dim: string) {
    setEnabledDims((prev) => {
      const next = new Set(prev);
      if (next.has(dim)) next.delete(dim);
      else next.add(dim);
      return next;
    });
  }

  function recenter(id: string) {
    setCenterId(id);
    setQuery('');
    setResults([]);
  }

  return (
    <div className="space-y-6">
      {/* Top: search + stats */}
      <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-card">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1">
            <label className="block text-sm font-medium text-ink">Enter a word to explore</label>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. economy, climate, analyse…"
              className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-base text-ink focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <GraphStatsPanel stats={statsQuery.data} loading={statsQuery.isLoading} />
        </div>

        {/* Search results */}
        {(query.trim().length > 0) && (
          <div className="mt-4 rounded-2xl border border-[var(--line)] bg-white p-2 max-h-72 overflow-y-auto">
            {searching && results.length === 0 ? (
              <p className="px-3 py-2 text-sm text-[var(--muted)]">Searching…</p>
            ) : results.length === 0 ? (
              <p className="px-3 py-2 text-sm text-[var(--muted)]">No matches.</p>
            ) : (
              <ul className="divide-y divide-[var(--line)]">
                {results.map((r) => (
                  <li key={r.id}>
                    <button
                      onClick={() => recenter(r.id)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-slate-50 rounded-xl"
                    >
                      <div>
                        <span className="font-serif text-lg text-ink">{r.lemma}</span>
                        {r.partOfSpeech && (
                          <span className="ml-2 text-xs text-[var(--muted)]">[{r.partOfSpeech}]</span>
                        )}
                        {r.cefrLevel && (
                          <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-[var(--muted)]">{r.cefrLevel}</span>
                        )}
                        {r.chineseGloss && (
                          <span className="ml-2 text-sm text-[var(--accent)]">{r.chineseGloss}</span>
                        )}
                      </div>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-[var(--muted)]">
                        {r.neighborCount} edges
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Center node + neighbors */}
      {centerId && (
        <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-card">
          {viewQuery.isLoading && <p className="text-sm text-[var(--muted)]">Loading graph…</p>}
          {viewQuery.isError && (
            <p className="text-sm text-red-600">Could not load graph view. The lexeme may have been removed.</p>
          )}
          {viewQuery.data && (
            <>
              <CenterCard center={viewQuery.data.centerWord} totalNeighbors={totalNeighbors} />
              <DimensionFilters
                edgesPerDimension={statsQuery.data?.edgesPerDimension ?? {}}
                enabled={enabledDims}
                onToggle={toggleDim}
              />
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {DIMENSION_ORDER.filter((d) => enabledDims.has(d)).map((dim) => (
                  <DimensionPanel
                    key={dim}
                    dim={dim}
                    nodes={dimensions[dim] ?? []}
                    onPick={recenter}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {!centerId && (
        <section className="rounded-[1.75rem] border border-dashed border-[var(--line)] bg-white p-6 text-center text-[var(--muted)]">
          <p>Pick a word above to drop into the graph. From there, click any neighbor to recenter and explore.</p>
        </section>
      )}
    </div>
  );
}

function GraphStatsPanel({ stats, loading }: { stats: ReturnType<typeof useGraphStatsQuery>['data']; loading: boolean }) {
  if (loading) {
    return <div className="text-xs text-[var(--muted)]">Loading graph stats…</div>;
  }
  if (!stats) return null;
  return (
    <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-xs lg:min-w-[260px]">
      <Stat label="Core words" value={stats.coreNodes} />
      <Stat label="Total words" value={stats.totalNodes} />
      <Stat label="Total edges" value={stats.totalEdges} />
      <Stat label="Dimensions" value={Object.values(stats.edgesPerDimension).filter((n) => n > 0).length} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-[var(--muted)]">{label}</p>
      <p className="text-lg font-semibold text-ink">{value.toLocaleString()}</p>
    </div>
  );
}

function CenterCard({ center, totalNeighbors }: { center: GraphNode; totalNeighbors: number }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border-2 border-[var(--accent)] bg-[var(--accent)]/5 p-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <p className="font-serif text-3xl font-semibold text-ink">{center.lemma}</p>
          {center.phonetic && <p className="text-sm text-[var(--muted)]">{center.phonetic}</p>}
          {center.cefrLevel && (
            <span className="rounded-full bg-white px-2 py-0.5 text-xs text-[var(--muted)]">{center.cefrLevel}</span>
          )}
          {center.partOfSpeech && (
            <span className="rounded-full bg-white px-2 py-0.5 text-xs text-[var(--muted)]">{center.partOfSpeech}</span>
          )}
        </div>
        {center.chineseGloss && (
          <p className="mt-1 text-lg text-[var(--accent)]">{center.chineseGloss}</p>
        )}
        {center.exampleSentence && (
          <p className="mt-1 text-sm italic text-[var(--muted)]">&ldquo;{center.exampleSentence}&rdquo;</p>
        )}
        <p className="mt-2 text-xs text-[var(--muted)]">
          {totalNeighbors} neighbor{totalNeighbors === 1 ? '' : 's'} across {Object.keys(DIMENSION_LABELS).length} dimensions
        </p>
      </div>
      <Link
        href={`/study?lexemeId=${center.lexemeId}`}
        className="rounded-2xl bg-ink px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-[var(--accent)]"
      >
        Generate study pack →
      </Link>
    </div>
  );
}

function DimensionFilters({
  edgesPerDimension,
  enabled,
  onToggle,
}: {
  edgesPerDimension: Record<string, number>;
  enabled: Set<string>;
  onToggle: (dim: string) => void;
}) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {DIMENSION_ORDER.map((dim) => {
        const meta = DIMENSION_LABELS[dim];
        const count = edgesPerDimension[dim] ?? 0;
        const on = enabled.has(dim);
        return (
          <button
            key={dim}
            onClick={() => onToggle(dim)}
            title={meta.description}
            className={`rounded-full border px-3 py-1 text-xs transition ${
              on ? meta.color : 'border-[var(--line)] bg-slate-50 text-[var(--muted)] opacity-50'
            }`}
          >
            {meta.label} {count > 0 && <span className="ml-1 opacity-60">·{count}</span>}
          </button>
        );
      })}
    </div>
  );
}

function DimensionPanel({
  dim,
  nodes,
  onPick,
}: {
  dim: string;
  nodes: GraphNode[];
  onPick: (id: string) => void;
}) {
  const meta = DIMENSION_LABELS[dim];
  if (!nodes || nodes.length === 0) {
    return (
      <div className={`rounded-2xl border px-4 py-3 ${meta.color} opacity-60`}>
        <p className="text-xs font-medium uppercase tracking-wider">{meta.label}</p>
        <p className="mt-1 text-xs">No neighbors in this dimension.</p>
      </div>
    );
  }
  return (
    <div className={`rounded-2xl border px-4 py-3 ${meta.color}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wider">{meta.label}</p>
        <span className="text-xs opacity-70">{nodes.length}</span>
      </div>
      <ul className="mt-2 space-y-1">
        {nodes.slice(0, 8).map((n) => (
          <li key={`${dim}-${n.lexemeId}`}>
            <button
              onClick={() => onPick(n.lexemeId)}
              className="flex w-full items-center justify-between gap-2 rounded-xl bg-white/70 px-2 py-1 text-left text-sm hover:bg-white"
            >
              <span className="font-serif text-ink">{n.lemma}</span>
              {n.chineseGloss && <span className="text-xs text-[var(--muted)]">{n.chineseGloss}</span>}
            </button>
          </li>
        ))}
      </ul>
      {nodes.length > 8 && (
        <p className="mt-2 text-xs opacity-70">+{nodes.length - 8} more…</p>
      )}
    </div>
  );
}
