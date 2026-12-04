import { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Download,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import {
  createSyncGist,
  mergeAppStates,
  pullFromGist,
  pushToGist,
} from '../../lib/gistSync';
import { parseImportedJsonState } from '../../lib/storage';
import type { AppState, GistSyncConfig } from '../../types/study';

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  appState: AppState;
  onUpdateState: (next: AppState) => void;
}

export function SyncModal({
  isOpen,
  onClose,
  appState,
  onUpdateState,
}: SyncModalProps) {
  const existing = appState.settings.gistSync;
  const [token, setToken] = useState(existing?.token ?? '');
  const [gistId, setGistId] = useState(existing?.gistId ?? '');
  const [autoSync, setAutoSync] = useState(existing?.autoSync ?? true);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pasteJson, setPasteJson] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const saveSyncConfig = (nextConfig: GistSyncConfig, nextState = appState) => {
    onUpdateState({
      ...nextState,
      settings: {
        ...nextState.settings,
        gistSync: nextConfig,
      },
    });
  };

  const handleCreateGist = async () => {
    if (!token.trim()) {
      setError('Paste a GitHub Personal Access Token with "gist" scope first.');
      return;
    }
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const { gistId: newId } = await createSyncGist(token, appState);
      setGistId(newId);
      saveSyncConfig({
        token: token.trim(),
        gistId: newId,
        lastSyncedAt: Date.now(),
        autoSync,
      });
      setStatus(
        `Created private sync Gist (${newId}). Paste this same Token & Gist ID on your iPhone.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSyncNow = async () => {
    if (!token.trim() || !gistId.trim()) {
      setError(
        'Enter both your GitHub token and Gist ID (or click Create Sync Gist).',
      );
      return;
    }
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const remote = await pullFromGist(token, gistId);
      const merged = mergeAppStates(appState, remote);
      await pushToGist(token, gistId, merged);
      saveSyncConfig(
        {
          token: token.trim(),
          gistId: gistId.trim(),
          lastSyncedAt: Date.now(),
          autoSync,
        },
        merged,
      );
      setStatus('Synced & merged cleanly with GitHub Gist.');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(appState, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard permission blocked—use Download .json instead.');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focusdeck-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = () => {
    const parsed = parseImportedJsonState(pasteJson);
    if (!parsed) {
      setError('Invalid FocusDeck JSON backup.');
      return;
    }
    const merged = mergeAppStates(appState, parsed);
    onUpdateState(merged);
    setPasteJson('');
    setError(null);
    setStatus('Imported and merged backup into your progress.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sync and backup"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className="fd-card max-h-[90dvh] w-full max-w-lg overflow-y-auto p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="size-5" style={{ color: 'var(--focus)' }} />
            <h2 className="fd-display text-xl font-normal">Sync & Backup</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="fd-btn-touch flex min-w-[44px] items-center justify-center rounded-md p-1.5 transition-colors hover:bg-[var(--surface-elevated)]"
            aria-label="Close sync modal"
          >
            <X className="size-5" />
          </button>
        </div>

        <p
          className="mt-2 max-w-[54ch] text-pretty text-xs leading-relaxed"
          style={{ color: 'var(--muted)' }}
        >
          Sync your streaks, card reviews, and custom decks between iPhone and
          desktop for free using a private GitHub Gist. Your token stays only in
          this browser’s localStorage.
        </p>

        {/* Gist Sync Section */}
        <div className="fd-surface-elevated mt-4 flex flex-col gap-3 p-4">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium">
              GitHub Personal Access Token (needs only <code>gist</code> scope)
            </span>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_… or github_pat_…"
              className="fd-btn-touch rounded-md border px-3 py-2 text-sm"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg)',
                color: 'var(--text)',
              }}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium">
              Gist ID (leave blank to create a new one)
            </span>
            <input
              type="text"
              value={gistId}
              onChange={(e) => setGistId(e.target.value)}
              placeholder="e.g. a1b2c3d4e5f6…"
              className="fd-btn-touch rounded-md border px-3 py-2 text-sm"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg)',
                color: 'var(--text)',
              }}
            />
          </label>

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(e) => {
                setAutoSync(e.target.checked);
                if (existing) {
                  saveSyncConfig({ ...existing, autoSync: e.target.checked });
                }
              }}
              style={{ accentColor: 'var(--focus)' }}
            />
            <span>Auto-sync after finishing a study sprint</span>
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleSyncNow}
              className="fd-btn-touch fd-cta flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold disabled:opacity-50"
            >
              <RefreshCw
                className={`size-3.5 ${busy ? 'animate-spin' : ''}`}
              />
              <span>{busy ? 'Syncing…' : 'Sync & Merge Now'}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleCreateGist}
              className="fd-btn-touch rounded-md border px-3 py-2 text-xs font-medium disabled:opacity-50"
              style={{ borderColor: 'var(--border)' }}
            >
              Create Sync Gist
            </button>
          </div>

          {existing?.lastSyncedAt && (
            <div
              className="fd-code fd-num text-[11px]"
              style={{ color: 'var(--muted)' }}
            >
              Last synced: {new Date(existing.lastSyncedAt).toLocaleString()}
            </div>
          )}
        </div>

        {status && (
          <div
            className="mt-3 border-l-2 py-1 pl-3 text-xs"
            style={{
              borderColor: 'var(--status-positive)',
              color: 'var(--status-positive)',
            }}
          >
            {status}
          </div>
        )}
        {error && (
          <div
            className="mt-3 border-l-2 py-1 pl-3 text-xs"
            style={{
              borderColor: 'var(--status-danger)',
              color: 'var(--status-danger)',
            }}
          >
            {error}
          </div>
        )}

        {/* Offline JSON Backup */}
        <div className="fd-rule mt-5 pt-4">
          <div
            className="mb-2 text-xs font-medium uppercase tracking-wider"
            style={{ color: 'var(--muted)' }}
          >
            Offline JSON Export / Import
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyJson}
              className="fd-btn-touch fd-surface-elevated flex items-center gap-1.5 px-3 py-2 text-xs font-medium"
            >
              {copied ? (
                <Check
                  className="size-3.5"
                  style={{ color: 'var(--status-positive)' }}
                />
              ) : (
                <Copy className="size-3.5" />
              )}
              <span>{copied ? 'Copied!' : 'Copy JSON'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="fd-btn-touch fd-surface-elevated flex items-center gap-1.5 px-3 py-2 text-xs font-medium"
            >
              <Download className="size-3.5" />
              <span>Download .json</span>
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-2">
            <textarea
              rows={3}
              value={pasteJson}
              onChange={(e) => setPasteJson(e.target.value)}
              placeholder="Paste exported JSON here to merge…"
              className="fd-code w-full rounded-md border p-2.5 text-xs"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg)',
                color: 'var(--text)',
              }}
            />
            <button
              type="button"
              disabled={!pasteJson.trim()}
              onClick={handleImportJson}
              className="fd-btn-touch fd-surface-elevated flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium disabled:opacity-40"
            >
              <Upload className="size-3.5" />
              <span>Merge Pasted Backup</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
