import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  Wallet,
} from 'lucide-react';
import {
  PAID_INTERNSHIP_TARGETS,
  TRACK_META,
  getTargetCards,
} from '../../data';
import type {
  ApplicationStatus,
  CardProgress,
  PaidInternshipTarget,
  StudyCard,
  TargetApplicationState,
} from '../../types/study';

interface PaidTargetsViewProps {
  allCards: StudyCard[];
  progress: Record<string, CardProgress>;
  targetApplications: Record<string, TargetApplicationState>;
  onUpdateStatus: (targetId: string, status: ApplicationStatus) => void;
  onStartTargetSprint: (target: PaidInternshipTarget) => void;
}

type TargetFilter = 'all' | 'top_paid' | 'pipeline';

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'to_apply', label: 'To Apply' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
];

export function PaidTargetsView({
  allCards,
  progress,
  targetApplications,
  onUpdateStatus,
  onStartTargetSprint,
}: PaidTargetsViewProps) {
  const [filter, setFilter] = useState<TargetFilter>('all');

  const stats = useMemo(() => {
    let appliedOrFurther = 0;
    let tier1ReadinessSum = 0;
    let tier1Count = 0;

    for (const target of PAID_INTERNSHIP_TARGETS) {
      const status = targetApplications[target.id]?.status ?? 'to_apply';
      if (status !== 'to_apply') appliedOrFurther += 1;

      if (target.tier === 'confirmed_paid' || target.tier === 'tier1_paid') {
        const cards = getTargetCards(target, allCards);
        const learned = cards.filter(
          (c) => (progress[c.id]?.repetitions ?? 0) > 0,
        ).length;
        const pct = cards.length ? (learned / cards.length) * 100 : 0;
        tier1ReadinessSum += pct;
        tier1Count += 1;
      }
    }

    return {
      confirmedCount: PAID_INTERNSHIP_TARGETS.filter(
        (t) => t.payConfidence === 'confirmed',
      ).length,
      appliedOrFurther,
      avgReadiness: tier1Count
        ? Math.round(tier1ReadinessSum / tier1Count)
        : 0,
    };
  }, [allCards, progress, targetApplications]);

  const visibleTargets = useMemo(() => {
    return PAID_INTERNSHIP_TARGETS.filter((t) => {
      const status = targetApplications[t.id]?.status ?? 'to_apply';
      if (filter === 'top_paid') {
        return t.tier === 'confirmed_paid' || t.tier === 'tier1_paid';
      }
      if (filter === 'pipeline') {
        return status !== 'to_apply';
      }
      return true;
    });
  }, [filter, targetApplications]);

  const groups: {
    tier: PaidInternshipTarget['tier'];
    heading: string;
    subtitle: string;
  }[] = [
    {
      tier: 'confirmed_paid',
      heading: 'Confirmed Paid (Top Priority)',
      subtitle: 'Verified daily/monthly allowance in JD — apply & prep first.',
    },
    {
      tier: 'tier1_paid',
      heading: 'Tier 1 High-ROI (Typically Paid)',
      subtitle: 'Strong engineering, cloud, AI, and SOC pipelines.',
    },
    {
      tier: 'tier2_paid',
      heading: 'Tier 2 Practical Tech (Typically Paid / Verify)',
      subtitle: 'Solid paid or ERP/IT backups — verify pay or location where flagged.',
    },
  ];

  const getPayStyle = (conf: PaidInternshipTarget['payConfidence']) => {
    if (conf === 'confirmed') {
      return {
        color: 'var(--accent-sage)',
        borderColor: 'var(--accent-sage)',
        bg: 'color-mix(in srgb, var(--accent-sage) 15%, var(--surface))',
      };
    }
    if (conf === 'typically_paid') {
      return {
        color: 'var(--accent-blue)',
        borderColor: 'var(--accent-blue)',
        bg: 'color-mix(in srgb, var(--accent-blue) 12%, var(--surface))',
      };
    }
    return {
      color: 'var(--accent-ochre)',
      borderColor: 'var(--accent-ochre)',
      bg: 'color-mix(in srgb, var(--accent-ochre) 14%, var(--surface))',
    };
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 pb-24 sm:px-6">
      {/* Header + Summary Metrics */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="fd-code text-xs" style={{ color: 'var(--muted)' }}>
            Paid-First Strategy · PH 2026/2027
          </span>
          <h1 className="fd-display mt-1 text-3xl font-semibold leading-tight">
            Paid Internship Targets
          </h1>
          <p className="mt-1 max-w-2xl text-sm" style={{ color: 'var(--muted)' }}>
            Prioritized by confirmed allowance and paid Tier 1 ROI. Launch a 1-tap
            company sprint or open the matching ATS Google Doc resume directly.
          </p>
        </div>

        <div className="fd-surface-elevated flex flex-wrap items-center gap-4 px-4 py-2.5 text-xs">
          <div>
            <span style={{ color: 'var(--muted)' }}>Confirmed Paid: </span>
            <strong className="fd-code" style={{ color: 'var(--accent-sage)' }}>
              {stats.confirmedCount}
            </strong>
          </div>
          <span aria-hidden="true" style={{ color: 'var(--muted)' }}>
            ·
          </span>
          <div>
            <span style={{ color: 'var(--muted)' }}>In Pipeline: </span>
            <strong className="fd-code">
              {stats.appliedOrFurther}/{PAID_INTERNSHIP_TARGETS.length}
            </strong>
          </div>
          <span aria-hidden="true" style={{ color: 'var(--muted)' }}>
            ·
          </span>
          <div>
            <span style={{ color: 'var(--muted)' }}>Top-Tier Readiness: </span>
            <strong className="fd-code" style={{ color: 'var(--accent-blue)' }}>
              {stats.avgReadiness}%
            </strong>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `All Paid Targets (${PAID_INTERNSHIP_TARGETS.length})` },
            { id: 'top_paid', label: 'Confirmed & Tier 1 (7)' },
            { id: 'pipeline', label: `Active Pipeline (${stats.appliedOrFurther})` },
          ] as { id: TargetFilter; label: string }[]
        ).map((pill) => {
          const active = filter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilter(pill.id)}
              className="fd-btn-touch rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: active ? 'var(--accent-sage)' : 'var(--border)',
                backgroundColor: active
                  ? 'var(--surface-elevated)'
                  : 'transparent',
                color: active ? 'var(--text)' : 'var(--muted)',
              }}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Tiered Sections */}
      {visibleTargets.length === 0 ? (
        <div className="fd-card p-6 text-sm" style={{ color: 'var(--muted)' }}>
          No targets marked as Applied, Interview, or Offer yet. Update any
          company’s status dropdown below as you submit applications.
        </div>
      ) : (
        groups.map((grp) => {
          const items = visibleTargets.filter((t) => t.tier === grp.tier);
          if (items.length === 0) return null;

          return (
            <section key={grp.tier} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="fd-display text-xl font-semibold">
                  {grp.heading}
                </h2>
                <span className="text-xs" style={{ color: 'var(--muted)' }}>
                  {grp.subtitle}
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {items.map((target) => {
                  const status =
                    targetApplications[target.id]?.status ?? 'to_apply';
                  const mappedCards = getTargetCards(target, allCards);
                  const learnedCount = mappedCards.filter(
                    (c) => (progress[c.id]?.repetitions ?? 0) > 0,
                  ).length;
                  const readinessPct = mappedCards.length
                    ? Math.round((learnedCount / mappedCards.length) * 100)
                    : 0;
                  const payStyle = getPayStyle(target.payConfidence);

                  return (
                    <article
                      key={target.id}
                      className="fd-card flex flex-col justify-between gap-4 p-5"
                    >
                      <div className="flex flex-col gap-2.5">
                        {/* Pay Badge & Status Dropdown */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-bold"
                            style={{
                              color: payStyle.color,
                              borderColor: payStyle.borderColor,
                              backgroundColor: payStyle.bg,
                            }}
                          >
                            <Wallet className="h-3 w-3" />
                            <span>{target.payLabel}</span>
                          </span>

                          <select
                            aria-label={`${target.company} application status`}
                            value={status}
                            onChange={(e) =>
                              onUpdateStatus(
                                target.id,
                                e.target.value as ApplicationStatus,
                              )
                            }
                            className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                            style={{
                              borderColor:
                                status === 'offer' || status === 'interview'
                                  ? 'var(--accent-sage)'
                                  : 'var(--border)',
                              backgroundColor: 'var(--surface-elevated)',
                              color: 'var(--text)',
                            }}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Company & Role */}
                        <div>
                          <h3 className="fd-display text-xl font-semibold leading-snug">
                            {target.company}
                          </h3>
                          <div
                            className="text-sm font-medium"
                            style={{ color: 'var(--accent-blue)' }}
                          >
                            {target.role}
                          </div>
                          <div
                            className="fd-code mt-0.5 text-[11px]"
                            style={{ color: 'var(--muted)' }}
                          >
                            Setup: {target.setup}
                          </div>
                        </div>

                        {/* Value & Optional Flag */}
                        <p
                          className="text-xs leading-relaxed"
                          style={{ color: 'var(--muted)' }}
                        >
                          {target.keyValue}
                        </p>

                        {target.flag && (
                          <div
                            className="flex items-start gap-1.5 border-l-2 py-0.5 pl-2.5 text-xs"
                            style={{
                              borderColor: 'var(--accent-ochre)',
                              color: 'var(--accent-ochre)',
                            }}
                          >
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>{target.flag}</span>
                          </div>
                        )}

                        {/* Focus Tracks */}
                        <div className="flex flex-wrap gap-1.5">
                          {target.focusTracks.map((tid) => (
                            <span
                              key={tid}
                              className="fd-code rounded-md border px-2 py-0.5 text-[10px]"
                              style={{
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--muted)',
                              }}
                            >
                              {TRACK_META[tid].shortLabel}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Readiness Bar + Actions */}
                      <div className="fd-rule flex flex-col gap-3 pt-3">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-xs">
                            <span
                              className="flex items-center gap-1"
                              style={{ color: 'var(--muted)' }}
                            >
                              <CheckCircle2
                                className="h-3.5 w-3.5"
                                style={{
                                  color:
                                    readinessPct >= 75
                                      ? 'var(--accent-sage)'
                                      : 'var(--muted)',
                                }}
                              />
                              <span>Prep Readiness</span>
                            </span>
                            <span className="fd-code text-[11px]">
                              {learnedCount}/{mappedCards.length} ({readinessPct}%)
                            </span>
                          </div>
                          <div className="h-[4px] w-full overflow-hidden rounded-full bg-black/20">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${readinessPct}%`,
                                backgroundColor:
                                  readinessPct >= 75
                                    ? 'var(--accent-sage)'
                                    : 'var(--accent-blue)',
                              }}
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <a
                            href={target.resumeDocUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="fd-btn-touch fd-surface-elevated flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold hover:opacity-90"
                            style={{ color: 'var(--text)' }}
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>
                              {target.recommendedResume === 'swe'
                                ? 'SWE Resume Doc'
                                : 'IT/Sec Resume Doc'}
                            </span>
                            <ExternalLink className="h-3 w-3 opacity-70" />
                          </a>

                          <button
                            type="button"
                            onClick={() => onStartTargetSprint(target)}
                            className="fd-btn-touch fd-cta flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold"
                          >
                            <span>Prep Sprint</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })
      )}

      {/* Calm Backup Note */}
      <div
        className="border-l-2 py-1 pl-4 text-xs leading-relaxed"
        style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
      >
        <strong style={{ color: 'var(--text)' }}>Deprioritized Backups:</strong>{' '}
        Tier 3 IT Support roles (SM Investments, NCS Group, Raffles & Fairmont
        Makati) and non-IT listings (LUXASIA, Gucci) are intentionally excluded
        from this paid-first queue. Use the IT/Sec Google Doc only if you decide
        to apply to Tier 3 later.
      </div>
    </div>
  );
}
