'use client';

import { useState, useCallback } from 'react';
import { useStudySessionQuery, useSubmitFeedbackMutation } from '../../lib/api/studies';
import { generateStudyPack } from '../../lib/api/wordnet';
import type { StudyPack, StudyPackWord } from '../../lib/api/wordnet';
import type { TestResult } from '../../lib/api/studies';
import { TestPhase } from './test-phase';

const ROLE_COLORS: Record<string, string> = {
  target: 'border-[var(--accent)] bg-[var(--accent)]/5',
  topic_sibling: 'border-blue-200 bg-blue-50',
  substitution: 'border-purple-200 bg-purple-50',
  confusable_or_collocate: 'border-amber-200 bg-amber-50',
};

type Phase = 'books' | 'learning' | 'testing' | 'complete';

export function StudyPackClient() {
  const [bookId, setBookId] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState<Phase>('books');
  const [stats, setStats] = useState<Record<string, number>>({});
  const [testResults, setTestResults] = useState<TestResult[] | null>(null);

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
    setPhase('learning');
    setStats({});
    setPack(null);
    setTestResults(null);
  };

  // Load pack when session/currentIndex changes
  if (bookId && session?.words?.[currentIndex] && !pack && !loading && phase === 'learning') {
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
      // All packs studied → enter test phase
      setPhase('testing');
    }
  };

  // ─── Book selection ───
  if (phase === 'books' || !bookId) {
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

  // ─── Test Phase ───
  if (phase === 'testing' && session) {
    // Collect unique words from all packs for testing
    // Use session words (the target words of each pack)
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

  // ─── Complete ───
  if (phase === 'complete') {
    const total = Object.values(stats).reduce((a, b) => a + b, 0);
    const testPassed = testResults?.filter((r) => r.correct).length ?? 0;
    const testTotal = testResults?.length ?? 0;

    return (
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-8 shadow-card text-center">
        <h2 className="text-2xl font-semibold text-ink">Session Complete!</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{total} packs reviewed</p>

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

        <div className="mt-6 flex justify-center gap-4">
          <button onClick={() => { setBookId(null); setPhase('books'); }}
            className="rounded-2xl border border-[var(--line)] px-5 py-3 text-sm hover:border-[var(--accent)]">
            Choose Another Book
          </button>
          <button onClick={() => startSession(bookId!)}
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
        <button onClick={() => { setBookId(null); setPhase('books'); }}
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
        <button onClick={() => { setBookId(null); setPhase('books'); }} className="text-sm text-[var(--muted)] underline hover:text-ink">Exit</button>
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
          hint="Didn't know most of these words" onClick={() => handlePackFeedback('forgot')} />
        <FeedbackBtn label="Fuzzy" shortcut="2" color="bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
          hint="Recognized but uncertain" onClick={() => handlePackFeedback('fuzzy')} />
        <FeedbackBtn label="Know All" shortcut="3" color="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
          hint="Can recognize all 4 words → ready to test" onClick={() => handlePackFeedback('knew')} />
        <FeedbackBtn label="Test Ready" shortcut="4" color="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
          hint="Can produce all 4 words → enter test phase" onClick={() => handlePackFeedback('mastered')} />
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
      className={`cursor-pointer rounded-[1.75rem] border p-5 shadow-card transition min-h-[200px] flex flex-col items-center justify-center text-center ${borderColor} ${isFlipped ? 'bg-white' : 'bg-[var(--surface)] hover:shadow-lg'}`}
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
        // N2 — collapsible card. Always-visible header (lemma + gloss + def);
        // secondary blocks (example, collocations, confusables, topics, scenes)
        // are <details> elements opened by default but foldable so power users
        // can collapse what they already know.
        <div
          className="space-y-1.5 max-h-[360px] overflow-y-auto w-full text-left px-1"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Always-visible: word + phonetic + POS + CEFR + glosses */}
          <div className="text-center">
            <p className="text-xl font-serif font-semibold text-ink">{word.lemma}</p>
            {word.phonetic && <p className="text-xs text-[var(--muted)]">{word.phonetic}</p>}
            <div className="flex items-center justify-center gap-2 mt-1">
              {word.partOfSpeech && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-[var(--muted)]">{word.partOfSpeech}</span>
              )}
              {word.cefrLevel && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-[var(--muted)]">{word.cefrLevel}</span>
              )}
            </div>
          </div>

          {word.chineseGloss && (
            <p className="text-lg font-medium text-[var(--accent)] text-center">{word.chineseGloss}</p>
          )}
          {word.englishDefinition && (
            <p className="text-xs text-[var(--muted)] text-center italic">{word.englishDefinition}</p>
          )}

          {/* Foldable: Example sentence */}
          {word.exampleSentence && (
            <details open className="rounded-xl bg-slate-50 px-3 py-1.5 group">
              <summary className="text-xs text-[var(--muted)] uppercase tracking-wider cursor-pointer list-none flex items-center justify-between">
                <span>Example</span>
                <span className="text-[10px] opacity-60 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="text-xs italic text-ink mt-1">&ldquo;{word.exampleSentence}&rdquo;</p>
            </details>
          )}

          {/* Foldable: Collocations */}
          {word.collocations && word.collocations.length > 0 && (
            <details open className="rounded-xl bg-blue-50/50 px-3 py-1.5 group">
              <summary className="text-xs text-blue-600 uppercase tracking-wider cursor-pointer list-none flex items-center justify-between">
                <span>Collocations</span>
                <span className="text-[10px] opacity-60 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <div className="flex flex-wrap gap-1 mt-1">
                {word.collocations.slice(0, 6).map((c, i) => (
                  <span key={i} className="rounded-full bg-white/70 px-2 py-0.5 text-xs text-ink">{c}</span>
                ))}
              </div>
            </details>
          )}

          {/* Foldable: Confusables */}
          {word.confusables && word.confusables.length > 0 && (
            <details open className="rounded-xl bg-amber-50/50 px-3 py-1.5 group">
              <summary className="text-xs text-amber-600 uppercase tracking-wider cursor-pointer list-none flex items-center justify-between">
                <span>Watch Out For</span>
                <span className="text-[10px] opacity-60 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <div className="flex flex-wrap gap-1 mt-1">
                {word.confusables.slice(0, 6).map((c, i) => (
                  <span key={i} className="rounded-full bg-white/70 px-2 py-0.5 text-xs text-ink">{c}</span>
                ))}
              </div>
            </details>
          )}

          {/* Foldable: Topic + Scene tags grouped */}
          {((word.topicTags && word.topicTags.length > 0) ||
            (word.usageSceneTags && word.usageSceneTags.length > 0)) && (
            <details className="rounded-xl bg-slate-50/60 px-3 py-1.5 group">
              <summary className="text-xs text-[var(--muted)] uppercase tracking-wider cursor-pointer list-none flex items-center justify-between">
                <span>Tags &amp; Context</span>
                <span className="text-[10px] opacity-60 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <div className="flex flex-wrap gap-1 mt-1 justify-center">
                {word.topicTags?.map((t, i) => (
                  <span key={`t-${i}`} className="rounded-full bg-[var(--accent)]/10 px-2 py-0.5 text-xs text-[var(--accent)]">{t}</span>
                ))}
                {word.usageSceneTags?.map((s, i) => (
                  <span key={`s-${i}`} className="rounded-full bg-purple-50 px-2 py-0.5 text-xs text-purple-600">{s}</span>
                ))}
              </div>
            </details>
          )}

          {/* Why-together + role badge (always visible, brief) */}
          <p className="text-xs text-[var(--muted)] italic text-center mt-1">{word.whyTogether}</p>
          <div className="text-center">
            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs ${word.role === 'target' ? 'bg-[var(--accent)]/10 text-[var(--accent)]' : 'bg-slate-100 text-[var(--muted)]'}`}>
              {word.roleLabel}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function FeedbackBtn({ label, shortcut, color, hint, onClick }: {
  label: string; shortcut: string; color: string; hint?: string; onClick: () => void;
}) {
  return (
    <button onClick={onClick} title={hint}
      className={`rounded-2xl border px-4 py-4 text-sm font-medium transition ${color}`}>
      <span className="block text-xs opacity-60">{shortcut}</span>
      {label}
    </button>
  );
}
