import { Cloud, Laptop, Moon, Smartphone, Sun } from 'lucide-react';
import type {
  DeviceModePreference,
  EffectiveDeviceMode,
  ThemeMode,
} from '../../types/study';

export type AppTab = 'focus' | 'targets' | 'exam' | 'library';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  effectiveMode: EffectiveDeviceMode;
  devicePref: DeviceModePreference;
  onCycleDevicePref: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onOpenSync: () => void;
  hasGistConnected: boolean;
}

export function TopBar({
  activeTab,
  onSelectTab,
  effectiveMode,
  devicePref,
  onCycleDevicePref,
  theme,
  onToggleTheme,
  reducedMotion,
  onToggleReducedMotion,
  onOpenSync,
  hasGistConnected,
}: TopBarProps) {
  const navItems: { id: AppTab; index: string; label: string }[] = [
    { id: 'focus', index: '01', label: 'Focus' },
    { id: 'targets', index: '02', label: 'Targets' },
    { id: 'exam', index: '03', label: 'Exam' },
    { id: 'library', index: '04', label: 'Library' },
  ];

  const deviceLabel =
    effectiveMode === 'mobile' ? 'iOS Tap' : 'Desktop Code';

  return (
    <header
      className="sticky top-0 z-30 border-b"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg)',
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-1.5 sm:px-8">
        {/* Left-anchored Brand + Indexed Navigation */}
        <div className="flex flex-wrap items-center gap-6 sm:gap-10">
          <button
            type="button"
            onClick={() => onSelectTab('focus')}
            className="fd-btn-touch flex items-center gap-2.5 text-left"
          >
            <span
              className="size-1.5 rounded-xs"
              style={{ backgroundColor: 'var(--focus)' }}
            />
            <span className="fd-display text-lg font-normal">FocusDeck</span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-5 sm:gap-7"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className="fd-btn-touch relative flex items-center gap-1.5 px-0.5 text-sm font-medium transition-colors"
                  style={{
                    color: active ? 'var(--text)' : 'var(--muted)',
                  }}
                >
                  <span
                    className="fd-code fd-num hidden text-[10px] md:inline"
                    style={{
                      color: active ? 'var(--focus)' : 'var(--faint)',
                    }}
                  >
                    {item.index}
                  </span>
                  <span>{item.label}</span>
                  {active && (
                    <span
                      className="absolute inset-x-0 -bottom-[7px] h-[2px]"
                      style={{ backgroundColor: 'var(--focus)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Quiet Utility Controls */}
        <div
          className="flex items-center gap-1 sm:border-l sm:pl-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            onClick={onCycleDevicePref}
            aria-label={`Switch device mode, currently ${deviceLabel} (${devicePref})`}
            title={`Device mode: ${deviceLabel} (${devicePref}). Click to cycle Auto / Mobile / Desktop.`}
            className="fd-btn-touch flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)]"
            style={{ color: 'var(--muted)' }}
          >
            {effectiveMode === 'mobile' ? (
              <Smartphone
                className="size-3.5"
                style={{ color: 'var(--focus)' }}
              />
            ) : (
              <Laptop className="size-3.5" style={{ color: 'var(--focus)' }} />
            )}
            <span className="hidden sm:inline" style={{ color: 'var(--text)' }}>
              {deviceLabel}
            </span>
            <span
              className="fd-code text-[10px]"
              style={{ color: 'var(--faint)' }}
            >
              {devicePref === 'auto' ? 'auto' : 'pin'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleReducedMotion}
            aria-pressed={reducedMotion}
            aria-label={`Ultra-Calm reduced motion mode: ${reducedMotion ? 'on' : 'off'}`}
            title="Ultra-Calm mode (reduces motion)"
            className="fd-btn-touch hidden rounded-md px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)] md:inline-flex md:items-center"
            style={{
              color: reducedMotion ? 'var(--focus)' : 'var(--muted)',
            }}
          >
            {reducedMotion ? 'Calm · On' : 'Calm'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="fd-btn-touch flex min-w-[44px] items-center justify-center rounded-md px-2 py-1 transition-colors hover:bg-[var(--surface-elevated)]"
            style={{ color: 'var(--muted)' }}
          >
            {theme === 'dark' ? (
              <Sun className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSync}
            aria-label="Open sync and backup"
            title="Sync & Backup (GitHub Gist / JSON)"
            className="fd-btn-touch flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[var(--surface-elevated)]"
            style={{ color: 'var(--text)' }}
          >
            <Cloud
              className="size-4"
              style={{
                color: hasGistConnected
                  ? 'var(--status-positive)'
                  : 'var(--muted)',
              }}
            />
            <span className="hidden sm:inline">Sync</span>
            {hasGistConnected && (
              <span
                className="size-1.5 rounded-full"
                style={{ backgroundColor: 'var(--status-positive)' }}
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
