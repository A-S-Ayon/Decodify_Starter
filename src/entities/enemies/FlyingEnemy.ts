import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

export abstract class FlyingEnemy extends Enemy {
  override readonly aerial = true;

  constructor(scene: GameScene, x: number, y: number, texture: string) {
    super(scene, x, y, texture, 0);
    scene.groups.enemies.add(this);
    this.body.setAllowGravity(false).setSize(24, 18).setOffset(4, 7);
  }

  protected flyToward(x: number, y: number, speed: number): void {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.hypot(dx, dy);
    const rate = Math.min(60, speed / Math.max(distance, 1));
    this.setVelocity(dx * rate, dy * rate);
    if (Math.abs(dx) > 2) this.setFlipX(dx < 0);
  }
}
