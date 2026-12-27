import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { ARTIFACTS } from '../data/artifacts.js';
import { KNOWLEDGE_CARDS } from '../data/knowledgeCards.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class CollectionScene extends Phaser.Scene {
  constructor() {
    super(SCENES.COLLECTION);
  }

  init(data) {
    this.backScene = data?.backScene || SCENES.MENU;
    this.tab = 'artifacts';
  }

  create() {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0c071b, 0x160f30, 0x241545, 0x0b0718, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.add.text(GAME_WIDTH / 2, 46, 'GUARDIAN COLLECTION', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '34px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    const back = this.add.rectangle(104, 46, 148, 38, 0x1e1438)
      .setStrokeStyle(1.5, 0xffd166, 0.6)
      .setInteractive({ useHandCursor: true });
    this.add.text(104, 46, '← BACK', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '14px',
      color: '#ffe699'
    }).setOrigin(0.5);
    back.on('pointerdown', () => {
      AudioSystem.playUi();
      this.scene.start(this.backScene);
    });

    this.content = this.add.container(0, 0);
    const tabs = [
      { key: 'artifacts', label: 'ARTIFACTS (5)' },
      { key: 'cards', label: 'KNOWLEDGE CARDS (15)' },
      { key: 'achievements', label: 'ACHIEVEMENTS' }
    ];
    this.tabBtns = [];
    tabs.forEach((t, i) => {
      const bx = GAME_WIDTH / 2 - 220 + i * 220;
      const r = this.add.rectangle(bx, 108, 200, 40, 0x1f143b)
        .setStrokeStyle(2, 0xffd166, 0.45)
        .setInteractive({ useHandCursor: true });
      const txt = this.add.text(bx, 108, t.label, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fff7e6'
      }).setOrigin(0.5);
      r.on('pointerdown', () => {
        AudioSystem.playUi();
        this.tab = t.key;
        this.renderTab();
      });
      this.tabBtns.push({ key: t.key, r, txt });
    });

    this.renderTab();
  }

  renderTab() {
    this.content.removeAll(true);
    const save = SaveSystem.get();

    this.tabBtns.forEach((b) => {
      const active = b.key === this.tab;
      b.r.setFillStyle(active ? 0xffb703 : 0x1f143b);
      b.txt.setColor(active ? '#1a0e05' : '#fff7e6');
    });

    if (this.tab === 'artifacts') {
      ARTIFACTS.forEach((a, i) => {
        const owned = save.collectedArtifacts.includes(a.id);
        const cx = 148 + i * 246;
        const cy = 385;
        const card = this.add.rectangle(cx, cy, 224, 380, 0x18102e, 0.94)
          .setStrokeStyle(2, owned ? a.color : 0x4b3b6e);
        const orb = this.add.image(cx, cy - 110, `artifact_${a.id}`).setScale(1.45).setAlpha(owned ? 1 : 0.22);
        const t1 = this.add.text(cx, cy - 35, owned ? a.name : 'Undiscovered', {
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '17px',
          fontStyle: 'bold',
          color: owned ? '#ffd166' : '#7b6f94'
        }).setOrigin(0.5);
        const t2 = this.add.text(cx, cy - 8, `${a.festival}  •  ${a.ability}`, {
          fontFamily: 'Fredoka, sans-serif',
          fontSize: '12px',
          color: owned ? '#93c5fd' : '#5e5375'
        }).setOrigin(0.5);
        const t3 = this.add.text(cx, cy + 72, owned ? `${a.desc}\n\nPower (${a.key}): ${a.powerDesc}` : 'Restore this festival world to claim its magical artifact and unlock its Guardian power.', {
          fontFamily: 'Nunito, sans-serif',
          fontSize: '13px',
          color: owned ? '#e5dcf5' : '#7b6f94',
          align: 'center',
          wordWrap: { width: 190 },
          lineSpacing: 5
        }).setOrigin(0.5);
        this.content.add([card, orb, t1, t2, t3]);
      });
    } else if (this.tab === 'cards') {
      KNOWLEDGE_CARDS.forEach((c, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const cx = 148 + col * 246;
        const cy = 225 + row * 165;
        const owned = save.collectedCards.includes(c.id);
        const card = this.add.rectangle(cx, cy, 224, 145, 0x18102e, 0.94)
          .setStrokeStyle(1.5, owned ? 0xffd166 : 0x3b2f58);
        const t1 = this.add.text(cx, cy - 48, c.festival.toUpperCase(), {
          fontFamily: 'Fredoka, sans-serif',
          fontSize: '11px',
          color: owned ? '#93c5fd' : '#5c5072'
        }).setOrigin(0.5);
        const t2 = this.add.text(cx, cy - 26, owned ? c.title : 'Locked Card', {
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: owned ? '#ffd166' : '#7b6f94'
        }).setOrigin(0.5);
        const t3 = this.add.text(cx, cy + 20, owned ? c.significance : 'Explore the festival realm to discover this cultural scroll.', {
          fontFamily: 'Nunito, sans-serif',
          fontSize: '11.5px',
          color: owned ? '#e5dcf5' : '#6b5e85',
          align: 'center',
          wordWrap: { width: 196 }
        }).setOrigin(0.5);
        this.content.add([card, t1, t2, t3]);
      });
    } else {
      ACHIEVEMENTS.forEach((a, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = 240 + col * 400;
        const cy = 240 + row * 145;
        const unlocked = save.achievements.includes(a.id);
        const card = this.add.rectangle(cx, cy, 360, 118, 0x18102e, 0.94)
          .setStrokeStyle(2, unlocked ? 0x4ade80 : 0x40335c);
        const badge = this.add.circle(cx - 135, cy, 24, unlocked ? 0x4ade80 : 0x2a2042, 0.3)
          .setStrokeStyle(2, unlocked ? 0x4ade80 : 0x5c4f78);
        const bTxt = this.add.text(cx - 135, cy, unlocked ? '★' : '•', {
          fontSize: '20px',
          color: unlocked ? '#ffd166' : '#6b5e85'
        }).setOrigin(0.5);
        const t1 = this.add.text(cx - 96, cy - 24, a.title, {
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: unlocked ? '#ffd166' : '#8d80a6'
        });
        const t2 = this.add.text(cx - 96, cy + 4, a.desc, {
          fontFamily: 'Nunito, sans-serif',
          fontSize: '13px',
          color: unlocked ? '#e5dcf5' : '#6f6387',
          wordWrap: { width: 256 }
        });
        this.content.add([card, badge, bTxt, t1, t2]);
      });
    }
  }
}
