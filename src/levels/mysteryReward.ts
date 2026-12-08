export type MysteryReward = 'coin' | 'score';

export function isMysteryReward(value: unknown): value is MysteryReward {
  return value === 'coin' || value === 'score';
}
