import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { ENDING_SLIDES } from '../data/story.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { formatTime } from '../utils/helpers.js';

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super(SCENES.VICTORY);
  }

  init(data) {
    this.dataIn = data || {};
  }

  create() {
    AudioSystem.playMusic('victory', 410);

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x160f38, 0x2c1a59, 0x7c3f58, 0x1e133b, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Grand continuous festival fireworks
    const colors = [0xffb703, 0xf43f5e, 0x38bdf8, 0xa855f7, 0x4ade80, 0xfbbf24];
    this.time.addEvent({
      delay: 680,
      loop: true,
      callback: () => {
        const fx = 160 + Math.random() * (GAME_WIDTH - 320);
        const fy = 120 + Math.random() * 260;
        const col = colors[Math.floor(Math.random() * colors.length)];
        this.add.particles(fx, fy, 'spark', {
          speed: { min: 50, max: 240 },
          scale: { start: 0.9, end: 0 },
          tint: [col, 0xffffff],
          lifespan: 900,
          quantity: 28,
          emitting: false
        }).explode(28);
      }
    });

    // Orbiting 5 festival artifacts
    const ids = ['eternalFlame', 'rainbowHeart', 'starOfHope', 'moonlightCrystal', 'dragonPearl'];
    const orbs = ids.map((id, i) => {
      const ang = (i / 5) * Math.PI * 2;
      return {
        ang,
        sprite: this.add.image(GAME_WIDTH / 2, 235, `artifact_${id}`).setScale(1.25)
      };
    });
    this.tweens.addCounter({
      from: 0,
      to: Math.PI * 2,
      duration: 9000,
      repeat: -1,
      onUpdate: (tw) => {
        const a = tw.getValue();
        orbs.forEach((o) => {
          o.sprite.setPosition(
            GAME_WIDTH / 2 + Math.cos(o.ang + a) * 195,
            235 + Math.sin(o.ang + a) * 58
          );
        });
      }
    });

    // Guardian hero standing proud
    const gId = SaveSystem.get().selectedGuardian || 'dawn';
    this.add.image(GAME_WIDTH / 2, 235, `guardian_${gId}_idle0`).setScale(2.1);

    const save = SaveSystem.get();
    this.add.text(GAME_WIDTH / 2, 378, 'THE WORLD IS CELEBRATING AGAIN!', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ffd166',
      stroke: '#1e1028',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 428, 'YOU ARE THE TRUE FESTIVAL GUARDIAN.', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '23px',
      color: '#fff7e6'
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 480, ENDING_SLIDES[1].text, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '16px',
      color: '#e9e2f5',
      align: 'center',
      wordWrap: { width: 820 }
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 540,
      `Final Harmony Score: ${save.totalScore}   •   Artifacts: ${save.collectedArtifacts.length}/5   •   Knowledge Cards: ${save.collectedCards.length}/15   •   Void Time: ${formatTime(this.dataIn.timeMs || 0)}`,
      {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '16px',
        color: '#93c5fd'
      }
    ).setOrigin(0.5);

    const makeBtn = (x, label, primary, cb) => {
      const r = this.add.rectangle(x, 616, 220, 48, primary ? 0xffb703 : 0x241740)
        .setStrokeStyle(2, primary ? 0xfff3b0 : 0xffd166, 0.7)
        .setInteractive({ useHandCursor: true });
      this.add.text(x, 616, label, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: primary ? '#1c0f06' : '#fff7e6'
      }).setOrigin(0.5);
      r.on('pointerdown', () => {
        AudioSystem.playUi();
        cb();
      });
    };

    makeBtn(GAME_WIDTH / 2 - 240, 'COLLECTION', false, () => this.scene.start(SCENES.COLLECTION, { backScene: SCENES.VICTORY }));
    makeBtn(GAME_WIDTH / 2, 'WORLD MAP', true, () => this.scene.start(SCENES.WORLD_MAP));
    makeBtn(GAME_WIDTH / 2 + 240, 'MAIN MENU', false, () => this.scene.start(SCENES.MENU));
  }
}
