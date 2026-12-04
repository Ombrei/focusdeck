import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  HelpCircle,
  Laptop,
  Shuffle,
  Smartphone,
  X,
} from 'lucide-react';
import { getTrackColorVar, TRACK_META } from '../../data';
import {
  pickNoveltySwapCard,
  previewRatingInterval,
} from '../../lib/srs';
import type {
  CardProgress,
  EffectiveDeviceMode,
  Rating,
  StudyCard,
} from '../../types/study';
import { DesktopCodeEditor } from './DesktopCodeEditor';
import { FlashcardChallenge } from './FlashcardChallenge';
import { InterviewDrillChallenge } from './InterviewDrillChallenge';
import { McqChallenge } from './McqChallenge';
import { MicroNoteCard } from './MicroNoteCard';
import { ParsonsChallenge } from './ParsonsChallenge';

interface FocusSessionProps {
  initialQueue: StudyCard[];
  allCards: StudyCard[];
  progress: Record<string, CardProgress>;
  effectiveMode: EffectiveDeviceMode;
  preferredCodeLang: 'javascript' | 'python';
  onChangeCodeLang: (lang: 'javascript' | 'python') => void;
  onMarkMicroNoteSeen: (cardId: string) => void;
  onRateCard: (cardId: string, rating: Rating, xpGain: number) => void;
  onCompleteSession: () => void;
  onRequestExtraCards: () => StudyCard[];
  onExit: () => void;
}

export function FocusSession({
  initialQueue,
  allCards,
  progress,
  effectiveMode,
  preferredCodeLang,
  onChangeCodeLang,
  onMarkMicroNoteSeen,
  onRateCard,
  onCompleteSession,
  onRequestExtraCards,
  onExit,
}: FocusSessionProps) {
  const [queue, setQueue] = useState<StudyCard[]>(initialQueue);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<'micronote' | 'recall'>(() => {
    const first = initialQueue[0];
    if (!first) return 'recall';
    return progress[first.id]?.seenMicroNote ? 'recall' : 'micronote';
  });

  const [peekNoteOpen, setPeekNoteOpen] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [readyToRate, setReadyToRate] = useState(false);
  const [forceTapOverride, setForceTapOverride] = useState(false);
  const [sessionXp, setSessionXp] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [finished, setFinished] = useState(initialQueue.length === 0);

  const currentCard = queue[index];

  const resetCardUi = (nextCard: StudyCard | undefined) => {
    setPeekNoteOpen(false);
    setHintLevel(0);
    setReadyToRate(false);
    setForceTapOverride(false);
    if (nextCard) {
      setPhase(progress[nextCard.id]?.seenMicroNote ? 'recall' : 'micronote');
    }
  };

  const handleNoveltySwap = () => {
    if (!currentCard) return;
    const exclude = new Set(queue.map((c) => c.id));
    const swap = pickNoveltySwapCard(
      allCards,
      progress,
      currentCard.track,
      exclude,
    );
    if (!swap) {
      setToast('No extra cards in other tracks right now — almost done.');
      setTimeout(() => setToast(null), 2200);
      return;
    }
    const nextQueue = [...queue];
    nextQueue[index] = swap;
    setQueue(nextQueue);
    resetCardUi(swap);
    setToast(`Switched track to ${TRACK_META[swap.track].shortLabel} for fresh focus`);
    setTimeout(() => setToast(null), 2200);
  };

  const handleRate = (rating: Rating) => {
    if (!currentCard) return;
    const xpGain = rating === 'again' ? 10 : rating === 'hard' ? 15 : 20;
    onRateCard(currentCard.id, rating, xpGain);
    setSessionXp((x) => x + xpGain);
    setCompletedCount((c) => c + 1);

    if (index + 1 >= queue.length) {
      onCompleteSession();
      setFinished(true);
      return;
    }

    const nextIdx = index + 1;
    setIndex(nextIdx);
    resetCardUi(queue[nextIdx]);
  };

  if (finished || !currentCard) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-start gap-5 px-4 py-14 sm:py-20">
        <div
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
          style={{ color: 'var(--accent-sage)' }}
        >
          <Check className="h-4 w-4" />
          <span>Session Complete</span>
        </div>
        <h2 className="fd-display text-3xl font-semibold leading-tight">
          Clean finish.
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
          You completed <strong style={{ color: 'var(--text)' }}>{completedCount}</strong>{' '}
          card{completedCount === 1 ? '' : 's'} and added{' '}
          <strong style={{ color: 'var(--text)' }}>+{sessionXp} XP</strong>.
          Stopping while you still feel fresh keeps tomorrow’s friction low.
        </p>

        <div className="mt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExit}
            className="fd-btn-touch fd-cta rounded-xl px-6 py-3 text-sm font-bold"
          >
            Done for Now — Rest
          </button>
          <button
            type="button"
            onClick={() => {
              const extras = onRequestExtraCards().slice(0, 3);
              if (extras.length === 0) {
                onExit();
                return;
              }
              setQueue(extras);
              setIndex(0);
              setFinished(false);
              resetCardUi(extras[0]);
            }}
            className="fd-btn-touch fd-surface-elevated px-5 py-3 text-sm font-semibold"
          >
            Do 3 More
          </button>
        </div>
      </div>
    );
  }

  const meta = TRACK_META[currentCard.track];
  const trackColor = getTrackColorVar(currentCard.track);
  const progressPct = Math.round(((index + 1) / queue.length) * 100);
  const useDesktopCode =
    Boolean(currentCard.codeChallenge) &&
    effectiveMode === 'desktop' &&
    !forceTapOverride;

  const activeHints = useDesktopCode
    ? currentCard.codeChallenge!.hints
    : currentCard.recall.hints;

  const ratingButtons: {
    rating: Rating;
    label: string;
    colorVar: string;
  }[] = [
    { rating: 'again', label: 'Again', colorVar: 'var(--danger)' },
    { rating: 'hard', label: 'Hard', colorVar: 'var(--accent-ochre)' },
    { rating: 'good', label: 'Good', colorVar: 'var(--accent-blue)' },
    { rating: 'easy', label: 'Easy', colorVar: 'var(--accent-sage)' },
  ];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-5 pb-24 sm:px-6">
      {/* Slim Top Edge Progress Hairline */}
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-black/20">
        <div
          className="h-full transition-all"
          style={{
            width: `${progressPct}%`,
            backgroundColor: trackColor,
          }}
        />
      </div>

      {/* Minimal Distraction-Free Session Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="fd-code text-xs" style={{ color: 'var(--muted)' }}>
          Card {index + 1} / {queue.length}
        </span>

        <div className="flex items-center gap-1.5">
          {currentCard.codeChallenge && effectiveMode === 'desktop' && phase === 'recall' && (
            <button
              type="button"
              onClick={() => setForceTapOverride((v) => !v)}
              className="fd-btn-touch flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-white/5"
              style={{ color: 'var(--muted)' }}
            >
              {useDesktopCode ? (
                <>
                  <Smartphone className="h-3.5 w-3.5" style={{ color: 'var(--accent-blue)' }} />
                  <span>
                    {currentCard.recall.kind === 'interview'
                      ? 'Interview Mode'
                      : 'Tap Mode'}
                  </span>
                </>
              ) : (
                <>
                  <Laptop className="h-3.5 w-3.5" style={{ color: 'var(--accent-sage)' }} />
                  <span>Code Mode</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleNoveltySwap}
            title="Switch to a card from another track without losing streak"
            className="fd-btn-touch flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-white/5"
            style={{ color: 'var(--muted)' }}
          >
            <Shuffle className="h-3.5 w-3.5" style={{ color: 'var(--accent-ochre)' }} />
            <span>Bored? Switch Track</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="fd-btn-touch flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-white/5"
            style={{ color: 'var(--muted)' }}
          >
            <X className="h-3.5 w-3.5" />
            <span>End</span>
          </button>
        </div>
      </div>

      {toast && (
        <div
          className="border-l-2 py-1 pl-3 text-xs font-medium"
          style={{
            borderColor: 'var(--accent-blue)',
            color: 'var(--accent-blue)',
          }}
        >
          {toast}
        </div>
      )}

      {/* Phase 1: 30s Micro-Note */}
      {phase === 'micronote' ? (
        <MicroNoteCard
          card={currentCard}
          onContinue={() => {
            onMarkMicroNoteSeen(currentCard.id);
            setPhase('recall');
          }}
        />
      ) : (
        /* Phase 2: Active Recall / Desktop Code Challenge */
        <div className="fd-card fd-pop flex flex-col gap-5 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: trackColor }}
              />
              <span className="font-bold uppercase tracking-wider" style={{ color: trackColor }}>
                {meta.shortLabel}
              </span>
              <span style={{ color: 'var(--muted)' }}>·</span>
              <span style={{ color: 'var(--muted)' }}>{currentCard.domain}</span>
            </div>

            <button
              type="button"
              onClick={() => setPeekNoteOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium hover:bg-white/5"
              style={{ color: 'var(--muted)' }}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{peekNoteOpen ? 'Hide Note' : 'Peek 30s Note'}</span>
            </button>
          </div>

          <h2 className="fd-display text-2xl font-semibold leading-snug">
            {currentCard.title}
          </h2>

          {peekNoteOpen && (
            <div
              className="border-l-2 py-1 pl-4 text-xs leading-relaxed"
              style={{ borderColor: trackColor }}
            >
              <div className="font-bold" style={{ color: trackColor }}>
                TL;DR: {currentCard.microNote.tldr}
              </div>
              <div className="mt-1" style={{ color: 'var(--muted)' }}>
                {currentCard.microNote.mentalModel}
              </div>
            </div>
          )}

          {/* Challenge body */}
          {useDesktopCode ? (
            <DesktopCodeEditor
              key={`${currentCard.id}-code`}
              challenge={currentCard.codeChallenge!}
              lang={preferredCodeLang}
              onChangeLang={onChangeCodeLang}
              onAllPassed={() => setReadyToRate(true)}
              onSwitchToTapDrill={() => setForceTapOverride(true)}
            />
          ) : currentCard.recall.kind === 'mcq' ? (
            <McqChallenge
              key={`${currentCard.id}-mcq`}
              challenge={currentCard.recall}
              onAnswered={() => setReadyToRate(true)}
            />
          ) : currentCard.recall.kind === 'flashcard' ? (
            <FlashcardChallenge
              key={`${currentCard.id}-flash`}
              challenge={currentCard.recall}
              onRevealed={() => setReadyToRate(true)}
            />
          ) : currentCard.recall.kind === 'interview' ? (
            <InterviewDrillChallenge
              key={`${currentCard.id}-interview`}
              challenge={currentCard.recall}
              onCompleted={() => setReadyToRate(true)}
            />
          ) : (
            <ParsonsChallenge
              key={`${currentCard.id}-parsons`}
              challenge={currentCard.recall}
              onAnswered={() => setReadyToRate(true)}
            />
          )}

          {/* Progressive Hints */}
          {!readyToRate && activeHints.length > 0 && (
            <div className="fd-rule flex flex-col gap-2 pt-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={hintLevel >= activeHints.length}
                  onClick={() => setHintLevel((h) => h + 1)}
                  className="flex items-center gap-1.5 text-xs font-semibold disabled:opacity-40"
                  style={{ color: 'var(--accent-blue)' }}
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>
                    {hintLevel < activeHints.length
                      ? `Show Hint ${hintLevel + 1} of ${activeHints.length}`
                      : 'All hints shown'}
                  </span>
                </button>
                {useDesktopCode && (
                  <button
                    type="button"
                    onClick={() => setReadyToRate(true)}
                    className="text-xs underline"
                    style={{ color: 'var(--muted)' }}
                  >
                    Mark self-reviewed & rate
                  </button>
                )}
              </div>

              {activeHints.slice(0, hintLevel).map((h, i) => (
                <div
                  key={i}
                  className="border-l-2 py-0.5 pl-3 text-xs leading-relaxed"
                  style={{ borderColor: 'var(--accent-blue)' }}
                >
                  <strong style={{ color: 'var(--accent-blue)' }}>
                    Hint {i + 1}:
                  </strong>{' '}
                  {h}
                </div>
              ))}
            </div>
          )}

          {/* Explanation + SRS Rating Bar */}
          {readyToRate && (
            <div className="fd-rule fd-pop flex flex-col gap-4 pt-4">
              <div
                className="border-l-2 py-0.5 pl-3.5 text-xs leading-relaxed"
                style={{ borderColor: 'var(--accent-sage)' }}
              >
                <span className="font-bold" style={{ color: 'var(--accent-sage)' }}>
                  Takeaway:{' '}
                </span>
                {useDesktopCode
                  ? `${currentCard.codeChallenge!.bigO}. ${currentCard.recall.explanation}`
                  : currentCard.recall.explanation}
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
                  <span>How solid did that feel?</span>
                  <span className="flex items-center gap-1">
                    Next review <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {ratingButtons.map((btn) => {
                    const interval = previewRatingInterval(
                      progress[currentCard.id],
                      btn.rating,
                    );
                    return (
                      <button
                        key={btn.rating}
                        type="button"
                        onClick={() => handleRate(btn.rating)}
                        className="fd-btn-touch fd-surface-elevated flex flex-col items-center justify-center px-3 py-2 transition-colors hover:opacity-90"
                      >
                        <span
                          className="text-sm font-bold"
                          style={{ color: btn.colorVar }}
                        >
                          {btn.label}
                        </span>
                        <span className="fd-code text-[11px]" style={{ color: 'var(--muted)' }}>
                          {interval}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
