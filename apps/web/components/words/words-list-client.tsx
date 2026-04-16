'use client';

import {
  WORD_FAMILIARITY_LEVELS,
  WORDS_SORT_OPTIONS,
  type ListWordsQuery,
  type WordFamiliarityLevel,
  type WordsSortBy
} from '@lexnet/shared-types';
import Link from 'next/link';
import { useState } from 'react';
import { FamiliarityBadge } from './familiarity-badge';
import { useWordsQuery } from '../../lib/api/words';
import { getApiErrorMessage } from '../../lib/api/client';

const DEFAULT_QUERY: Required<Pick<ListWordsQuery, 'page' | 'pageSize' | 'sort'>> & ListWordsQuery = {
  q: '',
  familiarity: undefined,
  page: 1,
  pageSize: 10,
  sort: 'latest'
};

export function WordsListClient() {
  const [filters, setFilters] = useState(DEFAULT_QUERY);
  const { data, isLoading, isError, error, refetch, isFetching } = useWordsQuery({
    q: filters.q || undefined,
    familiarity: filters.familiarity,
    page: filters.page,
    pageSize: filters.pageSize,
    sort: filters.sort
  });

  return (
    <section className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <form
          className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card"
          onSubmit={(event) => {
            event.preventDefault();
            setFilters((current) => ({
              ...current,
              page: 1,
              q: (current.q ?? '').trim()
            }));
          }}
        >
          <label className="block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Words query</label>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <input
              value={filters.q}
              onChange={(event) => setFilters((current) => ({ ...current, q: event.target.value }))}
              placeholder="lemma / keyword"
              className="min-h-12 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
            />
            <select
              value={filters.sort}
              onChange={(event) =>
                setFilters((current) => ({ ...current, page: 1, sort: event.target.value as WordsSortBy }))
              }
              className="min-h-12 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
            >
              {WORDS_SORT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option === 'latest' ? 'Sort: latest' : 'Sort: alphabetical'}
                </option>
              ))}
            </select>
            <select
              value={filters.familiarity ?? ''}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  page: 1,
                  familiarity: event.target.value === '' ? undefined : (Number(event.target.value) as WordFamiliarityLevel)
                }))
              }
              className="min-h-12 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
            >
              <option value="">All familiarity</option>
              {WORD_FAMILIARITY_LEVELS.map((value) => (
                <option key={value} value={value}>
                  Familiarity {value}
                </option>
              ))}
            </select>
            <select
              value={filters.pageSize}
              onChange={(event) =>
                setFilters((current) => ({ ...current, page: 1, pageSize: Number(event.target.value) }))
              }
              className="min-h-12 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
            >
              {[5, 10, 20].map((size) => (
                <option key={size} value={size}>
                  Page size {size}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate"
            >
              Apply filters
            </button>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_QUERY)}
              className="rounded-2xl border border-[var(--line)] px-5 py-3 text-sm font-medium text-[var(--foreground)]"
            >
              Reset
            </button>
          </div>
        </form>

        <Link
          href="/words/new"
          className="rounded-[1.75rem] border border-[var(--line)] bg-ink p-6 text-white shadow-card transition hover:bg-slate"
        >
          <p className="text-sm uppercase tracking-[0.2em] text-white/70">Create</p>
          <h2 className="mt-2 text-2xl font-semibold">Add a new word</h2>
          <p className="mt-3 text-sm leading-6 text-white/80">Create a user word record and optionally queue enrich placeholder work.</p>
        </Link>
      </div>

      {isLoading ? (
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          <p className="text-sm text-[var(--muted)]">Loading words from API...</p>
        </div>
      ) : null}

      {isError ? (
        <div className="rounded-[1.75rem] border border-red-200 bg-red-50 p-8 shadow-card">
          <p className="text-sm font-medium text-red-700">Failed to load words.</p>
          <p className="mt-2 text-sm text-red-600">{getApiErrorMessage(error, 'Unknown error')}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-xl border border-red-200 px-4 py-2 text-sm text-red-700"
          >
            Retry
          </button>
        </div>
      ) : null}

      {!isLoading && !isError && data ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <p className="text-sm text-[var(--muted)]">
              {data.total} word record{data.total === 1 ? '' : 's'}
              {data.q ? ` for "${data.q}"` : ''}
              {data.familiarity ? ` / familiarity ${data.familiarity}` : ''}
            </p>
            <p className="text-sm text-[var(--muted)]">
              Page {data.page} / {data.totalPages} {isFetching ? ' / refreshing...' : ''}
            </p>
          </div>

          {data.items.length === 0 ? (
            <div className="rounded-[1.75rem] border border-dashed border-[var(--line)] bg-[var(--surface)] p-8">
              <p className="text-base text-[var(--muted)]">
                No words found yet. Create the first record to start the minimal Phase 1B loop.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {data.items.map((word) => (
                <Link
                  key={word.id}
                  href={`/words/${word.id}`}
                  className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card transition hover:-translate-y-0.5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold text-ink">{word.lemma}</h2>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                        {word.partOfSpeech || 'part of speech pending'}
                        {' / '}
                        {word.language}
                        {word.cefrLevel ? ` / ${word.cefrLevel}` : ''}
                      </p>
                    </div>
                    <FamiliarityBadge value={word.familiarity} />
                  </div>

                  <div className="mt-4 grid gap-3 text-sm text-[var(--muted)] md:grid-cols-3">
                    <p>Status note: {word.statusNote || 'none yet'}</p>
                    <p>Relations: {word.relationCount}</p>
                    <p>Updated: {new Date(word.updatedAt).toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-card">
            <p className="text-sm text-[var(--muted)]">
              Showing page {data.page} with {data.pageSize} items per page.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={data.page <= 1}
                onClick={() => setFilters((current) => ({ ...current, page: Math.max(1, current.page - 1) }))}
                className="rounded-xl border border-[var(--line)] px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!data.hasNextPage}
                onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}
                className="rounded-xl border border-[var(--line)] px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
