import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { BaseFestivalScene } from './BaseFestivalScene.js';
import { Boss } from '../entities/Boss.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { TouchControls } from '../systems/TouchControls.js';

/**
 * Final Dimension: Battle against THE VOID
 * Uses ALL 5 combined Festival Powers across 3 distinct interactive phases:
 *   Phase 1: Activate Eternal Flame (1/Q) & Colour Magic (2) pedestals
 *   Phase 2: Freeze hazards with Frost Control (3) & phase past barrier with Shadow Walk (4)
 *   Phase 3: Unleash Dragon Spirit (5) to shatter The Void core
 */
export class VoidBossScene extends BaseFestivalScene {
  constructor() {
    super(SCENES.VOID, 'void', 1600);
  }

  create() {
    this.createBase(['lightVision', 'colourMagic', 'frostControl', 'shadowWalk', 'dragonSpirit']);
    this.collectLabelName = 'Seals';
    this.itemsTotal = 5;
    this.activatedSeals = new Set();

    AudioSystem.playMusic('boss', 360);

    // Void background nebulae & floating crystals
    const nebula = this.add.ellipse(800, 260, 1100, 420, 0x581c87, 0.25).setDepth(1);
    this.tweens.add({ targets: nebula, alpha: 0.42, scale: 1.06, duration: 2200, yoyo: true, repeat: -1 });

    // Floating platforms
    this.addPlatform(340, 485, 190, 22, 0x3b0764);
    this.addPlatform(640, 415, 220, 22, 0x3b0764);
    this.addPlatform(960, 485, 190, 22, 0x3b0764);
    this.addPlatform(1260, 420, 190, 22, 0x3b0764);

    // Shadow barrier that Shadow Walk phases past (visually fades when ethereal)
    this.shadowBarrier = this.add.rectangle(1080, 495, 22, 220, 0x7e22ce, 0.72)
      .setStrokeStyle(2, 0xe879f9)
      .setDepth(15);

    // 5 Artifact Seals mapped to the 5 powers
    const sealDefs = [
      { key: 'lightVision', art: 'eternalFlame', x: 260, y: 548, label: '[1] Eternal Flame' },
      { key: 'colourMagic', art: 'rainbowHeart', x: 480, y: 440, label: '[2] Rainbow Heart' },
      { key: 'frostControl', art: 'starOfHope', x: 740, y: 370, label: '[3] Star of Hope' },
      { key: 'shadowWalk', art: 'moonlightCrystal', x: 960, y: 440, label: '[4] Moonlight Crystal' },
      { key: 'dragonSpirit', art: 'dragonPearl', x: 1260, y: 375, label: '[5] Dragon Pearl' }
    ];

    this.sealSprites = {};
    sealDefs.forEach((s) => {
      const sp = this.add.image(s.x, s.y, `artifact_${s.art}`).setScale(0.95).setAlpha(0.45).setDepth(14);
      const lbl = this.add.text(s.x, s.y - 42, s.label, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '12px',
        color: '#e9d5ff',
        backgroundColor: 'rgba(10,4,22,0.7)',
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5).setDepth(14);
      this.sealSprites[s.key] = { sp, lbl };

      this.addInteractable({
        x: s.x,
        y: s.y,
        radius: 95,
        prompt: `[E] Channel ${s.label}`,
        onInteract: () => this.activateSeal(s.key)
      });
    });

    // The Void Final Boss
    this.boss = new Boss(this, 820, 210, {
      texture: 'boss_void',
      name: 'THE VOID',
      maxHp: 5,
      attackColor: 0xe879f9,
      alwaysVulnerable: false,
      onDefeat: () => {
        this.bossDefeated = true;
        this.score += 1500;
        const timeMs = Date.now() - this.startTimeMs;
        SaveSystem.recordWorldCompletion({
          worldId: 'void',
          score: this.score,
          timeMs,
          damageTaken: this.player.damageTaken,
          restoration: 100
        });
        AudioSystem.playVictory();
        this.time.delayedCall(900, () => {
          TouchControls.setVisible(false);
          this.scene.start(SCENES.VICTORY, {
            score: this.score,
            timeMs
          });
        });
      }
    });

    this.addEnemy(520, this.groundY - 40, 340, 740, 120, 0xc084fc);
    this.addEnemy(1180, this.groundY - 40, 960, 1440, 124, 0x38bdf8);

    this.hud.toast('Activate all 5 Festival Artifact Seals using [E] or keys [1-5]!', 3600);
  }

  onAbilityUsed(key) {
    this.activateSeal(key);
  }

  activateSeal(key) {
    if (this.activatedSeals.has(key)) return;
    const entry = this.sealSprites[key];
    if (!entry) return;

    this.activatedSeals.add(key);
    this.itemsCollected = this.activatedSeals.size;
    entry.sp.setAlpha(1).setScale(1.25);
    entry.lbl.setText('AWAKENED');
    this.score += 220;
    this.addRestoration(20);
    AudioSystem.playPuzzleSolved();

    // Beam shot from seal directly into The Void!
    const beam = this.add.graphics().setDepth(35);
    beam.lineStyle(10, 0xffd166, 0.75);
    beam.lineBetween(entry.sp.x, entry.sp.y, this.boss.x, this.boss.y);
    this.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 500,
      onComplete: () => beam.destroy()
    });

    if (key === 'shadowWalk' && this.shadowBarrier) {
      this.shadowBarrier.setAlpha(0.18);
    }

    // Strike The Void once per awakened festival power!
    if (this.boss && !this.boss.defeated) {
      this.boss.setVulnerable(true);
      this.boss.takeHit(1);
      this.time.delayedCall(250, () => {
        if (this.boss && !this.boss.defeated && this.itemsCollected < 5) {
          this.boss.setVulnerable(false);
        }
      });
    }

    this.hud.toast(`Festival Seal ${this.itemsCollected}/5 hits THE VOID!`, 2100);
  }

  getMissionText() {
    if (this.bossDefeated) return 'THE VOID IS VANQUISHED!';
    return `Unite the 5 Festival Powers (${this.itemsCollected}/5) to shatter THE VOID! Press [1-5] or [E]`;
  }

  update(time, delta) {
    this.updateBase(time, delta);
  }
}
