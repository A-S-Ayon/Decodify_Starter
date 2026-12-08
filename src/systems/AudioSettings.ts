import type { StorageLike } from './SaveManager';

export interface AudioPreferences {
  muted: boolean;
  musicVolume: number;
  sfxVolume: number;
}

export const AUDIO_SETTINGS_KEY = 'decodify.audio.v1';
export const DEFAULT_AUDIO: Readonly<AudioPreferences> = {
  muted: false,
  musicVolume: 0.3,
  sfxVolume: 0.7,
};

function normalize(value: unknown, fallback: AudioPreferences): AudioPreferences {
  const prefs: Partial<AudioPreferences> = value && typeof value === 'object' ? value : {};
  const volume = (input: unknown, current: number) =>
    typeof input === 'number' && Number.isFinite(input) ? Math.max(0, Math.min(1, input)) : current;
  return {
    muted: typeof prefs.muted === 'boolean' ? prefs.muted : fallback.muted,
    musicVolume: volume(prefs.musicVolume, fallback.musicVolume),
    sfxVolume: volume(prefs.sfxVolume, fallback.sfxVolume),
  };
}

export class AudioSettings {
  private value: AudioPreferences;

  constructor(private readonly storage?: Pick<StorageLike, 'getItem' | 'setItem'>) {
    try {
      this.value = normalize(
        JSON.parse(storage?.getItem(AUDIO_SETTINGS_KEY) ?? 'null'),
        DEFAULT_AUDIO,
      );
    } catch {
      this.value = { ...DEFAULT_AUDIO };
    }
  }

  get current(): AudioPreferences {
    return { ...this.value };
  }

  update(update: Partial<AudioPreferences>): void {
    this.value = normalize(update, this.value);
    try {
      this.storage?.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(this.value));
    } catch {
      // Storage can be unavailable even when localStorage can be read.
    }
  }
}
