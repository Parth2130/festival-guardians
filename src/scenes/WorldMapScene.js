import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SCENES } from '../utils/constants.js';
import { FESTIVALS, VOID_META } from '../data/festivals.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { TouchControls } from '../systems/TouchControls.js';

export class WorldMapScene extends Phaser.Scene {
  constructor() {
    super(SCENES.WORLD_MAP);
  }

  create() {
    TouchControls.setVisible(false);
    AudioSystem.playMusic('menu', 500);
    const save = SaveSystem.get();

    // Rich painted fantasy ocean/realm backdrop
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0d1633, 0x162447, 0x261d4a, 0x0f1229, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle landmass silhouette connecting the 5 realms
    const mapGfx = this.add.graphics();
    mapGfx.fillStyle(0x1f2f4d, 0.72);
    mapGfx.fillEllipse(240, 445, 290, 190);
    mapGfx.fillEllipse(430, 290, 280, 185);
    mapGfx.fillEllipse(640, 420, 300, 180);
    mapGfx.fillEllipse(855, 285, 280, 185);
    mapGfx.fillEllipse(1055, 440, 280, 195);
    mapGfx.lineStyle(2, 0xffd166, 0.25);

    // Connecting dotted golden paths
    const pathPts = FESTIVALS.map((f) => f.mapPos);
    for (let i = 0; i < pathPts.length - 1; i++) {
      const a = pathPts[i];
      const b = pathPts[i + 1];
      const done = save.completedWorlds.includes(FESTIVALS[i].id);
      mapGfx.lineStyle(4, done ? 0xffd166 : 0x64748b, done ? 0.8 : 0.45);
      mapGfx.lineBetween(a.x, a.y, b.x, b.y);
    }

    // Paths to Void Dimension
    const voidUnlocked = SaveSystem.isWorldUnlocked('void');
    pathPts.forEach((p) => {
      mapGfx.lineStyle(2, voidUnlocked ? 0xc084fc : 0x475569, voidUnlocked ? 0.65 : 0.25);
      mapGfx.lineBetween(p.x, p.y, VOID_META.mapPos.x, VOID_META.mapPos.y);
    });

    // Header
    this.add.text(GAME_WIDTH / 2, 36, 'FESTIVAL WORLD MAP', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 68, `Artifacts: ${save.collectedArtifacts.length}/5  •  Cards: ${save.collectedCards.length}/15  •  Score: ${save.totalScore}`, {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '15px',
      color: '#e5dcf5'
    }).setOrigin(0.5);

    // Hover info panel at bottom
    const infoBox = this.add.rectangle(GAME_WIDTH / 2, 622, 860, 96, 0x0f0a21, 0.9)
      .setStrokeStyle(2, 0xffd166, 0.55);
    const infoTitle = this.add.text(GAME_WIDTH / 2 - 404, 590, 'Select a festival realm to begin your journey', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffd166'
    });
    const infoDesc = this.add.text(GAME_WIDTH / 2 - 404, 620, 'Complete worlds in sequence to recover all 5 magical artifacts and unlock The Void Dimension.', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '15px',
      color: '#e5dcf5',
      wordWrap: { width: 790 }
    });
    infoBox.setDepth(5);
    infoTitle.setDepth(6);
    infoDesc.setDepth(6);

    // Render 5 festival nodes
    FESTIVALS.forEach((f) => {
      const unlocked = SaveSystem.isWorldUnlocked(f.id);
      const completed = SaveSystem.isWorldCompleted(f.id);
      const stat = save.worldStats[f.id];
      const { x, y } = f.mapPos;

      const glow = this.add.circle(x, y, 56, f.palette.accent, unlocked ? 0.2 : 0.05);
      const node = this.add.circle(x, y, 44, unlocked ? 0x1b1338 : 0x171826, 0.95)
        .setStrokeStyle(4, completed ? 0x4ade80 : unlocked ? f.palette.accent : 0x475569);

      if (unlocked) {
        this.tweens.add({ targets: glow, scale: 1.18, alpha: 0.34, duration: 1500, yoyo: true, repeat: -1 });
        node.setInteractive({ useHandCursor: true });
      }

      this.add.image(x, y, `artifact_${f.artifactId}`)
        .setScale(0.95)
        .setAlpha(unlocked ? 1 : 0.28);

      this.add.text(x, y + 60, f.name, {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: unlocked ? '#fff7e6' : '#64748b'
      }).setOrigin(0.5);

      const badgeLabel = completed
        ? `100% RESTORED`
        : unlocked
          ? `${stat?.restoration || 0}% • READY`
          : 'LOCKED';
      this.add.text(x, y + 80, badgeLabel, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '11px',
        color: completed ? '#4ade80' : unlocked ? '#ffd166' : '#64748b'
      }).setOrigin(0.5);

      node.on('pointerover', () => {
        infoTitle.setText(`${f.name} — ${f.subtitle}  [${f.mechanic}]`);
        infoDesc.setText(f.shortDesc);
        this.tweens.add({ targets: node, scale: 1.1, duration: 120 });
      });
      node.on('pointerout', () => {
        this.tweens.add({ targets: node, scale: 1, duration: 120 });
      });
      node.on('pointerdown', () => {
        AudioSystem.playUi();
        this.scene.start(SCENES.LEVEL_INTRO, { festivalId: f.id });
      });
    });

    // Final Boss: The Void node
    const vx = VOID_META.mapPos.x;
    const vy = VOID_META.mapPos.y;
    const vGlow = this.add.circle(vx, vy, 58, 0xc084fc, voidUnlocked ? 0.3 : 0.08);
    const vNode = this.add.circle(vx, vy, 46, 0x0b0316, 0.96)
      .setStrokeStyle(4, voidUnlocked ? 0xe879f9 : 0x475569);
    this.add.image(vx, vy, 'boss_void').setScale(0.55).setAlpha(voidUnlocked ? 1 : 0.3);
    this.add.text(vx, vy + 58, voidUnlocked ? 'THE VOID (FINAL BATTLE)' : 'THE VOID (LOCKED)', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: voidUnlocked ? '#f0abfc' : '#64748b'
    }).setOrigin(0.5);

    if (voidUnlocked) {
      this.tweens.add({ targets: vGlow, scale: 1.24, alpha: 0.48, duration: 1100, yoyo: true, repeat: -1 });
      vNode.setInteractive({ useHandCursor: true });
      vNode.on('pointerover', () => {
        infoTitle.setText('THE VOID — Final Dimension');
        infoDesc.setText(VOID_META.shortDesc);
      });
      vNode.on('pointerdown', () => {
        AudioSystem.playUi();
        this.scene.start(SCENES.LEVEL_INTRO, { festivalId: 'void' });
      });
    }

    // Top corner nav buttons
    const makeNav = (x, y, label, cb) => {
      const r = this.add.rectangle(x, y, 160, 38, 0x1b1235, 0.92)
        .setStrokeStyle(1.5, 0xffd166, 0.6)
        .setInteractive({ useHandCursor: true });
      this.add.text(x, y, label, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '14px',
        color: '#ffe699'
      }).setOrigin(0.5);
      r.on('pointerdown', () => {
        AudioSystem.playUi();
        cb();
      });
    };

    makeNav(104, 42, '← MAIN MENU', () => this.scene.start(SCENES.MENU));
    makeNav(GAME_WIDTH - 104, 42, 'COLLECTION', () => this.scene.start(SCENES.COLLECTION, { backScene: SCENES.WORLD_MAP }));
  }
}
