'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCreateReadingMutation } from '../../lib/api/readings';
import { getApiErrorMessage } from '../../lib/api/client';

export function NewReadingForm() {
  const router = useRouter();
  const mutation = useCreateReadingMutation();
  const [title, setTitle] = useState('');
  const [sourceText, setSourceText] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const result = await mutation.mutateAsync({
        title: title.trim(),
        sourceText,
        sourceUrl: sourceUrl.trim() || undefined,
        notes: notes.trim() || undefined
      });
      router.push(`/readings/${result.id}`);
    } catch {
      // error shown via mutation state
    }
  };

  return (
    <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
            placeholder="e.g., The Economist — Climate Policy"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Passage Text</span>
          <textarea
            rows={12}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            required
            className="w-full rounded-3xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
            placeholder="Paste the reading passage here..."
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Source URL (optional)</span>
          <input
            type="url"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
            placeholder="https://..."
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Notes (optional)</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-3xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          />
        </label>

        {mutation.isError && (
          <p className="text-sm text-red-600">{getApiErrorMessage(mutation.error, 'Failed to create reading')}</p>
        )}

        <button
          type="submit"
          disabled={mutation.isPending || !title.trim() || !sourceText.trim()}
          className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate disabled:cursor-not-allowed disabled:opacity-70"
        >
          {mutation.isPending ? 'Saving...' : 'Create Reading'}
        </button>
      </form>
    </section>
  );
}
