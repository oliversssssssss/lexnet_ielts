'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCreateSpeakingMutation } from '../../lib/api/speakings';
import { getApiErrorMessage } from '../../lib/api/client';

export function NewSpeakingForm() {
  const router = useRouter();
  const mutation = useCreateSpeakingMutation();
  const [title, setTitle] = useState('');
  const [promptText, setPromptText] = useState('');
  const [transcriptText, setTranscriptText] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await mutation.mutateAsync({
        title: title.trim(),
        promptText: promptText.trim() || undefined,
        transcriptText: transcriptText.trim() || undefined,
        notes: notes.trim() || undefined
      });
      router.push(`/speakings/${result.id}`);
    } catch { /* error via mutation state */ }
  };

  return (
    <section className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Title</span>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--accent)]" placeholder="e.g., IELTS Speaking Part 2 — Describe a place" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Prompt (optional)</span>
          <textarea rows={3} value={promptText} onChange={(e) => setPromptText(e.target.value)} className="w-full rounded-3xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--accent)]" placeholder="The speaking prompt or cue card..." />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Transcript</span>
          <textarea rows={10} value={transcriptText} onChange={(e) => setTranscriptText(e.target.value)} required className="w-full rounded-3xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--accent)]" placeholder="Paste or type your speaking transcript here..." />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Notes (optional)</span>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-3xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--accent)]" />
        </label>
        {mutation.isError && <p className="text-sm text-red-600">{getApiErrorMessage(mutation.error)}</p>}
        <button type="submit" disabled={mutation.isPending || !title.trim() || !transcriptText.trim()} className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white hover:bg-slate disabled:cursor-not-allowed disabled:opacity-70">
          {mutation.isPending ? 'Saving...' : 'Create Speaking'}
        </button>
      </form>
    </section>
  );
}
