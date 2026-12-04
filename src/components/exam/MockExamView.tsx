import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { EXAM_DOMAIN_MAP, TRACK_META } from '../../data';
import type { DomainScore, ExamAttempt, StudyCard } from '../../types/study';

interface MockExamViewProps {
  allCards: StudyCard[];
  examHistory: ExamAttempt[];
  onSaveAttempt: (attempt: ExamAttempt) => void;
  onPracticeWeakAreas: (cardIds: string[]) => void;
}

type ExamTrack = 'resume' | 'fullstack' | 'dsa' | 'cybersec' | 'github';

interface ExamQuestion {
  card: StudyCard;
  options: { text: string; origIdx: number }[];
  correctOrigIdx: number;
  prompt: string;
  explanation: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildExamQuestions(
  allCards: StudyCard[],
  examId: ExamTrack,
  lengthMode: 'quick' | 'full',
): ExamQuestion[] {
  const mcqCards = allCards.filter(
    (c) => c.track === examId && c.recall.kind === 'mcq',
  );
  const domains = EXAM_DOMAIN_MAP[examId];
  const targetCount =
    lengthMode === 'quick' ? Math.min(10, mcqCards.length) : mcqCards.length;

  const picked: StudyCard[] = [];
  const used = new Set<string>();

  if (lengthMode === 'quick') {
    for (const dom of domains) {
      const want = Math.max(
        1,
        Math.round((dom.weightPercent / 100) * targetCount),
      );
      const candidates = shuffle(
        mcqCards.filter((c) => c.domain === dom.name && !used.has(c.id)),
      );
      for (const c of candidates.slice(0, want)) {
        if (picked.length < targetCount) {
          picked.push(c);
          used.add(c.id);
        }
      }
    }
    for (const c of shuffle(mcqCards)) {
      if (picked.length >= targetCount) break;
      if (!used.has(c.id)) {
        picked.push(c);
        used.add(c.id);
      }
    }
  } else {
    picked.push(...shuffle(mcqCards));
  }

  return picked.map((card) => {
    const mcq = card.recall as Extract<StudyCard['recall'], { kind: 'mcq' }>;
    return {
      card,
      prompt: mcq.prompt,
      explanation: mcq.explanation,
      correctOrigIdx: mcq.correctIndex,
      options: shuffle(
        mcq.options.map((text, origIdx) => ({ text, origIdx })),
      ),
    };
  });
}

export function MockExamView({
  allCards,
  examHistory,
  onSaveAttempt,
  onPracticeWeakAreas,
}: MockExamViewProps) {
  const [selectedExam, setSelectedExam] = useState<ExamTrack>('fullstack');
  const [lengthMode, setLengthMode] = useState<'quick' | 'full'>('quick');
  const [timerEnabled, setTimerEnabled] = useState(false);

  const [questions, setQuestions] = useState<ExamQuestion[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submittedAttempt, setSubmittedAttempt] = useState<ExamAttempt | null>(
    null,
  );

  useEffect(() => {
    if (!questions || submittedAttempt || !timerEnabled) return;
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [questions, submittedAttempt, timerEnabled]);

  const domainSpecs = EXAM_DOMAIN_MAP[selectedExam];
  const mcqAvailableCount = useMemo(
    () =>
      allCards.filter((c) => c.track === selectedExam && c.recall.kind === 'mcq')
        .length,
    [allCards, selectedExam],
  );

  const startExam = () => {
    const built = buildExamQuestions(allCards, selectedExam, lengthMode);
    setQuestions(built);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged(new Set());
    setElapsedSeconds(0);
    setSubmittedAttempt(null);
  };

  const submitExam = () => {
    if (!questions) return;
    const domainStats = new Map<string, { correct: number; total: number }>();
    const missedCardIds: string[] = [];
    let totalCorrect = 0;

    questions.forEach((q, idx) => {
      const dom = q.card.domain;
      const prev = domainStats.get(dom) ?? { correct: 0, total: 0 };
      const pickedOrigIdx = answers[idx];
      const isRight = pickedOrigIdx === q.correctOrigIdx;
      if (isRight) {
        totalCorrect += 1;
        prev.correct += 1;
      } else {
        missedCardIds.push(q.card.id);
      }
      prev.total += 1;
      domainStats.set(dom, prev);
    });

    const domainBreakdown: DomainScore[] = Array.from(
      domainStats.entries(),
    ).map(([domain, stats]) => ({
      domain,
      correct: stats.correct,
      total: stats.total,
    }));

    const attempt: ExamAttempt = {
      id: `exam-${Date.now()}`,
      examId: selectedExam,
      date: Date.now(),
      correct: totalCorrect,
      total: questions.length,
      domainBreakdown,
      missedCardIds,
    };

    onSaveAttempt(attempt);
    setSubmittedAttempt(attempt);
  };

  // Results Screen
  if (submittedAttempt && questions) {
    const pct = Math.round(
      (submittedAttempt.correct / Math.max(1, submittedAttempt.total)) * 100,
    );
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10 pb-24 sm:px-8">
        <div
          className="flex flex-wrap items-end justify-between gap-6 border-b pb-6"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <div
              className="fd-code text-xs font-medium uppercase tracking-wider"
              style={{ color: 'var(--focus)' }}
            >
              {TRACK_META[submittedAttempt.examId].label}
            </div>
            <div className="mt-2 flex items-baseline gap-3">
              <h2 className="fd-display fd-num text-4xl font-normal sm:text-5xl">
                {pct}%
              </h2>
              <span
                className="fd-code fd-num text-sm"
                style={{ color: 'var(--muted)' }}
              >
                {submittedAttempt.correct}/{submittedAttempt.total} correct
              </span>
            </div>
            <p
              className="mt-2 max-w-[52ch] text-pretty text-xs leading-relaxed"
              style={{ color: 'var(--muted)' }}
            >
              {pct >= 75
                ? 'Strong exam readiness. Review any misses below to lock them in.'
                : 'Useful diagnostic run. Target your lowest domain with one tap.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {submittedAttempt.missedCardIds.length > 0 && (
              <button
                type="button"
                onClick={() => onPracticeWeakAreas(submittedAttempt.missedCardIds)}
                className="fd-btn-touch fd-cta flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold"
              >
                <Target className="size-4" />
                <span className="fd-num">
                  Practice {submittedAttempt.missedCardIds.length} Missed Topic
                  {submittedAttempt.missedCardIds.length === 1 ? '' : 's'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setQuestions(null);
                setSubmittedAttempt(null);
              }}
              className="fd-btn-touch fd-surface-elevated flex items-center gap-1.5 px-4 py-2 text-xs font-medium"
            >
              <RotateCcw className="size-3.5" />
              <span>New Mock Exam</span>
            </button>
          </div>
        </div>

        {/* Domain Breakdown */}
        <div className="flex flex-col gap-3">
          <h3
            className="text-xs font-medium uppercase tracking-wider"
            style={{ color: 'var(--muted)' }}
          >
            Domain Mastery Breakdown
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {submittedAttempt.domainBreakdown.map((d) => {
              const dpct = Math.round((d.correct / Math.max(1, d.total)) * 100);
              const barColor =
                dpct >= 75
                  ? 'var(--status-positive)'
                  : dpct >= 50
                    ? 'var(--status-caution)'
                    : 'var(--status-danger)';
              return (
                <div
                  key={d.domain}
                  className="fd-card flex flex-col gap-2 p-4"
                >
                  <div className="flex justify-between gap-2 text-xs">
                    <span className="font-medium">{d.domain}</span>
                    <span
                      className="fd-code fd-num shrink-0"
                      style={{ color: 'var(--muted)' }}
                    >
                      {d.correct}/{d.total} ({dpct}%)
                    </span>
                  </div>
                  <div
                    className="h-[2px] w-full overflow-hidden"
                    style={{ backgroundColor: 'var(--border-subtle)' }}
                  >
                    <div
                      className="h-full"
                      style={{ width: `${dpct}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Question-by-Question Review */}
        <div className="fd-rule flex flex-col gap-3 pt-6">
          <h3
            className="text-xs font-medium uppercase tracking-wider"
            style={{ color: 'var(--muted)' }}
          >
            Answer Review
          </h3>
          <div
            className="flex flex-col divide-y"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {questions.map((q, idx) => {
              const pickedOrig = answers[idx];
              const isRight = pickedOrig === q.correctOrigIdx;
              const pickedText =
                q.options.find((o) => o.origIdx === pickedOrig)?.text ??
                'Not answered';
              const correctText =
                q.options.find((o) => o.origIdx === q.correctOrigIdx)?.text ??
                '';
              return (
                <div
                  key={q.card.id}
                  className="flex flex-col gap-2 py-5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-center gap-2 text-xs font-medium">
                    {isRight ? (
                      <CheckCircle2
                        className="size-4"
                        style={{ color: 'var(--status-positive)' }}
                      />
                    ) : (
                      <XCircle
                        className="size-4"
                        style={{ color: 'var(--status-danger)' }}
                      />
                    )}
                    <span
                      className="fd-code fd-num"
                      style={{ color: 'var(--muted)' }}
                    >
                      Q{idx + 1} · {q.card.domain}
                    </span>
                  </div>
                  <p className="max-w-[60ch] text-pretty text-sm font-medium">
                    {q.prompt}
                  </p>
                  {!isRight && (
                    <div
                      className="text-xs"
                      style={{ color: 'var(--status-danger)' }}
                    >
                      Your answer: {pickedText}
                    </div>
                  )}
                  <div
                    className="text-xs"
                    style={{ color: 'var(--status-positive)' }}
                  >
                    Correct answer: {correctText}
                  </div>
                  <div
                    className="max-w-[60ch] text-pretty text-xs leading-relaxed"
                    style={{ color: 'var(--muted)' }}
                  >
                    {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Active Exam Runner (Asymmetric 8/4 split)
  if (questions && questions[currentIdx]) {
    const q = questions[currentIdx];
    const pickedOrig = answers[currentIdx];
    const isFlagged = flagged.has(currentIdx);

    return (
      <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 8 cols: Focused Question Workspace */}
          <div className="flex flex-col gap-6 lg:col-span-8">
            <div className="flex items-center justify-between gap-2">
              <span
                className="fd-code fd-num text-xs"
                style={{ color: 'var(--focus)' }}
              >
                QUESTION {String(currentIdx + 1).padStart(2, '0')} /{' '}
                {String(questions.length).padStart(2, '0')}
              </span>
              <span className="text-xs" style={{ color: 'var(--muted)' }}>
                {q.card.domain}
              </span>
            </div>

            <p className="max-w-[60ch] text-pretty text-base leading-relaxed sm:text-lg">
              {q.prompt}
            </p>

            <div className="flex flex-col gap-2">
              {q.options.map((opt, displayIdx) => {
                const selected = pickedOrig === opt.origIdx;
                return (
                  <button
                    key={opt.origIdx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({
                        ...prev,
                        [currentIdx]: opt.origIdx,
                      }))
                    }
                    className="fd-btn-touch flex items-start gap-3 rounded-md border px-4 py-3 text-left text-sm transition-colors"
                    style={{
                      borderColor: selected
                        ? 'var(--focus)'
                        : 'var(--border)',
                      backgroundColor: selected
                        ? 'var(--surface-elevated)'
                        : 'var(--surface)',
                    }}
                  >
                    <span
                      className="fd-code mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-sm border text-xs font-medium"
                      style={{
                        borderColor: selected
                          ? 'var(--focus)'
                          : 'var(--border-subtle)',
                        color: selected ? 'var(--focus)' : 'var(--muted)',
                      }}
                    >
                      {String.fromCharCode(65 + displayIdx)}
                    </span>
                    <span className="max-w-[56ch] text-pretty leading-snug">
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="fd-rule flex items-center justify-between gap-2 pt-5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="fd-btn-touch fd-surface-elevated px-4 py-2 text-xs font-medium disabled:opacity-40"
              >
                Previous
              </button>

              {currentIdx + 1 < questions.length ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="fd-btn-touch fd-cta rounded-md px-5 py-2 text-xs font-semibold"
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submitExam}
                  className="fd-btn-touch fd-cta rounded-md px-5 py-2 text-xs font-semibold"
                >
                  Submit Mock Exam
                </button>
              )}
            </div>
          </div>

          {/* Right 4 cols: Navigator & Controls */}
          <aside
            className="flex flex-col gap-5 lg:col-span-4 lg:border-l lg:pl-8"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="fd-code fd-num text-xs"
                style={{ color: 'var(--muted)' }}
              >
                {Object.keys(answers).length}/{questions.length} answered
              </span>

              <div className="flex items-center gap-2">
                {timerEnabled && (
                  <span className="fd-surface-elevated fd-code fd-num flex items-center gap-1.5 px-2.5 py-1 text-xs">
                    <Clock
                      className="size-3.5"
                      style={{ color: 'var(--focus)' }}
                    />
                    {Math.floor(elapsedSeconds / 60)}:
                    {String(elapsedSeconds % 60).padStart(2, '0')}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setFlagged((prev) => {
                      const next = new Set(prev);
                      if (next.has(currentIdx)) next.delete(currentIdx);
                      else next.add(currentIdx);
                      return next;
                    });
                  }}
                  aria-pressed={isFlagged}
                  className="fd-btn-touch fd-surface-elevated flex items-center gap-1 px-3 py-1.5 text-xs font-medium"
                  style={{
                    color: isFlagged ? 'var(--status-caution)' : 'var(--text)',
                    borderColor: isFlagged
                      ? 'var(--status-caution)'
                      : 'var(--border)',
                  }}
                >
                  <Flag className="size-3.5" />
                  <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQuestions(null)}
                  className="fd-btn-touch rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)]"
                  style={{ color: 'var(--muted)' }}
                >
                  Quit
                </button>
              </div>
            </div>

            <div className="fd-rule flex flex-col gap-2.5 pt-4">
              <span
                className="text-[11px] font-medium uppercase tracking-wider"
                style={{ color: 'var(--faint)' }}
              >
                Question Map
              </span>
              <div className="flex flex-wrap gap-1.5">
                {questions.map((_, idx) => {
                  const answered = answers[idx] !== undefined;
                  const active = idx === currentIdx;
                  const flag = flagged.has(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Jump to question ${idx + 1}`}
                      onClick={() => setCurrentIdx(idx)}
                      className="fd-code fd-num size-8 rounded-md border text-xs font-medium transition-colors"
                      style={{
                        borderColor: active
                          ? 'var(--focus)'
                          : flag
                            ? 'var(--status-caution)'
                            : 'var(--border)',
                        backgroundColor: answered
                          ? 'var(--surface-elevated)'
                          : 'transparent',
                        color: active
                          ? 'var(--focus)'
                          : answered
                            ? 'var(--text)'
                            : 'var(--muted)',
                      }}
                    >
                      {idx + 1}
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

  // Asymmetric 2-Column Exam Launcher (7/5 split)
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-8 sm:py-12">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left 7 cols: Exam Selector & Controls */}
        <div className="flex flex-col gap-7 lg:col-span-7">
          <div>
            <span className="fd-code text-xs" style={{ color: 'var(--focus)' }}>
              UNTIMED BY DEFAULT · DOMAIN-WEIGHTED
            </span>
            <h1 className="fd-display mt-1.5 text-3xl font-normal leading-tight sm:text-4xl">
              Certification Mock Exams
            </h1>
            <p
              className="mt-2 max-w-[54ch] text-pretty text-sm"
              style={{ color: 'var(--muted)' }}
            >
              Practice realistic exam domains without timer panic, then drill
              only what you missed.
            </p>
          </div>

          <div
            className="flex flex-col divide-y border-y"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {(['resume', 'fullstack', 'dsa', 'cybersec', 'github'] as const).map(
              (eid) => {
                const active = selectedExam === eid;
                const meta = TRACK_META[eid];
                return (
                  <button
                    key={eid}
                    type="button"
                    onClick={() => setSelectedExam(eid)}
                    aria-pressed={active}
                    className="fd-btn-touch flex items-center justify-between gap-4 border-l-2 px-4 py-4 text-left transition-colors"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      borderLeftColor: active ? 'var(--focus)' : 'transparent',
                      backgroundColor: active
                        ? 'var(--surface)'
                        : 'transparent',
                    }}
                  >
                    <div>
                      <div
                        className="text-sm font-medium"
                        style={{
                          color: active ? 'var(--text)' : 'var(--muted)',
                        }}
                      >
                        {meta.label}
                      </div>
                      <div
                        className="mt-0.5 max-w-[52ch] text-pretty text-xs"
                        style={{ color: 'var(--faint)' }}
                      >
                        {meta.description}
                      </div>
                    </div>
                    {active && (
                      <span
                        className="fd-code shrink-0 text-[11px]"
                        style={{ color: 'var(--focus)' }}
                      >
                        selected
                      </span>
                    )}
                  </button>
                );
              },
            )}
          </div>

          <div className="flex flex-col gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLengthMode('quick')}
                aria-pressed={lengthMode === 'quick'}
                className="fd-btn-touch rounded-md border px-3.5 py-2 text-xs font-medium"
                style={{
                  borderColor:
                    lengthMode === 'quick' ? 'var(--focus)' : 'var(--border)',
                  backgroundColor:
                    lengthMode === 'quick'
                      ? 'var(--surface-elevated)'
                      : 'transparent',
                  color:
                    lengthMode === 'quick' ? 'var(--text)' : 'var(--muted)',
                }}
              >
                Quick Check (10 Qs)
              </button>
              <button
                type="button"
                onClick={() => setLengthMode('full')}
                aria-pressed={lengthMode === 'full'}
                className="fd-btn-touch fd-num rounded-md border px-3.5 py-2 text-xs font-medium"
                style={{
                  borderColor:
                    lengthMode === 'full' ? 'var(--focus)' : 'var(--border)',
                  backgroundColor:
                    lengthMode === 'full'
                      ? 'var(--surface-elevated)'
                      : 'transparent',
                  color: lengthMode === 'full' ? 'var(--text)' : 'var(--muted)',
                }}
              >
                Full Bank ({mcqAvailableCount} Qs)
              </button>

              <label
                className="ml-auto flex items-center gap-2 text-xs"
                style={{ color: 'var(--muted)' }}
              >
                <input
                  type="checkbox"
                  checked={timerEnabled}
                  onChange={(e) => setTimerEnabled(e.target.checked)}
                  style={{ accentColor: 'var(--focus)' }}
                />
                <span>Gentle elapsed timer</span>
              </label>
            </div>

            <button
              type="button"
              disabled={mcqAvailableCount === 0}
              onClick={startExam}
              className="fd-btn-touch fd-cta flex w-full items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-semibold disabled:opacity-40 sm:w-auto sm:self-start"
            >
              <span>Start Mock Exam</span>
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>

        {/* Right 5 cols: Blueprint Weights & Past Scores */}
        <aside
          className="flex flex-col gap-8 lg:col-span-5 lg:border-l lg:pl-10"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-col gap-3">
            <span
              className="text-xs font-medium uppercase tracking-wider"
              style={{ color: 'var(--muted)' }}
            >
              Exam Blueprint Weights
            </span>
            <div
              className="flex flex-col divide-y"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {domainSpecs.map((d) => (
                <div
                  key={d.name}
                  className="flex flex-col gap-1.5 py-3 text-xs"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium">{d.name}</span>
                    <span
                      className="fd-code fd-num shrink-0 font-medium"
                      style={{ color: 'var(--focus)' }}
                    >
                      {d.weightPercent}%
                    </span>
                  </div>
                  <div
                    className="h-[2px] w-full overflow-hidden"
                    style={{ backgroundColor: 'var(--border-subtle)' }}
                  >
                    <div
                      className="h-full"
                      style={{
                        width: `${d.weightPercent}%`,
                        backgroundColor: 'var(--focus)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {examHistory.length > 0 && (
            <div className="fd-rule flex flex-col gap-2.5 pt-6">
              <span
                className="text-xs font-medium uppercase tracking-wider"
                style={{ color: 'var(--muted)' }}
              >
                Recent Attempts
              </span>
              <div
                className="flex flex-col divide-y"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {examHistory.slice(0, 5).map((att) => (
                  <div
                    key={att.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div>
                      <span className="font-medium">
                        {TRACK_META[att.examId].shortLabel}
                      </span>{' '}
                      <span style={{ color: 'var(--faint)' }}>
                        · {new Date(att.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="fd-code fd-num font-medium">
                        {att.correct}/{att.total} (
                        {Math.round((att.correct / Math.max(1, att.total)) * 100)}
                        %)
                      </span>
                      {att.missedCardIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onPracticeWeakAreas(att.missedCardIds)}
                          className="fd-num font-medium underline"
                          style={{ color: 'var(--focus)' }}
                        >
                          Drill {att.missedCardIds.length}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
