'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCreateWritingMutation } from '../../lib/api/writings';
import { getApiErrorMessage } from '../../lib/api/client';

export function NewWritingForm() {
  const router = useRouter();
  const mutation = useCreateWritingMutation();
  const [title, setTitle] = useState('');
  const [promptText, setPromptText] = useState('');
  const [responseText, setResponseText] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await mutation.mutateAsync({
        title: title.trim(),
        promptText: promptText.trim() || undefined,
        responseText,
        notes: notes.trim() || undefined
      });
      router.push(`/writings/${result.id}`);
    } catch { /* error shown via state */ }
  };

  return (
    <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Title</span>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]" placeholder="e.g., IELTS Task 2 — Technology" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Prompt (optional)</span>
          <textarea rows={3} value={promptText} onChange={(e) => setPromptText(e.target.value)} className="w-full rounded-3xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]" placeholder="The task prompt or question..." />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Your Response</span>
          <textarea rows={10} value={responseText} onChange={(e) => setResponseText(e.target.value)} required className="w-full rounded-3xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]" placeholder="Write your response here..." />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Notes (optional)</span>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-3xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]" />
        </label>
        {mutation.isError && <p className="text-sm text-red-600">{getApiErrorMessage(mutation.error)}</p>}
        <button type="submit" disabled={mutation.isPending || !title.trim() || !responseText.trim()} className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate disabled:cursor-not-allowed disabled:opacity-70">
          {mutation.isPending ? 'Saving...' : 'Create Writing'}
        </button>
      </form>
    </section>
  );
}
