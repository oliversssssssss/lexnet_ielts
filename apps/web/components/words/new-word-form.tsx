'use client';

import type { CreateWordInput, WordFamiliarityLevel } from '@lexnet/shared-types';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { useCreateWordMutation } from '../../lib/api/words';
import { getApiErrorDetails, getApiErrorMessage } from '../../lib/api/client';

const familiarityOptions: Array<{ value: WordFamiliarityLevel; label: string }> = [
  { value: 1, label: 'Level 1 - New' },
  { value: 2, label: 'Level 2 - Recognize' },
  { value: 3, label: 'Level 3 - Understand' },
  { value: 4, label: 'Level 4 - Active Use' }
];

export function NewWordForm() {
  const router = useRouter();
  const createWordMutation = useCreateWordMutation();
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [form, setForm] = useState<CreateWordInput>({
    lemma: '',
    language: 'en',
    partOfSpeech: '',
    cefrLevel: '',
    notes: '',
    familiarity: 1,
    statusNote: '',
    requestEnrichment: true
  });

  return (
    <form
      className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card"
      onSubmit={(event) => {
        event.preventDefault();
        const nextErrors = validateForm(form);

        if (nextErrors.length > 0) {
          setValidationErrors(nextErrors);
          return;
        }

        setValidationErrors([]);
        setSuccessMessage('');
        createWordMutation.mutate(form, {
          onSuccess: (createdWord) => {
            setSuccessMessage('Word created. Redirecting to detail page...');
            router.push(`/words/${createdWord.id}`);
          }
        });
      }}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Lemma">
          <input
            required
            value={form.lemma}
            onChange={(event) => setForm((current) => ({ ...current, lemma: event.target.value }))}
            className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          />
        </Field>

        <Field label="Language">
          <input
            value={form.language}
            onChange={(event) => setForm((current) => ({ ...current, language: event.target.value }))}
            className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          />
        </Field>

        <Field label="Part of speech">
          <input
            value={form.partOfSpeech}
            onChange={(event) => setForm((current) => ({ ...current, partOfSpeech: event.target.value }))}
            className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          />
        </Field>

        <Field label="CEFR level">
          <input
            value={form.cefrLevel}
            onChange={(event) => setForm((current) => ({ ...current, cefrLevel: event.target.value }))}
            className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          />
        </Field>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-[1fr_2fr]">
        <Field label="Familiarity">
          <select
            value={form.familiarity}
            onChange={(event) =>
              setForm((current) => ({ ...current, familiarity: Number(event.target.value) as WordFamiliarityLevel }))
            }
            className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          >
            {familiarityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Status note">
          <input
            value={form.statusNote}
            onChange={(event) => setForm((current) => ({ ...current, statusNote: event.target.value }))}
            className="min-h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          />
        </Field>
      </div>

      <div className="mt-5">
        <Field label="Lexeme notes">
          <textarea
            rows={5}
            value={form.notes}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            className="w-full rounded-3xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          />
        </Field>
      </div>

      <label className="mt-5 flex items-center gap-3 text-sm text-[var(--foreground)]">
        <input
          type="checkbox"
          checked={Boolean(form.requestEnrichment)}
          onChange={(event) => setForm((current) => ({ ...current, requestEnrichment: event.target.checked }))}
        />
        Queue enrich-word placeholder task after create
      </label>

      {validationErrors.length > 0 ? (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {validationErrors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      ) : null}

      {createWordMutation.isError ? (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{getApiErrorMessage(createWordMutation.error, 'Failed to create word')}</p>
          {getApiErrorDetails(createWordMutation.error).map((detail, index) => (
            <p key={`${detail.field ?? 'detail'}-${index}`}>
              {detail.field ? `${detail.field}: ` : ''}
              {detail.message}
            </p>
          ))}
        </div>
      ) : null}

      {successMessage ? <p className="mt-5 text-sm text-green-700">{successMessage}</p> : null}

      <div className="mt-8 flex items-center gap-3">
        <button
          type="submit"
          disabled={createWordMutation.isPending}
          className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate disabled:cursor-not-allowed disabled:opacity-70"
        >
          {createWordMutation.isPending ? 'Creating...' : 'Create word'}
        </button>
      </div>
    </form>
  );
}

type FieldProps = {
  label: string;
  children: ReactNode;
};

function Field({ label, children }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm uppercase tracking-[0.2em] text-[var(--muted)]">{label}</span>
      {children}
    </label>
  );
}

function validateForm(form: CreateWordInput) {
  const errors: string[] = [];

  if (!form.lemma?.trim()) {
    errors.push('Lemma is required.');
  }

  if (form.lemma && form.lemma.trim().length > 120) {
    errors.push('Lemma must be 120 characters or fewer.');
  }

  if (form.notes && form.notes.length > 2000) {
    errors.push('Lexeme notes must be 2000 characters or fewer.');
  }

  if (form.statusNote && form.statusNote.length > 300) {
    errors.push('Status note must be 300 characters or fewer.');
  }

  return errors;
}
