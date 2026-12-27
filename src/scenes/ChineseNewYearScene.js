import { SCENES } from '../utils/constants.js';
import { BaseFestivalScene } from './BaseFestivalScene.js';
import { SymbolPuzzle } from '../puzzles/SymbolPuzzle.js';
import { Boss } from '../entities/Boss.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class ChineseNewYearScene extends BaseFestivalScene {
  constructor() {
    super(SCENES.CNY, 'cny', 2700);
  }

  create() {
    this.createBase(['lightVision', 'colourMagic', 'frostControl', 'shadowWalk', 'dragonSpirit']);
    this.collectLabelName = 'Symbols';
    this.itemsTotal = 4;

    // Traditional crimson & gold architecture along Lantern Street
    this.addHouse(280, 155, 170, 0x4c1218, 0xd97706, 0xfef08a);
    this.addHouse(780, 150, 155, 0x59151c, 0xf59e0b, 0xfde68a);
    this.addHouse(1320, 180, 195, 0x4c1218, 0xb91c1c, 0xfbbf24);
    this.addHouse(2260, 200, 220, 0x6b141b, 0xfbbf24, 0xfef3c7);

    // Overhead festive lantern string
    this.lanternSprites = [];
    for (let lx = 260; lx <= 2000; lx += 220) {
      const l = this.add.image(lx, 240, 'cny_lantern_unlit').setDepth(10);
      this.lanternSprites.push(l);
      this.tweens.add({ targets: l, angle: 6, duration: 1500 + (lx % 400), yoyo: true, repeat: -1 });
    }

    this.addPlatform(480, 495, 180, 22, 0x991b1b);
    this.addPlatform(880, 425, 185, 22, 0x991b1b);
    this.addPlatform(1280, 470, 180, 22, 0x991b1b);
    this.addPlatform(1780, 455, 195, 22, 0x991b1b);

    this.addNpc(
      215,
      this.groundY - 30,
      'Master Chen',
      'The great Dragon sleeps without its Pearl. Collect the 4 Festival Symbols, then align the temple lanterns in order: Spring → Light → Fortune → Strength!',
      'Gong Xi Fa Cai! The crimson dragon rises above Lantern Street once more!'
    );

    // 4 Traditional Symbols
    const symPos = [
      { x: 480, y: 450 },
      { x: 880, y: 380 },
      { x: 1280, y: 425 },
      { x: 1780, y: 410 }
    ];
    symPos.forEach((p, idx) => {
      const sp = this.add.image(p.x, p.y, 'cny_symbol').setDepth(14);
      this.tweens.add({ targets: sp, y: p.y - 9, duration: 920 + idx * 130, yoyo: true, repeat: -1 });
      const z = this.add.zone(p.x, p.y, 44, 44);
      this.physics.add.existing(z, true);
      let taken = false;
      this.physics.add.overlap(this.player, z, () => {
        if (taken) return;
        taken = true;
        this.itemsCollected++;
        this.score += 140;
        this.addRestoration(11);
        AudioSystem.playCollect();
        if (this.lanternSprites[idx]) this.lanternSprites[idx].setTexture('cny_lantern_lit');
        sp.destroy();
        z.destroy();
        this.hud.toast(`Symbol gathered! (${this.itemsCollected}/4)`, 1600);
      });
    });

    // Dragon Temple Sequence Pedestal
    const sx = 1580;
    const sy = this.groundY - 36;
    this.add.rectangle(sx, sy, 86, 60, 0x7f1d1d).setStrokeStyle(3, 0xfbbf24).setDepth(12);
    this.add.text(sx, sy - 54, 'DRAGON TEMPLE\n[E] Align Lanterns', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '13px',
      color: '#fde68a',
      align: 'center'
    }).setOrigin(0.5).setDepth(14);

    this.addInteractable({
      x: sx,
      y: sy,
      radius: 96,
      prompt: '[E] Activate Lantern Sequence',
      onInteract: () => {
        if (this.itemsCollected < 4) {
          this.hud.toast(`Collect all 4 festival symbols first (${this.itemsCollected}/4)!`, 2000);
          return;
        }
        if (this.puzzleDone) {
          this.hud.toast('The Dragon Temple shines! Calm the Dragon Guardian ahead!', 2000);
          return;
        }
        this.paused = true;
        SymbolPuzzle.open(() => {
          this.paused = false;
          this.puzzleDone = true;
          this.score += 360;
          this.addRestoration(36);
          this.lanternSprites.forEach((l) => l.setTexture('cny_lantern_lit'));
          this.hud.toast('Harmony restored! The Dragon Guardian awakens ahead!', 2600);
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

    this.addEnemy(720, this.groundY - 40, 560, 880, 108, 0xef4444);
    this.addEnemy(1180, this.groundY - 40, 1020, 1340, 114, 0xfbbf24);

    this.addKnowledgeCards();

    // Boss: Dragon Guardian
    this.boss = new Boss(this, 2360, 455, {
      texture: 'boss_dragon',
      name: 'Dragon Guardian',
      maxHp: 3,
      attackColor: 0xfbbf24,
      alwaysVulnerable: false,
      onDefeat: () => {
        this.bossDefeated = true;
        this.score += 560;
        this.hud.toast('Dragon Pearl reclaimed! The Void Dimension is now unlocked!', 2800);
        this.completeLevel('void');
      }
    });

    this.add.image(2110, this.groundY - 30, 'artifact_dragonPearl').setScale(0.95).setDepth(14);
    this.addInteractable({
      x: 2110,
      y: this.groundY - 30,
      radius: 90,
      prompt: '[E] Ring Golden Gong',
      onInteract: () => {
        if (!this.puzzleDone) {
          this.hud.toast('Align the Dragon Temple lantern sequence first!', 2200);
          return;
        }
        if (this.boss && !this.boss.defeated) this.boss.takeHit(1);
      }
    });
  }

  getMissionText() {
    if (this.bossDefeated) return 'Chinese New Year Restored!';
    if (this.puzzleDone) return 'Press [E] at the Golden Gong to calm the Dragon Guardian!';
    return `Symbols (${this.itemsCollected}/4) • Activate Dragon Temple at x1580`;
  }

  update(time, delta) {
    this.updateBase(time, delta);
  }
}
