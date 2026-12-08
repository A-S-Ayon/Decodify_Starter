import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { ENVIRONMENTS, environmentTexture, type TerrainPart } from '@/config/theme';
import { seededRandom } from '@/utils/math';
import { makeCanvas } from './textures';
import type { EnvironmentType } from '@/types';

type Canvas = CanvasRenderingContext2D;
const WIDTH = GAME.WIDTH / 2;
const HEIGHT = GAME.HEIGHT / 2;
const layers = ['sky', 'distant', 'near'] as const;
export const previewTexture = (id: EnvironmentType): string => `vista-${id}-preview`;

function polygon(ctx: Canvas, color: string, points: number[]): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function cloud(ctx: Canvas, x: number, y: number, size: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, size, 8);
  ctx.fillRect(x + size * 0.16, y - 5, size * 0.68, 8);
  ctx.fillRect(x + size * 0.38, y - 10, size * 0.32, 8);
}

function sky(ctx: Canvas, id: EnvironmentType): void {
  const palette = ENVIRONMENTS[id];
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, palette.sky[0]);
  gradient.addColorStop(1, palette.sky[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  if (id === 'sun' || id === 'ice') {
    const glow = ctx.createRadialGradient(370, 63, 5, 370, 63, 82);
    glow.addColorStop(0, id === 'sun' ? '#ffe99e' : '#c8ffff');
    glow.addColorStop(1, '#fff6c800');
    ctx.fillStyle = glow;
    ctx.fillRect(286, 0, 168, 148);
    ctx.fillStyle = id === 'sun' ? '#fff0b5' : '#e1f9fa';
    ctx.beginPath();
    ctx.arc(370, 63, id === 'sun' ? 22 : 13, 0, Math.PI * 2);
    ctx.fill();
  }

  const random = seededRandom(56);
  if (id === 'fog' || id === 'ice') {
    ctx.fillStyle = '#d0e4fc88';
    for (let i = 0; i < 56; i++) ctx.fillRect(8 + random() * 464, 12 + random() * 140, 1, 1);
  }
  for (let i = 0; i < 13; i++) {
    const size = 25 + Math.floor(random() * 56);
    const ink = id === 'rain' ? '#9bb5cc39' : id === 'fog' ? '#c2a4d629' : '#e9fff8a0';
    cloud(ctx, ((i * 61) % 445) - 15, 30 + Math.floor(random() * 104), size, ink);
  }
  if (id === 'rain') {
    polygon(ctx, '#cbe4ff88', [349, 65, 337, 89, 349, 88, 339, 111, 362, 81, 350, 83, 357, 65]);
  }
}

function distant(ctx: Canvas, id: EnvironmentType): void {
  const { distant, sky } = ENVIRONMENTS[id];
  if (id === 'ice') {
    for (const [x, y, w] of [
      [-35, 98, 156],
      [51, 72, 183],
      [181, 116, 144],
      [278, 65, 160],
      [369, 110, 152],
    ]) {
      polygon(ctx, distant, [x, 241, x + w * 0.56, y, x + w, 241]);
      polygon(ctx, '#aac9e1', [
        x + w * 0.56,
        y,
        x + w * 0.77,
        157,
        x + w * 0.53,
        135,
        x + w * 0.4,
        151,
        x + w * 0.32,
        146,
      ]);
      polygon(ctx, '#395d8b88', [x + w * 0.56, y, x + w, 241, x + w * 0.64, 241]);
    }
    return;
  }

  ctx.fillStyle = distant;
  for (let x = 0; x <= WIDTH; x += 96) {
    ctx.beginPath();
    ctx.ellipse(x, 245, 96, 64 + (x % 128) / 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (id === 'sun') return;

  for (let i = 0; i < 10; i++) {
    const x = 18 + i * 46;
    const y = 139 + ((i * 31) % 36);
    ctx.fillStyle = distant;
    ctx.fillRect(x, y, 19, HEIGHT - y);
    ctx.fillRect(x - 4, y - 5, 27, 5);
    ctx.fillRect(x + 4, y - 14, 2, 11);
    ctx.fillStyle = sky[1];
    ctx.fillRect(x + 5, y + 8, 3, 9);
    ctx.fillRect(x + 11, y + 8, 3, 9);
  }
}

function near(ctx: Canvas, id: EnvironmentType): void {
  const { near, terrain } = ENVIRONMENTS[id];
  polygon(
    ctx,
    near,
    [
      0, 231, 55, 217, 96, 222, 151, 200, 232, 223, 301, 205, 346, 219, 399, 205, 480, 231, 480,
      270, 0, 270,
    ],
  );
  const rng = seededRandom(22);
  for (let i = 0; i < 13; i++) {
    const x = 10 + i * 36;
    const y = 198 + Math.floor(rng() * 25);
    if (id === 'sun' || id === 'ice') {
      const h = 24 + Math.floor(rng() * 30);
      ctx.fillStyle = terrain.shadow;
      ctx.fillRect(x - 2, y - 8, 4, 38);
      for (let branch = 0; branch < 3; branch++) {
        const level = y - h + branch * 11;
        const reach = 9 + branch * 3;
        polygon(ctx, near, [x, level, x - reach, level + 20, x + reach, level + 20]);
        polygon(ctx, id === 'ice' ? '#c2e3f2' : '#70a77e', [
          x,
          level,
          x - reach + 2,
          level + 16,
          x + 2,
          level + 11,
          x + reach - 3,
          level + 17,
        ]);
      }
      if (id === 'sun') {
        ctx.fillStyle = '#f5cd80';
        ctx.fillRect(x + 8, y + 20, 3, 2);
        ctx.fillRect(x + 15, y + 16, 2, 2);
        ctx.fillStyle = '#b9e7a3';
        ctx.fillRect(x + 9, y + 22, 1, 3);
        ctx.fillRect(x + 15, y + 18, 1, 3);
      }
    } else {
      if (i % 3 === 1) continue;
      const height = 52 + Math.floor(rng() * 39);
      const top = y - height;
      ctx.fillStyle = near;
      if (id === 'fog') {
        ctx.fillRect(x, top + 8, 21, height + 12);
        ctx.fillRect(x - 4, top + 4, 27, 8);
        ctx.fillRect(x - 4, top - 2, 5, 8);
        ctx.fillRect(x + 17, top, 6, 7);
        ctx.fillRect(x - 11, y - 16, 11, 5);
        ctx.fillRect(x - 15, y - 13, 6, 41);
      } else {
        ctx.fillRect(x, top, 18, height + 20);
        ctx.fillRect(x - 6, y - 23, 30, 38);
        ctx.strokeStyle = near;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 9, top);
        ctx.lineTo(x - 11, top + 25);
        ctx.lineTo(x + 22, top + 25);
        ctx.stroke();
        ctx.lineWidth = 1;
      }
      ctx.fillStyle = near;
      ctx.fillRect(x + 7, top - 13, 4, 22);
      ctx.fillStyle = id === 'fog' ? '#91f7dc' : '#e0ad87';
      ctx.fillRect(x + 7, top - 14, 4, 3);
      for (let j = 0; j < 3; j++) ctx.fillRect(x + 4, top + 11 + j * 11, 3, 3);
      ctx.strokeStyle = near;
      ctx.beginPath();
      ctx.moveTo(x + 11, top + 8);
      ctx.quadraticCurveTo(x + 31, top + 46, x + 49, top + 25);
      ctx.stroke();
    }
  }
}

function terrain(ctx: Canvas, id: EnvironmentType, part: TerrainPart): void {
  const palette = ENVIRONMENTS[id].terrain;
  const moving = part === 'moving';
  const oneway = part === 'oneway';
  const y = moving ? 3 : 0;
  const w = moving ? 96 : 32;
  const h = moving ? 18 : oneway ? 11 : 32;
  const solid = part === 'base' || part === 'top';
  ctx.fillStyle = palette.base;
  ctx.fillRect(0, y, w, h);
  ctx.fillStyle = palette.shadow;
  ctx.fillRect(0, y + h - 3, w, 3);
  if (part !== 'base') {
    ctx.fillStyle = palette.edge;
    ctx.fillRect(0, y + 2, w, 7);
    ctx.fillStyle = palette.top;
    ctx.fillRect(0, y, w, 3);
  }

  if (solid) {
    ctx.fillStyle = palette.shadow;
    ctx.fillRect(0, 17, 32, 1);
    ctx.fillRect(7, 18, 1, 12);
    ctx.fillRect(23, 9, 1, 8);
    const rng = seededRandom(41);
    ctx.fillStyle = palette.edge;
    ctx.globalAlpha = id === 'ice' ? 0.6 : 0.34;
    for (let i = 0; i < 9; i++)
      ctx.fillRect(Math.floor(rng() * 27), 11 + Math.floor(rng() * 17), 2 + (i % 4), 1);
    ctx.globalAlpha = 1;
  }
  if (part === 'top') {
    const detail = id === 'sun' ? '#e8bf62' : id === 'rain' ? '#a4e9fe' : palette.top;
    ctx.fillStyle = detail;
    ctx.fillRect(5, 5, id === 'rain' ? 13 : 3, 1);
    ctx.fillRect(24, 4, 4, 1);
    if (id === 'ice') polygon(ctx, palette.top, [11, 3, 15, 3, 13, 12]);
  }
  if (!solid) {
    ctx.fillStyle = palette.top;
    for (let x = 8; x < w - 4; x += 16) ctx.fillRect(x, y + 5, 4, 2);
  }
}

export function createEnvironmentTextures(scene: Phaser.Scene): void {
  for (const id of Object.keys(ENVIRONMENTS) as EnvironmentType[]) {
    const painters = [sky, distant, near];
    layers.forEach((layer, i) =>
      makeCanvas(scene, `vista-${id}-${layer}`, WIDTH, HEIGHT, (ctx) => painters[i](ctx, id)),
    );
    const parts: TerrainPart[] = ['base', 'top', 'oneway', 'moving'];
    for (const part of parts) {
      makeCanvas(
        scene,
        environmentTexture(id, part),
        part === 'moving' ? 96 : 32,
        part === 'moving' ? 24 : 32,
        (ctx) => terrain(ctx, id, part),
      );
    }
    makeCanvas(scene, previewTexture(id), 192, 112, (ctx) => {
      for (const layer of layers) {
        const image = scene.textures
          .get(`vista-${id}-${layer}`)
          .getSourceImage() as HTMLCanvasElement;
        ctx.drawImage(image, 102, 30, 300, 222, 0, 0, 192, 112);
      }
      const ground = scene.textures
        .get(environmentTexture(id, 'top'))
        .getSourceImage() as HTMLCanvasElement;
      for (const [x, y, count] of [
        [0, 98, 4],
        [80, 85, 3],
        [146, 73, 3],
      ]) {
        for (let col = 0; col < count; col++) ctx.drawImage(ground, x + col * 16, y, 16, 22);
      }
      ctx.fillStyle = '#f5d082';
      ctx.fillRect(38, 88, 8, 10);
      ctx.fillStyle = '#182345';
      ctx.fillRect(40, 90, 6, 4);
      ctx.fillStyle = '#8cf7dc';
      ctx.fillRect(66, 94, 14, 2);
    });
  }
}

export function createEnvironmentBackground(scene: Phaser.Scene, id: EnvironmentType): void {
  const scenery = layers.map((layer, index) =>
    scene.add
      .tileSprite(0, 0, GAME.WIDTH, GAME.HEIGHT, `vista-${id}-${layer}`)
      .setOrigin(0)
      .setTileScale(2)
      .setScrollFactor(0)
      .setDepth(DEPTH.background + index),
  );
  const weather = scene.add
    .graphics()
    .setName(`weather-${id}`)
    .setScrollFactor(0)
    .setDepth(DEPTH.clouds);
  const rng = seededRandom(29);
  const flakes = Array.from({ length: id === 'rain' ? 82 : id === 'ice' ? 65 : 19 }, () => ({
    x: rng() * GAME.WIDTH,
    y: rng() * GAME.HEIGHT,
    speed: rng(),
    size: 1 + Math.floor(rng() * 3),
  }));
  let elapsed = 0;
  const update = (_time: number, delta: number) => {
    elapsed += delta;
    const cameraX = scene.cameras.main.scrollX;
    scenery[1].tilePositionX = Math.floor(cameraX * 0.12);
    scenery[2].tilePositionX = Math.floor(cameraX * 0.27);
    weather.clear();
    if (id === 'fog') {
      weather.fillStyle(0xc1a5df, 0.09);
      for (let row = 0; row < 4; row++) {
        const x = 210 + row * 180 + 120 * Math.sin(elapsed / 4400 + row);
        weather.fillEllipse(x, 230 + row * 58, 520, 42);
      }
      return;
    }
    const isRain = id === 'rain';
    weather.fillStyle(isRain ? 0xb7edff : id === 'ice' ? 0xe9fcff : 0xfff7cb, isRain ? 0.32 : 0.68);
    for (const flake of flakes) {
      const speed = isRain
        ? 0.33 + flake.speed * 0.13
        : id === 'ice'
          ? 0.035 + flake.speed * 0.06
          : 0.013;
      const y = (flake.y + elapsed * speed) % GAME.HEIGHT;
      const x =
        (flake.x + GAME.WIDTH + (isRain ? -y * 0.26 : 12 * Math.sin(elapsed / 800 + flake.y))) %
        GAME.WIDTH;
      weather.fillRect(
        Math.floor(x),
        Math.floor(y),
        isRain ? 1 : flake.size,
        isRain ? 8 : flake.size,
      );
      if (isRain) {
        weather.fillRect(Math.floor(x - 1), Math.floor(y + 5), 1, 7);
      }
    }
    if (isRain) {
      for (let i = 0; i < 8; i++) {
        const progress = ((elapsed + i * 133) % 1100) / 1100;
        if (progress < 0.22) {
          weather.lineStyle(1, 0xc2f1ff, 0.3 - progress);
          weather.strokeEllipse(
            (i * 143 + 73) % GAME.WIDTH,
            481,
            5 + progress * 70,
            2 + progress * 12,
          );
        }
      }
    }
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, update);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.UPDATE, update),
  );
}
