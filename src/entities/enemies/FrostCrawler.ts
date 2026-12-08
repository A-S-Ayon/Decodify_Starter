import { TEX } from '@/core/textures';
import { Walker } from './Walker';
import type { GameScene } from '@/scenes/GameScene';

export class FrostCrawler extends Walker {
  override readonly stompable = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.frostCrawler, 38);
    this.setName('enemy.frostCrawler');
    this.speed = 46;
  }
}
