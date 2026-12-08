import type { EnvironmentType } from '@/types';

export type Sfx =
  | 'jump'
  | 'land'
  | 'coin'
  | 'stomp'
  | 'heart'
  | 'iceSlide'
  | 'shellKick'
  | 'hurt'
  | 'death'
  | 'spring'
  | 'relay'
  | 'circuit'
  | 'mystery'
  | 'victory'
  | 'gameover'
  | 'select'
  | 'confirm'
  | 'back'
  | 'locked'
  | 'pause'
  | 'resume';

export type MusicCue = EnvironmentType | 'menu' | 'complete' | 'gameover';
type AudioPath = `music/${string}` | `audio/${string}`;

export interface AudioManifest {
  music: Partial<Record<MusicCue, AudioPath>>;
  ambience: Partial<Record<EnvironmentType, AudioPath>>;
  sfx: Partial<Record<Sfx, AudioPath>>;
}

// Populate with verified, licensed files relative to public/ when supplied.
export const AUDIO_MANIFEST: AudioManifest = { music: {}, ambience: {}, sfx: {} };
