import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { MysteryReward } from '@/levels/mysteryReward';
import type { GameScene } from '@/scenes/GameScene';

export class MysteryBlock extends Phaser.GameObjects.Rectangle {
  declare body: Phaser.Physics.Arcade.StaticBody;
  spent = false;
  private readonly panel: Phaser.GameObjects.Rectangle;
  private readonly symbol: Phaser.GameObjects.Text;
  private readonly art: Phaser.GameObjects.Container;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    readonly reward: MysteryReward,
  ) {
    const size = scene.level.tileSize;
    super(scene, x, y, size, size, 0, 0);
    this.setName('block.mystery');
    scene.add.existing(this);
    scene.groups.mysteries.add(this);

    this.panel = scene.add
      .rectangle(0, 0, size - 2, size - 2, 0x234963)
      .setStrokeStyle(2, 0x94ffe3);
    const traces = scene.add.graphics();
    traces.lineStyle(1, 0x84d1c4);
    traces.lineBetween(-size / 2 + 4, -size / 2 + 6, 0, -size / 2 + 6);
    traces.lineBetween(0, size / 2 - 6, size / 2 - 4, size / 2 - 6);
    this.symbol = scene.add
      .text(0, 0, '?', {
        fontFamily: GAME.MONO,
        fontSize: `${Math.round(size * 0.63)}px`,
        fontStyle: 'bold',
        color: '#c7ffec',
      })
      .setOrigin(0.5);
    this.art = scene.add.container(x, y, [this.panel, traces, this.symbol]).setDepth(DEPTH.items);
    this.once(Phaser.GameObjects.Events.DESTROY, () => this.art.destroy());
  }

  release(): MysteryReward | undefined {
    if (this.spent) return;
    this.spent = true;
    this.panel.setFillStyle(0x26354a).setStrokeStyle(2, 0x839bb0);
    this.symbol.setText('–').setColor('#b8cad3');
    this.scene.tweens.add({
      targets: this.art,
      y: this.y - 6,
      duration: 72,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
    return this.reward;
  }
}
