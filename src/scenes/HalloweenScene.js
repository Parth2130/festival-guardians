import { SCENES } from '../utils/constants.js';
import { BaseFestivalScene } from './BaseFestivalScene.js';
import { ShadowPuzzle } from '../puzzles/ShadowPuzzle.js';
import { Boss } from '../entities/Boss.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class HalloweenScene extends BaseFestivalScene {
  constructor() {
    super(SCENES.HALLOWEEN, 'halloween', 2700);
  }

  create() {
    this.createBase(['lightVision', 'colourMagic', 'frostControl', 'shadowWalk']);
    this.collectLabelName = 'Keys';
    this.itemsTotal = 3;
    this.lanternsLit = 0;

    // Haunted houses & castle silhouette
    this.addHouse(280, 150, 165, 0x271e38, 0x581c87, 0xf97316);
    this.addHouse(880, 160, 185, 0x231a33, 0x4c1d95, 0xf97316);
    this.addHouse(1540, 150, 170, 0x271e38, 0x6b21a8, 0xfbbf24);
    this.addHouse(2260, 210, 240, 0x1e1330, 0x3b0764, 0xc084fc);

    this.addPlatform(480, 495, 180, 22, 0x4c1d95);
    this.addPlatform(920, 425, 190, 22, 0x4c1d95);
    this.addPlatform(1350, 470, 175, 22, 0x4c1d95);
    this.addPlatform(1780, 455, 195, 22, 0x4c1d95);

    this.addNpc(
      215,
      this.groundY - 30,
      'Lantern Witch Mira',
      'The castle gate sleeps behind creeping shadow. Light the 3 pumpkin lanterns, find 2 Moonlight Keys, and answer the Spirit Gate riddle for the final key!',
      'The harvest moon smiles bright again! Safe travels through the night!'
    );

    // 2 Physical Moonlight Keys
    [{ x: 480, y: 450 }, { x: 1350, y: 425 }].forEach((p) => {
      const sp = this.add.image(p.x, p.y, 'moon_key').setDepth(14);
      this.tweens.add({ targets: sp, y: p.y - 9, duration: 1000, yoyo: true, repeat: -1 });
      const z = this.add.zone(p.x, p.y, 44, 44);
      this.physics.add.existing(z, true);
      let got = false;
      this.physics.add.overlap(this.player, z, () => {
        if (got) return;
        got = true;
        this.itemsCollected++;
        this.score += 140;
        this.addRestoration(12);
        AudioSystem.playCollect();
        sp.destroy();
        z.destroy();
        this.hud.toast(`Moonlight Key found! (${this.itemsCollected}/3)`, 1700);
        this.checkReady();
      });
    });

    // 3 Pumpkin Lanterns (Shadow Manipulation)
    [680, 1180, 1680].forEach((lx) => {
      const sp = this.add.image(lx, this.groundY - 26, 'pumpkin_unlit').setDepth(13);
      const safeGlow = this.add.circle(lx, this.groundY - 32, 85, 0xf97316, 0).setDepth(8);
      let lit = false;
      this.addInteractable({
        x: lx,
        y: this.groundY - 26,
        radius: 82,
        prompt: '[E] Ignite Pumpkin Lantern',
        onInteract: () => {
          if (lit) return;
          lit = true;
          this.lanternsLit++;
          sp.setTexture('pumpkin_lit');
          safeGlow.setAlpha(0.2);
          this.score += 120;
          this.addRestoration(12);
          AudioSystem.playInteract();
          this.hud.toast(`Pumpkin lantern lit! (${this.lanternsLit}/3)`, 1600);
          this.checkReady();
        }
      });
    });

    // Spirit Gate Riddle (grants 3rd key!)
    let riddleSolved = false;
    const gx = 1910;
    this.add.rectangle(gx, this.groundY - 56, 36, 112, 0x3b0764)
      .setStrokeStyle(3, 0xc084fc)
      .setDepth(12);
    this.add.text(gx, this.groundY - 128, 'SPIRIT GATE\n[E] Answer Riddle', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '12px',
      color: '#f3e8ff',
      align: 'center'
    }).setOrigin(0.5).setDepth(14);

    this.addInteractable({
      x: gx,
      y: this.groundY - 56,
      radius: 90,
      prompt: '[E] Answer Spirit Riddle',
      onInteract: () => {
        if (riddleSolved) {
          this.hud.toast('The Spirit Gate is already open!', 1500);
          return;
        }
        this.paused = true;
        ShadowPuzzle.openRiddle(0, () => {
          this.paused = false;
          riddleSolved = true;
          this.itemsCollected++;
          this.score += 240;
          this.addRestoration(18);
          this.hud.toast('Riddle answered! Final Moonlight Key obtained!', 2200);
          this.checkReady();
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

    this.addEnemy(820, this.groundY - 40, 680, 980, 102, 0xf97316);
    this.addEnemy(1460, this.groundY - 40, 1300, 1620, 108, 0xc084fc);

    this.addKnowledgeCards();

    // Boss: Nightmare Guardian
    this.boss = new Boss(this, 2360, 460, {
      texture: 'boss_nightmare',
      name: 'Nightmare Guardian',
      maxHp: 3,
      attackColor: 0xf97316,
      alwaysVulnerable: false,
      onDefeat: () => {
        this.bossDefeated = true;
        this.score += 520;
        this.hud.toast('Nightmare Guardian dispelled! Moonlight Crystal reclaimed!', 2600);
        this.completeLevel('cny');
      }
    });

    this.add.image(2120, this.groundY - 28, 'pumpkin_lit').setScale(1.15).setDepth(14);
    this.addInteractable({
      x: 2120,
      y: this.groundY - 28,
      radius: 90,
      prompt: '[E] Cast Moonlight Beam',
      onInteract: () => {
        if (!this.puzzleDone) {
          this.hud.toast('Gather 3 Moonlight Keys & light all 3 pumpkin lanterns first!', 2400);
          return;
        }
        if (this.boss && !this.boss.defeated) this.boss.takeHit(1);
      }
    });
  }

  checkReady() {
    if (this.puzzleDone) return;
    if (this.itemsCollected >= 3 && this.lanternsLit >= 3) {
      this.puzzleDone = true;
      AudioSystem.playPuzzleSolved();
      this.hud.toast('Shadows cleared! The Nightmare Guardian is vulnerable!', 2600);
      if (this.boss && !this.boss.defeated) this.boss.setVulnerable(true);
    }
  }

  getMissionText() {
    if (this.bossDefeated) return 'Halloween Restored!';
    if (this.puzzleDone) return 'Press [E] at the Moonlight Lantern to strike the Nightmare Guardian!';
    return `Keys (${this.itemsCollected}/3) • Pumpkin Lanterns (${this.lanternsLit}/3)`;
  }

  update(time, delta) {
    this.updateBase(time, delta);
  }
}
