import { useEffect, useState } from 'react';
import {
  CheckSquare,
  Clock,
  Eye,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import type { RecallChallenge } from '../../types/study';

type InterviewSpec = Extract<RecallChallenge, { kind: 'interview' }>;

interface InterviewDrillChallengeProps {
  challenge: InterviewSpec;
  onCompleted: () => void;
}

export function InterviewDrillChallenge({
  challenge,
  onCompleted,
}: InterviewDrillChallengeProps) {
  const [checkedIndices, setCheckedIndices] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const togglePoint = (idx: number) => {
    setCheckedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleReveal = () => {
    setTimerRunning(false);
    if (!revealed) {
      setRevealed(true);
      onCompleted();
    }
  };

  const formatSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Question Box + Optional Gentle Pace Timer */}
      <div className="fd-surface-elevated flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
            <span style={{ color: 'var(--accent-lavender)' }}>
              {challenge.frameworkLabel ?? 'Interview Drill'}
            </span>
            <span style={{ color: 'var(--muted)' }}>
              · Target {challenge.targetSeconds}s
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {(timerRunning || elapsedSeconds > 0) && (
              <span
                className="fd-code rounded-md px-2 py-0.5 text-xs"
                style={{
                  backgroundColor: 'var(--surface)',
                  color:
                    elapsedSeconds > challenge.targetSeconds
                      ? 'var(--accent-ochre)'
                      : 'var(--text)',
                }}
              >
                {formatSec(elapsedSeconds)} / {formatSec(challenge.targetSeconds)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-white/5"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--muted)',
              }}
            >
              {timerRunning ? (
                <>
                  <Pause className="h-3 w-3" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" />
                  <span>
                    {elapsedSeconds > 0
                      ? 'Resume'
                      : `Start ${challenge.targetSeconds}s Pace Timer`}
                  </span>
                </>
              )}
            </button>
            {elapsedSeconds > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSeconds(0);
                }}
                aria-label="Reset pace timer"
                className="rounded-lg p-1 hover:bg-white/5"
                style={{ color: 'var(--muted)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <p className="whitespace-pre-line text-base font-medium leading-relaxed">
          {challenge.prompt}
        </p>

        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--muted)' }}>
          <Clock className="h-3.5 w-3.5" />
          <span>
            Answer out loud first, tap the key points you hit, then reveal the model
            answer.
          </span>
        </div>
      </div>

      {/* Tappable Self-Check Key Points Rubric */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span
            className="font-bold uppercase tracking-wider"
            style={{ color: 'var(--muted)' }}
          >
            Self-Check Key Points
          </span>
          <span className="fd-code" style={{ color: 'var(--accent-sage)' }}>
            {checkedIndices.size}/{challenge.rubricPoints.length} hit
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          {challenge.rubricPoints.map((pt, idx) => {
            const checked = checkedIndices.has(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => togglePoint(idx)}
                className="fd-btn-touch flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-colors sm:text-sm"
                style={{
                  borderColor: checked ? 'var(--accent-sage)' : 'var(--border)',
                  backgroundColor: checked
                    ? 'color-mix(in srgb, var(--accent-sage) 12%, var(--surface))'
                    : 'var(--surface-elevated)',
                  color: 'var(--text)',
                }}
              >
                {checked ? (
                  <CheckSquare
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: 'var(--accent-sage)' }}
                  />
                ) : (
                  <Square
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: 'var(--muted)' }}
                  />
                )}
                <span>{pt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!revealed ? (
        <button
          type="button"
          onClick={handleReveal}
          className="fd-btn-touch fd-cta flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold"
        >
          <Eye className="h-4 w-4" />
          <span>Reveal Model Answer & Follow-Ups</span>
        </button>
      ) : (
        <div className="fd-pop flex flex-col gap-4">
          {/* Model Answer */}
          <div
            className="border-l-2 py-1 pl-4"
            style={{ borderColor: 'var(--accent-sage)' }}
          >
            <div
              className="mb-1 text-[11px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--accent-sage)' }}
            >
              Model Answer ({challenge.targetSeconds}s)
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed">
              {challenge.modelAnswer}
            </p>
          </div>

          {/* Likely Follow-Up Grill Questions */}
          {challenge.followUps.length > 0 && (
            <div className="fd-surface-elevated flex flex-col gap-2.5 p-4">
              <div
                className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--accent-lavender)' }}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Likely Follow-Up Grill Questions</span>
              </div>
              <div className="flex flex-col gap-2.5">
                {challenge.followUps.map((fu, i) => (
                  <div
                    key={i}
                    className="border-l-2 pl-3 text-xs leading-relaxed"
                    style={{ borderColor: 'var(--accent-lavender)' }}
                  >
                    <div className="font-bold">“{fu.question}”</div>
                    <div className="mt-0.5" style={{ color: 'var(--muted)' }}>
                      <strong style={{ color: 'var(--text)' }}>Defense:</strong>{' '}
                      {fu.tip}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
