import { SCENES } from '../utils/constants.js';
import { BaseFestivalScene } from './BaseFestivalScene.js';
import { ColorPuzzle } from '../puzzles/ColorPuzzle.js';
import { Boss } from '../entities/Boss.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { COLOR_DEFS } from '../utils/helpers.js';

export class HoliScene extends BaseFestivalScene {
  constructor() {
    super(SCENES.HOLI, 'holi', 2700);
  }

  create() {
    this.createBase(['lightVision', 'colourMagic']);
    this.collectLabelName = 'Pigments';
    this.itemsTotal = 3;
    this.primaries = new Set();
    this.mixed = new Set();
    this.totemsPainted = 0;

    // Faded festival village houses that bloom with colour
    this.addHouse(280, 155, 160, 0x4b5563, 0xf43f5e, 0xfde047);
    this.addHouse(640, 145, 145, 0x52525b, 0x22c55e, 0x93c5fd);
    this.addHouse(1100, 170, 180, 0x4b5563, 0xa855f7, 0xf9a8d4);
    this.addHouse(1680, 150, 155, 0x52525b, 0xf59e0b, 0xfde68a);
    this.addHouse(2220, 190, 200, 0x4b5563, 0xec4899, 0x67e8f9);

    this.addPlatform(480, 495, 190);
    this.addPlatform(860, 430, 180);
    this.addPlatform(1280, 480, 180);
    this.addPlatform(1810, 455, 200);

    this.addNpc(
      215,
      this.groundY - 30,
      'Painter Ravi',
      'The Void drained our valley grey! Gather Red, Yellow, and Blue gulal bowls, blend them at the Colour Cauldron into Orange, Green & Purple, and paint the 3 totems!',
      'Our valley sings with colour once more! Happy Holi, Guardian!'
    );

    // 3 Primary Gulal Bowls
    const bowlDefs = [
      { key: 'red', x: 480, y: 450 },
      { key: 'yellow', x: 860, y: 385 },
      { key: 'blue', x: 1280, y: 435 }
    ];
    bowlDefs.forEach(({ key, x, y }) => {
      const sp = this.add.image(x, y, `gulal_${key}`).setDepth(14);
      this.tweens.add({ targets: sp, y: y - 9, duration: 950, yoyo: true, repeat: -1 });
      const z = this.add.zone(x, y, 48, 48);
      this.physics.add.existing(z, true);
      let taken = false;
      this.physics.add.overlap(this.player, z, () => {
        if (taken) return;
        taken = true;
        this.primaries.add(key);
        this.itemsCollected++;
        this.score += 130;
        this.addRestoration(8);
        AudioSystem.playCollect();
        sp.destroy();
        z.destroy();
        this.hud.toast(`Collected ${COLOR_DEFS[key].label} gulal! (${this.itemsCollected}/3)`, 1800);
      });
    });

    // Sacred Colour Cauldron
    const cx = 1480;
    const cy = this.groundY - 28;
    this.add.circle(cx, cy, 34, 0x3b0764).setStrokeStyle(3, 0xffd166).setDepth(11);
    this.add.text(cx, cy - 52, 'COLOUR CAULDRON\n[E] Mix Pigments', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '13px',
      color: '#fde047',
      align: 'center'
    }).setOrigin(0.5).setDepth(14);

    this.addInteractable({
      x: cx,
      y: cy,
      radius: 95,
      prompt: '[E] Mix Colours',
      onInteract: () => {
        this.paused = true;
        ColorPuzzle.openMixer(this.primaries, this.mixed, (newColor) => {
          this.paused = false;
          this.score += 120;
          this.hud.toast(`Crafted ${COLOR_DEFS[newColor].label} pigment! Paint its totem!`, 2200);
        });
        // Ensure unpause if user closes modal via X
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

    // 3 Colour-Sensitive Totems (Orange, Green, Purple)
    const totems = [
      { color: 'orange', x: 1640, label: 'Orange\n(Red+Yellow)' },
      { color: 'green', x: 1790, label: 'Green\n(Blue+Yellow)' },
      { color: 'purple', x: 1940, label: 'Purple\n(Red+Blue)' }
    ];
    totems.forEach((t) => {
      const def = COLOR_DEFS[t.color];
      const pillar = this.add.rectangle(t.x, this.groundY - 46, 40, 92, 0x4b5563)
        .setStrokeStyle(3, def.hex)
        .setDepth(12);
      const lbl = this.add.text(t.x, this.groundY - 114, t.label, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '12px',
        color: def.css,
        align: 'center'
      }).setOrigin(0.5).setDepth(14);

      let painted = false;
      this.addInteractable({
        x: t.x,
        y: this.groundY - 46,
        radius: 82,
        prompt: `[E] Paint ${def.label}`,
        onInteract: () => {
          if (painted) return;
          if (!this.mixed.has(t.color)) {
            this.hud.toast(`Mix ${def.label} at the Colour Cauldron first!`, 2000);
            return;
          }
          painted = true;
          this.totemsPainted++;
          pillar.setFillStyle(def.hex);
          lbl.setText(`${def.label} OK`);
          this.score += 180;
          this.addRestoration(16);
          AudioSystem.playCollect();
          this.add.particles(t.x, this.groundY - 60, 'spark', {
            speed: { min: 70, max: 220 },
            scale: { start: 0.9, end: 0 },
            tint: def.hex,
            lifespan: 520,
            quantity: 22,
            emitting: false
          }).explode(22);

          if (this.totemsPainted === 3) {
            this.puzzleDone = true;
            AudioSystem.playPuzzleSolved();
            this.hud.toast('All totems painted! The Colour Thief is vulnerable!', 2600);
            if (this.boss && !this.boss.defeated) this.boss.setVulnerable(true);
          }
        }
      });
    });

    this.addEnemy(720, this.groundY - 40, 580, 880, 95, 0xf472b6);
    this.addEnemy(1120, this.groundY - 40, 980, 1280, 102, 0x38bdf8);

    this.addKnowledgeCards();

    // Boss: Colour Thief
    this.boss = new Boss(this, 2340, 465, {
      texture: 'boss_colour',
      name: 'Colour Thief',
      maxHp: 3,
      attackColor: 0xf43f5e,
      alwaysVulnerable: false,
      onDefeat: () => {
        this.bossDefeated = true;
        this.score += 480;
        this.hud.toast('Colour Thief defeated! Rainbow Heart reclaimed!', 2600);
        this.completeLevel('christmas');
      }
    });

    this.add.image(2120, this.groundY - 26, 'gulal_purple').setScale(1.2).setDepth(14);
    this.addInteractable({
      x: 2120,
      y: this.groundY - 26,
      radius: 90,
      prompt: '[E] Splash Rainbow Burst',
      onInteract: () => {
        if (!this.puzzleDone) {
          this.hud.toast('Paint all 3 colour totems first to weaken the Colour Thief!', 2200);
          return;
        }
        if (this.boss && !this.boss.defeated) this.boss.takeHit(1);
      }
    });
  }

  getMissionText() {
    if (this.bossDefeated) return 'Holi Restored!';
    if (this.puzzleDone) return 'Press [E] at the Rainbow Basin to strike the Colour Thief!';
    return `Gulal (${this.itemsCollected}/3) • Mix at Cauldron • Paint Totems (${this.totemsPainted}/3)`;
  }

  update(time, delta) {
    this.updateBase(time, delta);
  }
}
