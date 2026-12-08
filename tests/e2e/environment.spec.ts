import { expect, test } from '@playwright/test';
import type { GameScene } from '../../src/scenes/GameScene';
import type { EnvironmentType } from '../../src/types';

test('rain and ice change player traction, and entering sun restores baseline movement', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Title'));
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('LevelSelect'));
  await page.keyboard.press('KeyU');
  await page.keyboard.press('Digit2');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Game'));
  let now = await page.evaluate(() => {
    const game = window.__DECODIFY__!;
    game.loop.sleep();
    return game.loop.now;
  });

  const step = async (count: number) => {
    const result = await page.evaluate(
      ({ now, count }) => {
        const game = window.__DECODIFY__!;
        for (let i = 0; i < count; i++) {
          now += 1000 / 60;
          game.step(now, 1000 / 60);
        }
        const scene = game.scene.getScene('Game') as GameScene;
        return {
          now,
          speed: scene.player.body.velocity.x,
          environment: scene.levelDef.environment,
        };
      },
      { now, count },
    );
    now = result.now;
    return result;
  };

  const samples = new Map<EnvironmentType, { initial: number; braking: number }>();
  for (const [id, environment] of [
    ['1-2', 'rain'],
    ['1-4', 'ice'],
    ['1-1', 'sun'],
  ] as const) {
    if (environment !== 'rain') {
      await page.evaluate((levelId) => {
        window.__DECODIFY__!.scene.getScene('Game').scene.restart({ levelId });
      }, id);
    }
    expect((await step(20)).environment).toBe(environment);
    if (environment === 'ice') {
      await page.evaluate(() => {
        const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
        scene.player.body.reset(580, 467);
      });
      await step(8);
    }
    await page.keyboard.down('ArrowRight');
    const initial = (await step(4)).speed;
    expect((await step(20)).speed).toBeCloseTo(265);
    await page.keyboard.up('ArrowRight');
    const braking = (await step(4)).speed;
    samples.set(environment, { initial, braking });
  }
  const sun = samples.get('sun')!;
  const rain = samples.get('rain')!;
  const ice = samples.get('ice')!;
  expect(rain.initial / sun.initial).toBeCloseTo(0.9);
  expect(ice.initial / sun.initial).toBeCloseTo(0.55);
  expect((265 - rain.braking) / (265 - sun.braking)).toBeCloseTo(0.75);
  expect((265 - ice.braking) / (265 - sun.braking)).toBeCloseTo(0.25);
});

test('pause resumes, death restarts weather once, and game-over Enter retries', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Title'));
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('LevelSelect'));
  await page.keyboard.press('KeyU');
  await page.keyboard.press('Digit4');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Game'));
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Pause'));
  expect(await page.evaluate(() => window.__DECODIFY__!.scene.isPaused('Game'))).toBe(true);
  await page.keyboard.press('KeyP');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Game'));

  for (let life = 2; life >= 0; life--) {
    await page.evaluate(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
      scene.player.body.reset(340, scene.level.heightPx + 130);
    });
    if (life === 0) break;
    await page.waitForFunction(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
      return !scene.player.dead && scene.player.x < 100;
    });
    const weather = await page.evaluate(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Game');
      return scene.children
        .getChildren()
        .filter((child) => child.name.startsWith('weather-'))
        .map((child) => child.name);
    });
    expect(weather).toEqual(['weather-ice']);
  }

  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Result'));
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Game'));
  expect(
    await page.evaluate(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
      return [scene.levelDef.id, scene.player.dead, scene.activeCircuit];
    }),
  ).toEqual(['1-4', false, undefined]);
});

test.describe('touch HUD', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

  test('starts by touch, jumps on the HUD, and reuses pointers on restart', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Title'));
    const canvas = (await page.locator('canvas').boundingBox())!;
    const tap = (x: number, y: number) =>
      page.touchscreen.tap(
        canvas.x + (x * canvas.width) / 960,
        canvas.y + (y * canvas.height) / 540,
      );
    await tap(186, 350);
    await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('LevelSelect'));
    await tap(138, 300);
    await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Hud'));
    const pointers = () => page.evaluate(() => window.__DECODIFY__!.input.pointersTotal);
    expect(await pointers()).toBe(3);
    await tap(876, 448);
    await page.waitForFunction(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
      return scene.player.y < 455;
    });
    await tap(928, 29);
    await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Pause'));
    await tap(300, 292);
    await page.waitForFunction(
      () =>
        window.__DECODIFY__?.scene.isActive('Game') &&
        !window.__DECODIFY__?.scene.isActive('Pause'),
    );
    expect(await pointers()).toBe(3);
  });
});
