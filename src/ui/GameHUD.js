import { GAME_WIDTH } from '../utils/constants.js';
import { ABILITY_DEFS } from '../systems/AbilitySystem.js';

export class GameHUD {
  constructor(scene, festivalMeta, abilitySystem) {
    this.scene = scene;
    this.meta = festivalMeta;
    this.abilitySystem = abilitySystem;
    this.hearts = [];
    this.slots = [];

    const depth = 100;

    // Top-left bar: Hearts & World Name
    this.bgLeft = scene.add.rectangle(16, 14, 272, 74, 0x0f0a21, 0.78)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setStrokeStyle(1.5, 0xffd166, 0.5)
      .setDepth(depth);

    this.titleText = scene.add.text(28, 22, `${festivalMeta.name} — ${festivalMeta.subtitle}`, {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setScrollFactor(0).setDepth(depth + 1);

    for (let i = 0; i < 5; i++) {
      const h = scene.add.image(40 + i * 32, 62, 'heart_full')
        .setScrollFactor(0)
        .setScale(0.92)
        .setDepth(depth + 1);
      this.hearts.push(h);
    }

    // Center-top bar: Mission objective & Restoration %
    this.bgCenter = scene.add.rectangle(GAME_WIDTH / 2, 14, 420, 62, 0x0f0a21, 0.78)
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setStrokeStyle(1.5, 0xffd166, 0.4)
      .setDepth(depth);

    this.missionText = scene.add.text(GAME_WIDTH / 2, 26, 'Explore the village', {
      fontFamily: 'Fredoka, Trebuchet MS, sans-serif',
      fontSize: '14px',
      color: '#fff7e6',
      align: 'center'
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(depth + 1);

    this.restoreBg = scene.add.rectangle(GAME_WIDTH / 2 - 140, 58, 280, 10, 0x261d40)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(depth + 1);

    this.restoreFill = scene.add.rectangle(GAME_WIDTH / 2 - 140, 58, 0, 10, festivalMeta.palette?.accent || 0xffd166)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(depth + 2);

    this.restoreLabel = scene.add.text(GAME_WIDTH / 2 + 150, 58, '0%', {
      fontFamily: 'Fredoka, Trebuchet MS, sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(depth + 2);

    // Top-right: Collectibles, Score, Pause button
    this.bgRight = scene.add.rectangle(GAME_WIDTH - 16, 14, 240, 64, 0x0f0a21, 0.78)
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setStrokeStyle(1.5, 0xffd166, 0.45)
      .setDepth(depth);

    this.collectText = scene.add.text(GAME_WIDTH - 238, 24, 'Items: 0/0', {
      fontFamily: 'Fredoka, Trebuchet MS, sans-serif',
      fontSize: '14px',
      color: '#ffe699'
    }).setScrollFactor(0).setDepth(depth + 1);

    this.scoreText = scene.add.text(GAME_WIDTH - 238, 48, 'Score: 0', {
      fontFamily: 'Fredoka, Trebuchet MS, sans-serif',
      fontSize: '14px',
      color: '#ffffff'
    }).setScrollFactor(0).setDepth(depth + 1);

    this.pauseBtn = scene.add.rectangle(GAME_WIDTH - 48, 46, 44, 40, 0x261a44, 0.92)
      .setScrollFactor(0)
      .setStrokeStyle(1.5, 0xffd166, 0.75)
      .setInteractive({ useHandCursor: true })
      .setDepth(depth + 2);

    this.pauseIcon = scene.add.text(GAME_WIDTH - 48, 46, 'II', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(depth + 3);

    this.pauseBtn.on('pointerdown', () => {
      if (this.scene.openPause) this.scene.openPause();
    });

    // Bottom ability slots (shows unlocked abilities + Void powers)
    const startX = GAME_WIDTH / 2 - 200;
    ABILITY_DEFS.forEach((def, i) => {
      const x = startX + i * 100;
      const y = 678;
      const box = scene.add.rectangle(x, y, 90, 50, 0x0f0a21, 0.8)
        .setScrollFactor(0)
        .setStrokeStyle(1.5, def.color, 0.5)
        .setDepth(depth)
        .setInteractive({ useHandCursor: true });

      const keyTxt = scene.add.text(x - 36, y - 16, `${def.slot}`, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffd166'
      }).setScrollFactor(0).setDepth(depth + 2);

      const label = scene.add.text(x, y + 4, def.short, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffffff'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(depth + 2);

      const cdOverlay = scene.add.rectangle(x, y, 90, 50, 0x000000, 0.65)
        .setScrollFactor(0)
        .setDepth(depth + 1)
        .setVisible(false);

      box.on('pointerdown', () => {
        if (this.scene.activateAbilityKey) this.scene.activateAbilityKey(def.key);
      });

      this.slots.push({ def, box, keyTxt, label, cdOverlay });
    });

    // Floating toast notification
    this.toastText = scene.add.text(GAME_WIDTH / 2, 108, '', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#fff7e6',
      backgroundColor: 'rgba(18, 12, 34, 0.86)',
      padding: { x: 14, y: 6 }
    }).setOrigin(0.5).setScrollFactor(0).setAlpha(0).setDepth(depth + 5);

    // Contextual interact prompt near player
    this.promptText = scene.add.text(0, 0, '', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ffd166',
      backgroundColor: 'rgba(14, 9, 26, 0.88)',
      padding: { x: 9, y: 4 }
    }).setOrigin(0.5).setVisible(false).setDepth(depth);
  }

  update({ hp, mission, collectLabel, score, restoration, prompt, promptX, promptY }) {
    this.hearts.forEach((h, i) => {
      h.setTexture(i < hp ? 'heart_full' : 'heart_empty');
    });
    if (mission !== undefined) this.missionText.setText(mission);
    if (collectLabel !== undefined) this.collectText.setText(collectLabel);
    if (score !== undefined) this.scoreText.setText(`Score: ${score}`);
    if (restoration !== undefined) {
      const r = Math.max(0, Math.min(100, Math.round(restoration)));
      this.restoreFill.width = 280 * (r / 100);
      this.restoreLabel.setText(`${r}%`);
    }

    if (prompt) {
      this.promptText.setText(prompt).setPosition(promptX, promptY - 62).setVisible(true);
    } else {
      this.promptText.setVisible(false);
    }

    // Update ability bar
    this.slots.forEach(({ def, box, label, cdOverlay }) => {
      const unlocked = this.abilitySystem.isUnlocked(def.key);
      box.setAlpha(unlocked ? 1 : 0.32);
      label.setAlpha(unlocked ? 1 : 0.35);
      if (unlocked) {
        const active = this.abilitySystem.isActive(def.key);
        box.setStrokeStyle(active ? 3 : 1.5, active ? 0xffffff : def.color, active ? 1 : 0.8);
        const cd = this.abilitySystem.getCooldownRatio(def.key);
        if (cd > 0) {
          cdOverlay.setVisible(true);
          cdOverlay.scaleY = cd;
        } else {
          cdOverlay.setVisible(false);
        }
      } else {
        cdOverlay.setVisible(false);
      }
    });
  }

  toast(msg, durationMs = 2400) {
    this.scene.tweens.killTweensOf(this.toastText);
    this.toastText.setText(msg).setAlpha(1).setY(112);
    this.scene.tweens.add({
      targets: this.toastText,
      alpha: 0,
      y: 96,
      delay: durationMs,
      duration: 450
    });
  }
}
