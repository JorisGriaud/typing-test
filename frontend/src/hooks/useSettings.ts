import { useCallback, useEffect, useState } from 'react';
import type { Duration, FontSize, Mode } from '../types.ts';
import { setFeedbackEnabled, setSoundEnabled, setSoundPack } from '../lib/sound.ts';
import { isSoundPackId, type SoundPackId } from '../lib/soundPacks.ts';

export interface Settings {
  sound: boolean;
  soundPack: SoundPackId;
  feedback: boolean;
  stripAccents: boolean;
  duration: Duration;
  mode: Mode;
  fontSize: FontSize;
  lines: number;
}

const KEY = 'tt-settings';
const DEFAULTS: Settings = {
  sound: true,
  soundPack: 'synth',
  feedback: false,
  stripAccents: false,
  duration: 60,
  mode: 'normal',
  fontSize: 'md',
  lines: 3,
};

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const merged = { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
    if (!isSoundPackId(merged.soundPack)) merged.soundPack = DEFAULTS.soundPack;
    return merged;
  } catch {
    return DEFAULTS;
  }
}

// Préférences persistées : son, accents, durée et niveau.
export function useSettings() {
  const [settings, setSettings] = useState<Settings>(load);

  // Synchronise le moteur audio avec les réglages.
  useEffect(() => {
    setSoundEnabled(settings.sound);
  }, [settings.sound]);

  useEffect(() => {
    setSoundPack(settings.soundPack); // précharge aussi les échantillons du pack
  }, [settings.soundPack]);

  useEffect(() => {
    setFeedbackEnabled(settings.feedback);
  }, [settings.feedback]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* non bloquant */
      }
      return next;
    });
  }, []);

  return { settings, update };
}
