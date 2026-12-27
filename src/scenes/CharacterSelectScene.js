import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { GUARDIANS } from '../data/guardians.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super(SCENES.CHAR_SELECT);
  }

  create() {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0c081c, 0x160f33, 0x2c1b4d, 0x110a24, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.add.text(GAME_WIDTH / 2, 76, 'CHOOSE YOUR GUARDIAN', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 118, 'Every Guardian carries the same courage — choose the look that speaks to you.', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '16px',
      color: '#d8c8ec'
    }).setOrigin(0.5);

    let selectedId = SaveSystem.get().selectedGuardian || 'dawn';
    const cards = [];

    const startX = GAME_WIDTH / 2 - 390;
    GUARDIANS.forEach((g, i) => {
      const cx = startX + i * 260;
      const cy = 365;

      const card = this.add.rectangle(cx, cy, 232, 340, 0x1b1335, 0.92)
        .setStrokeStyle(3, g.id === selectedId ? 0xffd166 : 0x4b3b6e)
        .setInteractive({ useHandCursor: true });

      const aura = this.add.circle(cx, cy - 58, 62, g.aura, 0.16);
      const sprite = this.add.image(cx, cy - 58, `guardian_${g.id}_idle0`).setScale(2.1);
      this.tweens.add({ targets: sprite, y: cy - 68, duration: 950 + i * 120, yoyo: true, repeat: -1 });

      this.add.text(cx, cy + 56, g.name, {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#ffe699',
        align: 'center'
      }).setOrigin(0.5);

      this.add.text(cx, cy + 82, g.title, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '14px',
        color: '#ffffff'
      }).setOrigin(0.5);

      this.add.text(cx, cy + 124, g.desc, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '13px',
        color: '#cbbfe0',
        align: 'center',
        wordWrap: { width: 196 }
      }).setOrigin(0.5);

      card.on('pointerdown', () => {
        selectedId = g.id;
        AudioSystem.playUi();
        SaveSystem.update((d) => { d.selectedGuardian = selectedId; });
        cards.forEach((c) => {
          c.card.setStrokeStyle(c.id === selectedId ? 4 : 2, c.id === selectedId ? 0xffd166 : 0x4b3b6e);
          c.aura.setAlpha(c.id === selectedId ? 0.3 : 0.12);
        });
      });

      cards.push({ id: g.id, card, aura });
    });

    // Confirm button
    const goBtn = this.add.rectangle(GAME_WIDTH / 2, 620, 290, 52, 0xffb703)
      .setStrokeStyle(2, 0xfff3b0)
      .setInteractive({ useHandCursor: true });
    this.add.text(GAME_WIDTH / 2, 620, 'ENTER WORLD MAP', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#1b0f05'
    }).setOrigin(0.5);
    goBtn.on('pointerdown', () => {
      SaveSystem.update((d) => {
        d.selectedGuardian = selectedId;
        d.hasStarted = true;
      });
      AudioSystem.playPuzzleSolved();
      this.scene.start(SCENES.WORLD_MAP);
    });
  }
}
