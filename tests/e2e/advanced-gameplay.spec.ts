import { expect, test, type Page } from '@playwright/test';
import type { GameScene } from '../../src/scenes/GameScene';
import type { Enemy } from '../../src/entities/Enemy';
import type { Batbot } from '../../src/entities/enemies/Batbot';
import type { MysteryBlock } from '../../src/entities/MysteryBlock';
import { manualClock } from './manualClock';

async function start(page: Page, stage: number) {
  await page.goto('/');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Title'));
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('LevelSelect'));
  if (stage > 1) await page.keyboard.press('KeyU');
  await page.keyboard.press(`Digit${stage}`);
  await page.waitForFunction(() => window.__DECODIFY__?.scene.isActive('Hud'));
}

function hearts(page: Page) {
  return page.evaluate(() => {
    const hud = window.__DECODIFY__!.scene.getScene('Hud');
    return (hud as unknown as { livesText: { text: string } }).livesText.text;
  });
}

test('drone patrols and bobs, damages on contact, and can be stomped', async ({ page }) => {
  await start(page, 2);
  const step = await manualClock(page);
  const locate = () =>
    page.evaluate(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Game');
      const drone = scene.children.getByName('enemy.drone') as Enemy;
      return { x: drone.x, y: drone.y, frame: drone.frame.name };
    });
  const before = await locate();
  await step(14);
  const after = await locate();
  expect(Math.abs(after.x - before.x)).toBeGreaterThan(5);
  expect(Math.abs(after.y - before.y)).toBeGreaterThan(1);
  await step(5);
  expect(new Set([before.frame, after.frame, (await locate()).frame]).size).toBeGreaterThan(1);

  const placeAtDrone = (verticalOffset: number) =>
    page.evaluate((dy) => {
      const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
      const drone = scene.children.getByName('enemy.drone') as Enemy;
      scene.player.body.reset(drone.x + (dy ? 0 : 14), drone.y + dy);
      if (dy) scene.player.body.setVelocityY(240);
    }, verticalOffset);
  await placeAtDrone(0);
  await step(3);
  expect(await hearts(page)).toBe('♥♥♡');
  await page.keyboard.press('KeyR');
  await step(15);

  await page.evaluate(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    scene.groups.coins.clear(true, true);
  });
  const scoreBefore = Number(
    await page.evaluate(() => {
      const hud = window.__DECODIFY__!.scene.getScene('Hud') as unknown as {
        scoreText: { text: string };
      };
      return hud.scoreText.text.split(' ')[1];
    }),
  );
  await placeAtDrone(-32);
  await step(9);
  const outcome = await page.evaluate(() => {
    const game = window.__DECODIFY__!;
    const scene = game.scene.getScene('Game') as GameScene;
    const drone = scene.children.getByName('enemy.drone') as Enemy;
    const hud = game.scene.getScene('Hud') as unknown as { scoreText: { text: string } };
    return {
      alive: drone?.alive ?? false,
      velocity: scene.player.body.velocity.y,
      score: hud.scoreText.text,
    };
  });
  expect(outcome).toMatchObject({ alive: false, score: `SCORE ${scoreBefore + 125}` });
  expect(outcome.velocity).toBeLessThan(0);
});

test('Batbot telegraphs before diving and returns to its lane after a dodge', async ({ page }) => {
  await start(page, 3);
  const step = await manualClock(page);
  const bat = () =>
    page.evaluate(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Game');
      const object = scene.children.getByName('enemy.batbot') as Batbot;
      return {
        x: object.x,
        y: object.y,
        state: object.flightState,
        warning: scene.children.getChildren().some((child) => {
          const text = child as Phaser.GameObjects.Text;
          return text.text === '!' && text.visible;
        }),
      };
    });
  const home = await bat();
  await page.evaluate(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    scene.player.body.reset(1515, 435);
  });
  await step(6);
  expect(await bat()).toMatchObject({ state: 'warning', warning: true });
  await page.evaluate(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    scene.player.body.reset(1456, 435);
  });
  await step(42);
  const dive = await bat();
  expect(dive.warning).toBe(false);
  expect(dive.y - home.y).toBeGreaterThan(28);
  await page.evaluate(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    scene.player.body.reset(48, 467);
  });
  await step(105);
  const recovered = await bat();
  expect(recovered.state).toBe('patrol');
  expect(recovered.y).toBeCloseTo(home.y, 0);
  expect(await hearts(page)).toBe('♥♥♥');
});

for (const lost of [1, 2]) {
  test(`heart block stays intact when full and restores one after ${lost} lost lives`, async ({
    page,
  }) => {
    await start(page, 1);
    const step = await manualClock(page);
    await step(36);
    const readBlock = () =>
      page.evaluate(() => {
        const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
        return (scene.groups.mysteries.getChildren() as MysteryBlock[]).find(
          ({ reward }) => reward === 'heart',
        )!.spent;
      });
    const hit = async () => {
      await page.evaluate(() => {
        const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
        scene.player.body.reset(112, 467);
      });
      await step(6);
      await page.keyboard.down('Space');
      await step(14);
      await page.keyboard.up('Space');
    };
    await hit();
    const toast = page.evaluate(() => {
      const hud = window.__DECODIFY__!.scene.getScene('Hud') as unknown as {
        toast: { text: string };
      };
      return hud.toast.text;
    });
    expect(await toast).toBe('HEARTS FULL');
    expect(await readBlock()).toBe(false);

    for (let i = 0; i < lost; i++) {
      await page.evaluate(() => {
        const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
        scene.player.body.reset(300, scene.level.heightPx + 135);
      });
      await step(72);
    }

    await hit();
    const expected = lost === 1 ? '♥♥♥' : '♥♥♡';
    expect(await hearts(page)).toBe(expected);
    expect(await readBlock()).toBe(true);
    await hit();
    expect(await hearts(page)).toBe(expected);
  });
}

test('glossy ice preserves momentum, slows turns, and returns to normal ice off the patch', async ({
  page,
}) => {
  await start(page, 4);
  const step = await manualClock(page);
  const position = (x: number) =>
    page.evaluate((x) => {
      const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
      scene.player.body.reset(x, 467);
      scene.player.body.setVelocityX(200);
    }, x);
  const motion = () =>
    page.evaluate(() => {
      const { player } = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
      return {
        glossy: player.glossy,
        sliding: player.sliding,
        vx: player.body.velocity.x,
        dimensions: [player.body.width, player.body.height],
      };
    });

  await position(120);
  await step(7);
  const coast = await motion();
  expect(coast).toMatchObject({ glossy: true, sliding: true, dimensions: [16, 24] });
  expect(coast.vx).toBeGreaterThan(185);
  await page.keyboard.down('ArrowLeft');
  await step(9);
  await page.keyboard.up('ArrowLeft');
  expect((await motion()).vx).toBeGreaterThan(150);

  await position(580);
  await step(7);
  const regularIce = await motion();
  expect(regularIce).toMatchObject({ glossy: false, sliding: false });
  expect(regularIce.vx).toBeLessThan(coast.vx - 35);
});

test('Shellbot can be stomped, kicked, and used to defeat another enemy once', async ({ page }) => {
  await start(page, 2);
  const step = await manualClock(page);
  await page.evaluate(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    scene.groups.coins.clear(true, true);
    const shell = scene.children.getByName('enemy.shellbot') as Enemy;
    const walker = (scene.groups.enemies.getChildren() as Enemy[]).find(
      (e) => e.texture.key === 'walker',
    )!;
    shell.body.reset(700, 464);
    walker.body.reset(780, 464);
    scene.player.body.reset(700, 432);
    scene.player.body.setVelocityY(230);
  });
  const read = () =>
    page.evaluate(() => {
      const game = window.__DECODIFY__!;
      const scene = game.scene.getScene('Game') as GameScene;
      const shell = scene.children.getByName('enemy.shellbot') as Enemy & { shellState: string };
      const walker = (scene.groups.enemies.getChildren() as Enemy[]).find(
        (e) => e.texture.key === 'walker',
      );
      const hud = game.scene.getScene('Hud') as unknown as { scoreText: { text: string } };
      return { state: shell.shellState, walker: walker?.alive ?? false, score: hud.scoreText.text };
    });
  await step(9);
  expect(await read()).toEqual({ state: 'shell', walker: true, score: 'SCORE 100' });
  await page.evaluate(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    scene.player.body.reset(580, 467);
  });
  await step(15);
  await page.evaluate(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    const shell = scene.children.getByName('enemy.shellbot') as Enemy;
    scene.player.body.reset(shell.x - 15, 467);
  });
  await step(4);
  expect((await read()).state).toBe('rolling');
  await step(22);
  expect(await read()).toEqual({ state: 'rolling', walker: false, score: 'SCORE 200' });
  expect(await hearts(page)).toBe('♥♥♥');
});

test('the spiked crawler damages a descending player instead of taking a stomp', async ({
  page,
}) => {
  await start(page, 4);
  const step = await manualClock(page);
  await page.evaluate(() => {
    const scene = window.__DECODIFY__!.scene.getScene('Game') as GameScene;
    const crawler = scene.children.getByName('enemy.frostCrawler') as Enemy;
    scene.player.body.reset(crawler.x, crawler.y - 32);
    scene.player.body.setVelocityY(230);
  });
  await step(8);
  expect(await hearts(page)).toBe('♥♥♡');
  expect(
    await page.evaluate(() => {
      const scene = window.__DECODIFY__!.scene.getScene('Game');
      return (scene.children.getByName('enemy.frostCrawler') as Enemy).alive;
    }),
  ).toBe(true);
});
