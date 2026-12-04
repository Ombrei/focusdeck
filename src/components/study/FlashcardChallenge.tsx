import { useState } from 'react';
import { Eye } from 'lucide-react';
import type { RecallChallenge } from '../../types/study';

type FlashcardSpec = Extract<RecallChallenge, { kind: 'flashcard' }>;

interface FlashcardChallengeProps {
  challenge: FlashcardSpec;
  onRevealed: () => void;
}

export function FlashcardChallenge({
  challenge,
  onRevealed,
}: FlashcardChallengeProps) {
  const [revealed, setRevealed] = useState(false);

  const handleReveal = () => {
    if (revealed) return;
    setRevealed(true);
    onRevealed();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="fd-surface-elevated p-4">
        <div
          className="mb-1 text-[11px] font-medium uppercase tracking-wider"
          style={{ color: 'var(--muted)' }}
        >
          Active Recall
        </div>
        <p className="max-w-[58ch] whitespace-pre-line text-pretty text-base leading-relaxed">
          {challenge.prompt}
        </p>
      </div>

      {!revealed ? (
        <button
          type="button"
          onClick={handleReveal}
          className="fd-btn-touch fd-cta flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold"
        >
          <Eye className="size-4" />
          <span>Reveal Answer</span>
        </button>
      ) : (
        <div
          className="fd-pop border-l-2 py-1 pl-4"
          style={{ borderColor: 'var(--status-positive)' }}
        >
          <div
            className="mb-1 text-[11px] font-medium uppercase tracking-wider"
            style={{ color: 'var(--status-positive)' }}
          >
            Answer
          </div>
          <p className="max-w-[58ch] whitespace-pre-line text-pretty text-sm font-medium leading-relaxed">
            {challenge.answer}
          </p>
        </div>
      )}
    </div>
  );
}
