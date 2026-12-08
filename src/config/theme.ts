import type { EnvironmentType, Theme, ThemeName } from '@/types';

/**
 * Visual themes. A level picks one with `"theme": "cave"`.
 *
 * Colours are plain numbers so you can pass them straight to Phaser.
 * Add a theme here and it is instantly usable in any level JSON.
 */
export const THEMES: Record<ThemeName, Theme> = {
  // TODO(workshop): add your own theme here (challenge 7).
  meadow: {
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
  },
  cave: {
    sky: 0x191a2b,
    hillFar: 0x2b2d46,
    hillNear: 0x3a3d5c,
    cloud: 0x4b4e73,
    accent: 0x8f7bd8,
  },
  dusk: {
    sky: 0x3b2b57,
    hillFar: 0x5b3f74,
    hillNear: 0x7c4f7e,
    cloud: 0xf0b8a8,
    accent: 0xe38f5c,
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}

export interface MovementProfile {
  acceleration: number;
  braking: number;
}

interface Environment {
  label: string;
  symbol: string;
  accent: number;
  sky: [string, string];
  distant: string;
  near: string;
  terrain: { base: string; shadow: string; edge: string; top: string };
  movement: MovementProfile;
}

export const ENVIRONMENTS: Record<EnvironmentType, Environment> = {
  sun: {
    label: 'Sun',
    symbol: '☀',
    accent: 0xffd37c,
    sky: ['#4488b7', '#c6ead2'],
    distant: '#61ada2',
    near: '#34796c',
    terrain: { base: '#784a42', shadow: '#493039', edge: '#5bab69', top: '#d5ed91' },
    movement: { acceleration: 1, braking: 1 },
  },
  rain: {
    label: 'Rain',
    symbol: '≋',
    accent: 0x83ccfc,
    sky: ['#182947', '#628ca6'],
    distant: '#3e607b',
    near: '#29445c',
    terrain: { base: '#374759', shadow: '#1b253a', edge: '#547993', top: '#a5dbea' },
    movement: { acceleration: 0.9, braking: 0.75 },
  },
  fog: {
    label: 'Fog',
    symbol: '◈',
    accent: 0xc3abff,
    sky: ['#201637', '#6e6188'],
    distant: '#4b4067',
    near: '#332848',
    terrain: { base: '#4b3e5f', shadow: '#28243a', edge: '#8369a0', top: '#c3a8e1' },
    movement: { acceleration: 1, braking: 1 },
  },
  ice: {
    label: 'Ice',
    symbol: '✦',
    accent: 0x8af2e0,
    sky: ['#233b68', '#9bcad9'],
    distant: '#597aa4',
    near: '#416385',
    terrain: { base: '#306785', shadow: '#214364', edge: '#63b9c7', top: '#e0fff8' },
    movement: { acceleration: 0.55, braking: 0.25 },
  },
};

export function isEnvironment(value: unknown): value is EnvironmentType {
  return typeof value === 'string' && Object.hasOwn(ENVIRONMENTS, value);
}

export function resolveEnvironment(value?: EnvironmentType): Environment {
  return ENVIRONMENTS[value ?? 'sun'];
}

export type TerrainPart = 'top' | 'base' | 'oneway' | 'moving';

export function environmentTexture(environment: EnvironmentType, part: TerrainPart): string {
  return `terrain-${environment}-${part}`;
}
