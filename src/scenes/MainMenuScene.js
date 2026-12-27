import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { OverlayUI } from '../ui/OverlayUI.js';
import { TouchControls } from '../systems/TouchControls.js';
import { FESTIVALS } from '../data/festivals.js';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super(SCENES.MENU);
  }

  create() {
    TouchControls.setVisible(false);
    AudioSystem.ensureContext();
    AudioSystem.playMusic('menu', 520);

    // Panoramic 5-festival twilight sky background
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x0b071c, 0x160d2e, 0x2c1a4d, 0x1a1033, 1);
    sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Vertical soft bands symbolizing each of the 5 festivals
    const bandColors = [0xffb703, 0xf43f5e, 0x38bdf8, 0xa855f7, 0xef4444];
    bandColors.forEach((col, i) => {
      const x = i * (GAME_WIDTH / 5);
      const glow = this.add.rectangle(x + GAME_WIDTH / 10, GAME_HEIGHT * 0.65, 256, 520, col, 0.08);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: glow,
        alpha: 0.16,
        duration: 2400 + i * 320,
        yoyo: true,
        repeat: -1
      });
    });

    // Stars
    for (let i = 0; i < 65; i++) {
      const star = this.add.circle(
        Math.random() * GAME_WIDTH,
        Math.random() * 440,
        Math.random() * 1.9 + 0.6,
        0xffffff,
        Math.random() * 0.6 + 0.25
      );
      this.tweens.add({
        targets: star,
        alpha: 0.15,
        duration: 1200 + Math.random() * 2000,
        yoyo: true,
        repeat: -1
      });
    }

    // Stylized silhouette hills + 5 miniature festival shrines along horizon
    const ground = this.add.graphics();
    ground.fillStyle(0x120b24, 1);
    ground.beginPath();
    ground.moveTo(0, GAME_HEIGHT);
    ground.lineTo(0, 560);
    ground.quadraticCurveTo(320, 515, 640, 555);
    ground.quadraticCurveTo(960, 510, GAME_WIDTH, 565);
    ground.lineTo(GAME_WIDTH, GAME_HEIGHT);
    ground.closePath();
    ground.fill();

    const artifactKeys = ['eternalFlame', 'rainbowHeart', 'starOfHope', 'moonlightCrystal', 'dragonPearl'];
    FESTIVALS.forEach((f, i) => {
      const px = 140 + i * 250;
      const py = 528 + (i % 2 === 0 ? 12 : -6);
      const orb = this.add.image(px, py - 34, `artifact_${artifactKeys[i]}`).setScale(0.95);
      this.tweens.add({
        targets: orb,
        y: py - 50,
        duration: 1800 + i * 200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      this.add.text(px, py + 18, f.name, {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '13px',
        color: '#ffe699',
        alpha: 0.85
      }).setOrigin(0.5);
    });

    // Floating festival sparks
    this.add.particles(0, GAME_HEIGHT - 20, 'spark', {
      x: { min: 40, max: GAME_WIDTH - 40 },
      y: { min: 480, max: GAME_HEIGHT - 20 },
      speedY: { min: -40, max: -15 },
      speedX: { min: -14, max: 14 },
      scale: { start: 0.45, end: 0 },
      alpha: { start: 0.65, end: 0 },
      tint: [0xffd166, 0xf472b6, 0x7dd3fc, 0xc084fc],
      lifespan: 4200,
      frequency: 160
    });

    // Title block
    const titleGlow = this.add.ellipse(GAME_WIDTH / 2, 165, 620, 120, 0xffb703, 0.14);
    titleGlow.setBlendMode(Phaser.BlendModes.ADD);

    this.add.text(GAME_WIDTH / 2, 128, 'FESTIVAL GUARDIANS', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '58px',
      fontStyle: 'bold',
      color: '#ffd166',
      stroke: '#2b1042',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 184, 'Save the Spirit of Festivals', {
      fontFamily: 'Fredoka, Trebuchet MS, sans-serif',
      fontSize: '23px',
      color: '#fff7e6'
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 214, 'Every Festival Has a Story. Every Tradition Needs a Guardian.', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '15px',
      color: '#d8c8ec'
    }).setOrigin(0.5);

    const save = SaveSystem.get();
    const canContinue = save.hasStarted || save.completedWorlds.length > 0;

    // Polished button stack
    const makeBtn = (y, label, primary, onClick, disabled = false) => {
      const w = 290;
      const h = 46;
      const bgColor = disabled ? 0x261d3a : primary ? 0xffb703 : 0x241740;
      const strokeColor = disabled ? 0x55476e : primary ? 0xfff3b0 : 0xffd166;
      const textColor = disabled ? '#8d80a6' : primary ? '#1f1005' : '#fff7e6';

      const rect = this.add.rectangle(GAME_WIDTH / 2, y, w, h, bgColor, primary ? 1 : 0.9)
        .setStrokeStyle(2, strokeColor, primary ? 0.95 : 0.58);
      const txt = this.add.text(GAME_WIDTH / 2, y, label, {
        fontFamily: 'Fredoka, Trebuchet MS, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: textColor
      }).setOrigin(0.5);

      if (!disabled) {
        rect.setInteractive({ useHandCursor: true });
        rect.on('pointerover', () => {
          this.tweens.add({ targets: [rect, txt], scale: 1.04, duration: 100 });
          rect.setFillStyle(primary ? 0xffd166 : 0x3b2466);
        });
        rect.on('pointerout', () => {
          this.tweens.add({ targets: [rect, txt], scale: 1, duration: 100 });
          rect.setFillStyle(bgColor);
        });
        rect.on('pointerdown', () => {
          AudioSystem.ensureContext();
          AudioSystem.playUi();
          onClick();
        });
      }
      return { rect, txt };
    };

    makeBtn(278, 'PLAY GAME', true, () => {
      this.scene.start(SCENES.STORY);
    });
    makeBtn(334, canContinue ? 'CONTINUE' : 'CONTINUE (No Save)', false, () => {
      this.scene.start(SCENES.WORLD_MAP);
    }, !canContinue);
    makeBtn(390, 'HOW TO PLAY', false, () => {
      OverlayUI.showHowToPlay();
    });
    makeBtn(446, 'COLLECTION', false, () => {
      this.scene.start(SCENES.COLLECTION, { backScene: SCENES.MENU });
    });

    // Small bottom-corner buttons for Settings & Credits
    const makeChip = (x, y, label, onClick) => {
      const r = this.add.rectangle(x, y, 160, 36, 0x1a1130, 0.88)
        .setStrokeStyle(1.5, 0xffd166, 0.5)
        .setInteractive({ useHandCursor: true });
      this.add.text(x, y, label, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '14px',
        color: '#ffe699'
      }).setOrigin(0.5);
      r.on('pointerdown', () => {
        AudioSystem.ensureContext();
        AudioSystem.playUi();
        onClick();
      });
    };

    makeChip(112, GAME_HEIGHT - 34, 'SETTINGS', () => {
      OverlayUI.showSettings((reason) => {
        if (reason === 'reset') this.scene.restart();
      });
    });
    makeChip(GAME_WIDTH - 112, GAME_HEIGHT - 34, 'ABOUT / CREDITS', () => {
      OverlayUI.showCredits();
    });

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 24, `Artifacts: ${save.collectedArtifacts.length}/5  •  Knowledge Cards: ${save.collectedCards.length}/15  •  Harmony Score: ${save.totalScore}`, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      color: '#d8c8ec'
    }).setOrigin(0.5);
  }
}
