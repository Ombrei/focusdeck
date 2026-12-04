import { useMemo, useState } from 'react';
import {
  BookOpen,
  FileUp,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { getTrackColorVar, TRACK_META } from '../../data';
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
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 pb-24 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="fd-code text-xs" style={{ color: 'var(--muted)' }}>
            {filtered.length} of {allCards.length} cards
          </span>
          <h1 className="fd-display mt-1 text-3xl font-semibold leading-tight">
            Topic Library & Custom Decks
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
            Skim any 30s Micro-Note directly or import your own Markdown notes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="fd-btn-touch fd-cta flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            <span>Quick Add Card</span>
          </button>
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="fd-btn-touch fd-surface-elevated flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <FileUp className="h-4 w-4" />
            <span>Import Markdown / JSON</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, domains, keywords..."
            className="fd-btn-touch w-full rounded-xl border pl-9 pr-3 text-sm"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--surface)',
            }}
          />
        </div>

        <select
          value={trackFilter}
          onChange={(e) => setTrackFilter(e.target.value as TrackId | 'all')}
          className="fd-btn-touch rounded-xl border px-3 text-xs font-semibold"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface)',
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
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as 'all' | 'new' | 'learning' | 'mastered',
            )
          }
          className="fd-btn-touch rounded-xl border px-3 text-xs font-semibold"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="learning">Learning</option>
          <option value="mastered">Mastered</option>
        </select>
      </div>

      {/* 2-Column Index Card Layout */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((card) => {
          const meta = TRACK_META[card.track];
          const trackColor = getTrackColorVar(card.track);
          const status = getCardStatus(card.id);
          return (
            <article
              key={card.id}
              className="fd-card flex flex-col justify-between gap-3 p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: trackColor }}
                    />
                    <span className="font-bold uppercase tracking-wider" style={{ color: trackColor }}>
                      {meta.shortLabel}
                    </span>
                    <span style={{ color: 'var(--muted)' }}>· {card.domain}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {card.recall.kind === 'interview' && (
                      <span
                        className="fd-code rounded px-1.5 py-0.5 text-[10px]"
                        style={{
                          backgroundColor: 'var(--surface-elevated)',
                          color: 'var(--accent-lavender)',
                        }}
                      >
                        Interview
                      </span>
                    )}
                    {card.codeChallenge && (
                      <span
                        className="fd-code rounded px-1.5 py-0.5 text-[10px]"
                        style={{
                          backgroundColor: 'var(--surface-elevated)',
                          color: 'var(--accent-teal)',
                        }}
                      >
                        Code
                      </span>
                    )}
                    <span className="fd-code text-[11px] capitalize" style={{ color: 'var(--muted)' }}>
                      {status}
                    </span>
                  </div>
                </div>

                <h3 className="fd-display mt-2 text-lg font-semibold leading-snug">
                  {card.title}
                </h3>
                <p
                  className="mt-1.5 line-clamp-2 text-xs leading-relaxed"
                  style={{ color: 'var(--muted)' }}
                >
                  {card.microNote.tldr}
                </p>
              </div>

              <div className="fd-rule flex items-center justify-between gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setPreviewCard(card)}
                  className="flex items-center gap-1.5 text-xs font-semibold hover:underline"
                  style={{ color: 'var(--muted)' }}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Read 30s Note</span>
                </button>

                <div className="flex items-center gap-2">
                  {card.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomCard(card.id)}
                      aria-label="Delete custom card"
                      className="rounded-lg p-1.5 hover:bg-white/5"
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onStudyCard(card.id)}
                    className="fd-btn-touch fd-surface-elevated flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold hover:opacity-90"
                    style={{ color: 'var(--text)' }}
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>Practice</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Micro-Note Preview Modal */}
      {previewCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto">
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewCard(null)}
                className="fd-card rounded-full p-2"
                aria-label="Close note preview"
              >
                <X className="h-4 w-4" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="fd-card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="fd-display text-xl font-semibold">
                Quick Add Study Card
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-lg p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="font-semibold">Topic Title</span>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Git Rebase vs Merge"
                  className="fd-btn-touch rounded-xl border px-3"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-semibold">Track</span>
                  <select
                    value={newTrack}
                    onChange={(e) => setNewTrack(e.target.value as TrackId)}
                    className="fd-btn-touch rounded-xl border px-3"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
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
                  <span className="font-semibold">Domain</span>
                  <input
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    className="fd-btn-touch rounded-xl border px-3"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-semibold">30s TL;DR (optional)</span>
                <input
                  value={newTldr}
                  onChange={(e) => setNewTldr(e.target.value)}
                  placeholder="One-sentence takeaway..."
                  className="fd-btn-touch rounded-xl border px-3"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold">Question / Prompt</span>
                <textarea
                  rows={2}
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  placeholder="What should your brain recall?"
                  className="rounded-xl border p-3"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold">Answer</span>
                <textarea
                  rows={2}
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  placeholder="Concise answer..."
                  className="rounded-xl border p-3"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                />
              </label>

              <button
                type="button"
                disabled={!newTitle.trim() || !newPrompt.trim() || !newAnswer.trim()}
                onClick={handleQuickAdd}
                className="fd-btn-touch fd-cta mt-1 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-40"
              >
                Save Card to Deck
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Deck Modal */}
      {importModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="fd-card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="fd-display text-xl font-semibold">
                Import Markdown or JSON Deck
              </h2>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="rounded-lg p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-3 fd-surface-elevated p-3 text-[11px]">
              <div className="font-bold">Markdown Format Example:</div>
              <pre className="fd-code mt-1 whitespace-pre-wrap opacity-85">{`## SSH Port Number\nDomain: Networking\nTLDR: SSH runs encrypted remote shells on TCP port 22.\nQ: Which port does SSH use by default?\n- [ ] 21\n- [x] 22\n- [ ] 23`}</pre>
            </div>

            <div className="flex flex-col gap-3 text-xs">
              <label className="flex items-center justify-between gap-2">
                <span className="font-semibold">Target Track for Markdown:</span>
                <select
                  value={importTrack}
                  onChange={(e) => setImportTrack(e.target.value as TrackId)}
                  className="fd-btn-touch rounded-xl border px-3"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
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
                placeholder="Paste Markdown cards or JSON array of StudyCards..."
                className="fd-code rounded-xl border p-3 text-xs"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
              />

              {importFeedback && (
                <div
                  className="border-l-2 py-0.5 pl-3"
                  style={{
                    borderColor: 'var(--accent-ochre)',
                    color: 'var(--accent-ochre)',
                  }}
                >
                  {importFeedback}
                </div>
              )}

              <button
                type="button"
                disabled={!importText.trim()}
                onClick={handleImportDeck}
                className="fd-btn-touch fd-cta rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-40"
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
