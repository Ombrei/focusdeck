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
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider">
            <span style={{ color: 'var(--focus)' }}>
              {challenge.frameworkLabel ?? 'Interview Drill'}
            </span>
            <span className="fd-num" style={{ color: 'var(--muted)' }}>
              · Target {challenge.targetSeconds}s
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {(timerRunning || elapsedSeconds > 0) && (
              <span
                className="fd-code fd-num rounded-sm px-2 py-0.5 text-xs"
                style={{
                  backgroundColor: 'var(--surface)',
                  color:
                    elapsedSeconds > challenge.targetSeconds
                      ? 'var(--status-caution)'
                      : 'var(--text)',
                }}
              >
                {formatSec(elapsedSeconds)} /{' '}
                {formatSec(challenge.targetSeconds)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="fd-btn-touch flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[var(--surface)]"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--muted)',
              }}
            >
              {timerRunning ? (
                <>
                  <Pause className="size-3" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="size-3" />
                  <span className="fd-num">
                    {elapsedSeconds > 0
                      ? 'Resume'
                      : `Start ${challenge.targetSeconds}s Timer`}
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
                className="fd-btn-touch flex min-w-[44px] items-center justify-center rounded-md p-1 transition-colors hover:bg-[var(--surface)]"
                style={{ color: 'var(--muted)' }}
              >
                <RotateCcw className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        <p className="max-w-[58ch] whitespace-pre-line text-pretty text-base font-medium leading-relaxed">
          {challenge.prompt}
        </p>

        <div
          className="flex items-center gap-1.5 text-xs"
          style={{ color: 'var(--muted)' }}
        >
          <Clock className="size-3.5 shrink-0" />
          <span className="max-w-[54ch] text-pretty">
            Answer out loud first, tap the key points you hit, then reveal the
            model answer.
          </span>
        </div>
      </div>

      {/* Tappable Self-Check Key Points Rubric */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span
            className="font-medium uppercase tracking-wider"
            style={{ color: 'var(--muted)' }}
          >
            Self-Check Key Points
          </span>
          <span
            className="fd-code fd-num"
            style={{ color: 'var(--status-positive)' }}
          >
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
                className="fd-btn-touch flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-colors sm:text-sm"
                style={{
                  borderColor: checked
                    ? 'var(--status-positive)'
                    : 'var(--border)',
                  backgroundColor: checked
                    ? 'var(--surface)'
                    : 'var(--surface-elevated)',
                  color: 'var(--text)',
                }}
              >
                {checked ? (
                  <CheckSquare
                    className="mt-0.5 size-4 shrink-0"
                    style={{ color: 'var(--status-positive)' }}
                  />
                ) : (
                  <Square
                    className="mt-0.5 size-4 shrink-0"
                    style={{ color: 'var(--muted)' }}
                  />
                )}
                <span className="max-w-[54ch] text-pretty">{pt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!revealed ? (
        <button
          type="button"
          onClick={handleReveal}
          className="fd-btn-touch fd-cta flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold"
        >
          <Eye className="size-4" />
          <span>Reveal Model Answer & Follow-Ups</span>
        </button>
      ) : (
        <div className="fd-pop flex flex-col gap-4">
          {/* Model Answer */}
          <div
            className="border-l-2 py-1 pl-4"
            style={{ borderColor: 'var(--status-positive)' }}
          >
            <div
              className="fd-num mb-1 text-[11px] font-medium uppercase tracking-wider"
              style={{ color: 'var(--status-positive)' }}
            >
              Model Answer ({challenge.targetSeconds}s)
            </div>
            <p className="max-w-[58ch] whitespace-pre-line text-pretty text-sm leading-relaxed">
              {challenge.modelAnswer}
            </p>
          </div>

          {/* Likely Follow-Up Grill Questions */}
          {challenge.followUps.length > 0 && (
            <div className="fd-surface-elevated flex flex-col gap-2.5 p-4">
              <div
                className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider"
                style={{ color: 'var(--focus)' }}
              >
                <MessageSquare className="size-3.5" />
                <span>Likely Follow-Up Grill Questions</span>
              </div>
              <div className="flex flex-col gap-2.5">
                {challenge.followUps.map((fu, i) => (
                  <div
                    key={i}
                    className="border-l-2 pl-3 text-xs leading-relaxed"
                    style={{ borderColor: 'var(--focus)' }}
                  >
                    <div className="font-medium">“{fu.question}”</div>
                    <div
                      className="mt-0.5 max-w-[56ch] text-pretty"
                      style={{ color: 'var(--muted)' }}
                    >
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
