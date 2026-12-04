import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TRACK_META } from '../../data';
import { ENERGY_PRESETS, getOverdueCards } from '../../lib/srs';
import type {
  CardProgress,
  EffectiveDeviceMode,
  EnergyLevel,
  MomentumState,
  StudyCard,
  TrackId,
} from '../../types/study';

interface HomeViewProps {
  allCards: StudyCard[];
  progress: Record<string, CardProgress>;
  momentum: MomentumState;
  selectedTrack: TrackId | 'all';
  onSelectTrack: (track: TrackId | 'all') => void;
  effectiveMode: EffectiveDeviceMode;
  onStartSession: (energy: EnergyLevel) => void;
  onTrimOverdue: () => void;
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

const ENERGY_OPTIONS: {
  level: EnergyLevel;
  note: string;
}[] = [
  {
    level: 'low',
    note: 'Gentle start with lighter concepts and due reviews — zero pressure.',
  },
  {
    level: 'steady',
    note: 'Balanced 30s micro-notes paired with active recall and coding.',
  },
  {
    level: 'hyperfocus',
    note: 'Longer multi-concept sprint when you feel locked in.',
  },
];

export function HomeView({
  allCards,
  progress,
  momentum,
  selectedTrack,
  onSelectTrack,
  effectiveMode,
  onStartSession,
  onTrimOverdue,
}: HomeViewProps) {
  const [energy, setEnergy] = useState<EnergyLevel>('steady');

  const overdueCount = getOverdueCards(allCards, progress).length;
  const hasCustom = allCards.some((c) => c.track === 'custom');

  const tracks: (TrackId | 'all')[] = hasCustom
    ? ['all', 'resume', 'fullstack', 'interview', 'dsa', 'github', 'cybersec', 'custom']
    : ['all', 'resume', 'fullstack', 'interview', 'dsa', 'github', 'cybersec'];

  const trackBreakdown: TrackId[] = hasCustom
    ? ['resume', 'fullstack', 'interview', 'dsa', 'github', 'cybersec', 'custom']
    : ['resume', 'fullstack', 'interview', 'dsa', 'github', 'cybersec'];

  const activePreset = ENERGY_PRESETS[energy];
  const activeEnergyMeta = ENERGY_OPTIONS.find((e) => e.level === energy)!;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-8 sm:py-14">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* LEFT COLUMN (8 cols): Open Asymmetric Focus Desk */}
        <div className="flex flex-col gap-9 lg:col-span-8">
          {/* Quiet Mono Status */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="fd-code" style={{ color: 'var(--focus)' }}>
              {effectiveMode === 'mobile' ? 'IOS TAP' : 'DESKTOP CODE'}
            </span>
            <span aria-hidden="true" style={{ color: 'var(--faint)' }}>
              /
            </span>
            <span className="fd-code fd-num" style={{ color: 'var(--muted)' }}>
              {allCards.length} cards ready
            </span>
          </div>

          {/* Editorial Headline */}
          <div className="flex flex-col gap-3">
            <h1 className="fd-display text-4xl font-normal leading-[1.1] sm:text-5xl">
              Pick a pace that fits right now.
            </h1>
            <p
              className="max-w-[52ch] text-pretty text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--muted)' }}
            >
              Every sprint has a clear finish line. Start with one small block,
              switch tracks if boredom hits, and stop without guilt.
            </p>
          </div>

          {/* Track Index Strip */}
          <div className="fd-rule flex flex-col gap-3 pt-6">
            <div className="flex items-baseline justify-between">
              <span
                className="text-xs font-medium uppercase tracking-wider"
                style={{ color: 'var(--muted)' }}
              >
                Study Track
              </span>
              <span
                className="fd-code text-[11px]"
                style={{ color: 'var(--faint)' }}
              >
                {selectedTrack === 'all'
                  ? 'All tracks mixed'
                  : TRACK_META[selectedTrack].label}
              </span>
            </div>

            <div className="flex flex-wrap gap-x-2 gap-y-2">
              {tracks.map((t) => {
                const active = selectedTrack === t;
                const label = t === 'all' ? 'All Mixed' : TRACK_META[t].shortLabel;
                const count =
                  t === 'all'
                    ? allCards.length
                    : allCards.filter((c) => c.track === t).length;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onSelectTrack(t)}
                    aria-pressed={active}
                    className="fd-btn-touch flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm"
                    style={{
                      borderColor: active
                        ? 'var(--focus)'
                        : 'var(--border-subtle)',
                      backgroundColor: active
                        ? 'var(--surface-elevated)'
                        : 'transparent',
                      color: active ? 'var(--text)' : 'var(--muted)',
                    }}
                  >
                    <span>{label}</span>
                    <span
                      className="fd-code fd-num text-[11px]"
                      style={{
                        color: active ? 'var(--focus)' : 'var(--faint)',
                      }}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pace & Single-CTA Launch Console */}
          <section
            aria-label="Sprint pace selector"
            className="fd-rule flex flex-col gap-5 pt-7"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span
                className="text-xs font-medium uppercase tracking-wider"
                style={{ color: 'var(--muted)' }}
              >
                Current Pace
              </span>
              <span
                className="fd-code fd-num text-xs"
                style={{ color: 'var(--muted)' }}
              >
                {activePreset.cap} cards · ~{activePreset.minutes} min
              </span>
            </div>

            {/* 3-Stop Pace Selector */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {ENERGY_OPTIONS.map((opt) => {
                const preset = ENERGY_PRESETS[opt.level];
                const isSelected = energy === opt.level;
                return (
                  <button
                    key={opt.level}
                    type="button"
                    onClick={() => setEnergy(opt.level)}
                    aria-pressed={isSelected}
                    className="fd-btn-touch flex items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors sm:flex-col sm:items-start sm:gap-1"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--surface)'
                        : 'transparent',
                      borderColor: isSelected
                        ? 'var(--border)'
                        : 'var(--border-subtle)',
                      borderLeftWidth: isSelected ? '3px' : '1px',
                      borderLeftColor: isSelected
                        ? 'var(--focus)'
                        : 'var(--border-subtle)',
                      color: isSelected ? 'var(--text)' : 'var(--muted)',
                    }}
                  >
                    <span className="text-sm font-medium">{preset.label}</span>
                    <span
                      className="fd-code fd-num text-[11px]"
                      style={{
                        color: isSelected ? 'var(--focus)' : 'var(--faint)',
                      }}
                    >
                      {preset.minutes}m · {preset.cap} cards
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col items-start justify-between gap-4 pt-1 sm:flex-row sm:items-center">
              <p
                className="max-w-[46ch] text-pretty text-sm leading-relaxed"
                style={{ color: 'var(--muted)' }}
              >
                {activeEnergyMeta.note}
              </p>

              <button
                type="button"
                onClick={() => onStartSession(energy)}
                className="fd-btn-touch fd-cta flex w-full shrink-0 items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-semibold sm:w-auto"
              >
                <span className="fd-num">
                  Start {activePreset.cap}-Card Sprint
                </span>
                <ArrowRight className="size-4" />
              </button>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (4 cols): Quiet Margin Ledger */}
        <aside
          className="flex flex-col gap-8 lg:col-span-4 lg:border-l lg:pl-10"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {/* Overdue Backlog Auto-Trim Notice */}
          {overdueCount > 10 && (
            <div
              className="border-l-2 py-1 pl-4"
              style={{ borderColor: 'var(--status-caution)' }}
            >
              <div className="fd-num text-sm font-medium">
                {overdueCount} reviews queued
              </div>
              <p
                className="mt-1 text-pretty text-xs leading-relaxed"
                style={{ color: 'var(--muted)' }}
              >
                Spread the backlog gently over the next 5 days so today stays
                manageable.
              </p>
              <button
                type="button"
                onClick={onTrimOverdue}
                className="fd-btn-touch mt-2.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)]"
                style={{
                  borderColor: 'var(--status-caution)',
                  color: 'var(--status-caution)',
                }}
              >
                Lighten the Load
              </button>
            </div>
          )}

          {/* Editorial Momentum Ledger */}
          <div className="flex flex-col gap-2">
            <span
              className="text-xs font-medium uppercase tracking-wider"
              style={{ color: 'var(--muted)' }}
            >
              Momentum
            </span>
            <div className="flex items-baseline gap-3">
              <span className="fd-display fd-num text-5xl font-normal sm:text-6xl">
                {momentum.streakCount}
              </span>
              <span className="text-sm" style={{ color: 'var(--muted)' }}>
                day forgiving streak
              </span>
            </div>
            <div
              className="fd-rule fd-num flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 text-xs"
              style={{ color: 'var(--muted)' }}
            >
              <span>
                <strong style={{ color: 'var(--focus)' }}>
                  {momentum.streakFreezes}
                </strong>{' '}
                freeze shield{momentum.streakFreezes === 1 ? '' : 's'}
              </span>
              <span style={{ color: 'var(--faint)' }}>·</span>
              <span>
                <strong style={{ color: 'var(--text)' }}>
                  {momentum.cardsReviewedToday}
                </strong>{' '}
                done today
              </span>
              <span style={{ color: 'var(--faint)' }}>·</span>
              <span className="fd-code">{momentum.xp} XP</span>
            </div>
          </div>

          {/* Vertical Curriculum Ledger */}
          <div className="fd-rule flex flex-col gap-3 pt-6">
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-medium uppercase tracking-wider"
                style={{ color: 'var(--muted)' }}
              >
                Curriculum Ledger
              </span>
              <span
                className="fd-code text-[11px]"
                style={{ color: 'var(--faint)' }}
              >
                filter
              </span>
            </div>

            <div
              className="flex flex-col divide-y"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {trackBreakdown.map((tid) => {
                const meta = TRACK_META[tid];
                const cards = allCards.filter((c) => c.track === tid);
                const learned = cards.filter(
                  (c) => (progress[c.id]?.repetitions ?? 0) > 0,
                ).length;
                const pct = cards.length
                  ? Math.round((learned / cards.length) * 100)
                  : 0;
                const isSelected = selectedTrack === tid;

                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => onSelectTrack(isSelected ? 'all' : tid)}
                    aria-pressed={isSelected}
                    className="flex flex-col gap-1.5 py-3 text-left transition-colors hover:opacity-90"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="fd-code text-[10px] font-medium"
                          style={{
                            color: isSelected
                              ? 'var(--focus)'
                              : 'var(--faint)',
                          }}
                        >
                          {TRACK_CODES[tid]}
                        </span>
                        <span
                          className="text-sm font-medium"
                          style={{
                            color: isSelected ? 'var(--text)' : 'var(--muted)',
                          }}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <span
                        className="fd-code fd-num text-xs"
                        style={{
                          color: isSelected ? 'var(--focus)' : 'var(--muted)',
                        }}
                      >
                        {learned}/{cards.length}
                      </span>
                    </div>

                    {isSelected && (
                      <p
                        className="pl-8 text-pretty text-xs leading-snug"
                        style={{ color: 'var(--muted)' }}
                      >
                        {meta.description}
                      </p>
                    )}

                    <div
                      className="ml-8 mt-0.5 h-[2px] w-auto overflow-hidden"
                      style={{ backgroundColor: 'var(--border-subtle)' }}
                    >
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: isSelected
                            ? 'var(--focus)'
                            : 'var(--muted)',
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
