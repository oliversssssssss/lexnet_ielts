'use client';

import { useState, useCallback } from 'react';
import { useStudySessionQuery, useSubmitFeedbackMutation } from '../../lib/api/studies';
import { generateStudyPack } from '../../lib/api/wordnet';
import type { StudyPack, StudyPackWord } from '../../lib/api/wordnet';

const ROLE_COLORS: Record<string, string> = {
  target: 'border-[var(--accent)] bg-[var(--accent)]/5',
  topic_sibling: 'border-blue-200 bg-blue-50',
  substitution: 'border-purple-200 bg-purple-50',
  confusable_or_collocate: 'border-amber-200 bg-amber-50',
};

export function StudyPackClient() {
  const [bookId, setBookId] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [stats, setStats] = useState<Record<string, number>>({});

  const { data: session } = useStudySessionQuery(bookId ?? '');
  const feedbackMutation = useSubmitFeedbackMutation();

  const loadNextWord = useCallback(async () => {
    if (!session?.words?.[currentIndex]) return;
    setLoading(true);
    setFlippedCards(new Set());
    try {
      const p = await generateStudyPack(session.words[currentIndex].lexemeId);
      setPack(p);
    } catch {
      setPack(null);
    } finally {
      setLoading(false);
    }
  }, [session, currentIndex]);

  // Start studying
  const startSession = (id: string) => {
    setBookId(id);
    setCurrentIndex(0);
    setComplete(false);
    setStats({});
    setPack(null);
  };

  // Load pack when session/currentIndex changes
  if (bookId && session?.words?.[currentIndex] && !pack && !loading && !complete) {
    loadNextWord();
  }

  const toggleCard = (idx: number) => {
    setFlippedCards((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx); else next.add(idx);
      return next;
    });
  };

  const handlePackFeedback = (feedback: 'forgot' | 'fuzzy' | 'knew' | 'mastered') => {
    if (!pack) return;

    // Submit feedback for all 4 words with source context
    for (const word of pack.words) {
      if (word.lexemeId) {
        feedbackMutation.mutate({
          lexemeId: word.lexemeId,
          feedback,
          sourceContext: 'study-pack',
          sourceId: pack.id
        } as any);
      }
    }

    setStats((prev) => ({ ...prev, [feedback]: (prev[feedback] ?? 0) + 1 }));

    // Move to next word
    if (session && currentIndex + 1 < session.words.length) {
      setCurrentIndex((i) => i + 1);
      setPack(null);
      setFlippedCards(new Set());
    } else {
      setComplete(true);
    }
  };

  // ─── Book selection ───
  if (!bookId) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-[var(--muted)]">Choose a word book to start 4-card linked study:</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { id: 'ielts-core', label: 'IELTS Core', desc: 'System IELTS baseline words' },
            { id: 'cet6-core', label: 'CET-6 Core', desc: 'CET-6 core vocabulary' },
            { id: 'my-words', label: 'My Words', desc: 'All your studied words' },
            { id: 'today-review', label: "Today's Review", desc: 'Words due for review' },
          ].map((b) => (
            <button
              key={b.id}
              onClick={() => startSession(b.id)}
              className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 text-left shadow-card hover:border-[var(--accent)] transition"
            >
              <h3 className="text-lg font-semibold text-ink">{b.label}</h3>
              <p className="mt-1 text-xs text-[var(--muted)]">{b.desc}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ─── Complete ───
  if (complete) {
    const total = Object.values(stats).reduce((a, b) => a + b, 0);
    return (
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card text-center">
        <h2 className="text-2xl font-semibold text-ink">Session Complete!</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{total} packs reviewed</p>
        <div className="mt-6 flex justify-center gap-4">
          <button onClick={() => { setBookId(null); setComplete(false); }}
            className="rounded-2xl border border-[var(--line)] px-5 py-3 text-sm hover:border-[var(--accent)]">
            Choose Another Book
          </button>
          <button onClick={() => startSession(bookId)}
            className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white hover:bg-slate">
            Study Again
          </button>
        </div>
      </div>
    );
  }

  // ─── Loading / Empty ───
  if (loading) {
    return (
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card text-center">
        <p className="text-sm text-[var(--muted)]">Generating 4-word study pack...</p>
      </div>
    );
  }

  if (!session || session.words.length === 0) {
    return (
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card text-center">
        <p className="text-sm text-[var(--muted)]">No words to study in this book.</p>
        <button onClick={() => setBookId(null)}
          className="mt-4 rounded-2xl border border-[var(--line)] px-5 py-3 text-sm hover:border-[var(--accent)]">
          Back
        </button>
      </div>
    );
  }

  if (!pack) {
    return (
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card text-center">
        <button onClick={loadNextWord}
          className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white hover:bg-slate">
          Start Studying
        </button>
      </div>
    );
  }

  // ─── 4-Card Grid ───
  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 rounded-full bg-slate-100">
          <div className="h-2 rounded-full bg-[var(--accent)] transition-all"
            style={{ width: `${((currentIndex + 1) / session.words.length) * 100}%` }} />
        </div>
        <span className="text-sm text-[var(--muted)]">{currentIndex + 1}/{session.words.length}</span>
        <button onClick={() => setBookId(null)} className="text-sm text-[var(--muted)] underline hover:text-ink">Exit</button>
      </div>

      {/* Pack header */}
      <div className="rounded-2xl border border-[var(--line)] bg-white/70 p-4">
        <p className="text-sm font-medium text-ink">{pack.description}</p>
      </div>

      {/* 2x2 Card Grid */}
      <div className="grid grid-cols-2 gap-4">
        {pack.words.map((word, idx) => (
          <StudyCard
            key={word.lexemeId || idx}
            word={word}
            isFlipped={flippedCards.has(idx)}
            onFlip={() => toggleCard(idx)}
          />
        ))}
      </div>

      {/* Pack-level feedback */}
      <div className="grid grid-cols-4 gap-3">
        <FeedbackBtn label="Forgot" shortcut="1" color="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
          onClick={() => handlePackFeedback('forgot')} />
        <FeedbackBtn label="Fuzzy" shortcut="2" color="bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
          onClick={() => handlePackFeedback('fuzzy')} />
        <FeedbackBtn label="Knew All" shortcut="3" color="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
          onClick={() => handlePackFeedback('knew')} />
        <FeedbackBtn label="Mastered" shortcut="4" color="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
          onClick={() => handlePackFeedback('mastered')} />
      </div>

      <p className="text-center text-xs text-[var(--muted)]">
        Click each card to reveal. Then rate the whole pack with 1-4.
        {currentIndex + 1}/{session.words.length}
      </p>
    </div>
  );
}

// ─── Single Study Card ───

function StudyCard({ word, isFlipped, onFlip }: {
  word: StudyPackWord;
  isFlipped: boolean;
  onFlip: () => void;
}) {
  const borderColor = ROLE_COLORS[word.role] ?? 'border-[var(--line)]';

  return (
    <div
      onClick={onFlip}
      className={`cursor-pointer rounded-[1.75rem] border p-6 shadow-card transition min-h-[200px] flex flex-col items-center justify-center text-center ${borderColor} ${isFlipped ? 'bg-white' : 'bg-[var(--surface)] hover:shadow-lg'}`}
    >
      {!isFlipped ? (
        <>
          <p className="text-3xl font-serif font-semibold text-ink">{word.lemma}</p>
          {word.phonetic && <p className="mt-1 text-sm text-[var(--muted)]">{word.phonetic}</p>}
          <span className="mt-3 rounded-full bg-slate-100 px-3 py-0.5 text-xs text-[var(--muted)]">
            {word.roleLabel}
          </span>
          <p className="mt-4 text-xs text-[var(--muted)]">Tap to reveal</p>
        </>
      ) : (
        <div className="space-y-2">
          <p className="text-2xl font-serif font-semibold text-ink">{word.lemma}</p>
          {word.phonetic && <p className="text-sm text-[var(--muted)]">{word.phonetic}</p>}
          {word.partOfSpeech && (
            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-[var(--muted)]">{word.partOfSpeech}</span>
          )}
          {word.chineseGloss && (
            <p className="text-xl font-medium text-[var(--accent)]">{word.chineseGloss}</p>
          )}
          {word.exampleSentence && (
            <p className="text-xs italic text-[var(--muted)] max-w-xs mx-auto">
              &ldquo;{word.exampleSentence}&rdquo;
            </p>
          )}
          <p className="text-xs text-[var(--muted)] italic">{word.whyTogether}</p>
          <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs ${word.role === 'target' ? 'bg-[var(--accent)]/10 text-[var(--accent)]' : 'bg-slate-100 text-[var(--muted)]'}`}>
            {word.roleLabel}
          </span>
        </div>
      )}
    </div>
  );
}

function FeedbackBtn({ label, shortcut, color, onClick }: {
  label: string; shortcut: string; color: string; onClick: () => void;
}) {
  return (
    <button onClick={onClick}
      className={`rounded-2xl border px-4 py-4 text-sm font-medium transition ${color}`}>
      <span className="block text-xs opacity-60">{shortcut}</span>
      {label}
    </button>
  );
}
