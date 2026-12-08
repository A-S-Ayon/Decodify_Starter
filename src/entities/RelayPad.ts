import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import type { RelayBridgeSpec } from '@/levels/relayBridge';
import type { GameScene } from '@/scenes/GameScene';

const POWERED = 0x55efd1;

export class RelayPad extends Phaser.GameObjects.Rectangle {
  private readonly bridge: Phaser.GameObjects.Rectangle;
  private readonly bridgeBody: Phaser.Physics.Arcade.StaticBody;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    { bridgeX, bridgeY, bridgeLength }: RelayBridgeSpec,
  ) {
    const { tileSize } = scene.level;
    const padHeight = tileSize / 4;
    super(scene, x, y + (tileSize - padHeight) / 2, tileSize * 0.875, padHeight, 0x233d4c);
    this.setName('relay.pad').setDepth(DEPTH.items).setStrokeStyle(2, 0x83a8b8);
    scene.add.existing(this);
    scene.groups.relays.add(this);

    const width = bridgeLength * tileSize;
    const height = tileSize / 4;
    this.bridge = scene.add
      .rectangle(
        bridgeX * tileSize + width / 2,
        bridgeY * tileSize + height / 2,
        width,
        height,
        0x83b9cb,
        0.18,
      )
      .setName('relay.bridge')
      .setDepth(DEPTH.oneway)
      .setStrokeStyle(2, 0xb1dfef, 0.7);
    this.bridgeBody = scene.level.addOneWay(this.bridge);
    this.bridgeBody.enable = false;

    this.once(Phaser.GameObjects.Events.DESTROY, () => this.bridge.destroy());
  }

  activate(): void {
    if (this.bridgeBody.enable) return;

    this.setFillStyle(POWERED).setStrokeStyle(2, 0xf0fff9);
    this.bridge.setFillStyle(POWERED).setStrokeStyle(2, 0xe2fff9);
    this.bridgeBody.enable = true;

    const pulse = this.scene.add
      .circle(this.x, this.y, 14)
      .setName('relay.pulse')
      .setDepth(DEPTH.effects)
      .setStrokeStyle(2, POWERED);
    this.scene.tweens.add({
      targets: pulse,
      scale: 2.5,
      alpha: 0,
      duration: 320,
      onComplete: () => pulse.destroy(),
    });
  }
}
