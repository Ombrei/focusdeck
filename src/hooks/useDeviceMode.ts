import { useEffect, useState } from 'react';
import type { DeviceModePreference, EffectiveDeviceMode } from '../types/study';

function detectDeviceMode(): EffectiveDeviceMode {
  if (typeof window === 'undefined') return 'desktop';
  const narrow = window.innerWidth < 900;
  const coarse =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  if (narrow || (coarse && window.innerWidth < 1024)) {
    return 'mobile';
  }
  return 'desktop';
}

export function useDeviceMode(
  preference: DeviceModePreference,
  onChangePreference: (pref: DeviceModePreference) => void,
) {
  const [detectedMode, setDetectedMode] =
    useState<EffectiveDeviceMode>(detectDeviceMode);

  useEffect(() => {
    const update = () => setDetectedMode(detectDeviceMode());
    window.addEventListener('resize', update);
    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)')
        : null;
    mq?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      mq?.removeEventListener?.('change', update);
    };
  }, []);

  const effectiveMode: EffectiveDeviceMode =
    preference === 'auto' ? detectedMode : preference;

  return {
    detectedMode,
    effectiveMode,
    preference,
    setPreference: onChangePreference,
  };
}
