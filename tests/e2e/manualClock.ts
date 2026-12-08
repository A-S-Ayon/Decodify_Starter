import type { Page } from '@playwright/test';

/** Step actual Phaser physics with a fixed clock for collision and input tests. */
export async function manualClock(page: Page) {
  let time = await page.evaluate(() => {
    const game = window.__DECODIFY__!;
    game.loop.sleep();
    return game.loop.now;
  });
  return async (frames: number) => {
    time = await page.evaluate(
      ({ frames, time }) => {
        const game = window.__DECODIFY__!;
        for (let i = 0; i < frames; i++) {
          time += 1000 / 60;
          game.step(time, 1000 / 60);
        }
        return time;
      },
      { frames, time },
    );
  };
}
