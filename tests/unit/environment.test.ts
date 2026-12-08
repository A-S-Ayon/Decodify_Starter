import { describe, expect, it } from 'vitest';
import { allLevels } from '@/levels/worlds';
import { resolveEnvironment } from '@/config/theme';
import { validateLevel } from '@/utils/validateLevel';

describe('level environments', () => {
  it('registers a distinct environment and difficulty for each stage', () => {
    expect(allLevels().map(({ environment, difficulty }) => [environment, difficulty])).toEqual([
      ['sun', 'Easy'],
      ['rain', 'Medium'],
      ['fog', 'Hard'],
      ['ice', 'Very Hard'],
    ]);
    for (const level of allLevels()) expect(validateLevel(level).errors).toEqual([]);
  });

  it('accepts legacy theme-only levels and rejects unknown environments', () => {
    const level = allLevels()[0];
    expect(validateLevel({ ...level, theme: 'cave', environment: undefined }).errors).toEqual([]);
    expect(validateLevel({ ...level, environment: 'sand' }).errors).toEqual([
      expect.stringContaining('must be sun, rain, fog, or ice'),
    ]);
    expect(resolveEnvironment().movement).toEqual({ acceleration: 1, braking: 1 });
  });

  it('defines traction independently of the tuning defaults', () => {
    expect(resolveEnvironment('rain').movement).toEqual({ acceleration: 0.9, braking: 0.75 });
    expect(resolveEnvironment('ice').movement).toEqual({ acceleration: 0.55, braking: 0.18 });
    expect(resolveEnvironment('fog').movement).toEqual({ acceleration: 1, braking: 1 });
  });
});
