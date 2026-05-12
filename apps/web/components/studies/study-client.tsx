'use client';

import Link from 'next/link';
import { useState, useCallback } from 'react';
import { useStudyBooksQuery, useStudySessionQuery, useSubmitFeedbackMutation } from '../../lib/api/studies';
import type { WordBook, StudySessionWord, TestResult } from '../../lib/api/studies';
import { TestPhase } from './test-phase';

const FAMILIARITY_LABELS: Record<number, string> = {
  0: 'New', 1: 'Learning', 2: 'Familiar', 3: 'Known', 4: 'Mastered'
};

type Phase = 'books' | 'learning' | 'testing' | 'complete';

export function StudyClient() {
  const [selectedBook, setSelectedBook] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [phase, setPhase] = useState<Phase>('books');
  const [feedbackStats, setFeedbackStats] = useState({ forgot: 0, fuzzy: 0, knew: 0, mastered: 0 });
  const [testResults, setTestResults] = useState<TestResult[] | null>(null);

  const { data: booksData, isLoading: booksLoading } = useStudyBooksQuery();
  const { data: session, isLoading: sessionLoading } = useStudySessionQuery(selectedBook ?? '');
  const feedbackMutation = useSubmitFeedbackMutation();

  const startSession = (bookId: string) => {
    setSelectedBook(bookId);
    setCurrentIndex(0);
    setShowAnswer(false);
    setPhase('learning');
    setFeedbackStats({ forgot: 0, fuzzy: 0, knew: 0, mastered: 0 });
    setTestResults(null);
  };

  const currentWord: StudySessionWord | undefined = session?.words?.[currentIndex];

  const handleFeedback = useCallback(
    (feedback: 'forgot' | 'fuzzy' | 'knew' | 'mastered') => {
      if (!currentWord) return;

      feedbackMutation.mutate({ lexemeId: currentWord.lexemeId, feedback });
      setFeedbackStats((prev) => ({ ...prev, [feedback]: prev[feedback] + 1 }));

      if (currentIndex + 1 >= (session?.words?.length ?? 0)) {
        // All words reviewed → enter test phase
        setPhase('testing');
      } else {
        setCurrentIndex((i) => i + 1);
        setShowAnswer(false);
      }
    },
    [currentWord, currentIndex, session, feedbackMutation]
  );

  // Book selection screen
  if (phase === 'books' || !selectedBook) {
    return (
      <div className="space-y-6">
        {booksLoading ? (
          <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
            <p className="text-sm text-[var(--muted)]">Loading word books...</p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {(booksData?.books ?? []).map((book: WordBook) => (
                <button
                  key={book.id}
                  onClick={() => startSession(book.id)}
                  className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 text-left shadow-card transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
                >
                  <h3 className="text-xl font-semibold text-ink">{book.label}</h3>
                  <p className="mt-2 text-sm text-[var(--muted)]">{book.description}</p>
                  <div className="mt-4 flex gap-4 text-xs">
                    <span className="rounded-full bg-slate-100 px-3 py-1">{book.wordCount} words</span>
                    {book.newWords > 0 && (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">{book.newWords} new</span>
                    )}
                    {book.dueWords > 0 && (
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-700">{book.dueWords} due</span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-card">
              <h3 className="text-lg font-semibold text-ink">Quick Actions</h3>
              <div className="mt-3 flex gap-3">
                <Link
                  href="/words/new"
                  className="rounded-full border border-[var(--line)] px-4 py-2 text-sm transition hover:border-[var(--accent)]"
                >
                  + Add Words
                </Link>
                <Link
                  href="/review"
                  className="rounded-full border border-[var(--line)] px-4 py-2 text-sm transition hover:border-[var(--accent)]"
                >
                  Review Queue
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // Test phase
  if (phase === 'testing' && session) {
    return (
      <TestPhase
        words={session.words}
        onComplete={(results) => {
          setTestResults(results);
          setPhase('complete');
        }}
        onExit={() => setPhase('complete')}
      />
    );
  }

  // Session complete screen
  if (phase === 'complete') {
    const total = feedbackStats.forgot + feedbackStats.fuzzy + feedbackStats.knew + feedbackStats.mastered;
    const testPassed = testResults?.filter((r) => r.correct).length ?? 0;
    const testTotal = testResults?.length ?? 0;

    return (
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card text-center">
        <h2 className="text-2xl font-semibold text-ink">Session Complete!</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">You reviewed {total} words</p>

        <div className="mt-6 grid grid-cols-4 gap-3">
          <FeedbackStat label="Forgot" count={feedbackStats.forgot} color="text-red-600" bg="bg-red-50" />
          <FeedbackStat label="Fuzzy" count={feedbackStats.fuzzy} color="text-amber-600" bg="bg-amber-50" />
          <FeedbackStat label="Knew" count={feedbackStats.knew} color="text-blue-600" bg="bg-blue-50" />
          <FeedbackStat label="Mastered" count={feedbackStats.mastered} color="text-green-600" bg="bg-green-50" />
        </div>

        {/* Test results summary */}
        {testResults && testResults.length > 0 && (
          <div className="mt-4 rounded-2xl border border-[var(--line)] bg-white/70 p-4">
            <p className="text-sm font-medium text-ink">Test Results</p>
            <div className="mt-2 flex justify-center gap-6">
              <p className="text-sm text-green-600">
                <span className="font-semibold">{testPassed}</span> correct
              </p>
              <p className="text-sm text-red-600">
                <span className="font-semibold">{testTotal - testPassed}</span> incorrect
              </p>
            </div>
            {testTotal - testPassed > 0 && (
              <p className="mt-2 text-xs text-[var(--muted)]">
                Incorrect words have been sent back for review
              </p>
            )}
          </div>
        )}

        <div className="mt-8 flex justify-center gap-3">
          <button
            onClick={() => startSession(selectedBook!)}
            className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate"
          >
            Study Again
          </button>
          <button
            onClick={() => { setSelectedBook(null); setPhase('books'); }}
            className="rounded-2xl border border-[var(--line)] px-5 py-3 text-sm transition hover:border-[var(--accent)]"
          >
            Choose Another Book
          </button>
        </div>
      </div>
    );
  }

  // Loading session
  if (sessionLoading || !session) {
    return (
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card">
        <p className="text-sm text-[var(--muted)]">Loading study session...</p>
      </div>
    );
  }

  // Empty session
  if (session.words.length === 0) {
    return (
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card text-center">
        <h2 className="text-xl font-semibold text-ink">No words to study</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {selectedBook === 'today-review'
            ? 'No words due for review. Great job!'
            : 'Add some words first or choose a different book.'}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/words/new"
            className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate"
          >
            Add Words
          </Link>
          <button
            onClick={() => { setSelectedBook(null); setPhase('books'); }}
            className="rounded-2xl border border-[var(--line)] px-5 py-3 text-sm transition hover:border-[var(--accent)]"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  // Flashcard mode
  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 rounded-full bg-slate-100">
          <div
            className="h-2 rounded-full bg-[var(--accent)] transition-all"
            style={{ width: `${((currentIndex + 1) / session.words.length) * 100}%` }}
          />
        </div>
        <span className="text-sm text-[var(--muted)]">
          {currentIndex + 1}/{session.words.length}
        </span>
        <button
          onClick={() => { setSelectedBook(null); setPhase('books'); }}
          className="text-sm text-[var(--muted)] underline hover:text-ink"
        >
          Exit
        </button>
      </div>

      {/* Flashcard */}
      <div
        onClick={() => !showAnswer && setShowAnswer(true)}
        className="cursor-pointer rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-10 shadow-card text-center min-h-[300px] flex flex-col items-center justify-center transition hover:shadow-lg"
      >
        {currentWord && (
          <>
            <p className="text-5xl font-serif font-semibold text-ink">{currentWord.lemma}</p>
            {currentWord.phonetic && (
              <p className="mt-2 text-lg text-[var(--muted)]">{currentWord.phonetic}</p>
            )}
            {currentWord.partOfSpeech && (
              <span className="mt-3 rounded-full bg-slate-100 px-3 py-1 text-xs text-[var(--muted)]">
                {currentWord.partOfSpeech}
              </span>
            )}

            {showAnswer && (
              <div className="mt-6 space-y-3 animate-fade-in">
                {currentWord.chineseGloss && (
                  <p className="text-2xl font-medium text-[var(--accent)]">{currentWord.chineseGloss}</p>
                )}
                {currentWord.exampleSentence && (
                  <p className="text-sm italic text-[var(--muted)] max-w-md mx-auto">
                    &ldquo;{currentWord.exampleSentence}&rdquo;
                  </p>
                )}
                {currentWord.familiarity > 0 && (
                  <p className="text-xs text-[var(--muted)]">
                    Current: {FAMILIARITY_LABELS[currentWord.familiarity] ?? 'Unknown'}
                  </p>
                )}
              </div>
            )}

            {!showAnswer && (
              <p className="mt-8 text-sm text-[var(--muted)]">Tap to reveal meaning</p>
            )}
          </>
        )}
      </div>

      {/* Feedback buttons */}
      {showAnswer && currentWord && (
        <div className="grid grid-cols-4 gap-3">
          <FeedbackButton
            label="Forgot"
            shortcut="1"
            colorClass="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
            hint="Didn't know this word at all"
            onClick={() => handleFeedback('forgot')}
          />
          <FeedbackButton
            label="Fuzzy"
            shortcut="2"
            colorClass="bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
            hint="Recognized but uncertain"
            onClick={() => handleFeedback('fuzzy')}
          />
          <FeedbackButton
            label="Know It"
            shortcut="3"
            colorClass="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
            hint="I can recognize this word → ready to test"
            onClick={() => handleFeedback('knew')}
          />
          <FeedbackButton
            label="Test Ready"
            shortcut="4"
            colorClass="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
            hint="I can produce this word → enter test phase"
            onClick={() => handleFeedback('mastered')}
          />
        </div>
      )}

      {/* Keyboard hint */}
      {showAnswer && (
        <p className="text-center text-xs text-[var(--muted)]">
          Use keyboard: 1=Forgot, 2=Fuzzy, 3=Knew, 4=Mastered
        </p>
      )}
    </div>
  );
}

function FeedbackButton({
  label,
  shortcut,
  colorClass,
  hint,
  onClick
}: {
  label: string;
  shortcut: string;
  colorClass: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={hint}
      className={`rounded-2xl border px-4 py-4 text-sm font-medium transition ${colorClass}`}
    >
      <span className="block text-xs opacity-60">{shortcut}</span>
      {label}
    </button>
  );
}

function FeedbackStat({
  label,
  count,
  color,
  bg
}: {
  label: string;
  count: number;
  color: string;
  bg: string;
}) {
  return (
    <div className={`rounded-2xl border border-[var(--line)] p-4 ${bg}`}>
      <p className={`text-2xl font-semibold ${color}`}>{count}</p>
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{label}</p>
    </div>
  );
}
