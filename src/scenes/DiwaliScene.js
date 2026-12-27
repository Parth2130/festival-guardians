import { SCENES } from '../utils/constants.js';
import { BaseFestivalScene } from './BaseFestivalScene.js';
import { LightPuzzle } from '../puzzles/LightPuzzle.js';
import { Boss } from '../entities/Boss.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class DiwaliScene extends BaseFestivalScene {
  constructor() {
    super(SCENES.DIWALI, 'diwali', 2700);
  }

  create() {
    this.createBase(['lightVision']);
    this.collectLabelName = 'Diyas';
    this.itemsTotal = 5;

    // Traditional village houses & temple silhouette
    this.addHouse(280, 150, 165, 0x3b2645, 0x9a3412, 0xffd166);
    this.addHouse(560, 130, 140, 0x452d4f, 0xb45309, 0xffd166);
    this.addHouse(940, 180, 195, 0x362040, 0xd97706, 0xffe699);
    this.addHouse(1540, 145, 160, 0x3b2645, 0x9a3412, 0xffd166);
    this.addHouse(2180, 190, 210, 0x4b1d3f, 0xf59e0b, 0xffd166);

    // Rangoli circles on village floor
    [350, 1080, 1720, 2240].forEach((rx) => {
      const r1 = this.add.ellipse(rx, this.groundY + 14, 110, 18, 0xf43f5e, 0.2).setDepth(8);
      const r2 = this.add.ellipse(rx, this.groundY + 14, 62, 10, 0xffd166, 0.22).setDepth(8);
      this.litDecor.push(r1, r2);
    });

    // Platforms (with solid stepping stones so every mirror is comfortably reachable)
    this.addPlatform(460, 495, 180);
    this.addPlatform(740, 415, 170);
    this.addPlatform(1180, 495, 180);
    this.addPlatform(1320, 445, 150);
    this.addPlatform(1650, 445, 150);
    this.addPlatform(1780, 505, 190);
    // Secret Light Vision platform above mirror chamber
    this.addPlatform(1480, 360, 160, 20, 0xffb703, true);

    // NPCs with hints & celebration reaction
    this.addNpc(
      230,
      this.groundY - 30,
      'Elder Priya',
      'Welcome, Guardian! The Void extinguished our village diyas. Collect the 5 sacred diyas, then rotate the mirrors to guide the golden beam onto all 3 temple lamps!',
      'Look how warmly the village glows again! You brought back the spirit of Diwali!'
    );

    // 5 Collectible Diyas
    const diyaPos = [
      { x: 460, y: 450 },
      { x: 740, y: 370 },
      { x: 1020, y: 560 },
      { x: 1480, y: 316 },
      { x: 1780, y: 424 }
    ];
    diyaPos.forEach((pos, idx) => {
      const sp = this.add.image(pos.x, pos.y, 'diya_lit').setDepth(14);
      this.tweens.add({ targets: sp, y: pos.y - 8, duration: 900 + idx * 140, yoyo: true, repeat: -1 });
      const z = this.add.zone(pos.x, pos.y, 44, 44);
      this.physics.add.existing(z, true);
      let got = false;
      this.physics.add.overlap(this.player, z, () => {
        if (got) return;
        got = true;
        AudioSystem.playCollect();
        this.itemsCollected++;
        this.score += 120;
        this.addRestoration(9);
        sp.destroy();
        z.destroy();
        this.hud.toast(`Diya collected! (${this.itemsCollected}/5)`, 1500);
      });
    });

    // Light Reflection Puzzle chamber (x: 1120 -> 1820)
    this.add.text(1360, 210, 'LIGHT REFLECTION PUZZLE\nPress [E] near each mirror to rotate the golden beam!', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '15px',
      color: '#ffe699',
      align: 'center',
      backgroundColor: 'rgba(15,10,30,0.72)',
      padding: { x: 10, y: 6 }
    }).setOrigin(0.5).setDepth(14);

    this.lightPuzzle = new LightPuzzle(this, {
      emitter: { x: 1140, y: 540, dir: 0 }, // Fires East
      mirrors: [
        { id: 'm1', x: 1320, y: 540, initialDir: 1 }, // Solution: 3 (Up -> hits Lamp 1 at y:390? Wait, straight to m2 at x:1320, y:390!)
        { id: 'm2', x: 1320, y: 390, initialDir: 2 }, // Solution: 0 (East -> hits Lamp 2 at x:1510 & m3 at x:1650)
        { id: 'm3', x: 1650, y: 390, initialDir: 0 }  // Solution: 1 (Down -> hits Lamp 3 at y:540)
      ],
      lamps: [
        { id: 'l1', x: 1320, y: 465 },
        { id: 'l2', x: 1510, y: 390 },
        { id: 'l3', x: 1650, y: 540 }
      ],
      onLampLit: () => {
        this.score += 180;
        this.addRestoration(12);
        this.hud.toast(`Temple lamp ignited! (${this.lightPuzzle.getLitCount()}/3)`, 1800);
      },
      onSolved: () => {
        this.puzzleDone = true;
        this.score += 300;
        this.hud.toast('All 3 lamps aligned! The Shadow Guardian weakens ahead!', 2800);
        if (this.boss && !this.boss.defeated) {
          this.boss.setVulnerable(true);
        }
      }
    });

    this.lightPuzzle.mirrors.forEach((m) => {
      this.addInteractable({
        x: m.x,
        y: m.y,
        radius: 86,
        prompt: '[E] Rotate Mirror',
        onInteract: () => this.lightPuzzle.rotateMirror(m)
      });
    });

    // Patrol enemies
    this.addEnemy(820, this.groundY - 40, 680, 960, 88);
    this.addEnemy(1560, this.groundY - 40, 1400, 1740, 96);

    // Knowledge Cards
    this.addKnowledgeCards();

    // Boss Arena: Shadow Guardian
    this.boss = new Boss(this, 2320, 465, {
      texture: 'boss_shadow',
      name: 'Shadow Guardian',
      maxHp: 3,
      attackColor: 0xc084fc,
      alwaysVulnerable: false,
      onDefeat: () => {
        this.bossDefeated = true;
        this.score += 450;
        this.hud.toast('Shadow Guardian banished! Eternal Flame reclaimed!', 2600);
        this.completeLevel('holi');
      }
    });

    // Light Strike Shrine right in front of Boss
    this.strikeShrine = this.add.image(2100, this.groundY - 26, 'diya_lit').setScale(1.3).setDepth(14);
    this.addInteractable({
      x: 2100,
      y: this.groundY - 26,
      radius: 90,
      prompt: '[E] Pulse Sacred Light',
      onInteract: () => {
        if (!this.puzzleDone) {
          this.hud.toast('Solve the Light Reflection Puzzle first to weaken the boss!', 2200);
          return;
        }
        if (this.boss && !this.boss.defeated) {
          this.boss.takeHit(1);
          this.add.particles(this.strikeShrine.x, this.strikeShrine.y - 16, 'spark', {
            speed: { min: 90, max: 280 },
            scale: { start: 1, end: 0 },
            tint: 0xffd166,
            lifespan: 480,
            quantity: 20,
            emitting: false
          }).explode(20);
        }
      }
    });
  }

  getMissionText() {
    if (this.bossDefeated) return 'Diwali Restored!';
    if (this.puzzleDone) return 'Press [E] at the Light Shrine to strike the Shadow Guardian!';
    return `Collect Diyas (${this.itemsCollected}/5) & rotate mirrors (${this.lightPuzzle.getLitCount()}/3 lamps lit)`;
  }

  update(time, delta) {
    this.updateBase(time, delta);
  }
}
