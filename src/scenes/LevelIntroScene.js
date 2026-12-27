import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { getFestivalById } from '../data/festivals.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class LevelIntroScene extends Phaser.Scene {
  constructor() {
    super(SCENES.LEVEL_INTRO);
  }

  init(data) {
    this.festivalId = data.festivalId || 'diwali';
  }

  create() {
    const meta = getFestivalById(this.festivalId);

    const bg = this.add.graphics();
    bg.fillGradientStyle(meta.palette.darkSky, meta.palette.darkSky, meta.palette.brightSky, 0x0b0718, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Panel
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 820, 490, 0x0f0a21, 0.92)
      .setStrokeStyle(3, meta.palette.accent, 0.85);

    if (meta.artifactId) {
      const orb = this.add.image(GAME_WIDTH / 2, 185, `artifact_${meta.artifactId}`).setScale(1.6);
      this.tweens.add({ targets: orb, y: 170, duration: 1200, yoyo: true, repeat: -1 });
    } else {
      const v = this.add.image(GAME_WIDTH / 2, 185, 'boss_void').setScale(0.95);
      this.tweens.add({ targets: v, scale: 1.05, duration: 1100, yoyo: true, repeat: -1 });
    }

    this.add.text(GAME_WIDTH / 2, 265, `${meta.name.toUpperCase()} — ${meta.subtitle.toUpperCase()}`, {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 305, `Special Mechanic: ${meta.mechanic}   •   Boss: ${meta.bossName}`, {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '16px',
      color: '#93c5fd'
    }).setOrigin(0.5);

    const objLines = meta.objectives.map((o, i) => `${i + 1}.  ${o}`).join('\n');
    this.add.text(GAME_WIDTH / 2 - 330, 344, 'MISSION OBJECTIVES', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffe699'
    });
    this.add.text(GAME_WIDTH / 2 - 330, 372, objLines, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '16px',
      color: '#f2ecff',
      lineSpacing: 10,
      wordWrap: { width: 660 }
    });

    if (meta.abilityName) {
      this.add.text(GAME_WIDTH / 2, 488, `Artifact Reward unlocks ability: ${meta.abilityName}`, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '15px',
        color: '#4ade80'
      }).setOrigin(0.5);
    }

    // Back & Start buttons
    const backBtn = this.add.rectangle(GAME_WIDTH / 2 - 140, 545, 200, 46, 0x241740)
      .setStrokeStyle(2, 0xffd166, 0.55)
      .setInteractive({ useHandCursor: true });
    this.add.text(GAME_WIDTH / 2 - 140, 545, 'BACK TO MAP', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '16px',
      color: '#fff7e6'
    }).setOrigin(0.5);
    backBtn.on('pointerdown', () => {
      AudioSystem.playUi();
      this.scene.start(SCENES.WORLD_MAP);
    });

    const startBtn = this.add.rectangle(GAME_WIDTH / 2 + 120, 545, 250, 46, 0xffb703)
      .setStrokeStyle(2, 0xfff3b0)
      .setInteractive({ useHandCursor: true });
    this.add.text(GAME_WIDTH / 2 + 120, 545, 'START MISSION', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#1c0f06'
    }).setOrigin(0.5);
    startBtn.on('pointerdown', () => {
      AudioSystem.playUi();
      this.scene.start(meta.scene);
    });
  }
}
