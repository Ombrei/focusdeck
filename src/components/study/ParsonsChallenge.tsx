import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, RotateCcw, X } from 'lucide-react';
import type { RecallChallenge } from '../../types/study';

type ParsonsSpec = Extract<RecallChallenge, { kind: 'parsons' }>;

interface ParsonsChallengeProps {
  challenge: ParsonsSpec;
  onAnswered: (isCorrect: boolean) => void;
}

export function ParsonsChallenge({
  challenge,
  onAnswered,
}: ParsonsChallengeProps) {
  const allPoolBlocks = useMemo(() => {
    const combined = [
      ...challenge.blocks.map((text, idx) => ({
        id: `b-${idx}`,
        text,
        isDistractor: false,
      })),
      ...(challenge.distractorBlocks ?? []).map((text, idx) => ({
        id: `d-${idx}`,
        text,
        isDistractor: true,
      })),
    ];
    for (let i = combined.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [combined[i], combined[j]] = [combined[j], combined[i]];
    }
    return combined;
  }, [challenge]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [checked, setChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const selectedBlocks = selectedIds
    .map((id) => allPoolBlocks.find((b) => b.id === id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  const remainingBlocks = allPoolBlocks.filter(
    (b) => !selectedIds.includes(b.id),
  );

  const toggleSelect = (id: string) => {
    if (checked === 'correct') return;
    setChecked('idle');
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= selectedIds.length) return;
    setChecked('idle');
    setSelectedIds((prev) => {
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleCheck = () => {
    const chosenTexts = selectedBlocks.map((b) => b.text);
    const isExactMatch =
      chosenTexts.length === challenge.blocks.length &&
      chosenTexts.every((t, idx) => t === challenge.blocks[idx]);

    setChecked(isExactMatch ? 'correct' : 'wrong');
    if (isExactMatch) {
      onAnswered(true);
    }
  };

  const handleShowSolution = () => {
    const orderedIds = challenge.blocks
      .map(
        (text) =>
          allPoolBlocks.find((b) => b.text === text && !b.isDistractor)?.id,
      )
      .filter((id): id is string => Boolean(id));
    setSelectedIds(orderedIds);
    setChecked('correct');
    onAnswered(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <p className="max-w-[54ch] text-pretty text-base leading-snug">
          {challenge.prompt}
        </p>
        <span
          className="fd-code shrink-0 text-[11px]"
          style={{ color: 'var(--muted)' }}
        >
          tap to order
        </span>
      </div>

      {/* Selected Sequence */}
      <div
        className="flex flex-col gap-1.5 rounded-md border border-dashed p-3"
        style={{ borderColor: 'var(--border)' }}
      >
        <div
          className="mb-1 flex items-center justify-between text-xs"
          style={{ color: 'var(--muted)' }}
        >
          <span className="fd-num">
            Your sequence ({selectedBlocks.length}/{challenge.blocks.length}{' '}
            needed)
          </span>
          {selectedIds.length > 0 && checked !== 'correct' && (
            <button
              type="button"
              onClick={() => {
                setSelectedIds([]);
                setChecked('idle');
              }}
              className="flex items-center gap-1 hover:underline"
            >
              <RotateCcw className="size-3" />
              Clear
            </button>
          )}
        </div>

        {selectedBlocks.length === 0 ? (
          <div
            className="py-4 text-center text-xs"
            style={{ color: 'var(--muted)' }}
          >
            Tap steps below in the right order
          </div>
        ) : (
          selectedBlocks.map((block, idx) => (
            <div
              key={block.id}
              className="fd-surface-elevated flex items-center justify-between gap-2 px-3 py-2 text-xs sm:text-sm"
            >
              <button
                type="button"
                onClick={() => toggleSelect(block.id)}
                className="flex flex-1 items-start gap-2 text-left"
              >
                <span
                  className="fd-code fd-num mt-0.5 font-medium"
                  style={{ color: 'var(--focus)' }}
                >
                  {idx + 1}.
                </span>
                <span className="fd-code leading-snug">{block.text}</span>
              </button>
              {checked !== 'correct' && (
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveBlock(idx, -1)}
                    className="rounded-md p-1.5 disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === selectedBlocks.length - 1}
                    onClick={() => moveBlock(idx, 1)}
                    className="rounded-md p-1.5 disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSelect(block.id)}
                    className="rounded-md p-1.5"
                    style={{ color: 'var(--status-danger)' }}
                    aria-label="Remove step"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Remaining Pool */}
      {remainingBlocks.length > 0 && checked !== 'correct' && (
        <div className="flex flex-col gap-1.5">
          <div className="text-xs font-medium" style={{ color: 'var(--muted)' }}>
            Available blocks
          </div>
          {remainingBlocks.map((block) => (
            <button
              key={block.id}
              type="button"
              onClick={() => toggleSelect(block.id)}
              className="fd-btn-touch fd-card px-3.5 py-2.5 text-left text-xs transition-colors hover:border-[var(--focus)] sm:text-sm"
            >
              <span className="fd-code leading-snug">{block.text}</span>
            </button>
          ))}
        </div>
      )}

      {checked === 'wrong' && (
        <div
          className="border-l-2 py-0.5 pl-3 text-xs"
          style={{
            borderColor: 'var(--status-caution)',
            color: 'var(--status-caution)',
          }}
        >
          Not quite in order yet (watch out for any distractor block). Adjust or
          tap Reveal Order.
        </div>
      )}

      {checked !== 'correct' && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={selectedBlocks.length === 0}
            onClick={handleCheck}
            className="fd-btn-touch fd-cta flex flex-1 items-center justify-center gap-1.5 rounded-md px-4 py-2.5 text-sm font-semibold disabled:opacity-40"
          >
            <Check className="size-4" />
            <span>Check Order</span>
          </button>
          {checked === 'wrong' && (
            <button
              type="button"
              onClick={handleShowSolution}
              className="fd-btn-touch fd-surface-elevated px-4 py-2.5 text-xs font-medium"
            >
              Reveal Order
            </button>
          )}
        </div>
      )}
    </div>
  );
}
