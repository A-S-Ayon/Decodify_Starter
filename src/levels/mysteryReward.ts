export type MysteryReward = 'coin' | 'score' | 'heart';

export function isMysteryReward(value: unknown): value is MysteryReward {
  return value === 'coin' || value === 'score' || value === 'heart';
}
