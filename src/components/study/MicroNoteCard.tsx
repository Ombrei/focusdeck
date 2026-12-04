import { ArrowRight } from 'lucide-react';
import type { StudyCard, TrackId } from '../../types/study';

interface MicroNoteCardProps {
  card: StudyCard;
  onContinue: () => void;
  buttonLabel?: string;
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

export function MicroNoteCard({
  card,
  onContinue,
  buttonLabel = 'Got it — Test Me',
}: MicroNoteCardProps) {
  const { microNote } = card;

  return (
    <article className="fd-card fd-pop flex flex-col gap-5 p-6 sm:p-8">
      {/* Quiet Editorial Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="fd-code font-medium" style={{ color: 'var(--focus)' }}>
            {TRACK_CODES[card.track]}
          </span>
          <span style={{ color: 'var(--faint)' }}>/</span>
          <span style={{ color: 'var(--muted)' }}>{card.domain}</span>
        </div>
        <span className="fd-code text-[11px]" style={{ color: 'var(--faint)' }}>
          30s micro-note
        </span>
      </div>

      <h2 className="fd-display text-2xl font-normal leading-snug sm:text-[26px]">
        {card.title}
      </h2>

      {/* Lead TL;DR with slim 2px focus rule */}
      <div
        className="max-w-[58ch] border-l-2 py-0.5 pl-4 text-pretty text-base leading-relaxed"
        style={{ borderColor: 'var(--focus)' }}
      >
        {microNote.tldr}
      </div>

      {/* Mental Model separated by subtle hairline */}
      <div className="fd-rule pt-4">
        <div
          className="text-[11px] font-medium uppercase tracking-wider"
          style={{ color: 'var(--focus)' }}
        >
          Mental Model
        </div>
        <p
          className="mt-1.5 max-w-[58ch] text-pretty text-sm leading-relaxed"
          style={{ color: 'var(--text)' }}
        >
          {microNote.mentalModel}
        </p>
      </div>

      {/* Scannable Key Points */}
      <ul className="flex flex-col gap-2 text-sm">
        {microNote.keyPoints.map((pt, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="fd-code mt-0.5 text-xs"
              style={{ color: 'var(--focus)' }}
            >
              —
            </span>
            <span className="max-w-[56ch] text-pretty leading-relaxed">
              {pt}
            </span>
          </li>
        ))}
      </ul>

      {/* Monospace Example Strip */}
      <div className="fd-surface-elevated px-3.5 py-2.5 text-xs leading-relaxed">
        <span
          className="mr-1.5 font-medium uppercase tracking-wider"
          style={{ color: 'var(--muted)' }}
        >
          Example:
        </span>
        <span className="fd-code">{microNote.example}</span>
      </div>

      {/* Subtle Caution Watch Out */}
      {microNote.watchOut && (
        <div
          className="max-w-[58ch] border-l-2 py-0.5 pl-3.5 text-pretty text-xs leading-relaxed"
          style={{
            borderColor: 'var(--status-caution)',
            color: 'var(--status-caution)',
          }}
        >
          <strong>Watch out:</strong> {microNote.watchOut}
        </div>
      )}

      <button
        type="button"
        onClick={onContinue}
        className="fd-btn-touch fd-cta mt-1 flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold"
      >
        <span>{buttonLabel}</span>
        <ArrowRight className="size-4" />
      </button>
    </article>
  );
}
