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
    <div className="flex flex-col gap-3">
      <p className="text-base font-normal leading-relaxed">
        {challenge.prompt}
      </p>

      {challenge.codeSnippet && (
        <pre
          className="fd-code overflow-x-auto rounded-xl p-3 text-xs"
          style={{ backgroundColor: 'var(--code-bg)', color: '#EAE6DF' }}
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
              borderColor = 'var(--accent-sage)';
              bg = 'color-mix(in srgb, var(--accent-sage) 13%, var(--surface))';
            } else if (isPicked) {
              borderColor = 'var(--danger)';
              bg = 'color-mix(in srgb, var(--danger) 13%, var(--surface))';
            }
          }

          return (
            <button
              key={opt.origIdx}
              type="button"
              disabled={revealed || disabled}
              onClick={() => handlePick(opt.origIdx)}
              className="fd-btn-touch flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors"
              style={{ borderColor, backgroundColor: bg }}
            >
              <div className="flex items-start gap-3">
                <span
                  className="fd-code mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--surface)',
                    color: 'var(--muted)',
                  }}
                >
                  {String.fromCharCode(65 + displayIdx)}
                </span>
                <span className="leading-snug">{opt.text}</span>
              </div>

              {revealed && isCorrect && (
                <CheckCircle2
                  className="h-5 w-5 shrink-0"
                  style={{ color: 'var(--accent-sage)' }}
                />
              )}
              {revealed && isPicked && !isCorrect && (
                <XCircle
                  className="h-5 w-5 shrink-0"
                  style={{ color: 'var(--danger)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
