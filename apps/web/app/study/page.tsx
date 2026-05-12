'use client';

import { useState } from 'react';
import { PageShell } from '../../components/page-shell';
import { StudyClient } from '../../components/studies/study-client';
import { StudyPackClient } from '../../components/studies/study-pack-client';
import { ErrorBoundary } from '../../components/error-boundary';

export default function StudyPage() {
  const [mode, setMode] = useState<'pack' | 'single'>('pack');

  return (
    <PageShell
      title="Study"
      description={mode === 'pack'
        ? '4-card linked study mode — learn words together with related words for deeper retention.'
        : 'Single-card flashcard mode — study one word at a time.'}
    >
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => setMode('pack')}
          className={`rounded-full px-4 py-2 text-sm transition ${
            mode === 'pack'
              ? 'bg-ink text-white'
              : 'border border-[var(--line)] hover:border-[var(--accent)]'
          }`}
        >
          4-Card Pack Mode
        </button>
        <button
          onClick={() => setMode('single')}
          className={`rounded-full px-4 py-2 text-sm transition ${
            mode === 'single'
              ? 'bg-ink text-white'
              : 'border border-[var(--line)] hover:border-[var(--accent)]'
          }`}
        >
          Single Card Mode
        </button>
      </div>

      {mode === 'pack' ? (
        <ErrorBoundary>
          <StudyPackClient />
        </ErrorBoundary>
      ) : (
        <ErrorBoundary>
          <StudyClient />
        </ErrorBoundary>
      )}
    </PageShell>
  );
}
