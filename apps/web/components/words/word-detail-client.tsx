'use client';

import type { WordFamiliarityLevel } from '@lexnet/shared-types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FamiliarityBadge } from './familiarity-badge';
import { useDeleteWordMutation, useUpdateWordProfileMutation, useWordQuery } from '../../lib/api/words';
import { getApiErrorMessage } from '../../lib/api/client';

const familiarityOptions: Array<{ value: WordFamiliarityLevel; label: string }> = [
  { value: 1, label: 'Level 1 - New' },
  { value: 2, label: 'Level 2 - Recognize' },
  { value: 3, label: 'Level 3 - Understand' },
  { value: 4, label: 'Level 4 - Active Use' }
];

type WordDetailClientProps = {
  wordId: string;
};

export function WordDetailClient({ wordId }: WordDetailClientProps) {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useWordQuery(wordId);
  const updateMutation = useUpdateWordProfileMutation(wordId);
  const deleteMutation = useDeleteWordMutation(wordId);
  const [familiarity, setFamiliarity] = useState<WordFamiliarityLevel>(1);
  const [statusNote, setStatusNote] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setFamiliarity(data.familiarity);
      setStatusNote(data.statusNote ?? '');
    }
  }, [data]);

  if (isLoading) {
    return (
      <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
        <p className="text-sm text-[var(--muted)]">Loading word detail...</p>
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="rounded-[1.75rem] border border-red-200 bg-red-50 p-8 shadow-card">
        <p className="text-sm font-medium text-red-700">Failed to load word detail.</p>
        <p className="mt-2 text-sm text-red-600">{getApiErrorMessage(error, 'Unknown error')}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-xl border border-red-200 px-4 py-2 text-sm text-red-700"
        >
          Retry
        </button>
      </section>
    );
  }

  const renderedWord = updateMutation.data ?? data;

  return (
    <section className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">{renderedWord.language}</p>
              <h2 className="mt-2 text-3xl font-semibold text-ink">{renderedWord.lemma}</h2>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                {renderedWord.partOfSpeech || 'part of speech pending'}
                {renderedWord.cefrLevel ? ` / ${renderedWord.cefrLevel}` : ''}
              </p>
            </div>
            <FamiliarityBadge value={renderedWord.familiarity} />
          </div>

          <div className="mt-6 grid gap-4 text-sm text-[var(--muted)] md:grid-cols-2">
            <p>Status note: {renderedWord.statusNote || 'none yet'}</p>
            <p>Updated: {new Date(renderedWord.updatedAt).toLocaleString()}</p>
            <p>Relations: {renderedWord.relations.length}</p>
            <p>Enrichment: {renderedWord.enrichment.status}</p>
          </div>

          <div className="mt-6 rounded-3xl border border-[var(--line)] bg-white/70 p-5">
            <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Lexeme notes</p>
            <p className="mt-3 text-sm leading-7 text-[var(--foreground)]">{renderedWord.notes || 'No notes yet.'}</p>
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          <h3 className="text-lg font-semibold text-ink">Update profile</h3>
          <form
            className="mt-5 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void updateMutation.mutateAsync({
                familiarity,
                statusNote
              }, {
                onSuccess: () => {
                  setFeedback('Profile updated successfully.');
                }
              });
            }}
          >
            <label className="block">
              <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Familiarity</span>
              <select
                value={familiarity}
                onChange={(event) => setFamiliarity(Number(event.target.value) as WordFamiliarityLevel)}
                className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
              >
                {familiarityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Status note</span>
              <textarea
                rows={5}
                value={statusNote}
                onChange={(event) => setStatusNote(event.target.value)}
                className="w-full rounded-3xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
              />
            </label>

            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate disabled:cursor-not-allowed disabled:opacity-70"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save profile'}
            </button>
          </form>

          {updateMutation.isError ? (
            <p className="mt-4 text-sm text-red-600">
              {getApiErrorMessage(updateMutation.error, 'Failed to update profile')}
            </p>
          ) : null}

          {feedback ? <p className="mt-4 text-sm text-green-700">{feedback}</p> : null}

          <button
            type="button"
            disabled={deleteMutation.isPending}
            onClick={() => {
              if (!window.confirm('Delete this word record? This removes the current owner profile entry.')) {
                return;
              }

              void deleteMutation.mutateAsync(undefined, {
                onSuccess: () => {
                  router.push('/words');
                }
              });
            }}
            className="mt-8 rounded-2xl border border-red-200 px-5 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete word'}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-ink">Relations</h3>
            <span className="text-sm text-[var(--muted)]">Minimal read-only skeleton</span>
          </div>

          {renderedWord.relations.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-[var(--muted)]">No relations attached yet for this lexeme.</p>
          ) : (
            <div className="mt-4 grid gap-3">
              {renderedWord.relations.map((relation) => (
                <div key={relation.id} className="rounded-2xl border border-[var(--line)] bg-white/70 p-4 text-sm">
                  <p className="font-medium text-[var(--foreground)]">
                    {relation.relationType} / {relation.direction}
                  </p>
                  <p className="mt-1 text-[var(--muted)]">{relation.counterpartLemma}</p>
                  <p className="mt-1 text-[var(--muted)]">{relation.note || 'No note'}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
          <h3 className="text-lg font-semibold text-ink">Enrich task</h3>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Current status: {renderedWord.enrichment.status}</p>
          {renderedWord.enrichment.status === 'queued-placeholder' ? (
            <>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Task name: {renderedWord.enrichment.taskName}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Schema: {renderedWord.enrichment.schemaName}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Queue: {renderedWord.enrichment.queueName}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Requested: {new Date(renderedWord.enrichment.requestedAt).toLocaleString()}</p>
            </>
          ) : (
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">No enrich task is queued yet.</p>
          )}
          <Link href="/words/new" className="mt-5 inline-flex rounded-xl border border-[var(--line)] px-4 py-2 text-sm">
            Create another word
          </Link>
        </div>
      </div>
    </section>
  );
}
