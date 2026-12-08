import Phaser from 'phaser';
import { seededRandom } from '@/utils/math';

/**
 * All art in the starter is **generated at runtime** with the canvas API.
 *
 * That is a deliberate choice:
 *  - no external asset downloads, no licensing questions
 *  - every pixel is replaceable — see docs/ASSETS.md
 *  - participants can read exactly how a sprite is made
 *
 * To use your own art, drop a PNG in `public/assets/` and either load it in
 * PreloadScene or replace a generator here.
 */

export const TEX = {
  hero: 'hero',
  walker: 'walker',
  drone: 'drone',
  batbot: 'batbot',
  shellbot: 'shellbot',
  frostCrawler: 'frost-crawler',
  glossyIce: 'glossy-ice',
  npc: 'npc',
  coin: 'coin',
  goal: 'goal',
  spring: 'spring',
  spike: 'spike',
  platform: 'platform',
  particle: 'particle',
  tileGrass: 'tile-grass',
  tileDirt: 'tile-dirt',
  tileOneway: 'tile-oneway',
} as const;

/** The default hero extends the original eight frames with expression and movement poses. */
export const HERO_FRAME_SIZE = 32;
export const HERO_FRAME_COUNT = 14;

type Ctx = CanvasRenderingContext2D;

export function makeCanvas(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: Ctx) => void,
): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  texture.refresh();
}

function rounded(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function circle(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}

/* ------------------------------------------------------------------ tiles */

function drawDirt(ctx: Ctx): void {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, 0, 32, 32);

  // subtle banding so large ground masses do not look flat
  ctx.fillStyle = 'rgba(0, 0, 0, 0.10)';
  ctx.fillRect(0, 22, 32, 10);

  const rand = seededRandom(7);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(Math.floor(rand() * 28), 10 + Math.floor(rand() * 20), 3, 2);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(Math.floor(rand() * 28), 4 + Math.floor(rand() * 16), 2, 2);
  }

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 31, 31);
}

function drawGrassTop(ctx: Ctx): void {
  drawDirt(ctx);

  ctx.fillStyle = '#4fae56';
  ctx.fillRect(0, 0, 32, 9);
  ctx.fillStyle = '#6fd272';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.fillRect(0, 9, 32, 2);

  // little blades poking down into the dirt
  ctx.fillStyle = '#4fae56';
  for (let i = 0; i < 4; i++) {
    const x = 3 + i * 8;
    ctx.fillRect(x, 9, 3, 3);
    ctx.fillRect(x + 1, 12, 1, 2);
  }
}

function drawOneway(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#c98a4b';
  ctx.fillRect(0, 6, 32, 8);
  ctx.fillStyle = '#e8ab63';
  ctx.fillRect(0, 6, 32, 3);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, 12, 32, 2);
  // a hint of support so the platform reads as solid
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(6, 14, 3, 4);
  ctx.fillRect(23, 14, 3, 4);
}

function drawSpike(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#713542';
  ctx.fillRect(2, 26, 28, 5);
  ctx.fillStyle = '#ffc078';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 7;
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x + 3.5, 12);
    ctx.lineTo(x + 7, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#fff2ce';
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 7;
    ctx.fillRect(x + 3, 16, 1, 8);
  }
}

function drawSpring(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // base
  ctx.fillStyle = '#4b5563';
  ctx.fillRect(3, 27, 26, 5);
  // coil
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(9, 26);
  ctx.lineTo(23, 23);
  ctx.lineTo(9, 20);
  ctx.lineTo(23, 17);
  ctx.stroke();
  // top plate
  ctx.fillStyle = '#ef476f';
  rounded(ctx, 4, 11, 24, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#ff7a99';
  ctx.fillRect(6, 11, 20, 3);
}

function drawPlatform(ctx: Ctx): void {
  ctx.clearRect(0, 0, 96, 24);
  ctx.fillStyle = '#b07a3c';
  rounded(ctx, 0, 2, 96, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#d79a55';
  ctx.fillRect(2, 3, 92, 5);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(2, 17, 92, 3);
  ctx.fillStyle = '#5d3d1c';
  [10, 48, 86].forEach((x) => {
    circle(ctx, x, 11, 2);
    ctx.fill();
  });
}

/* ------------------------------------------------------------------- items */

function drawCoin(ctx: Ctx): void {
  ctx.clearRect(0, 0, 24, 24);
  circle(ctx, 12, 12, 10);
  ctx.fillStyle = '#c98a12';
  ctx.fill();
  circle(ctx, 12, 12, 8);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  circle(ctx, 12, 12, 5);
  ctx.fillStyle = '#f2b632';
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(9, 8, 3, Math.PI * 0.9, Math.PI * 1.7);
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b8790a';
  ctx.fillRect(11, 7, 2, 10);
}

function drawGoal(ctx: Ctx): void {
  ctx.fillStyle = '#101e33';
  ctx.fillRect(2, 86, 28, 10);
  ctx.fillRect(7, 21, 7, 66);
  ctx.fillRect(4, 11, 24, 19);
  ctx.fillStyle = '#456f85';
  ctx.fillRect(14, 25, 4, 61);
  ctx.fillRect(3, 86, 26, 3);
  ctx.fillStyle = '#acfbe5';
  ctx.fillRect(7, 14, 18, 12);
  ctx.fillRect(10, 7, 12, 3);
  ctx.fillRect(13, 2, 6, 3);
  ctx.fillStyle = '#173950';
  ctx.fillRect(10, 18, 6, 3);
  ctx.fillRect(15, 21, 3, 2);
  ctx.fillRect(18, 16, 3, 5);
  ctx.fillStyle = '#ffd49a';
  for (let y = 40; y < 83; y += 13) ctx.fillRect(7, y, 5, 3);
}

function drawNpc(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // antenna
  ctx.strokeStyle = '#9fb4cc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 7);
  ctx.lineTo(16, 3);
  ctx.stroke();
  circle(ctx, 16, 3, 2);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  // body
  ctx.fillStyle = '#5aa9f2';
  rounded(ctx, 7, 7, 18, 20, 7);
  ctx.fill();
  ctx.fillStyle = '#8ac6ff';
  rounded(ctx, 9, 8, 14, 8, 5);
  ctx.fill();
  // visor
  ctx.fillStyle = '#122030';
  rounded(ctx, 9, 14, 14, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#7ef2d0';
  circle(ctx, 13, 17, 1.6);
  ctx.fill();
  circle(ctx, 19, 17, 1.6);
  ctx.fill();
  // feet
  ctx.fillStyle = '#2f5f8f';
  rounded(ctx, 8, 26, 6, 4, 2);
  ctx.fill();
  rounded(ctx, 18, 26, 6, 4, 2);
  ctx.fill();
}

function drawWalker(ctx: Ctx): void {
  // two 32×32 frames side by side
  ctx.clearRect(0, 0, 64, 32);
  const frame = (ox: number, squash: number, footShift: number) => {
    const h = 18 + squash;
    const top = 30 - h;
    ctx.fillStyle = '#8f5cf7';
    rounded(ctx, ox + 6, top, 20, h, 8);
    ctx.fill();
    ctx.fillStyle = '#b58bff';
    rounded(ctx, ox + 8, top + 2, 16, 7, 5);
    ctx.fill();

    // eyes
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 12, top + 8, 3);
    ctx.fill();
    circle(ctx, ox + 20, top + 8, 3);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    circle(ctx, ox + 12.8, top + 8.4, 1.4);
    ctx.fill();
    circle(ctx, ox + 20.8, top + 8.4, 1.4);
    ctx.fill();

    // feet
    ctx.fillStyle = '#4a2f99';
    rounded(ctx, ox + 7 + footShift, 27, 7, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 18 - footShift, 27, 7, 4, 2);
    ctx.fill();
  };
  frame(0, 0, 1);
  frame(32, 2, -1);
}

function drawHero(ctx: Ctx): void {
  const ink = '#111a31';
  for (let i = 0; i < HERO_FRAME_COUNT; i++) {
    ctx.save();
    ctx.translate(i * HERO_FRAME_SIZE, 0);
    const run = i >= 1 && i <= 4;
    const step = run ? i - 1 : 0;
    const low = i === 8 || i === 10 || i === 13 ? 2 : 0;
    const lean = i === 11 || i === 12 ? -2 : run ? 1 : 0;
    const helmetY = 6 + low + (run ? step % 2 : 0);
    const boot = (x: number, y: number) => {
      ctx.fillStyle = ink;
      ctx.fillRect(x, y, 7, 5);
      ctx.fillStyle = '#68839b';
      ctx.fillRect(x + 1, y + 1, 5, 2);
    };
    boot(run ? [7, 11, 14, 9][step] : i === 6 ? 6 : 9, i === 5 ? 24 : run && step % 2 ? 25 : 26);
    boot(
      run ? [17, 14, 10, 16][step] : i === 12 ? 20 : 17,
      i === 5 ? 22 : run && step % 2 === 0 ? 25 : 26,
    );

    // Utility suit, chin and sleeves.
    ctx.fillStyle = ink;
    ctx.fillRect(8 + lean, 16 + low, 17, 11 - low);
    ctx.fillRect(5 + lean, i === 5 ? 13 : 19, 5, 6);
    ctx.fillStyle = i === 7 ? '#f17574' : '#d98956';
    ctx.fillRect(9 + lean, 18 + low, 15, 8 - low);
    ctx.fillStyle = '#ffc876';
    ctx.fillRect(10 + lean, 19 + low, 7, 4);
    ctx.fillRect(6 + lean, i === 5 ? 14 : 20, 3, 4);

    // Amber helmet and a visor with separate expression and glint pixels.
    const head = 7 + lean;
    ctx.fillStyle = ink;
    ctx.fillRect(head + 3, helmetY - 2, 15, 17);
    ctx.fillRect(head, helmetY + 1, 21, 11);
    ctx.fillStyle = '#e89e53';
    ctx.fillRect(head + 4, helmetY - 1, 13, 15);
    ctx.fillRect(head + 1, helmetY + 2, 19, 9);
    ctx.fillStyle = '#fff0a2';
    ctx.fillRect(head + 4, helmetY, 10, 2);
    ctx.fillRect(head + 2, helmetY + 2, 3, 2);
    ctx.fillStyle = '#233d57';
    ctx.fillRect(head + 5, helmetY + 4, 15, 8);
    ctx.fillStyle = '#47728b';
    ctx.fillRect(head + 6, helmetY + 5, 13, 1);
    ctx.fillStyle = i === 7 ? '#ff9e9f' : '#dafff3';
    for (const x of [9, 15]) {
      ctx.fillRect(head + x, helmetY + 6, 2, i === 9 || i === 13 ? 1 : i === 6 ? 4 : 3);
    }
    ctx.fillStyle = '#ef6379';
    ctx.fillRect(head + 2, helmetY + 13, 18, 3);
    ctx.fillRect(head - (run || i === 6 ? 5 : 3), helmetY + (i === 6 ? 10 : 13), 7, 3);
    ctx.fillStyle = '#ff9aa2';
    ctx.fillRect(head + 5, helmetY + 13, 10, 1);
    ctx.restore();
  }
}

function drawAircraft(ctx: Ctx, bat: boolean): void {
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(i * 32, 0);
    ctx.fillStyle = '#18233b';
    if (bat) {
      const wingY = [7, 4, 11, 16][i];
      ctx.beginPath();
      ctx.moveTo(1, wingY);
      ctx.lineTo(15, 11);
      ctx.lineTo(31, wingY);
      ctx.lineTo(29, wingY + 10);
      ctx.lineTo(22, 20);
      ctx.lineTo(11, 20);
      ctx.lineTo(4, wingY + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b18cdf';
      ctx.fillRect(4, wingY + 4, 5, 3);
      ctx.fillRect(23, wingY + 4, 5, 3);
    } else {
      ctx.fillRect(2, 11, 28, 14);
      ctx.fillStyle = '#72dfec';
      const blade = [29, 21, 11, 22][i];
      ctx.fillRect((32 - blade) / 2, 6, blade, 2);
      ctx.fillRect(14, 8, 4, 4);
    }
    ctx.fillStyle = bat ? '#744c9c' : '#317c9b';
    ctx.fillRect(8, 12, 16, 13);
    ctx.fillStyle = '#13243c';
    ctx.fillRect(9, 15, 14, 7);
    ctx.fillStyle = bat ? '#ffb88a' : '#b2fff3';
    ctx.fillRect(12, 17, 3, 2);
    ctx.fillRect(18, 17, 3, 2);
    ctx.fillRect(14, 24, 4, 2);
    ctx.restore();
  }
}

function drawGroundRobot(ctx: Ctx, frost: boolean): void {
  const count = frost ? 2 : 4;
  for (let frame = 0; frame < count; frame++) {
    ctx.save();
    ctx.translate(frame * 32, 0);
    const shell = frame >= 2;
    const top = shell ? 16 : 10;
    ctx.fillStyle = '#16213a';
    ctx.fillRect(3, top + 3, 26, 28 - top);
    ctx.fillRect(7, top, 18, 3);
    ctx.fillRect(5, 28, 9, 3);
    ctx.fillRect(frame % 2 ? 17 : 19, 28, 7, 3);
    ctx.fillStyle = frost ? '#6898b8' : '#748d59';
    ctx.fillRect(6, top + 3, 20, 24 - top);
    ctx.fillStyle = frost ? '#d8f8ff' : '#e5bd79';
    ctx.fillRect(9, top + 2, 13, 3);
    ctx.fillStyle = shell ? '#ffc783' : '#202b40';
    ctx.fillRect(9, top + 7, 13, 3);
    if (!shell) {
      ctx.fillStyle = '#ffd3a1';
      ctx.fillRect(14, 17, 2, 2);
      ctx.fillRect(20, 17, 2, 2);
    }
    if (frost) {
      for (const x of [6, 13, 20]) {
        ctx.fillStyle = '#18233f';
        ctx.fillRect(x + 2, 3, 2, 8);
        ctx.fillStyle = '#fff1b3';
        ctx.fillRect(x + 3, 4, 1, 7);
        ctx.fillRect(x + 1, 8, 5, 4);
        ctx.fillStyle = '#e78a71';
        ctx.fillRect(x + 1, 10, 5, 2);
      }
    }
    if (frame === 3) {
      ctx.fillStyle = '#ffd87e';
      ctx.fillRect(1, 22, 5, 1);
      ctx.fillRect(26, 24, 6, 1);
    }
    ctx.restore();
  }
}

function drawGlossyIce(ctx: Ctx): void {
  ctx.fillStyle = '#2f6686';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#cafffb';
  ctx.fillRect(0, 0, 32, 3);
  ctx.fillStyle = '#6de0ef';
  ctx.fillRect(0, 3, 32, 6);
  ctx.fillStyle = '#d8fff9';
  ctx.fillRect(3, 5, 12, 2);
  ctx.fillRect(19, 4, 7, 2);
  ctx.strokeStyle = '#83e2ee';
  ctx.beginPath();
  ctx.moveTo(5, 17);
  ctx.lineTo(12, 11);
  ctx.lineTo(20, 12);
  ctx.lineTo(28, 7);
  ctx.stroke();
  ctx.fillStyle = '#25465e';
  ctx.fillRect(0, 29, 32, 3);
}

/* ------------------------------------------------------------------- entry */

export function createGameTextures(scene: Phaser.Scene): void {
  makeCanvas(scene, TEX.tileDirt, 32, 32, drawDirt);
  makeCanvas(scene, TEX.tileGrass, 32, 32, drawGrassTop);
  makeCanvas(scene, TEX.tileOneway, 32, 32, drawOneway);
  makeCanvas(scene, TEX.spike, 32, 32, drawSpike);
  makeCanvas(scene, TEX.spring, 32, 32, drawSpring);
  makeCanvas(scene, TEX.platform, 96, 24, drawPlatform);
  makeCanvas(scene, TEX.coin, 24, 24, drawCoin);
  makeCanvas(scene, TEX.goal, 32, 96, drawGoal);
  makeCanvas(scene, TEX.npc, 32, 32, drawNpc);
  makeCanvas(scene, TEX.walker, 64, 32, drawWalker);
  makeCanvas(scene, TEX.particle, 8, 8, (ctx) => {
    circle(ctx, 4, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });

  // Hero and walker are strips, so we slice them into frames manually.
  makeCanvas(scene, TEX.hero, HERO_FRAME_SIZE * HERO_FRAME_COUNT, HERO_FRAME_SIZE, (ctx) => {
    drawHero(ctx);
  });
  addStripFrames(scene, TEX.hero, HERO_FRAME_COUNT, HERO_FRAME_SIZE);

  addStripFrames(scene, TEX.walker, 2, 32);
  makeCanvas(scene, TEX.drone, 128, 32, (ctx) => drawAircraft(ctx, false));
  makeCanvas(scene, TEX.batbot, 128, 32, (ctx) => drawAircraft(ctx, true));
  makeCanvas(scene, TEX.glossyIce, 32, 32, drawGlossyIce);
  addStripFrames(scene, TEX.drone, 4, 32);
  addStripFrames(scene, TEX.batbot, 4, 32);
  makeCanvas(scene, TEX.shellbot, 128, 32, (ctx) => drawGroundRobot(ctx, false));
  makeCanvas(scene, TEX.frostCrawler, 64, 32, (ctx) => drawGroundRobot(ctx, true));
  addStripFrames(scene, TEX.shellbot, 4, 32);
  addStripFrames(scene, TEX.frostCrawler, 2, 32);
}

function addStripFrames(scene: Phaser.Scene, key: string, count: number, size: number): void {
  const texture = scene.textures.get(key);
  if (texture.frameTotal > 1) return;
  for (let i = 0; i < count; i++) {
    texture.add(i, 0, i * size, 0, size, size);
  }
}
