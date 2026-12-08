import { expect, test, type Page } from '@playwright/test';
import type { MysteryBlock } from '../../src/entities/MysteryBlock';
import type { GameScene } from '../../src/scenes/GameScene';

async function start(page: Page, stage = 1): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Title'));
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('LevelSelect'));
  if (stage > 1) await page.keyboard.press('KeyU');
  await page.keyboard.press(`Digit${stage}`);
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Game'));
}

async function stats(page: Page) {
  return page.evaluate(() => {
    const game = window.__DECODIFY__!;
    const scene = game.scene.getScene('Game') as GameScene;
    const block = scene.groups.mysteries.getChildren()[0] as MysteryBlock;
    const hud = game.scene.getScene('Hud') as unknown as {
      coinsText: { text: string };
      scoreText: { text: string };
    };
    return { spent: block.spent, coins: hud.coinsText.text, score: hud.scoreText.text };
  });
}

for (const [stage, coins, score] of [
  [1, '1', 'SCORE 10'],
  [2, '0', 'SCORE 100'],
] as const) {
  test(`stage ${stage} mystery block gives its reward once from below and resets`, async ({
    page,
  }) => {
    await start(page, stage);
    const position = async (fromAbove: boolean) => {
      await page.evaluate((above) => {
        const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
        const block = scene.groups.mysteries.getChildren()[0] as MysteryBlock;
        scene.player.body.reset(block.x, above ? block.body.top - 18 : 467);
      }, fromAbove);
      await page.waitForFunction(() => {
        const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
        return scene.player.body.blocked.down;
      });
    };

    await position(true);
    expect(await stats(page)).toEqual({ spent: false, coins: '0', score: 'SCORE 0' });
    await position(false);
    await page.keyboard.press('Space', { delay: 180 });
    await expect.poll(() => stats(page)).toEqual({ spent: true, coins, score });
    await position(false);
    await page.keyboard.press('Space', { delay: 180 });
    expect(await stats(page)).toEqual({ spent: true, coins, score });

    await page.keyboard.press('KeyR');
    await expect.poll(async () => (await stats(page)).spent).toBe(false);
  });
}

test('goal flag rises before the result and progress is saved', async ({ page }) => {
  await start(page);
  const initial = await page.evaluate(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    const flag = scene.children.getByName('goal.flag') as Phaser.GameObjects.Graphics;
    const goal = scene.level.goal!;
    scene.player.body.reset(goal.x, goal.y - 30);
    return flag.y;
  });
  await page.waitForFunction((y) => {
    const scene = window.__DECODIFY__!.scene.getScene('Game');
    const flag = scene.children.getByName('goal.flag') as Phaser.GameObjects.Graphics | null;
    return flag && flag.y < y - 30;
  }, initial);
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Result'));
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('decodify.save.v1')!));
  expect(saved.unlocked).toContain('1-2');
  expect(saved.best['1-1']).toBeDefined();
});

test('pause settings are independent, persist after refresh, and request no audio without assets', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'media' || /\.(wav|mp3|ogg|m4a)(\?|$)/.test(request.url())) {
      requests.push(request.url());
    }
  });
  await start(page);
  const pause = async () => {
    await page.keyboard.press('KeyP');
    await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Pause'));
    expect(
      await page.evaluate(
        () =>
          window.__DECODIFY__!.scene.isPaused('Game') && window.__DECODIFY__!.scene.isPaused('Hud'),
      ),
    ).toBe(true);
  };
  await pause();
  const canvas = (await page.locator('canvas').boundingBox())!;
  const click = (x: number, y: number) =>
    page.mouse.click(canvas.x + (canvas.width * x) / 960, canvas.y + (canvas.height * y) / 540);
  await click(769, 292);
  await click(518, 372);
  await page.keyboard.press('KeyM');
  const readSettings = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('decodify.audio.v1')!));
  let prefs = await readSettings();
  expect(prefs.muted).toBe(true);
  expect(prefs.musicVolume).toBeCloseTo(0.35);
  expect(prefs.sfxVolume).toBeCloseTo(0.65);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Game'));
  await start(page);
  await pause();
  expect(await readSettings()).toEqual(prefs);
  await click(645, 230);
  prefs = await readSettings();
  expect(prefs.muted).toBe(false);
  expect(requests).toEqual([]);
});
