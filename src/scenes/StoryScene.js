import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { STORY_SLIDES } from '../data/story.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class StoryScene extends Phaser.Scene {
  constructor() {
    super(SCENES.STORY);
  }

  create() {
    this.slideIdx = 0;

    this.bg = this.add.graphics();
    this.stageContainer = this.add.container(0, 0);

    // Dialogue box
    this.add.rectangle(GAME_WIDTH / 2, 560, 960, 178, 0x0f0921, 0.92)
      .setStrokeStyle(2, 0xffd166, 0.65);

    this.speakerTxt = this.add.text(200, 496, '', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffd166'
    });

    this.titleTxt = this.add.text(GAME_WIDTH / 2, 428, '', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#fff7e6',
      stroke: '#000',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.bodyTxt = this.add.text(200, 532, '', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '19px',
      color: '#f2ecff',
      wordWrap: { width: 880 },
      lineSpacing: 8
    });

    // Skip button
    const skipBtn = this.add.rectangle(GAME_WIDTH - 106, 44, 150, 38, 0x1e1438, 0.9)
      .setStrokeStyle(1.5, 0xffd166, 0.55)
      .setInteractive({ useHandCursor: true });
    this.add.text(GAME_WIDTH - 106, 44, 'SKIP INTRO', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '14px',
      color: '#ffe699'
    }).setOrigin(0.5);
    skipBtn.on('pointerdown', () => {
      AudioSystem.playUi();
      this.scene.start(SCENES.CHAR_SELECT);
    });

    // Next button
    this.nextBtn = this.add.rectangle(GAME_WIDTH - 245, 622, 165, 42, 0xffb703)
      .setStrokeStyle(2, 0xfff3b0)
      .setInteractive({ useHandCursor: true });
    this.nextTxt = this.add.text(GAME_WIDTH - 245, 622, 'NEXT', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#1b0f05'
    }).setOrigin(0.5);
    this.nextBtn.on('pointerdown', () => this.advance());

    this.input.keyboard.on('keydown-SPACE', () => this.advance());
    this.input.keyboard.on('keydown-ENTER', () => this.advance());

    this.showSlide(0);
  }

  showSlide(index) {
    this.slideIdx = index;
    const s = STORY_SLIDES[index];
    this.bg.clear();
    this.stageContainer.removeAll(true);

    if (s.theme === 'void') {
      this.bg.fillGradientStyle(0x05020b, 0x05020b, 0x260b3d, 0x140521, 1);
      this.bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      const v = this.add.image(GAME_WIDTH / 2, 235, 'boss_void').setScale(1.75);
      this.tweens.add({ targets: v, y: 215, scale: 1.85, duration: 1500, yoyo: true, repeat: -1 });
      this.stageContainer.add(v);
    } else if (s.theme === 'artifacts') {
      this.bg.fillGradientStyle(0x0c091e, 0x1c123c, 0x2e1f5e, 0x100b24, 1);
      this.bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      const ids = ['eternalFlame', 'rainbowHeart', 'starOfHope', 'moonlightCrystal', 'dragonPearl'];
      ids.forEach((id, i) => {
        const orb = this.add.image(GAME_WIDTH / 2 - 280 + i * 140, 250, `artifact_${id}`).setScale(1.4);
        this.tweens.add({ targets: orb, y: 225, duration: 1200 + i * 180, yoyo: true, repeat: -1 });
        this.stageContainer.add(orb);
      });
    } else if (s.theme === 'guardian') {
      this.bg.fillGradientStyle(0x161032, 0x281c54, 0x4b2a58, 0x1d1336, 1);
      this.bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      const halo = this.add.circle(GAME_WIDTH / 2, 240, 120, 0xffd166, 0.16);
      const g = this.add.image(GAME_WIDTH / 2, 245, 'guardian_dawn_idle0').setScale(2.35);
      this.tweens.add({ targets: g, y: 232, duration: 1000, yoyo: true, repeat: -1 });
      this.stageContainer.add([halo, g]);
    } else {
      this.bg.fillGradientStyle(0x19123b, 0x2d1d5e, 0x7c3f58, 0x29173e, 1);
      this.bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      const colors = [0xffb703, 0xf43f5e, 0x38bdf8, 0xa855f7, 0xfbbf24];
      colors.forEach((c, i) => {
        const orb = this.add.circle(240 + i * 200, 245 + (i % 2) * 28, 52, c, 0.32)
          .setStrokeStyle(3, 0xffffff, 0.7);
        this.tweens.add({ targets: orb, scale: 1.15, duration: 1100 + i * 140, yoyo: true, repeat: -1 });
        this.stageContainer.add(orb);
      });
    }

    this.titleTxt.setText(s.title);
    this.speakerTxt.setText(s.speaker.toUpperCase());
    this.bodyTxt.setText(s.text);
    this.nextTxt.setText(index === STORY_SLIDES.length - 1 ? 'CHOOSE GUARDIAN' : 'NEXT');
  }

  advance() {
    AudioSystem.playUi();
    if (this.slideIdx < STORY_SLIDES.length - 1) {
      this.showSlide(this.slideIdx + 1);
    } else {
      this.scene.start(SCENES.CHAR_SELECT);
    }
  }
}
