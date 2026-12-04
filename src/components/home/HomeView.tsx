import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getTrackColorVar, TRACK_META } from '../../data';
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

const ENERGY_OPTIONS: {
  level: EnergyLevel;
  note: string;
}[] = [
  {
    level: 'low',
    note: 'Gentle start with lighter concepts & due reviews — zero pressure.',
  },
  {
    level: 'steady',
    note: 'Balanced 30s micro-notes paired with active recall & coding.',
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
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* LEFT COLUMN (7 cols): The Active Focus Desk */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Quiet Eyebrow */}
          <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--muted)' }}>
            <span className="fd-code">
              {effectiveMode === 'mobile'
                ? 'iOS Tap Mode · Zero-typing & interview drills'
                : 'Desktop Mode · Live JS/Python & interview drills'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="fd-code">{allCards.length} cards ready</span>
          </div>

          {/* Editorial Headline — upright, zero single-word italics */}
          <div className="flex flex-col gap-2">
            <h1 className="fd-display text-3xl font-semibold leading-tight sm:text-4xl">
              Pick a pace that fits right now.
            </h1>
            <p className="max-w-xl text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
              Every sprint has a clear finish line. Start with one small block,
              switch tracks if boredom hits, and stop without guilt.
            </p>
          </div>

          {/* Quiet Track Strip */}
          <div className="flex flex-col gap-2">
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--muted)' }}
            >
              Study Track
            </span>
            <div className="flex flex-wrap gap-2">
              {tracks.map((t) => {
                const active = selectedTrack === t;
                const label =
                  t === 'all' ? 'All Mixed' : TRACK_META[t].shortLabel;
                const dotColor =
                  t === 'all' ? 'var(--text)' : getTrackColorVar(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onSelectTrack(t)}
                    className="fd-btn-touch flex items-center gap-2 rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors"
                    style={{
                      borderColor: active
                        ? dotColor
                        : 'var(--border)',
                      backgroundColor: active
                        ? 'var(--surface-elevated)'
                        : 'transparent',
                      color: active ? 'var(--text)' : 'var(--muted)',
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: dotColor }}
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unified Single-CTA Sprint Launcher */}
          <section className="fd-card flex flex-col gap-5 p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--muted)' }}
              >
                Current Energy
              </span>
              <span className="fd-code text-xs" style={{ color: 'var(--muted)' }}>
                {activePreset.cap} cards · ~{activePreset.minutes} min
              </span>
            </div>

            {/* Tactile 3-Stop Energy Dial */}
            <div
              className="grid grid-cols-3 gap-1.5 rounded-xl p-1"
              style={{
                backgroundColor: 'var(--bg)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {ENERGY_OPTIONS.map((opt) => {
                const preset = ENERGY_PRESETS[opt.level];
                const isSelected = energy === opt.level;
                return (
                  <button
                    key={opt.level}
                    type="button"
                    onClick={() => setEnergy(opt.level)}
                    className="fd-btn-touch flex flex-col items-center justify-center rounded-lg px-2 py-2 text-center transition-colors"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--surface-elevated)'
                        : 'transparent',
                      border: isSelected
                        ? '1px solid var(--border)'
                        : '1px solid transparent',
                      color: isSelected ? 'var(--text)' : 'var(--muted)',
                    }}
                  >
                    <span className="text-xs font-bold sm:text-sm">
                      {preset.label}
                    </span>
                    <span className="fd-code text-[11px] opacity-80">
                      {preset.minutes}m · {preset.cap}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              {activeEnergyMeta.note}
            </p>

            {/* Single Terracotta Jumpstart CTA */}
            <button
              type="button"
              onClick={() => onStartSession(energy)}
              className="fd-btn-touch fd-cta flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold sm:text-base"
            >
              <span>Start {activePreset.cap}-Card Sprint</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </section>
        </div>

        {/* RIGHT COLUMN (5 cols): The Quiet Ledger Rail */}
        <aside className="flex flex-col gap-6 lg:col-span-5 lg:border-l lg:pl-8" style={{ borderColor: 'var(--border-subtle)' }}>
          {/* Overdue Backlog Auto-Trim Notice */}
          {overdueCount > 10 && (
            <div
              className="border-l-2 py-1 pl-4"
              style={{ borderColor: 'var(--accent-ochre)' }}
            >
              <div className="text-sm font-bold">
                {overdueCount} reviews queued
              </div>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                Spread the backlog gently over the next 5 days so today stays
                manageable.
              </p>
              <button
                type="button"
                onClick={onTrimOverdue}
                className="fd-btn-touch mt-2 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors hover:bg-white/5"
                style={{
                  borderColor: 'var(--accent-ochre)',
                  color: 'var(--accent-ochre)',
                }}
              >
                Lighten the Load
              </button>
            </div>
          )}

          {/* Editorial Momentum Ledger (no icon squares) */}
          <div className="flex flex-col gap-2">
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--muted)' }}
            >
              Momentum
            </span>
            <div className="flex items-baseline gap-2.5">
              <span className="fd-display text-4xl font-semibold">
                {momentum.streakCount}
              </span>
              <span className="text-sm" style={{ color: 'var(--muted)' }}>
                day forgiving streak
              </span>
            </div>
            <div className="fd-rule flex flex-wrap items-center gap-x-4 gap-y-1 pt-2.5 text-xs" style={{ color: 'var(--muted)' }}>
              <span>
                <strong style={{ color: 'var(--accent-blue)' }}>
                  {momentum.streakFreezes}
                </strong>{' '}
                freeze shield{momentum.streakFreezes === 1 ? '' : 's'}
              </span>
              <span>·</span>
              <span>
                <strong style={{ color: 'var(--text)' }}>
                  {momentum.cardsReviewedToday}
                </strong>{' '}
                done today
              </span>
              <span>·</span>
              <span className="fd-code">{momentum.xp} XP</span>
            </div>
          </div>

          {/* Vertical Curriculum Index (replaces uniform 3-card row) */}
          <div className="fd-rule flex flex-col gap-3 pt-5">
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--muted)' }}
              >
                Curriculum Ledger
              </span>
              <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
                Tap a track to filter
              </span>
            </div>

            <div className="flex flex-col divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {trackBreakdown.map((tid) => {
                const meta = TRACK_META[tid];
                const colorVar = getTrackColorVar(tid);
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
                    onClick={() =>
                      onSelectTrack(isSelected ? 'all' : tid)
                    }
                    className="flex flex-col gap-1.5 py-3 text-left transition-opacity hover:opacity-90"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: colorVar }}
                        />
                        <span className="text-sm font-bold">
                          {meta.label}
                        </span>
                      </div>
                      <span className="fd-code text-xs" style={{ color: 'var(--muted)' }}>
                        {learned}/{cards.length}
                      </span>
                    </div>
                    <p className="pl-4 text-xs leading-snug" style={{ color: 'var(--muted)' }}>
                      {meta.description}
                    </p>
                    <div className="ml-4 mt-0.5 h-[3px] w-auto overflow-hidden rounded-full bg-black/20">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: colorVar,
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
