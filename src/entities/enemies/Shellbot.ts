import { TEX } from '@/core/textures';
import { Walker } from './Walker';
import type { GameScene } from '@/scenes/GameScene';

export class Shellbot extends Walker {
  shellState: 'walking' | 'shell' | 'rolling' = 'walking';
  private safeUntil = 0;
  private rollDirection = 1;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.shellbot);
    this.setName('enemy.shellbot');
    this.speed = 55;
  }

  override stomp(time: number): void {
    this.shellState = 'shell';
    this.safeUntil = time + 190;
    this.anims.stop();
    this.setFrame(2);
    this.setVelocityX(0);
    this.body.setSize(26, 15).setOffset(3, 17);
  }

  kick(fromX: number, time: number): boolean {
    if (this.shellState !== 'shell' || time < this.safeUntil) return false;
    this.shellState = 'rolling';
    this.safeUntil = time + 260;
    this.rollDirection = fromX < this.x ? 1 : -1;
    this.setFrame(3);
    this.setVelocityX(this.rollDirection * 325);
    return true;
  }

  isSafeToTouch(time: number): boolean {
    return this.shellState === 'shell' || time < this.safeUntil;
  }

  protected override tick(time: number, delta: number): void {
    if (this.y > (this.scene as GameScene).level.heightPx + 96) {
      this.destroy();
      return;
    }
    if (this.shellState === 'walking') {
      super.tick(time, delta);
    } else if (this.shellState === 'rolling') {
      if (this.body.blocked.left) this.rollDirection = 1;
      if (this.body.blocked.right) this.rollDirection = -1;
      this.setVelocityX(this.rollDirection * 325);
      this.setFlipX(this.rollDirection < 0);
    }
  }
}
