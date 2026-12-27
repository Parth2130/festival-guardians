import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { TextureGenerator } from '../systems/TextureGenerator.js';
import { TouchControls } from '../systems/TouchControls.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.BOOT);
  }

  create() {
    TouchControls.setVisible(false);

    // Rich starry night background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0b0718, 0x0b0718, 0x221242, 0x160e2e, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Decorative mandala ring
    const ring = this.add.circle(GAME_WIDTH / 2, 260, 118, 0xffd166, 0.05)
      .setStrokeStyle(2, 0xffd166, 0.35);
    const ring2 = this.add.circle(GAME_WIDTH / 2, 260, 86, 0x7f5af0, 0.08)
      .setStrokeStyle(2, 0xc084fc, 0.45);
    this.tweens.add({ targets: ring, scale: 1.08, alpha: 0.7, duration: 1100, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: ring2, scale: 0.92, duration: 900, yoyo: true, repeat: -1 });

    // Glowing emblem inside ring
    this.add.text(GAME_WIDTH / 2, 260, 'FG', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '58px',
      fontStyle: 'bold',
      color: '#ffd166',
      stroke: '#3b1d5a',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 415, 'FESTIVAL GUARDIANS', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#fff7e6'
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 462, 'Save the Spirit of Festivals', {
      fontFamily: 'Fredoka, Trebuchet MS, sans-serif',
      fontSize: '20px',
      color: '#ffd166'
    }).setOrigin(0.5);

    // Progress bar
    const barW = 420;
    const barX = GAME_WIDTH / 2 - barW / 2;
    this.add.rectangle(GAME_WIDTH / 2, 535, barW + 6, 20, 0x0f0a21)
      .setStrokeStyle(1.5, 0xffd166, 0.65);
    const fill = this.add.rectangle(barX, 535, 0, 12, 0xffb703).setOrigin(0, 0.5);
    const statusText = this.add.text(GAME_WIDTH / 2, 568, 'Preparing festival textures...', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '15px',
      color: '#cbbfe0'
    }).setOrigin(0.5);

    // Actual staged procedural asset generation
    const steps = [
      { pct: 0.25, label: 'Weaving Guardian lanterns & sprites...', fn: () => TextureGenerator.makeParticles(this) },
      { pct: 0.48, label: 'Forging magical festival artifacts...', fn: () => TextureGenerator.makeCollectibles(this) },
      { pct: 0.72, label: 'Shaping mirrors, pumpkins & lanterns...', fn: () => TextureGenerator.makeMirrorAndProps(this) },
      { pct: 0.88, label: 'Awakening village spirits & bosses...', fn: () => { TextureGenerator.makeEnemiesAndBosses(this); TextureGenerator.makeNpcs(this); } },
      { pct: 1.0, label: 'Ready to restore the festivals!', fn: () => TextureGenerator.generateAll(this) }
    ];

    let idx = 0;
    const runNext = () => {
      if (idx >= steps.length) {
        this.time.delayedCall(260, () => {
          this.scene.start(SCENES.MENU);
        });
        return;
      }
      const st = steps[idx++];
      statusText.setText(st.label);
      try {
        st.fn();
      } catch (e) {
        console.warn('Texture step warning:', e);
      }
      this.tweens.add({
        targets: fill,
        width: barW * st.pct,
        duration: 180,
        onComplete: () => this.time.delayedCall(80, runNext)
      });
    };

    this.time.delayedCall(120, runNext);
  }
}
