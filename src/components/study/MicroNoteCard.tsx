import { ArrowRight } from 'lucide-react';
import { getTrackColorVar, TRACK_META } from '../../data';
import type { StudyCard } from '../../types/study';

interface MicroNoteCardProps {
  card: StudyCard;
  onContinue: () => void;
  buttonLabel?: string;
}

export function MicroNoteCard({
  card,
  onContinue,
  buttonLabel = 'Got it — Test Me',
}: MicroNoteCardProps) {
  const meta = TRACK_META[card.track];
  const trackColor = getTrackColorVar(card.track);
  const { microNote } = card;

  return (
    <article className="fd-card fd-pop flex flex-col gap-5 p-6 sm:p-8">
      {/* Quiet Editorial Header */}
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
          <span style={{ color: 'var(--muted)' }}>{card.domain}</span>
        </div>
        <span className="fd-code text-[11px]" style={{ color: 'var(--muted)' }}>
          30s micro-note
        </span>
      </div>

      <h2 className="fd-display text-2xl font-semibold leading-snug sm:text-[26px]">
        {card.title}
      </h2>

      {/* Lead TL;DR with slim 2px rule (no full colored box) */}
      <div
        className="border-l-2 py-0.5 pl-4 text-base leading-relaxed"
        style={{ borderColor: trackColor }}
      >
        {microNote.tldr}
      </div>

      {/* Mental Model separated by subtle hairline */}
      <div className="fd-rule pt-4">
        <div
          className="text-[11px] font-bold uppercase tracking-wider"
          style={{ color: 'var(--accent-blue)' }}
        >
          Mental Model
        </div>
        <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
          {microNote.mentalModel}
        </p>
      </div>

      {/* Scannable Key Points */}
      <ul className="flex flex-col gap-2 text-sm">
        {microNote.keyPoints.map((pt, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: trackColor }}
            />
            <span className="leading-relaxed">{pt}</span>
          </li>
        ))}
      </ul>

      {/* Monospace Example Strip */}
      <div className="fd-surface-elevated px-3.5 py-2.5 text-xs leading-relaxed">
        <span
          className="mr-1.5 font-bold uppercase tracking-wider"
          style={{ color: 'var(--muted)' }}
        >
          Example:
        </span>
        <span className="fd-code">{microNote.example}</span>
      </div>

      {/* Subtle Warm Ochre Watch Out */}
      {microNote.watchOut && (
        <div
          className="border-l-2 py-0.5 pl-3.5 text-xs leading-relaxed"
          style={{
            borderColor: 'var(--accent-ochre)',
            color: 'var(--accent-ochre)',
          }}
        >
          <strong>Watch out:</strong> {microNote.watchOut}
        </div>
      )}

      <button
        type="button"
        onClick={onContinue}
        className="fd-btn-touch fd-cta mt-1 flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
      >
        <span>{buttonLabel}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </article>
  );
}
