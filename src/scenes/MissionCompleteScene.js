import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { getFestivalById } from '../data/festivals.js';
import { getArtifactById } from '../data/artifacts.js';
import { formatTime } from '../utils/helpers.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class MissionCompleteScene extends Phaser.Scene {
  constructor() {
    super(SCENES.MISSION_COMPLETE);
  }

  init(data) {
    this.dataIn = data || {};
  }

  create() {
    const meta = getFestivalById(this.dataIn.festivalId || 'diwali');
    const artifact = meta.artifactId ? getArtifactById(meta.artifactId) : null;

    const bg = this.add.graphics();
    bg.fillGradientStyle(meta.palette.brightSky, meta.palette.darkSky, meta.palette.horizonBright || 0x2a184a, 0x0c071b, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Celebratory bursts
    this.add.particles(GAME_WIDTH / 2, 220, 'spark', {
      speed: { min: 60, max: 280 },
      scale: { start: 0.9, end: 0 },
      tint: [0xffd166, 0xffffff, meta.palette.accent],
      lifespan: 1200,
      quantity: 3,
      frequency: 110
    });

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 760, 500, 0x0f0a21, 0.92)
      .setStrokeStyle(3, 0xffd166, 0.85);

    this.add.text(GAME_WIDTH / 2, 165, 'MISSION COMPLETE!', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 212, `${meta.name} — ${meta.subtitle} Restored`, {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '20px',
      color: '#4ade80'
    }).setOrigin(0.5);

    if (artifact) {
      const orb = this.add.image(GAME_WIDTH / 2, 295, `artifact_${artifact.id}`).setScale(1.65);
      this.tweens.add({ targets: orb, y: 280, duration: 1000, yoyo: true, repeat: -1 });
      this.add.text(GAME_WIDTH / 2, 362, `Artifact Recovered: ${artifact.name}`, {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#ffe699'
      }).setOrigin(0.5);
      this.add.text(GAME_WIDTH / 2, 390, `Ability Unlocked: ${artifact.ability}`, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '15px',
        color: '#93c5fd'
      }).setOrigin(0.5);
    }

    this.add.text(GAME_WIDTH / 2, 446,
      `Harmony Score: ${this.dataIn.score || 0}    •    Time: ${formatTime(this.dataIn.timeMs || 0)}    •    Damage Taken: ${this.dataIn.damageTaken || 0}`,
      {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '17px',
        color: '#fff7e6'
      }
    ).setOrigin(0.5);

    // Buttons
    const mapBtn = this.add.rectangle(GAME_WIDTH / 2 - 140, 528, 210, 48, 0x241740)
      .setStrokeStyle(2, 0xffd166, 0.6)
      .setInteractive({ useHandCursor: true });
    this.add.text(GAME_WIDTH / 2 - 140, 528, 'WORLD MAP', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '16px',
      color: '#fff7e6'
    }).setOrigin(0.5);
    mapBtn.on('pointerdown', () => {
      AudioSystem.playUi();
      this.scene.start(SCENES.WORLD_MAP);
    });

    const nextId = this.dataIn.nextWorldId;
    const nextBtn = this.add.rectangle(GAME_WIDTH / 2 + 125, 528, 250, 48, 0xffb703)
      .setStrokeStyle(2, 0xfff3b0)
      .setInteractive({ useHandCursor: true });
    this.add.text(GAME_WIDTH / 2 + 125, 528, nextId === 'void' ? 'FACE THE VOID' : nextId ? 'NEXT FESTIVAL' : 'WORLD MAP', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#1b0f05'
    }).setOrigin(0.5);
    nextBtn.on('pointerdown', () => {
      AudioSystem.playUi();
      if (nextId) {
        this.scene.start(SCENES.LEVEL_INTRO, { festivalId: nextId });
      } else {
        this.scene.start(SCENES.WORLD_MAP);
      }
    });
  }
}
