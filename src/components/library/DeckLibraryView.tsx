import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  FileUp,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { TRACK_META } from '../../data';
import { parseMarkdownDeck } from '../../lib/storage';
import type { CardProgress, StudyCard, TrackId } from '../../types/study';
import { MicroNoteCard } from '../study/MicroNoteCard';

interface DeckLibraryViewProps {
  allCards: StudyCard[];
  progress: Record<string, CardProgress>;
  onStudyCard: (cardId: string) => void;
  onAddCustomCards: (cards: StudyCard[]) => void;
  onDeleteCustomCard: (cardId: string) => void;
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

export function DeckLibraryView({
  allCards,
  progress,
  onStudyCard,
  onAddCustomCards,
  onDeleteCustomCard,
}: DeckLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<TrackId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'new' | 'learning' | 'mastered'
  >('all');
  const [previewCard, setPreviewCard] = useState<StudyCard | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newTrack, setNewTrack] = useState<TrackId>('custom');
  const [newDomain, setNewDomain] = useState('Personal Notes');
  const [newTldr, setNewTldr] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  const [importText, setImportText] = useState('');
  const [importTrack, setImportTrack] = useState<TrackId>('custom');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!previewCard && !addModalOpen && !importModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewCard(null);
        setAddModalOpen(false);
        setImportModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewCard, addModalOpen, importModalOpen]);

  const getCardStatus = (cardId: string): 'new' | 'learning' | 'mastered' => {
    const p = progress[cardId];
    if (!p || p.lastReviewedAt === 0) return 'new';
    if (p.repetitions >= 3 && p.intervalDays >= 6) return 'mastered';
    return 'learning';
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allCards.filter((card) => {
      if (trackFilter !== 'all' && card.track !== trackFilter) return false;
      if (statusFilter !== 'all' && getCardStatus(card.id) !== statusFilter)
        return false;
      if (!q) return true;
      return (
        card.title.toLowerCase().includes(q) ||
        card.domain.toLowerCase().includes(q) ||
        card.microNote.tldr.toLowerCase().includes(q)
      );
    });
  }, [allCards, query, trackFilter, statusFilter, progress]);

  const handleQuickAdd = () => {
    if (!newTitle.trim() || !newPrompt.trim() || !newAnswer.trim()) return;
    const card: StudyCard = {
      id: `custom-${Date.now()}`,
      track: newTrack,
      domain: newDomain.trim() || 'Personal Notes',
      title: newTitle.trim(),
      difficulty: 'foundations',
      isCustom: true,
      microNote: {
        tldr: newTldr.trim() || newAnswer.trim(),
        mentalModel: newTldr.trim() || newAnswer.trim(),
        keyPoints: [newAnswer.trim()],
        example: newPrompt.trim(),
      },
      recall: {
        kind: 'flashcard',
        prompt: newPrompt.trim(),
        answer: newAnswer.trim(),
        explanation: newAnswer.trim(),
        hints: [`Domain: ${newDomain.trim() || 'Personal Notes'}`],
      },
    };
    onAddCustomCards([card]);
    setNewTitle('');
    setNewTldr('');
    setNewPrompt('');
    setNewAnswer('');
    setAddModalOpen(false);
  };

  const handleImportDeck = () => {
    const trimmed = importText.trim();
    if (!trimmed) return;
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const valid = arr.filter(
          (item): item is StudyCard =>
            Boolean(item?.title && item?.microNote?.tldr && item?.recall),
        );
        if (valid.length === 0) {
          setImportFeedback('JSON did not contain valid StudyCard items.');
          return;
        }
        onAddCustomCards(
          valid.map((c, idx) => ({
            ...c,
            id: c.id || `custom-json-${Date.now()}-${idx}`,
            isCustom: true,
          })),
        );
        setImportText('');
        setImportFeedback(null);
        setImportModalOpen(false);
        return;
      } catch {
        setImportFeedback('Could not parse JSON.');
        return;
      }
    }

    const mdCards = parseMarkdownDeck(trimmed, importTrack);
    if (mdCards.length === 0) {
      setImportFeedback(
        'No cards recognized. Start each card with "## Card Title" followed by Q: and A: (or - [x] options).',
      );
      return;
    }
    onAddCustomCards(mdCards);
    setImportText('');
    setImportFeedback(null);
    setImportModalOpen(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-8 sm:py-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* LEFT RAIL (3 cols): Sticky Search, Filters & Actions */}
        <aside className="flex flex-col gap-6 lg:col-span-3 lg:sticky lg:top-20 lg:self-start">
          <div>
            <span
              className="fd-code fd-num text-xs"
              style={{ color: 'var(--focus)' }}
            >
              {filtered.length} / {allCards.length} CARDS
            </span>
            <h1 className="fd-display mt-1.5 text-3xl font-normal leading-tight">
              Topic Library
            </h1>
            <p
              className="mt-2 max-w-[34ch] text-pretty text-xs leading-relaxed"
              style={{ color: 'var(--muted)' }}
            >
              Skim any 30s micro-note directly, practice individual cards, or
              import Markdown decks.
            </p>
          </div>

          <div className="fd-rule flex flex-col gap-3 pt-4">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 size-4 -translate-y-1/2"
                style={{ color: 'var(--faint)' }}
              />
              <input
                type="text"
                aria-label="Search library cards"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search topics, domains…"
                className="fd-btn-touch w-full rounded-md border pl-9 pr-3 text-xs"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text)',
                }}
              />
            </div>

            <select
              aria-label="Filter by track"
              value={trackFilter}
              onChange={(e) =>
                setTrackFilter(e.target.value as TrackId | 'all')
              }
              className="fd-btn-touch w-full rounded-md border px-3 text-xs font-medium"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--surface)',
                color: 'var(--text)',
              }}
            >
              <option value="all">All Tracks</option>
              {(Object.keys(TRACK_META) as TrackId[]).map((tid) => (
                <option key={tid} value={tid}>
                  {TRACK_META[tid].label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by mastery status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as 'all' | 'new' | 'learning' | 'mastered',
                )
              }
              className="fd-btn-touch w-full rounded-md border px-3 text-xs font-medium"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--surface)',
                color: 'var(--text)',
              }}
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="learning">Learning</option>
              <option value="mastered">Mastered</option>
            </select>
          </div>

          <div className="fd-rule flex flex-col gap-2 pt-4">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="fd-btn-touch fd-cta flex items-center justify-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold"
            >
              <Plus className="size-4" />
              <span>Quick Add Card</span>
            </button>
            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="fd-btn-touch fd-surface-elevated flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium"
            >
              <FileUp className="size-4" />
              <span>Import Markdown / JSON</span>
            </button>
          </div>
        </aside>

        {/* RIGHT CATALOG (9 cols): Hairline-Divided Scannable List */}
        <div
          className="lg:col-span-9 lg:border-l lg:pl-10"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {filtered.length === 0 ? (
            <div className="fd-card flex flex-col items-start gap-4 p-6">
              <p
                className="max-w-[52ch] text-pretty text-sm"
                style={{ color: 'var(--muted)' }}
              >
                No cards match your current search or filter combination.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setTrackFilter('all');
                  setStatusFilter('all');
                }}
                className="fd-btn-touch fd-cta rounded-md px-4 py-2 text-xs font-semibold"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div
              className="flex flex-col divide-y border-t"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {filtered.map((card) => {
                const status = getCardStatus(card.id);
                return (
                  <article
                    key={card.id}
                    className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span
                          className="fd-code font-medium"
                          style={{ color: 'var(--focus)' }}
                        >
                          {TRACK_CODES[card.track]}
                        </span>
                        <span style={{ color: 'var(--faint)' }}>·</span>
                        <span style={{ color: 'var(--muted)' }}>
                          {card.domain}
                        </span>
                        <span style={{ color: 'var(--faint)' }}>·</span>
                        <span
                          className="fd-code capitalize"
                          style={{
                            color:
                              status === 'mastered'
                                ? 'var(--status-positive)'
                                : status === 'learning'
                                  ? 'var(--focus)'
                                  : 'var(--faint)',
                          }}
                        >
                          {status}
                        </span>
                        {card.recall.kind === 'interview' && (
                          <span
                            className="fd-code rounded-sm border px-1.5 py-0.5 text-[10px]"
                            style={{
                              borderColor: 'var(--border-subtle)',
                              color: 'var(--muted)',
                            }}
                          >
                            Interview
                          </span>
                        )}
                        {card.codeChallenge && (
                          <span
                            className="fd-code rounded-sm border px-1.5 py-0.5 text-[10px]"
                            style={{
                              borderColor: 'var(--border-subtle)',
                              color: 'var(--muted)',
                            }}
                          >
                            Code
                          </span>
                        )}
                      </div>

                      <h3 className="mt-1 text-base font-medium leading-snug">
                        {card.title}
                      </h3>
                      <p
                        className="mt-0.5 max-w-[58ch] truncate text-xs"
                        style={{ color: 'var(--muted)' }}
                      >
                        {card.microNote.tldr}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewCard(card)}
                        className="fd-btn-touch flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)]"
                        style={{ color: 'var(--muted)' }}
                      >
                        <BookOpen className="size-3.5" />
                        <span>30s Note</span>
                      </button>

                      {card.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomCard(card.id)}
                          aria-label={`Delete custom card ${card.title}`}
                          className="fd-btn-touch flex min-w-[44px] items-center justify-center rounded-md p-1.5 transition-colors hover:bg-[var(--surface-elevated)]"
                          style={{ color: 'var(--status-danger)' }}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onStudyCard(card.id)}
                        className="fd-btn-touch fd-surface-elevated flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--focus)]"
                        style={{ color: 'var(--text)' }}
                      >
                        <Play className="size-3 fill-current" />
                        <span>Practice</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Micro-Note Preview Modal */}
      {previewCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Micro-note preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto">
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewCard(null)}
                className="fd-card fd-btn-touch flex min-w-[44px] items-center justify-center p-2"
                aria-label="Close note preview"
              >
                <X className="size-4" />
              </button>
            </div>
            <MicroNoteCard
              card={previewCard}
              buttonLabel="Practice This Card Now"
              onContinue={() => {
                const id = previewCard.id;
                setPreviewCard(null);
                onStudyCard(id);
              }}
            />
          </div>
        </div>
      )}

      {/* Quick Add Card Modal */}
      {addModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick add study card"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="fd-card max-h-[90dvh] w-full max-w-lg overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="fd-display text-xl font-normal">
                Quick Add Study Card
              </h2>
              <button
                type="button"
                aria-label="Close quick add modal"
                onClick={() => setAddModalOpen(false)}
                className="fd-btn-touch flex min-w-[44px] items-center justify-center rounded-md p-1.5 transition-colors hover:bg-[var(--surface-elevated)]"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="font-medium">Topic Title</span>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Git Rebase vs Merge"
                  className="fd-btn-touch rounded-md border px-3"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text)',
                  }}
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-medium">Track</span>
                  <select
                    value={newTrack}
                    onChange={(e) => setNewTrack(e.target.value as TrackId)}
                    className="fd-btn-touch rounded-md border px-3"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text)',
                    }}
                  >
                    <option value="custom">Custom</option>
                    <option value="resume">Resume & Projects Defense</option>
                    <option value="fullstack">Full-Stack & SWE</option>
                    <option value="interview">Behavioral & Biz/ERP</option>
                    <option value="dsa">DSA</option>
                    <option value="github">GitHub Foundations</option>
                    <option value="cybersec">Cybersecurity</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium">Domain</span>
                  <input
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    className="fd-btn-touch rounded-md border px-3"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg)',
                      color: 'var(--text)',
                    }}
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-medium">30s TL;DR (optional)</span>
                <input
                  value={newTldr}
                  onChange={(e) => setNewTldr(e.target.value)}
                  placeholder="One-sentence takeaway…"
                  className="fd-btn-touch rounded-md border px-3"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text)',
                  }}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-medium">Question / Prompt</span>
                <textarea
                  rows={2}
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  placeholder="What should your brain recall?"
                  className="rounded-md border p-3"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text)',
                  }}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-medium">Answer</span>
                <textarea
                  rows={2}
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  placeholder="Concise answer…"
                  className="rounded-md border p-3"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text)',
                  }}
                />
              </label>

              <button
                type="button"
                disabled={
                  !newTitle.trim() || !newPrompt.trim() || !newAnswer.trim()
                }
                onClick={handleQuickAdd}
                className="fd-btn-touch fd-cta mt-1 rounded-md px-4 py-2.5 text-sm font-semibold disabled:opacity-40"
              >
                Save Card to Deck
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Deck Modal */}
      {importModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Import markdown or JSON deck"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="fd-card max-h-[90dvh] w-full max-w-lg overflow-y-auto p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="fd-display text-xl font-normal">
                Import Markdown or JSON Deck
              </h2>
              <button
                type="button"
                aria-label="Close import modal"
                onClick={() => setImportModalOpen(false)}
                className="fd-btn-touch flex min-w-[44px] items-center justify-center rounded-md p-1.5 transition-colors hover:bg-[var(--surface-elevated)]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="fd-surface-elevated mb-3 p-3 text-[11px]">
              <div className="font-medium">Markdown Format Example:</div>
              <pre
                className="fd-code mt-1 whitespace-pre-wrap"
                style={{ color: 'var(--muted)' }}
              >{`## SSH Port Number\nDomain: Networking\nTLDR: SSH runs encrypted remote shells on TCP port 22.\nQ: Which port does SSH use by default?\n- [ ] 21\n- [x] 22\n- [ ] 23`}</pre>
            </div>

            <div className="flex flex-col gap-3 text-xs">
              <label className="flex items-center justify-between gap-2">
                <span className="font-medium">Target Track for Markdown:</span>
                <select
                  value={importTrack}
                  onChange={(e) => setImportTrack(e.target.value as TrackId)}
                  className="fd-btn-touch rounded-md border px-3"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text)',
                  }}
                >
                  <option value="custom">Custom</option>
                  <option value="dsa">DSA</option>
                  <option value="github">GitHub Foundations</option>
                  <option value="cybersec">Cybersecurity</option>
                </select>
              </label>

              <textarea
                rows={7}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste Markdown cards or JSON array of StudyCards…"
                className="fd-code rounded-md border p-3 text-xs"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--bg)',
                  color: 'var(--text)',
                }}
              />

              {importFeedback && (
                <div
                  className="border-l-2 py-0.5 pl-3"
                  style={{
                    borderColor: 'var(--status-caution)',
                    color: 'var(--status-caution)',
                  }}
                >
                  {importFeedback}
                </div>
              )}

              <button
                type="button"
                disabled={!importText.trim()}
                onClick={handleImportDeck}
                className="fd-btn-touch fd-cta rounded-md px-4 py-2.5 text-sm font-semibold disabled:opacity-40"
              >
                Import Cards
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
