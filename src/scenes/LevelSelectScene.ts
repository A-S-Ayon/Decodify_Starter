import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { resolveEnvironment } from '@/config/theme';
import { createEnvironmentBackground, previewTexture } from '@/core/environmentArt';
import { allLevels, WORLDS, type World } from '@/levels/worlds';
import { audio } from '@/systems/AudioManager';
import { save } from '@/systems/SaveManager';
import { gameState } from '@/systems/GameState';
import type { LevelDef } from '@/types';

interface Card {
  level: LevelDef;
  frame: Phaser.GameObjects.Rectangle;
  name: Phaser.GameObjects.Text;
  badge: Phaser.GameObjects.Text;
  accent: number;
}

/**
 * Level select. Shows every level in the world, greys out locked ones, and
 * starts the chosen level. Progression is read from the save file.
 */
export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    audio.playMusic('menu');
    // The global movement input prevents browser defaults for these keys
    // before Phaser's keyboard plugin sees them.
    window.addEventListener('keydown', this.onNavigationKey);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('keydown', this.onNavigationKey);
      this.cards.length = 0;
    });

    createEnvironmentBackground(this, 'fog');
    this.add.rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x080f21, 0.76).setOrigin(0);
    this.add.text(32, 35, 'DECODIFY  /  CIRCUIT BREAKER', {
      fontFamily: GAME.MONO,
      fontSize: '12px',
      color: '#91f0d4',
    });
    this.add.text(32, 57, 'Select a stage', {
      fontFamily: GAME.FONT,
      fontSize: '48px',
      fontStyle: 'bold',
      color: '#f5fbff',
    });
    this.add
      .text(928, 92, 'Clear a stage to unlock the next', {
        fontFamily: GAME.FONT,
        fontSize: '15px',
        color: '#bed1e7',
      })
      .setOrigin(1, 0.5);
    this.add.rectangle(32, 127, GAME.WIDTH - 64, 1, 0x6d8eae, 0.5).setOrigin(0);

    WORLDS.forEach((world, worldIndex) => {
      world.levels.forEach((level, localIndex) => {
        this.createCard(world, level, localIndex, 300 + worldIndex * 325);
      });
    });

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 34,
        '← → / A D  Select      ENTER  Play      1–9  Quick play      U  Unlock all      ESC  Back',
        { fontFamily: GAME.MONO, fontSize: '13px', color: '#dbe7ff' },
      )
      .setOrigin(0.5);

    this.refreshUnlocks();
    this.select(0);

    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(allLevels().map((level) => level.id));
      this.refreshUnlocks();
    });
    this.input.keyboard?.on('keydown-ESC', () => {
      audio.playSfx('back');
      this.scene.start(SCENES.TITLE);
    });
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const match = /^Digit([1-9])$/.exec(event.code);
      if (!match) return;
      const index = Number(match[1]) - 1;
      if (index < this.cards.length) {
        this.select(index);
        this.startSelected();
      }
    });
  }

  private onNavigationKey = (event: KeyboardEvent): void => {
    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.move(-1);
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.move(1);
        break;
      case 'Space':
        if (!event.repeat) this.startSelected();
        break;
    }
  };

  private createCard(world: World, level: LevelDef, localIndex: number, y: number): void {
    const height = 302;
    const gap = 16;
    const margin = 32;
    const width = Math.min(
      230,
      (GAME.WIDTH - 2 * margin - (world.levels.length - 1) * gap) / world.levels.length,
    );
    const total = world.levels.length * width + (world.levels.length - 1) * gap;
    const x = GAME.WIDTH / 2 - total / 2 + width / 2 + localIndex * (width + gap);
    const environment = resolveEnvironment(level.environment);
    const { accent } = environment;

    const frame = this.add.rectangle(0, 0, width, height, 0x111e34).setStrokeStyle(2, accent, 0.5);
    const thumbnail = this.add
      .image(0, -62, previewTexture(level.environment ?? 'sun'))
      .setDisplaySize(width - 14, 130);
    const line = this.add.rectangle(0, 6, width - 14, 3, accent);
    const number = this.add.text(-width / 2 + 13, -135, level.id, {
      fontFamily: GAME.MONO,
      fontSize: '12px',
      color: '#f0f6ff',
      backgroundColor: '#14233c',
      padding: { x: 6, y: 3 },
    });
    const name = this.add.text(-width / 2 + 13, 19, level.name, {
      fontFamily: GAME.FONT,
      fontSize: '20px',
      fontStyle: 'bold',
      wordWrap: { width: width - 26 },
    });
    const environmentLabel = this.add.text(
      -width / 2 + 13,
      67,
      `${environment.symbol}  ${environment.label.toUpperCase()}  /  ${(level.difficulty ?? 'Easy').toUpperCase()}`,
      {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: Phaser.Display.Color.IntegerToColor(accent).rgba,
      },
    );
    const best = save.bestFor(level.id);
    const stats = this.add.text(
      -width / 2 + 13,
      92,
      best ? `BEST   ${best.score} PTS   ·   ${best.coins} COINS` : 'BEST   —',
      {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: '#b4c8dc',
      },
    );
    const badge = this.add.text(-width / 2 + 13, 118, '', {
      fontFamily: GAME.MONO,
      fontSize: '13px',
      fontStyle: 'bold',
      backgroundColor: '#0a1427',
      padding: { x: 8, y: 4 },
    });
    const container = this.add.container(x, y, [
      frame,
      thumbnail,
      line,
      number,
      name,
      environmentLabel,
      stats,
      badge,
    ]);
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    const cardIndex = this.cards.length;
    container.on('pointerover', () => this.select(cardIndex));
    container.on('pointerdown', () => {
      this.select(cardIndex);
      this.startSelected();
    });

    this.cards.push({ level, frame, name, badge, accent });
  }

  private refreshUnlocks(): void {
    for (const { level, name, badge } of this.cards) {
      const unlocked = save.isUnlocked(level.id);
      name.setColor(unlocked ? '#ffffff' : '#adbfd4');
      badge.setText(unlocked ? 'PLAY  ›' : 'LOCKED').setColor(unlocked ? '#7ef2d0' : '#c98a8a');
    }
  }

  private select(index: number): void {
    if (this.cards.length === 0) return;
    const selected = (index + this.cards.length) % this.cards.length;
    if (selected !== this.selected) audio.playSfx('select');
    this.selected = selected;
    this.cards.forEach((card, i) => {
      const active = i === this.selected;
      card.frame.setStrokeStyle(active ? 3 : 2, active ? 0xe7fff6 : card.accent, active ? 1 : 0.52);
      card.frame.setFillStyle(active ? 0x203953 : 0x111e34, 1);
    });
  }

  private move(delta: number): void {
    this.select(this.selected + delta);
  }

  private startSelected(): void {
    const card = this.cards[this.selected];
    if (!card) return;

    if (!save.isUnlocked(card.level.id)) {
      audio.playSfx('locked');
      this.cameras.main.shake(120, 0.004);
      return;
    }

    audio.playSfx('confirm');
    gameState.startRun(card.level.id);
    this.scene.start(SCENES.GAME, { levelId: card.level.id });
  }
}
