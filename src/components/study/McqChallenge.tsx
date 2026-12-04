import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { RecallChallenge } from '../../types/study';

type McqSpec = Extract<RecallChallenge, { kind: 'mcq' }>;

interface McqChallengeProps {
  challenge: McqSpec;
  onAnswered: (isCorrect: boolean) => void;
  disabled?: boolean;
}

export function McqChallenge({
  challenge,
  onAnswered,
  disabled = false,
}: McqChallengeProps) {
  const [selectedOrigIdx, setSelectedOrigIdx] = useState<number | null>(null);

  const shuffledOptions = useMemo(() => {
    const items = challenge.options.map((text, origIdx) => ({ text, origIdx }));
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }, [challenge]);

  const handlePick = (origIdx: number) => {
    if (selectedOrigIdx !== null || disabled) return;
    setSelectedOrigIdx(origIdx);
    onAnswered(origIdx === challenge.correctIndex);
  };

  return (
    <div className="flex flex-col gap-3.5">
      <p className="max-w-[60ch] text-pretty text-base font-normal leading-relaxed">
        {challenge.prompt}
      </p>

      {challenge.codeSnippet && (
        <pre
          className="fd-code overflow-x-auto rounded-md p-3.5 text-xs"
          style={{
            backgroundColor: 'var(--code-bg)',
            color: 'var(--code-text)',
          }}
        >
          {challenge.codeSnippet}
        </pre>
      )}

      <div className="flex flex-col gap-2">
        {shuffledOptions.map((opt, displayIdx) => {
          const isPicked = selectedOrigIdx === opt.origIdx;
          const isCorrect = opt.origIdx === challenge.correctIndex;
          const revealed = selectedOrigIdx !== null;

          let borderColor = 'var(--border)';
          let bg = 'var(--surface-elevated)';
          if (revealed) {
            if (isCorrect) {
              borderColor = 'var(--status-positive)';
              bg = 'var(--surface)';
            } else if (isPicked) {
              borderColor = 'var(--status-danger)';
              bg = 'var(--surface)';
            }
          }

          return (
            <button
              key={opt.origIdx}
              type="button"
              disabled={revealed || disabled}
              onClick={() => handlePick(opt.origIdx)}
              className="fd-btn-touch flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-left text-sm transition-colors"
              style={{ borderColor, backgroundColor: bg }}
            >
              <div className="flex items-start gap-3">
                <span
                  className="fd-code mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-sm border text-xs font-medium"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--muted)',
                  }}
                >
                  {String.fromCharCode(65 + displayIdx)}
                </span>
                <span className="max-w-[54ch] text-pretty leading-snug">
                  {opt.text}
                </span>
              </div>

              {revealed && isCorrect && (
                <CheckCircle2
                  className="size-5 shrink-0"
                  style={{ color: 'var(--status-positive)' }}
                />
              )}
              {revealed && isPicked && !isCorrect && (
                <XCircle
                  className="size-5 shrink-0"
                  style={{ color: 'var(--status-danger)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
