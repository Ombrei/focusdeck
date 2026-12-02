import { useEffect, useState } from 'react';
import {
  ChevronDown,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
} from 'lucide-react';
import { ambientAudio, type AmbientPreset } from '../../lib/ambientAudio';

type TimerMode = 'off' | 'countup' | 'sprint10' | 'pomo25';

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusAudioPill() {
  const [expanded, setExpanded] = useState(false);
  const [timerMode, setTimerMode] = useState<TimerMode>('off');
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [preset, setPreset] = useState<AmbientPreset>('off');
  const [volume, setVolume] = useState(0.28);

  useEffect(() => {
    if (!running || timerMode === 'off') return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (timerMode === 'countup') return prev + 1;
        if (prev <= 1) {
          setRunning(false);
          ambientAudio.playSoftChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, timerMode]);

  const selectTimerMode = (mode: TimerMode) => {
    setTimerMode(mode);
    if (mode === 'off') {
      setRunning(false);
      setSeconds(0);
    } else if (mode === 'countup') {
      setSeconds(0);
      setRunning(true);
    } else if (mode === 'sprint10') {
      setSeconds(10 * 60);
      setRunning(true);
    } else {
      setSeconds(25 * 60);
      setRunning(true);
    }
  };

  const handlePreset = (next: AmbientPreset) => {
    setPreset(next);
    ambientAudio.setPreset(next);
  };

  const handleVolume = (val: number) => {
    setVolume(val);
    ambientAudio.setVolume(val);
  };

  if (!expanded) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="fd-btn-touch fd-card flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium"
        >
          <Timer className="h-4 w-4" style={{ color: 'var(--accent-blue)' }} />
          <span className={timerMode !== 'off' ? 'fd-code' : ''}>
            {timerMode !== 'off' ? formatClock(seconds) : 'Focus Timer'}
          </span>
          <span className="opacity-40">·</span>
          <Headphones
            className="h-4 w-4"
            style={{
              color: preset !== 'off' ? 'var(--accent-sage)' : 'var(--muted)',
            }}
          />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 w-72 sm:w-80">
      <div className="fd-card flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <span
            className="text-[11px] font-bold uppercase tracking-wider"
            style={{ color: 'var(--muted)' }}
          >
            Body-Double Timer & Audio
          </span>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="rounded-lg p-1 hover:bg-white/10"
            aria-label="Minimize focus pill"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        {/* Timer Modes */}
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-4 gap-1">
            {(
              [
                { id: 'off', label: 'Off' },
                { id: 'countup', label: 'Up' },
                { id: 'sprint10', label: '10m' },
                { id: 'pomo25', label: '25m' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => selectTimerMode(opt.id)}
                className="rounded-lg py-1.5 text-xs font-medium"
                style={{
                  backgroundColor:
                    timerMode === opt.id
                      ? 'var(--accent-blue)'
                      : 'var(--surface-elevated)',
                  color:
                    timerMode === opt.id ? '#11161C' : 'var(--text)',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {timerMode !== 'off' && (
            <div className="fd-surface-elevated flex items-center justify-between px-3 py-2">
              <span className="fd-code text-base font-medium">
                {formatClock(seconds)}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="rounded-lg p-1.5 hover:bg-white/10"
                  aria-label={running ? 'Pause timer' : 'Resume timer'}
                >
                  {running ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => selectTimerMode(timerMode)}
                  className="rounded-lg p-1.5 hover:bg-white/10"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Ambient Audio */}
        <div className="fd-rule flex flex-col gap-2 pt-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">Ambient Focus Sound</span>
            <span style={{ color: 'var(--muted)' }}>
              {preset === 'off' ? 'Silent' : preset}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {(
              [
                { id: 'off', label: 'Off' },
                { id: 'brown', label: 'Brown' },
                { id: 'rain', label: 'Rain' },
                { id: 'drone', label: 'Drone' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePreset(opt.id)}
                className="rounded-lg py-1.5 text-xs font-medium"
                style={{
                  backgroundColor:
                    preset === opt.id
                      ? 'var(--accent-sage)'
                      : 'var(--surface-elevated)',
                  color: preset === opt.id ? '#111813' : 'var(--text)',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {preset !== 'off' && (
            <label className="flex items-center gap-2 text-xs">
              <Volume2 className="h-3.5 w-3.5 shrink-0" />
              <input
                type="range"
                min={0.04}
                max={0.8}
                step={0.02}
                value={volume}
                onChange={(e) => handleVolume(Number(e.target.value))}
                className="w-full"
                style={{ accentColor: 'var(--accent-sage)' }}
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
