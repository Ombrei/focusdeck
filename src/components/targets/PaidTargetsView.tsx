import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  FileText,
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
      heading: 'Confirmed Paid',
      subtitle: 'Verified allowance in JD — apply and prep first.',
    },
    {
      tier: 'tier1_paid',
      heading: 'Tier 1 High-ROI',
      subtitle: 'Strong engineering, cloud, AI, and SOC pipelines.',
    },
    {
      tier: 'tier2_paid',
      heading: 'Tier 2 Practical Tech',
      subtitle: 'Solid paid or ERP/IT backups — verify flagged items.',
    },
  ];

  const getPayStyle = (conf: PaidInternshipTarget['payConfidence']) => {
    if (conf === 'confirmed') {
      return {
        color: 'var(--status-positive)',
        borderColor: 'var(--status-positive)',
      };
    }
    if (conf === 'typically_paid') {
      return {
        color: 'var(--focus)',
        borderColor: 'var(--focus)',
      };
    }
    return {
      color: 'var(--status-caution)',
      borderColor: 'var(--status-caution)',
    };
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-8 sm:py-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* LEFT RAIL (3 cols): Sticky Index, Summary Ledger & Filters */}
        <aside className="flex flex-col gap-6 lg:col-span-3 lg:sticky lg:top-20 lg:self-start">
          <div>
            <span className="fd-code text-xs" style={{ color: 'var(--focus)' }}>
              PH 2026/2027
            </span>
            <h1 className="fd-display mt-1.5 text-3xl font-normal leading-tight">
              Paid Targets
            </h1>
            <p
              className="mt-2 max-w-[34ch] text-pretty text-xs leading-relaxed"
              style={{ color: 'var(--muted)' }}
            >
              Prioritized by confirmed allowance and Tier 1 ROI. Launch a
              company sprint or open the matching resume directly.
            </p>
          </div>

          {/* Summary Ledger */}
          <div
            className="fd-rule fd-num flex flex-col gap-2.5 pt-4 text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between">
              <span style={{ color: 'var(--muted)' }}>Confirmed Paid</span>
              <span
                className="fd-code font-medium"
                style={{ color: 'var(--status-positive)' }}
              >
                {stats.confirmedCount}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span style={{ color: 'var(--muted)' }}>In Pipeline</span>
              <span className="fd-code font-medium">
                {stats.appliedOrFurther}/{PAID_INTERNSHIP_TARGETS.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span style={{ color: 'var(--muted)' }}>Top-Tier Readiness</span>
              <span
                className="fd-code font-medium"
                style={{ color: 'var(--focus)' }}
              >
                {stats.avgReadiness}%
              </span>
            </div>
          </div>

          {/* Vertical Filters */}
          <div className="fd-rule flex flex-col gap-1 pt-4">
            <span
              className="mb-1 text-[11px] font-medium uppercase tracking-wider"
              style={{ color: 'var(--faint)' }}
            >
              View
            </span>
            {(
              [
                {
                  id: 'all',
                  label: 'All Paid Targets',
                  count: PAID_INTERNSHIP_TARGETS.length,
                },
                { id: 'top_paid', label: 'Confirmed & Tier 1', count: 7 },
                {
                  id: 'pipeline',
                  label: 'Active Pipeline',
                  count: stats.appliedOrFurther,
                },
              ] as { id: TargetFilter; label: string; count: number }[]
            ).map((pill) => {
              const active = filter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  aria-pressed={active}
                  className="fd-btn-touch flex items-center justify-between rounded-md border-l-2 px-3 py-2 text-left text-xs font-medium transition-colors"
                  style={{
                    borderLeftColor: active ? 'var(--focus)' : 'transparent',
                    backgroundColor: active
                      ? 'var(--surface-elevated)'
                      : 'transparent',
                    color: active ? 'var(--text)' : 'var(--muted)',
                  }}
                >
                  <span>{pill.label}</span>
                  <span
                    className="fd-code fd-num text-[11px]"
                    style={{
                      color: active ? 'var(--focus)' : 'var(--faint)',
                    }}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT LEDGER (9 cols): Hairline-Divided Target Rows */}
        <div
          className="flex flex-col gap-10 lg:col-span-9 lg:border-l lg:pl-10"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {visibleTargets.length === 0 ? (
            <div className="fd-card flex flex-col items-start gap-4 p-6">
              <p
                className="max-w-[52ch] text-pretty text-sm"
                style={{ color: 'var(--muted)' }}
              >
                No targets marked as Applied, Interview, or Offer yet. Update
                any company’s status dropdown as you submit applications.
              </p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="fd-btn-touch fd-cta rounded-md px-4 py-2 text-xs font-semibold"
              >
                Show All Paid Targets
              </button>
            </div>
          ) : (
            groups.map((grp) => {
              const items = visibleTargets.filter((t) => t.tier === grp.tier);
              if (items.length === 0) return null;

              return (
                <section key={grp.tier} className="flex flex-col">
                  <div
                    className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <h2 className="fd-display text-xl font-normal">
                      {grp.heading}
                    </h2>
                    <span className="text-xs" style={{ color: 'var(--muted)' }}>
                      {grp.subtitle}
                    </span>
                  </div>

                  <div
                    className="flex flex-col divide-y"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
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
                          className="grid grid-cols-1 gap-5 py-6 md:grid-cols-12 md:gap-8"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          {/* Left 8 cols: Identity & Notes */}
                          <div className="flex flex-col gap-2.5 md:col-span-8">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span
                                className="fd-code inline-flex items-center rounded-sm border px-2 py-0.5 text-[11px] font-medium"
                                style={{
                                  color: payStyle.color,
                                  borderColor: payStyle.borderColor,
                                }}
                              >
                                {target.payLabel}
                              </span>
                              <span
                                className="fd-code text-[11px]"
                                style={{ color: 'var(--faint)' }}
                              >
                                {target.setup}
                              </span>
                            </div>

                            <div>
                              <h3 className="text-lg font-medium leading-snug">
                                {target.company}
                              </h3>
                              <div
                                className="text-sm"
                                style={{ color: 'var(--focus)' }}
                              >
                                {target.role}
                              </div>
                            </div>

                            <p
                              className="max-w-[58ch] text-pretty text-xs leading-relaxed"
                              style={{ color: 'var(--muted)' }}
                            >
                              {target.keyValue}
                            </p>

                            {target.flag && (
                              <div
                                className="flex items-start gap-2 border-l-2 py-0.5 pl-3 text-xs"
                                style={{
                                  borderColor: 'var(--status-caution)',
                                  color: 'var(--status-caution)',
                                }}
                              >
                                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                                <span className="max-w-[54ch] text-pretty">
                                  {target.flag}
                                </span>
                              </div>
                            )}

                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {target.focusTracks.map((tid) => (
                                <span
                                  key={tid}
                                  className="fd-code rounded-sm border px-2 py-0.5 text-[10px]"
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

                          {/* Right 4 cols: Status, Readiness & Actions */}
                          <div className="flex flex-col justify-between gap-4 md:col-span-4">
                            <div className="flex flex-col gap-3">
                              <select
                                aria-label={`${target.company} application status`}
                                value={status}
                                onChange={(e) =>
                                  onUpdateStatus(
                                    target.id,
                                    e.target.value as ApplicationStatus,
                                  )
                                }
                                className="fd-btn-touch w-full rounded-md border px-3 py-1.5 text-xs font-medium"
                                style={{
                                  borderColor:
                                    status === 'offer' || status === 'interview'
                                      ? 'var(--status-positive)'
                                      : 'var(--border)',
                                  backgroundColor: 'var(--surface)',
                                  color: 'var(--text)',
                                }}
                              >
                                {STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>

                              <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between text-xs">
                                  <span style={{ color: 'var(--muted)' }}>
                                    Readiness
                                  </span>
                                  <span
                                    className="fd-code fd-num text-[11px]"
                                    style={{ color: 'var(--muted)' }}
                                  >
                                    {learnedCount}/{mappedCards.length} (
                                    {readinessPct}%)
                                  </span>
                                </div>
                                <div
                                  className="h-[2px] w-full overflow-hidden"
                                  style={{
                                    backgroundColor: 'var(--border-subtle)',
                                  }}
                                >
                                  <div
                                    className="h-full transition-all"
                                    style={{
                                      width: `${readinessPct}%`,
                                      backgroundColor:
                                        readinessPct >= 75
                                          ? 'var(--status-positive)'
                                          : 'var(--focus)',
                                    }}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <a
                                href={target.resumeDocUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="fd-btn-touch flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)]"
                                style={{ color: 'var(--muted)' }}
                              >
                                <FileText className="size-3.5" />
                                <span>
                                  {target.recommendedResume === 'swe'
                                    ? 'SWE Doc'
                                    : 'IT/Sec Doc'}
                                </span>
                                <ExternalLink className="size-3 opacity-60" />
                              </a>

                              <button
                                type="button"
                                onClick={() => onStartTargetSprint(target)}
                                className={`fd-btn-touch flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                  target.tier === 'confirmed_paid'
                                    ? 'fd-cta'
                                    : 'fd-surface-elevated hover:border-[var(--focus)]'
                                }`}
                              >
                                <span>Prep Sprint</span>
                                <ArrowRight className="size-3.5" />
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
            <strong style={{ color: 'var(--text)' }}>
              Deprioritized Backups:
            </strong>{' '}
            Tier 3 IT Support roles (SM Investments, NCS Group, Raffles &
            Fairmont Makati) and non-IT listings (LUXASIA, Gucci) are
            intentionally excluded from this paid-first queue. Use the IT/Sec
            Google Doc only if you decide to apply to Tier 3 later.
          </div>
        </div>
      </div>
    </div>
  );
}
