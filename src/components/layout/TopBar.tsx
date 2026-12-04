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
  const navItems: { id: AppTab; label: string }[] = [
    { id: 'focus', label: 'Focus' },
    { id: 'targets', label: 'Paid Targets' },
    { id: 'exam', label: 'Mock Exam' },
    { id: 'library', label: 'Library' },
  ];

  const deviceLabel =
    effectiveMode === 'mobile' ? 'iOS Tap' : 'Desktop Code';

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor:
          theme === 'dark'
            ? 'rgba(21, 24, 28, 0.9)'
            : 'rgba(245, 241, 232, 0.92)',
      }}
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        {/* Quiet Editorial Brand */}
        <button
          type="button"
          onClick={() => onSelectTab('focus')}
          className="flex items-center gap-2 text-left"
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--accent-sage)' }}
          />
          <span className="fd-display text-lg font-semibold tracking-tight">
            FocusDeck
          </span>
        </button>

        {/* Underline Text Navigation */}
        <nav className="flex items-center gap-5 sm:gap-7">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="fd-btn-touch relative flex items-center px-1 text-sm font-medium transition-colors"
                style={{
                  color: active ? 'var(--text)' : 'var(--muted)',
                }}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-[9px] h-[2px]"
                    style={{ backgroundColor: 'var(--accent-blue)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Quiet Utility Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onCycleDevicePref}
            title={`Device mode: ${deviceLabel} (${devicePref}). Click to switch Auto / Mobile / Desktop.`}
            className="fd-btn-touch flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors hover:bg-white/5"
            style={{ color: 'var(--muted)' }}
          >
            {effectiveMode === 'mobile' ? (
              <Smartphone
                className="h-3.5 w-3.5"
                style={{ color: 'var(--accent-blue)' }}
              />
            ) : (
              <Laptop
                className="h-3.5 w-3.5"
                style={{ color: 'var(--accent-sage)' }}
              />
            )}
            <span className="hidden sm:inline" style={{ color: 'var(--text)' }}>
              {deviceLabel}
            </span>
            <span className="fd-code text-[10px] opacity-70">
              {devicePref === 'auto' ? 'auto' : 'pin'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleReducedMotion}
            title="Ultra-Calm mode (reduces motion)"
            className="fd-btn-touch hidden rounded-lg px-2.5 py-1 text-xs font-medium transition-colors hover:bg-white/5 md:inline-flex md:items-center"
            style={{
              color: reducedMotion ? 'var(--accent-sage)' : 'var(--muted)',
            }}
          >
            {reducedMotion ? 'Ultra-Calm · On' : 'Ultra-Calm'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title="Toggle Evening Ink Dark / Warm Oat Paper Light"
            aria-label="Toggle theme"
            className="fd-btn-touch flex items-center justify-center rounded-lg px-2 py-1 hover:bg-white/5"
            style={{ color: 'var(--muted)' }}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" style={{ color: 'var(--accent-ochre)' }} />
            ) : (
              <Moon className="h-4 w-4" style={{ color: 'var(--accent-blue)' }} />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSync}
            title="Sync & Backup (GitHub Gist / JSON)"
            className="fd-btn-touch flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium hover:bg-white/5"
            style={{ color: 'var(--text)' }}
          >
            <Cloud
              className="h-4 w-4"
              style={{
                color: hasGistConnected
                  ? 'var(--accent-sage)'
                  : 'var(--muted)',
              }}
            />
            <span className="hidden sm:inline">Sync</span>
            {hasGistConnected && (
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: 'var(--accent-sage)' }}
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
