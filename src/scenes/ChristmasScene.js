import { SCENES } from '../utils/constants.js';
import { BaseFestivalScene } from './BaseFestivalScene.js';
import { RoutePuzzle } from '../puzzles/RoutePuzzle.js';
import { Boss } from '../entities/Boss.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class ChristmasScene extends BaseFestivalScene {
  constructor() {
    super(SCENES.CHRISTMAS, 'christmas', 2700);
  }

  create() {
    this.createBase(['lightVision', 'colourMagic', 'frostControl']);
    this.collectLabelName = 'Gifts';
    this.itemsTotal = 4;

    // Snowy cottages & evergreen pines
    this.addHouse(300, 155, 165, 0x3b4963, 0x991b1b, 0xfef08a);
    this.addHouse(740, 150, 150, 0x3b4963, 0x1e3a8a, 0xfef08a);
    this.addHouse(1320, 170, 180, 0x334155, 0xb91c1c, 0xbae6fd);
    this.addHouse(2220, 185, 200, 0x334155, 0x991b1b, 0xfef08a);

    // Decorative Christmas trees that sparkle when restored
    [520, 1020, 1620, 1920].forEach((tx) => {
      this.add.rectangle(tx, this.groundY - 18, 18, 36, 0x5c3a21).setDepth(4);
      this.add.triangle(tx, this.groundY - 28, -42, 0, 0, -90, 42, 0, 0x14532d).setOrigin(0.5, 0).setDepth(5);
      this.add.triangle(tx, this.groundY - 76, -32, 0, 0, -70, 32, 0, 0x166534).setOrigin(0.5, 0).setDepth(5);
      const star = this.add.circle(tx, this.groundY - 148, 8, 0xffd166, 0.16).setDepth(6);
      this.litDecor.push(star);
    });

    this.addPlatform(480, 495, 180, 22, 0x60a5fa);
    this.addPlatform(880, 420, 180, 22, 0x60a5fa);
    this.addPlatform(1280, 470, 180, 22, 0x60a5fa);
    this.addPlatform(1780, 460, 200, 22, 0x60a5fa);

    this.addNpc(
      215,
      this.groundY - 30,
      'Toymaker Clara',
      'Oh no! The blizzard scattered 4 gift boxes. Gather them, then visit the Sleigh Dispatch to plan the delivery route across the frozen lake!',
      'Every cottage window is glowing again! Thank you for saving Christmas!'
    );

    // 4 Missing Gifts
    const giftPos = [
      { x: 480, y: 450 },
      { x: 880, y: 375 },
      { x: 1280, y: 425 },
      { x: 1780, y: 415 }
    ];
    giftPos.forEach((p, idx) => {
      const sp = this.add.image(p.x, p.y, 'gift_box').setDepth(14);
      this.tweens.add({ targets: sp, y: p.y - 8, duration: 950 + idx * 140, yoyo: true, repeat: -1 });
      const z = this.add.zone(p.x, p.y, 44, 44);
      this.physics.add.existing(z, true);
      let taken = false;
      this.physics.add.overlap(this.player, z, () => {
        if (taken) return;
        taken = true;
        this.itemsCollected++;
        this.score += 130;
        this.addRestoration(10);
        AudioSystem.playCollect();
        sp.destroy();
        z.destroy();
        this.hud.toast(`Gift recovered! (${this.itemsCollected}/4)`, 1600);
      });
    });

    // Sleigh Delivery Dispatch Station
    const dx = 1560;
    const dy = this.groundY - 32;
    this.add.rectangle(dx, dy, 92, 48, 0xb91c1c).setStrokeStyle(3, 0xfbbf24).setDepth(11);
    this.add.text(dx, dy - 48, 'SLEIGH DISPATCH\n[E] Plan Delivery Route', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '13px',
      color: '#e0f2fe',
      align: 'center'
    }).setOrigin(0.5).setDepth(14);

    this.addInteractable({
      x: dx,
      y: dy,
      radius: 96,
      prompt: '[E] Plan Delivery Route',
      onInteract: () => {
        if (this.itemsCollected < 4) {
          this.hud.toast(`Collect all 4 gifts first (${this.itemsCollected}/4)!`, 2000);
          return;
        }
        if (this.puzzleDone) {
          this.hud.toast('All gifts are delivered! Face the Frost Guardian ahead!', 2000);
          return;
        }
        this.paused = true;
        RoutePuzzle.open((movesLeft) => {
          this.paused = false;
          this.puzzleDone = true;
          this.score += 320 + movesLeft * 15;
          this.addRestoration(35);
          this.hud.toast('Delivery route complete! The Frost Guardian weakens!', 2600);
          if (this.boss && !this.boss.defeated) this.boss.setVulnerable(true);
        });
        const check = this.time.addEvent({
          delay: 180,
          loop: true,
          callback: () => {
            if (!document.getElementById('overlay-root').classList.contains('active')) {
              this.paused = false;
              check.remove();
            }
          }
        });
      }
    });

    this.addEnemy(720, this.groundY - 40, 560, 880, 96, 0x7dd3fc);
    this.addEnemy(1180, this.groundY - 40, 1020, 1340, 104, 0xbae6fd);

    this.addKnowledgeCards();

    // Boss: Frost Guardian
    this.boss = new Boss(this, 2340, 465, {
      texture: 'boss_frost',
      name: 'Frost Guardian',
      maxHp: 3,
      attackColor: 0x38bdf8,
      alwaysVulnerable: false,
      onDefeat: () => {
        this.bossDefeated = true;
        this.score += 500;
        this.hud.toast('Frost Guardian thawed! Star of Hope reclaimed!', 2600);
        this.completeLevel('halloween');
      }
    });

    this.add.image(2110, this.groundY - 30, 'artifact_starOfHope').setScale(0.95).setDepth(14);
    this.addInteractable({
      x: 2110,
      y: this.groundY - 30,
      radius: 90,
      prompt: '[E] Shine Warm Starlight',
      onInteract: () => {
        if (!this.puzzleDone) {
          this.hud.toast('Complete the Sleigh Delivery Route first!', 2200);
          return;
        }
        if (this.boss && !this.boss.defeated) this.boss.takeHit(1);
      }
    });
  }

  getMissionText() {
    if (this.bossDefeated) return 'Christmas Restored!';
    if (this.puzzleDone) return 'Press [E] at the Star Shrine to defeat the Frost Guardian!';
    return `Recover Gifts (${this.itemsCollected}/4) • Complete Sleigh Route at x1560`;
  }

  update(time, delta) {
    this.updateBase(time, delta);
  }
}
