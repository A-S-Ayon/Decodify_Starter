import { EventEmitter } from 'node:events';
import type Phaser from 'phaser';
import { expect, it } from 'vitest';
import { AudioManager } from '@/systems/AudioManager';
import { AUDIO_SETTINGS_KEY, AudioSettings, DEFAULT_AUDIO } from '@/systems/AudioSettings';

class FakeSound extends EventEmitter {
  isPaused = false;
  destroyed = false;
  volume = 1;
  muted = false;

  constructor(readonly key: string) {
    super();
  }

  play(config: { volume: number; mute?: boolean }): boolean {
    this.volume = config.volume;
    this.muted = Boolean(config.mute);
    return true;
  }
  pause(): void {
    this.isPaused = true;
  }
  resume(): void {
    this.isPaused = false;
  }
  destroy(): void {
    this.destroyed = true;
    this.removeAllListeners();
  }
  setVolume(volume: number): this {
    this.volume = volume;
    return this;
  }
  setMute(mute: boolean): this {
    this.muted = mute;
    return this;
  }
}

it('loads defaults, clamps invalid volume ranges, and preserves settings when storage fails', () => {
  const values = new Map([[AUDIO_SETTINGS_KEY, '{broken']]);
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
  const settings = new AudioSettings(storage);
  expect(settings.current).toEqual(DEFAULT_AUDIO);
  settings.update({ muted: true, musicVolume: 2, sfxVolume: -1 });
  settings.update({ musicVolume: Number.NaN });
  expect(new AudioSettings(storage).current).toEqual({ muted: true, musicVolume: 1, sfxVolume: 0 });
  const unavailable = new AudioSettings({
    getItem: () => {
      throw new Error('private storage');
    },
    setItem: () => {
      throw new Error('storage quota');
    },
  });
  expect(unavailable.current).toEqual(DEFAULT_AUDIO);
  unavailable.update({ sfxVolume: 0.4 });
  expect(unavailable.current.sfxVolume).toBe(0.4);
});

it('waits for the gesture and unlock, reuses looping assets, and destroys stale sounds', () => {
  const added: FakeSound[] = [];
  const sound = Object.assign(new EventEmitter(), {
    locked: true,
    add(key: string) {
      const track = new FakeSound(key);
      added.push(track);
      return track;
    },
  });
  const events = new EventEmitter();
  // Opaque test keys only. The real manifest has no assets.
  const menu = 'music/fixture-menu';
  const stage = 'music/fixture-stage';
  const effect = 'music/fixture-mystery';
  const ambience = 'music/fixture-ambience';
  const loaded = new Set([menu, stage, effect, ambience].map((p) => `decodify-audio:${p}`));
  const game = { events, sound, cache: { audio: { exists: (key: string) => loaded.has(key) } } };
  const audio = new AudioManager(
    {
      music: { menu, sun: stage, rain: stage },
      ambience: { rain: ambience },
      sfx: { mystery: effect, jump: 'music/fixture-unavailable' },
    },
    new AudioSettings(),
  );

  audio.attach(game as unknown as Phaser.Game);
  audio.playMusic('menu');
  expect(added).toHaveLength(0);
  audio.begin();
  expect(added).toHaveLength(0);
  sound.locked = false;
  sound.emit('unlocked');
  expect(added).toHaveLength(1);
  audio.playMusic('sun', 'sun');
  audio.playMusic('rain', 'rain');
  expect(added).toHaveLength(3);
  expect(added[0].destroyed).toBe(true);

  audio.pauseMusic();
  expect(added[1].isPaused && added[2].isPaused).toBe(true);
  audio.setMusicVolume(0.6);
  expect(added[1].volume).toBe(0.6);
  expect(added[2].volume).toBeCloseTo(0.21);
  audio.resumeMusic();
  expect(added[1].isPaused || added[2].isPaused).toBe(false);
  expect(added).toHaveLength(3);

  audio.playSfx('jump'); // Configured but absent from the cache.
  audio.playSfx('relay'); // Unconfigured.
  audio.playSfx('mystery');
  audio.playSfx('mystery');
  expect(added).toHaveLength(4);
  expect(added[3].volume).toBe(0.7);
  audio.setSfxVolume(0.2);
  audio.setMuted(true);
  expect(added[3].volume).toBe(0.2);
  expect(added.slice(1).every((track) => track.muted)).toBe(true);
  added[3].emit('complete');
  audio.playSfx('mystery');
  expect(added).toHaveLength(4);

  audio.playMusic('complete');
  expect(added.slice(1).every((track) => track.destroyed)).toBe(true);
  audio.playMusic('menu');
  events.emit('destroy');
  expect(added.every((track) => track.destroyed)).toBe(true);
  expect(sound.listenerCount('unlocked')).toBe(0);
});
