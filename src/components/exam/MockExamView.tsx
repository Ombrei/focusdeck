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
import {
  EXAM_DOMAIN_MAP,
  getTrackColorVar,
  TRACK_META,
} from '../../data';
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
    const examColor = getTrackColorVar(submittedAttempt.examId);
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 pb-24 sm:px-6">
        <div className="fd-card flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <div
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: examColor }}
            >
              {TRACK_META[submittedAttempt.examId].label}
            </div>
            <h2 className="fd-display mt-1 text-3xl font-semibold">
              {submittedAttempt.correct}/{submittedAttempt.total} ({pct}%)
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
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
                className="fd-btn-touch fd-cta flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
              >
                <Target className="h-4 w-4" />
                <span>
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
              className="fd-btn-touch fd-surface-elevated flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Mock Exam</span>
            </button>
          </div>
        </div>

        {/* Domain Breakdown */}
        <div className="fd-card flex flex-col gap-3 p-5 sm:p-6">
          <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
            Domain Mastery Breakdown
          </h3>
          {submittedAttempt.domainBreakdown.map((d) => {
            const dpct = Math.round((d.correct / Math.max(1, d.total)) * 100);
            const barColor =
              dpct >= 75
                ? 'var(--accent-sage)'
                : dpct >= 50
                  ? 'var(--accent-ochre)'
                  : 'var(--danger)';
            return (
              <div key={d.domain} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{d.domain}</span>
                  <span className="fd-code" style={{ color: 'var(--muted)' }}>
                    {d.correct}/{d.total} ({dpct}%)
                  </span>
                </div>
                <div className="h-[4px] w-full overflow-hidden rounded-full bg-black/20">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${dpct}%`, backgroundColor: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Question-by-Question Review */}
        <div className="flex flex-col gap-3">
          <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
            Answer Review
          </h3>
          {questions.map((q, idx) => {
            const pickedOrig = answers[idx];
            const isRight = pickedOrig === q.correctOrigIdx;
            const pickedText =
              q.options.find((o) => o.origIdx === pickedOrig)?.text ??
              'Not answered';
            const correctText =
              q.options.find((o) => o.origIdx === q.correctOrigIdx)?.text ?? '';
            return (
              <div key={q.card.id} className="fd-card flex flex-col gap-2 p-4">
                <div className="flex items-center gap-2 text-xs font-bold">
                  {isRight ? (
                    <CheckCircle2
                      className="h-4 w-4"
                      style={{ color: 'var(--accent-sage)' }}
                    />
                  ) : (
                    <XCircle
                      className="h-4 w-4"
                      style={{ color: 'var(--danger)' }}
                    />
                  )}
                  <span style={{ color: 'var(--muted)' }}>
                    Q{idx + 1} · {q.card.domain}
                  </span>
                </div>
                <p className="text-sm font-medium">{q.prompt}</p>
                {!isRight && (
                  <div className="text-xs" style={{ color: 'var(--danger)' }}>
                    Your answer: {pickedText}
                  </div>
                )}
                <div className="text-xs" style={{ color: 'var(--accent-sage)' }}>
                  Correct answer: {correctText}
                </div>
                <div className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {q.explanation}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Exam Runner
  if (questions && questions[currentIdx]) {
    const q = questions[currentIdx];
    const pickedOrig = answers[currentIdx];
    const isFlagged = flagged.has(currentIdx);

    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 pb-24 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="fd-code text-xs" style={{ color: 'var(--muted)' }}>
            Question {currentIdx + 1} / {questions.length} ·{' '}
            {Object.keys(answers).length} answered
          </div>

          <div className="flex items-center gap-2">
            {timerEnabled && (
              <span className="fd-surface-elevated fd-code flex items-center gap-1.5 px-2.5 py-1 text-xs">
                <Clock className="h-3.5 w-3.5" style={{ color: 'var(--accent-blue)' }} />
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
              className="fd-btn-touch fd-surface-elevated flex items-center gap-1 px-3 py-1.5 text-xs font-medium"
              style={{
                color: isFlagged ? 'var(--accent-ochre)' : 'var(--text)',
                borderColor: isFlagged ? 'var(--accent-ochre)' : 'var(--border)',
              }}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
            </button>
            <button
              type="button"
              onClick={() => setQuestions(null)}
              className="fd-btn-touch rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-white/5"
              style={{ color: 'var(--muted)' }}
            >
              Quit
            </button>
          </div>
        </div>

        {/* Question Dots */}
        <div className="flex flex-wrap gap-1.5">
          {questions.map((_, idx) => {
            const answered = answers[idx] !== undefined;
            const active = idx === currentIdx;
            const flag = flagged.has(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className="fd-code h-8 w-8 rounded-lg border text-xs font-medium transition-colors"
                style={{
                  borderColor: active
                    ? 'var(--accent-blue)'
                    : flag
                      ? 'var(--accent-ochre)'
                      : 'var(--border)',
                  backgroundColor: answered
                    ? 'color-mix(in srgb, var(--accent-blue) 18%, var(--surface))'
                    : 'var(--surface)',
                }}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Question Card */}
        <div className="fd-card flex flex-col gap-4 p-6">
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            {q.card.domain}
          </div>
          <p className="text-base leading-relaxed">{q.prompt}</p>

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
                  className="fd-btn-touch flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors"
                  style={{
                    borderColor: selected
                      ? 'var(--accent-blue)'
                      : 'var(--border)',
                    backgroundColor: selected
                      ? 'color-mix(in srgb, var(--accent-blue) 15%, var(--surface))'
                      : 'var(--surface-elevated)',
                  }}
                >
                  <span className="fd-code fd-card flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-medium">
                    {String.fromCharCode(65 + displayIdx)}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>

          <div className="fd-rule flex items-center justify-between gap-2 pt-4">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="fd-btn-touch fd-surface-elevated px-4 py-2 text-xs font-semibold disabled:opacity-40"
            >
              Previous
            </button>

            {currentIdx + 1 < questions.length ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="fd-btn-touch fd-cta rounded-xl px-5 py-2 text-xs font-bold"
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                onClick={submitExam}
                className="fd-btn-touch fd-cta rounded-xl px-5 py-2 text-xs font-bold"
              >
                Submit Mock Exam
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Asymmetric 2-Column Exam Launcher
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-24 sm:px-6 sm:py-10">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Exam Selector & Controls */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div>
            <span
              className="fd-code text-xs"
              style={{ color: 'var(--muted)' }}
            >
              Untimed by default · Domain-weighted
            </span>
            <h1 className="fd-display mt-1 text-3xl font-semibold leading-tight">
              Certification Mock Exams
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--muted)' }}>
              Practice realistic exam domains without timer panic, then drill
              only what you missed.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {(['resume', 'fullstack', 'dsa', 'cybersec', 'github'] as const).map((eid) => {
              const active = selectedExam === eid;
              const meta = TRACK_META[eid];
              const trackColor = getTrackColorVar(eid);
              return (
                <button
                  key={eid}
                  type="button"
                  onClick={() => setSelectedExam(eid)}
                  className="fd-btn-touch flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors"
                  style={{
                    borderColor: active ? trackColor : 'var(--border)',
                    backgroundColor: active
                      ? 'var(--surface-elevated)'
                      : 'var(--surface)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: trackColor }}
                    />
                    <div>
                      <div className="text-sm font-bold">{meta.label}</div>
                      <div className="text-xs" style={{ color: 'var(--muted)' }}>
                        {meta.description}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="fd-card flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLengthMode('quick')}
                className="fd-btn-touch rounded-lg border px-3.5 py-2 text-xs font-semibold"
                style={{
                  borderColor:
                    lengthMode === 'quick'
                      ? 'var(--accent-blue)'
                      : 'var(--border)',
                  backgroundColor:
                    lengthMode === 'quick'
                      ? 'var(--surface-elevated)'
                      : 'transparent',
                }}
              >
                Quick Check (10 Qs)
              </button>
              <button
                type="button"
                onClick={() => setLengthMode('full')}
                className="fd-btn-touch rounded-lg border px-3.5 py-2 text-xs font-semibold"
                style={{
                  borderColor:
                    lengthMode === 'full'
                      ? 'var(--accent-blue)'
                      : 'var(--border)',
                  backgroundColor:
                    lengthMode === 'full'
                      ? 'var(--surface-elevated)'
                      : 'transparent',
                }}
              >
                Full Bank ({mcqAvailableCount} Qs)
              </button>

              <label className="ml-auto flex items-center gap-2 text-xs" style={{ color: 'var(--muted)' }}>
                <input
                  type="checkbox"
                  checked={timerEnabled}
                  onChange={(e) => setTimerEnabled(e.target.checked)}
                />
                <span>Gentle elapsed timer</span>
              </label>
            </div>

            <button
              type="button"
              disabled={mcqAvailableCount === 0}
              onClick={startExam}
              className="fd-btn-touch fd-cta flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold disabled:opacity-40"
            >
              <span>Start Mock Exam</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right: Blueprint Weights & Past Scores */}
        <aside
          className="flex flex-col gap-6 lg:col-span-5 lg:border-l lg:pl-8"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-col gap-2">
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--muted)' }}
            >
              Exam Blueprint Weights
            </span>
            <div className="flex flex-col divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {domainSpecs.map((d) => (
                <div
                  key={d.name}
                  className="flex items-baseline justify-between gap-3 py-2.5 text-xs"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <span className="font-medium">{d.name}</span>
                  <span
                    className="fd-code shrink-0 font-bold"
                    style={{ color: getTrackColorVar(selectedExam) }}
                  >
                    {d.weightPercent}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {examHistory.length > 0 && (
            <div className="fd-rule flex flex-col gap-2.5 pt-5">
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--muted)' }}
              >
                Recent Attempts
              </span>
              <div className="flex flex-col divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {examHistory.slice(0, 5).map((att) => (
                  <div
                    key={att.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div>
                      <span className="font-bold">
                        {TRACK_META[att.examId].shortLabel}
                      </span>{' '}
                      <span style={{ color: 'var(--muted)' }}>
                        · {new Date(att.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="fd-code font-medium">
                        {att.correct}/{att.total} (
                        {Math.round((att.correct / Math.max(1, att.total)) * 100)}
                        %)
                      </span>
                      {att.missedCardIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onPracticeWeakAreas(att.missedCardIds)}
                          className="font-semibold underline"
                          style={{ color: 'var(--accent-blue)' }}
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
