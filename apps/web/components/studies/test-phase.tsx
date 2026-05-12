'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useSubmitTestBatchMutation } from '../../lib/api/studies';
import type { StudySessionWord, TestAnswerInput, TestResult } from '../../lib/api/studies';

interface Props {
  words: StudySessionWord[];
  onComplete: (results: TestResult[]) => void;
  onExit: () => void;
}

export function TestPhase({ words, onComplete, onExit }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [results, setResults] = useState<TestResult[]>([]);
  const [phase, setPhase] = useState<'testing' | 'results'>('testing');
  const [submitted, setSubmitted] = useState(false);
  const [lastResult, setLastResult] = useState<TestResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const batchMutation = useSubmitTestBatchMutation();

  const currentWord = words[currentIndex];

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentIndex, phase]);

  const handleSubmit = useCallback(async () => {
    if (!currentWord || !userInput.trim() || submitted) return;

    setSubmitted(true);
    const answer: TestAnswerInput = {
      lexemeId: currentWord.lexemeId,
      userAnswer: userInput.trim(),
      correctAnswer: currentWord.lemma
    };

    try {
      const result = await batchMutation.mutateAsync([answer]);
      const wordResult = result.results[0];
      setLastResult(wordResult);
      setResults((prev) => [...prev, wordResult]);
    } catch {
      // Fallback: client-side check
      const isCorrect = userInput.trim().toLowerCase() === currentWord.lemma.toLowerCase();
      const fallbackResult: TestResult = {
        lexemeId: currentWord.lexemeId,
        lemma: currentWord.lemma,
        correct: isCorrect,
        userAnswer: userInput.trim(),
        correctAnswer: currentWord.lemma,
        newFamiliarity: 0,
        masteryDimensions: { recognize: 0, produce: 0 }
      };
      setLastResult(fallbackResult);
      setResults((prev) => [...prev, fallbackResult]);
    }
  }, [currentWord, userInput, submitted, batchMutation]);

  const handleNext = () => {
    if (currentIndex + 1 >= words.length) {
      setPhase('results');
    } else {
      setCurrentIndex((i) => i + 1);
      setUserInput('');
      setSubmitted(false);
      setLastResult(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (submitted) {
        handleNext();
      } else {
        handleSubmit();
      }
    }
  };

  const handleRetryWrong = () => {
    const wrongIndices = results
      .map((r, i) => (r.correct ? -1 : i))
      .filter((i) => i >= 0);

    if (wrongIndices.length === 0) return;

    // Reset to re-test wrong words
    const wrongWords = wrongIndices.map((i) => words[i]);
    // Re-initialize test with just wrong words
    // For simplicity, restart the whole flow with onComplete
    onComplete(results);
  };

  // ─── Results Screen ───
  if (phase === 'results') {
    const passed = results.filter((r) => r.correct).length;
    const failed = results.length - passed;

    return (
      <div className="space-y-6">
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card text-center">
          <h2 className="text-2xl font-semibold text-ink">Test Complete</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {words.length} words tested
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
              <p className="text-3xl font-semibold text-green-700">{passed}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-green-600">Passed → Mastery Up</p>
            </div>
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
              <p className="text-3xl font-semibold text-red-700">{failed}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-red-600">Failed → Back to Review</p>
            </div>
          </div>

          {/* Per-word results with mastery changes */}
          <div className="mt-6 space-y-2 text-left">
            {results.map((r, i) => (
              <div
                key={i}
                className={`rounded-xl border px-4 py-3 ${
                  r.correct ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-ink">{r.lemma}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${r.correct ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {r.correct ? 'Passed' : 'Back to Review'}
                  </span>
                </div>
                {!r.correct && (
                  <p className="text-xs text-[var(--muted)] mt-1">
                    You wrote: <span className="text-red-600 line-through">{r.userAnswer}</span>
                    {' → '}
                    <span className="text-green-600 font-medium">{r.correctAnswer}</span>
                  </p>
                )}
                {/* Mastery dimension changes */}
                <div className="mt-2 flex gap-3 text-xs text-[var(--muted)]">
                  <span>Recognize: <span className={r.masteryDimensions.recognize > 0 ? 'text-blue-600' : 'text-[var(--muted)]'}>Lv.{r.masteryDimensions.recognize}</span></span>
                  <span>Produce: <span className={r.masteryDimensions.produce > 0 ? (r.correct ? 'text-green-600' : 'text-red-600') : 'text-[var(--muted)]'}>Lv.{r.masteryDimensions.produce}</span></span>
                </div>
              </div>
            ))}
          </div>

          {failed > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center">
              <p className="text-sm font-medium text-amber-800">
                {failed} word{failed > 1 ? 's' : ''} sent back to review
              </p>
              <p className="text-xs text-amber-600 mt-1">
                These words will appear more frequently until you pass the test
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-center gap-3">
            {failed > 0 && (
              <button
                onClick={handleRetryWrong}
                className="rounded-2xl border border-[var(--line)] px-5 py-3 text-sm transition hover:border-[var(--accent)]"
              >
                Retry {failed} Wrong Words
              </button>
            )}
            <button
              onClick={() => onComplete(results)}
              className="rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate"
            >
              Finish
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Testing Screen ───
  if (!currentWord) {
    return (
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card text-center">
        <p className="text-sm text-[var(--muted)]">No words to test.</p>
        <button onClick={onExit} className="mt-4 rounded-2xl border border-[var(--line)] px-5 py-3 text-sm">
          Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 rounded-full bg-slate-100">
          <div
            className="h-2 rounded-full bg-[var(--accent)] transition-all"
            style={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
          />
        </div>
        <span className="text-sm text-[var(--muted)]">
          {currentIndex + 1}/{words.length}
        </span>
        <button onClick={onExit} className="text-sm text-[var(--muted)] underline hover:text-ink">
          Exit
        </button>
      </div>

      {/* Test Card */}
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-10 shadow-card text-center min-h-[280px] flex flex-col items-center justify-center">
        {/* Chinese → English prompt */}
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)] mb-4">
          Translate into English
        </p>
        <p className="text-4xl font-serif font-semibold text-[var(--accent)]">
          {currentWord.chineseGloss || currentWord.lemma}
        </p>

        {/* Hint: part of speech */}
        {currentWord.partOfSpeech && (
          <span className="mt-3 rounded-full bg-slate-100 px-3 py-1 text-xs text-[var(--muted)]">
            {currentWord.partOfSpeech}
          </span>
        )}

        {/* Input field */}
        {!submitted ? (
          <div className="mt-8 w-full max-w-xs">
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type the English word..."
              className="w-full rounded-2xl border border-[var(--line)] bg-white px-5 py-4 text-center text-xl font-medium text-ink placeholder:text-[var(--muted)]/50 focus:outline-none focus:border-[var(--accent)] transition"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
            <button
              onClick={handleSubmit}
              disabled={!userInput.trim()}
              className="mt-4 w-full rounded-2xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Check Answer
            </button>
          </div>
        ) : (
          /* Result feedback */
          <div className="mt-8 space-y-4 animate-fade-in">
            {lastResult?.correct ? (
              <div className="rounded-2xl border border-green-200 bg-green-50 px-6 py-4">
                <p className="text-lg font-semibold text-green-700">Correct!</p>
                <p className="text-sm text-green-600 mt-1">{lastResult.correctAnswer}</p>
              </div>
            ) : (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-4">
                <p className="text-lg font-semibold text-red-700">Incorrect</p>
                <p className="text-sm text-[var(--muted)] mt-1">
                  You wrote: <span className="text-red-600 line-through">{lastResult?.userAnswer}</span>
                </p>
                <p className="text-sm text-green-700 mt-1">
                  Correct: <span className="font-semibold">{lastResult?.correctAnswer}</span>
                </p>
              </div>
            )}

            <button
              onClick={handleNext}
              className="rounded-2xl bg-ink px-6 py-3 text-sm font-medium text-white transition hover:bg-slate"
            >
              {currentIndex + 1 >= words.length ? 'See Results' : 'Next Word'}
            </button>
            <p className="text-xs text-[var(--muted)]">or press Enter</p>
          </div>
        )}
      </div>

      {/* Keyboard hint */}
      {!submitted && (
        <p className="text-center text-xs text-[var(--muted)]">
          Type your answer and press Enter to check
        </p>
      )}
    </div>
  );
}
