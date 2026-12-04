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
import { TRACK_META } from '../../data';
import {
  pickNoveltySwapCard,
  previewRatingInterval,
} from '../../lib/srs';
import type {
  CardProgress,
  EffectiveDeviceMode,
  Rating,
  StudyCard,
  TrackId,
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

const TRACK_CODES: Record<TrackId, string> = {
  resume: 'RES',
  fullstack: 'SWE',
  interview: 'INT',
  dsa: 'DSA',
  github: 'GIT',
  cybersec: 'SEC',
  custom: 'CUS',
};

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
    setToast(
      `Switched track to ${TRACK_META[swap.track].shortLabel} for fresh focus`,
    );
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
      <div className="mx-auto flex max-w-xl flex-col items-start gap-6 px-4 py-16 sm:px-8 sm:py-24">
        <div
          className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider"
          style={{ color: 'var(--status-positive)' }}
        >
          <Check className="size-4" />
          <span>Session Complete</span>
        </div>
        <h2 className="fd-display text-4xl font-normal leading-tight">
          Clean finish.
        </h2>
        <p
          className="fd-num max-w-[52ch] text-pretty text-sm leading-relaxed"
          style={{ color: 'var(--muted)' }}
        >
          You completed{' '}
          <strong style={{ color: 'var(--text)' }}>{completedCount}</strong> card
          {completedCount === 1 ? '' : 's'} and added{' '}
          <strong style={{ color: 'var(--focus)' }}>+{sessionXp} XP</strong>.
          Stopping while you still feel fresh keeps tomorrow’s friction low.
        </p>

        <div className="mt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExit}
            className="fd-btn-touch fd-cta rounded-md px-6 py-3 text-sm font-semibold"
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
            className="fd-btn-touch fd-surface-elevated px-5 py-3 text-sm font-medium"
          >
            Do 3 More
          </button>
        </div>
      </div>
    );
  }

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
    { rating: 'again', label: 'Again', colorVar: 'var(--status-danger)' },
    { rating: 'hard', label: 'Hard', colorVar: 'var(--status-caution)' },
    { rating: 'good', label: 'Good', colorVar: 'var(--focus)' },
    { rating: 'easy', label: 'Easy', colorVar: 'var(--status-positive)' },
  ];

  return (
    <div className="min-h-dvh pb-24">
      {/* Full-Width 2px Top Progress Hairline */}
      <div
        className="h-[2px] w-full overflow-hidden"
        style={{ backgroundColor: 'var(--border-subtle)' }}
      >
        <div
          className="h-full transition-all"
          style={{
            width: `${progressPct}%`,
            backgroundColor: 'var(--focus)',
          }}
        />
      </div>

      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Minimal Distraction-Free Session Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="fd-code fd-num text-xs"
            style={{ color: 'var(--muted)' }}
          >
            {String(index + 1).padStart(2, '0')} /{' '}
            {String(queue.length).padStart(2, '0')}
          </span>

          <div className="flex items-center gap-1">
            {currentCard.codeChallenge &&
              effectiveMode === 'desktop' &&
              phase === 'recall' && (
                <button
                  type="button"
                  onClick={() => setForceTapOverride((v) => !v)}
                  className="fd-btn-touch flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)]"
                  style={{ color: 'var(--muted)' }}
                >
                  {useDesktopCode ? (
                    <>
                      <Smartphone
                        className="size-3.5"
                        style={{ color: 'var(--focus)' }}
                      />
                      <span>
                        {currentCard.recall.kind === 'interview'
                          ? 'Interview Mode'
                          : 'Tap Mode'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Laptop
                        className="size-3.5"
                        style={{ color: 'var(--focus)' }}
                      />
                      <span>Code Mode</span>
                    </>
                  )}
                </button>
              )}

            <button
              type="button"
              onClick={handleNoveltySwap}
              title="Switch to a card from another track without losing streak"
              className="fd-btn-touch flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)]"
              style={{ color: 'var(--muted)' }}
            >
              <Shuffle
                className="size-3.5"
                style={{ color: 'var(--status-caution)' }}
              />
              <span>Switch Track</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              aria-label="End focus session"
              className="fd-btn-touch flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)]"
              style={{ color: 'var(--muted)' }}
            >
              <X className="size-3.5" />
              <span>End</span>
            </button>
          </div>
        </div>

        {toast && (
          <div
            className="border-l-2 py-1 pl-3 text-xs font-medium"
            style={{
              borderColor: 'var(--focus)',
              color: 'var(--focus)',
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
          <div className="fd-card fd-pop flex flex-col gap-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span
                  className="fd-code font-medium"
                  style={{ color: 'var(--focus)' }}
                >
                  {TRACK_CODES[currentCard.track]}
                </span>
                <span style={{ color: 'var(--faint)' }}>/</span>
                <span style={{ color: 'var(--muted)' }}>
                  {currentCard.domain}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setPeekNoteOpen((v) => !v)}
                className="fd-btn-touch flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)]"
                style={{ color: 'var(--muted)' }}
              >
                <BookOpen className="size-3.5" />
                <span>{peekNoteOpen ? 'Hide Note' : 'Peek 30s Note'}</span>
              </button>
            </div>

            <h2 className="fd-display text-2xl font-normal leading-snug">
              {currentCard.title}
            </h2>

            {peekNoteOpen && (
              <div
                className="border-l-2 py-1 pl-4 text-xs leading-relaxed"
                style={{ borderColor: 'var(--focus)' }}
              >
                <div className="font-medium" style={{ color: 'var(--focus)' }}>
                  TL;DR: {currentCard.microNote.tldr}
                </div>
                <div
                  className="mt-1 max-w-[58ch] text-pretty"
                  style={{ color: 'var(--muted)' }}
                >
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
              <div className="fd-rule flex flex-col gap-2.5 pt-4">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    disabled={hintLevel >= activeHints.length}
                    onClick={() => setHintLevel((h) => h + 1)}
                    className="fd-btn-touch fd-num flex items-center gap-1.5 text-xs font-medium disabled:opacity-40"
                    style={{ color: 'var(--focus)' }}
                  >
                    <HelpCircle className="size-3.5" />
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
                    style={{ borderColor: 'var(--focus)' }}
                  >
                    <strong style={{ color: 'var(--focus)' }}>
                      Hint {i + 1}:
                    </strong>{' '}
                    <span className="max-w-[58ch] text-pretty">{h}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Explanation + SRS Rating Bar */}
            {readyToRate && (
              <div className="fd-rule fd-pop flex flex-col gap-5 pt-5">
                <div
                  className="border-l-2 py-0.5 pl-3.5 text-xs leading-relaxed"
                  style={{ borderColor: 'var(--status-positive)' }}
                >
                  <span
                    className="font-medium"
                    style={{ color: 'var(--status-positive)' }}
                  >
                    Takeaway:{' '}
                  </span>
                  <span className="max-w-[58ch] text-pretty">
                    {useDesktopCode
                      ? `${currentCard.codeChallenge!.bigO}. ${currentCard.recall.explanation}`
                      : currentCard.recall.explanation}
                  </span>
                </div>

                <div>
                  <div
                    className="mb-2.5 flex items-center justify-between text-xs"
                    style={{ color: 'var(--muted)' }}
                  >
                    <span>How solid did that feel?</span>
                    <span className="flex items-center gap-1">
                      Next review <ArrowRight className="size-3" />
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
                          className="fd-btn-touch fd-surface-elevated flex flex-col items-center justify-center px-3 py-2 transition-colors hover:border-[var(--focus)]"
                        >
                          <span
                            className="text-sm font-medium"
                            style={{ color: btn.colorVar }}
                          >
                            {btn.label}
                          </span>
                          <span
                            className="fd-code fd-num text-[11px]"
                            style={{ color: 'var(--muted)' }}
                          >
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
    </div>
  );
}
