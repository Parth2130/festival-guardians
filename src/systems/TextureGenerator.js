import { GUARDIANS } from '../data/guardians.js';

/**
 * Generates crisp, charming cartoon-fantasy procedural textures directly into Phaser.
 * Ensures zero broken images, fast startup, and consistent indie art direction across all worlds.
 */
export class TextureGenerator {
  static generateAll(scene) {
    if (scene.textures.exists('spark')) return;

    this.makeParticles(scene);
    this.makeCollectibles(scene);
    this.makeMirrorAndProps(scene);
    this.makeEnemiesAndBosses(scene);
    this.makeNpcs(scene);
    GUARDIANS.forEach((g) => this.makeGuardianFrames(scene, g));
  }

  static makeCanvas(scene, key, w, h, drawFn) {
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, w, h);
    drawFn(ctx, w, h);
    tex.refresh();
  }

  static hex(c) {
    return '#' + c.toString(16).padStart(6, '0');
  }

  static makeParticles(scene) {
    this.makeCanvas(scene, 'spark', 24, 24, (ctx) => {
      const g = ctx.createRadialGradient(12, 12, 1, 12, 12, 12);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.4, 'rgba(255,244,200,0.85)');
      g.addColorStop(1, 'rgba(255,210,100,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 24, 24);
    });

    this.makeCanvas(scene, 'snowflake', 16, 16, (ctx) => {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(8, 8);
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(6, 0);
        ctx.stroke();
        ctx.restore();
      }
    });

    this.makeCanvas(scene, 'heart_full', 28, 26, (ctx) => {
      ctx.fillStyle = '#ff4d6d';
      ctx.strokeStyle = '#fff0f3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, 23);
      ctx.bezierCurveTo(2, 16, 1, 5, 8.5, 4);
      ctx.bezierCurveTo(12, 3.5, 14, 6.5, 14, 8);
      ctx.bezierCurveTo(14, 6.5, 16, 3.5, 19.5, 4);
      ctx.bezierCurveTo(27, 5, 26, 16, 14, 23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    this.makeCanvas(scene, 'heart_empty', 28, 26, (ctx) => {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, 23);
      ctx.bezierCurveTo(2, 16, 1, 5, 8.5, 4);
      ctx.bezierCurveTo(12, 3.5, 14, 6.5, 14, 8);
      ctx.bezierCurveTo(14, 6.5, 16, 3.5, 19.5, 4);
      ctx.bezierCurveTo(27, 5, 26, 16, 14, 23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  static makeCollectibles(scene) {
    // Clay Diya (lit & unlit)
    this.makeCanvas(scene, 'diya_lit', 48, 48, (ctx) => {
      const glow = ctx.createRadialGradient(24, 18, 2, 24, 18, 22);
      glow.addColorStop(0, 'rgba(255,235,140,0.95)');
      glow.addColorStop(0.5, 'rgba(255,159,28,0.45)');
      glow.addColorStop(1, 'rgba(255,120,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 48, 48);

      // Base bowl
      ctx.fillStyle = '#c2410c';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, 28);
      ctx.quadraticCurveTo(24, 44, 40, 28);
      ctx.quadraticCurveTo(24, 34, 8, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flame
      ctx.fillStyle = '#ffb703';
      ctx.beginPath();
      ctx.moveTo(24, 8);
      ctx.quadraticCurveTo(32, 20, 24, 28);
      ctx.quadraticCurveTo(16, 20, 24, 8);
      ctx.fill();
      ctx.fillStyle = '#fff9db';
      ctx.beginPath();
      ctx.moveTo(24, 15);
      ctx.quadraticCurveTo(28, 22, 24, 27);
      ctx.quadraticCurveTo(20, 22, 24, 15);
      ctx.fill();
    });

    this.makeCanvas(scene, 'diya_unlit', 48, 48, (ctx) => {
      ctx.fillStyle = '#573d36';
      ctx.strokeStyle = '#9b7b6c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, 28);
      ctx.quadraticCurveTo(24, 44, 40, 28);
      ctx.quadraticCurveTo(24, 34, 8, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(24, 29);
      ctx.lineTo(24, 22);
      ctx.stroke();
    });

    // Knowledge Card scroll
    this.makeCanvas(scene, 'knowledge_card', 40, 44, (ctx) => {
      const glow = ctx.createRadialGradient(20, 22, 2, 20, 22, 20);
      glow.addColorStop(0, 'rgba(255,230,150,0.8)');
      glow.addColorStop(1, 'rgba(255,200,70,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 40, 44);
      ctx.fillStyle = '#fff3d6';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(9, 7, 22, 30, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b45309';
      ctx.fillRect(13, 14, 14, 3);
      ctx.fillRect(13, 20, 14, 2.5);
      ctx.fillRect(13, 26, 10, 2.5);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(20, 32, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Gulal bowls for Holi
    ['red', 'yellow', 'blue', 'orange', 'green', 'purple'].forEach((c) => {
      const map = {
        red: '#ff3b5c', yellow: '#ffd60a', blue: '#3b82f6',
        orange: '#ff7b00', green: '#22c55e', purple: '#a855f7'
      };
      this.makeCanvas(scene, `gulal_${c}`, 46, 40, (ctx) => {
        ctx.fillStyle = map[c];
        ctx.beginPath();
        ctx.moveTo(10, 22);
        ctx.quadraticCurveTo(23, 5, 36, 22);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#d9b99b';
        ctx.strokeStyle = '#5c4033';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(6, 22);
        ctx.quadraticCurveTo(23, 38, 40, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.arc(19, 17, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // Christmas gift
    this.makeCanvas(scene, 'gift_box', 42, 42, (ctx) => {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(7, 13, 28, 23, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(19, 13, 4, 23);
      ctx.fillRect(7, 22, 28, 4);
      ctx.beginPath();
      ctx.ellipse(16, 11, 6, 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(26, 11, 6, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Moonlight Key (Halloween)
    this.makeCanvas(scene, 'moon_key', 42, 42, (ctx) => {
      const g = ctx.createRadialGradient(21, 21, 2, 21, 21, 19);
      g.addColorStop(0, 'rgba(192,132,252,0.85)');
      g.addColorStop(1, 'rgba(192,132,252,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 42, 42);
      ctx.strokeStyle = '#f3e8ff';
      ctx.fillStyle = '#c084fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(15, 21, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(22, 21);
      ctx.lineTo(35, 21);
      ctx.lineTo(35, 27);
      ctx.moveTo(29, 21);
      ctx.lineTo(29, 26);
      ctx.stroke();
    });

    // Chinese New Year symbol medallion
    this.makeCanvas(scene, 'cny_symbol', 44, 44, (ctx) => {
      const g = ctx.createRadialGradient(22, 22, 2, 22, 22, 20);
      g.addColorStop(0, 'rgba(251,191,36,0.9)');
      g.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 44, 44);
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(22, 22, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(19, 19, 6, 6);
    });

    // Artifact orbs
    const artifactColors = {
      eternalFlame: '#ffb703',
      rainbowHeart: '#f43f5e',
      starOfHope: '#38bdf8',
      moonlightCrystal: '#a855f7',
      dragonPearl: '#fbbf24'
    };
    Object.entries(artifactColors).forEach(([id, col]) => {
      this.makeCanvas(scene, `artifact_${id}`, 64, 64, (ctx) => {
        const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);

        ctx.fillStyle = col;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (id === 'starOfHope') {
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4 - Math.PI / 2;
            const r = i % 2 === 0 ? 18 : 8;
            const x = 32 + Math.cos(ang) * r;
            const y = 32 + Math.sin(ang) * r;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.closePath();
        } else if (id === 'moonlightCrystal') {
          ctx.moveTo(32, 12);
          ctx.lineTo(44, 32);
          ctx.lineTo(32, 52);
          ctx.lineTo(20, 32);
          ctx.closePath();
        } else if (id === 'eternalFlame') {
          ctx.moveTo(32, 10);
          ctx.bezierCurveTo(49, 26, 46, 50, 32, 52);
          ctx.bezierCurveTo(18, 50, 15, 26, 32, 10);
        } else if (id === 'rainbowHeart') {
          ctx.moveTo(32, 48);
          ctx.bezierCurveTo(12, 36, 12, 18, 24, 18);
          ctx.bezierCurveTo(29, 18, 32, 23, 32, 24);
          ctx.bezierCurveTo(32, 23, 35, 18, 40, 18);
          ctx.bezierCurveTo(52, 18, 52, 36, 32, 48);
        } else {
          ctx.arc(32, 32, 15, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(28, 27, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  }

  static makeMirrorAndProps(scene) {
    // Rotating Mirror stand
    this.makeCanvas(scene, 'mirror_stand', 56, 60, (ctx) => {
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(14, 48, 28, 8, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(25, 26, 6, 22);
    });

    // Pumpkin lantern
    this.makeCanvas(scene, 'pumpkin_lit', 48, 48, (ctx) => {
      const g = ctx.createRadialGradient(24, 26, 2, 24, 26, 22);
      g.addColorStop(0, 'rgba(251,146,60,0.85)');
      g.addColorStop(1, 'rgba(251,146,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 48, 48);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(22, 8, 5, 8);
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(24, 28, 16, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(16, 23); ctx.lineTo(20, 26); ctx.lineTo(15, 27); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(32, 23); ctx.lineTo(28, 26); ctx.lineTo(33, 27); ctx.closePath(); ctx.fill();
      ctx.fillRect(18, 31, 12, 4);
    });

    this.makeCanvas(scene, 'pumpkin_unlit', 48, 48, (ctx) => {
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(22, 8, 5, 8);
      ctx.fillStyle = '#7c2d12';
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(24, 28, 16, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.moveTo(16, 23); ctx.lineTo(20, 26); ctx.lineTo(15, 27); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(32, 23); ctx.lineTo(28, 26); ctx.lineTo(33, 27); ctx.closePath(); ctx.fill();
      ctx.fillRect(18, 31, 12, 4);
    });

    // Red Lantern (CNY)
    this.makeCanvas(scene, 'cny_lantern_lit', 48, 60, (ctx) => {
      const g = ctx.createRadialGradient(24, 28, 3, 24, 28, 24);
      g.addColorStop(0, 'rgba(255,215,90,0.85)');
      g.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 48, 60);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(17, 10, 14, 5);
      ctx.fillRect(17, 41, 14, 5);
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(24, 28, 15, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(23, 46, 2, 10);
    });

    this.makeCanvas(scene, 'cny_lantern_unlit', 48, 60, (ctx) => {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(17, 10, 14, 5);
      ctx.fillRect(17, 41, 14, 5);
      ctx.fillStyle = '#5c1d21';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(24, 28, 15, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  static makeEnemiesAndBosses(scene) {
    // Shadow sprite enemy
    this.makeCanvas(scene, 'enemy_shadow', 52, 52, (ctx) => {
      const g = ctx.createRadialGradient(26, 26, 4, 26, 26, 24);
      g.addColorStop(0, '#3b0764');
      g.addColorStop(0.7, '#1e1b4b');
      g.addColorStop(1, 'rgba(30,27,75,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 52, 52);
      ctx.fillStyle = '#181029';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(26, 25, 16, Math.PI, 0, false);
      ctx.lineTo(42, 38);
      ctx.lineTo(34, 33);
      ctx.lineTo(26, 40);
      ctx.lineTo(18, 33);
      ctx.lineTo(10, 38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(20, 23, 3.5, 0, Math.PI * 2);
      ctx.arc(32, 23, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Boss base textures per world
    const bossDefs = [
      { key: 'boss_shadow', core: '#1e1233', edge: '#c084fc', eye: '#fbbf24' },
      { key: 'boss_colour', core: '#374151', edge: '#f43f5e', eye: '#38bdf8' },
      { key: 'boss_frost', core: '#0f2942', edge: '#7dd3fc', eye: '#ffffff' },
      { key: 'boss_nightmare', core: '#1a0f2e', edge: '#f97316', eye: '#fef08a' },
      { key: 'boss_dragon', core: '#7f1d1d', edge: '#fbbf24', eye: '#fef08a' },
      { key: 'boss_void', core: '#090314', edge: '#e879f9', eye: '#ff4d6d' }
    ];

    bossDefs.forEach(({ key, core, edge, eye }) => {
      this.makeCanvas(scene, key, 132, 132, (ctx) => {
        const g = ctx.createRadialGradient(66, 66, 12, 66, 66, 64);
        g.addColorStop(0, edge);
        g.addColorStop(0.55, core);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 132, 132);

        // Crown/horns silhouette
        ctx.fillStyle = core;
        ctx.strokeStyle = edge;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(66, 14);
        ctx.lineTo(84, 34);
        ctx.lineTo(106, 22);
        ctx.lineTo(102, 58);
        ctx.lineTo(116, 78);
        ctx.lineTo(94, 100);
        ctx.lineTo(66, 114);
        ctx.lineTo(38, 100);
        ctx.lineTo(16, 78);
        ctx.lineTo(30, 58);
        ctx.lineTo(26, 22);
        ctx.lineTo(48, 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing eyes
        ctx.fillStyle = eye;
        ctx.beginPath();
        ctx.ellipse(50, 62, 10, 6, 0.2, 0, Math.PI * 2);
        ctx.ellipse(82, 62, 10, 6, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Inner crest
        ctx.strokeStyle = eye;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(66, 84, 12, 0.2, Math.PI - 0.2);
        ctx.stroke();
      });
    });
  }

  static makeNpcs(scene) {
    const npcColors = [
      { id: 'diwali', robe: '#f59e0b', accent: '#fde68a' },
      { id: 'holi', robe: '#ec4899', accent: '#a7f3d0' },
      { id: 'christmas', robe: '#dc2626', accent: '#f8fafc' },
      { id: 'halloween', robe: '#7c3aed', accent: '#fdba74' },
      { id: 'cny', robe: '#b91c1c', accent: '#fcd34d' }
    ];
    npcColors.forEach(({ id, robe, accent }) => {
      this.makeCanvas(scene, `npc_${id}`, 44, 62, (ctx) => {
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(22, 57, 13, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Body
        ctx.fillStyle = robe;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(10, 55);
        ctx.lineTo(14, 28);
        ctx.lineTo(30, 28);
        ctx.lineTo(34, 55);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Head
        ctx.fillStyle = '#e5b891';
        ctx.beginPath();
        ctx.arc(22, 20, 10, 0, Math.PI * 2);
        ctx.fill();
        // Hair/hat
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(22, 16, 10, Math.PI, 0, false);
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.arc(19, 21, 1.6, 0, Math.PI * 2);
        ctx.arc(25, 21, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  }

  static makeGuardianFrames(scene, g) {
    // Generate crisp pose frames: idle0, idle1, walk0, walk1, jump, interact
    const poses = ['idle0', 'idle1', 'walk0', 'walk1', 'jump'];
    poses.forEach((pose) => {
      const key = `guardian_${g.id}_${pose}`;
      this.makeCanvas(scene, key, 56, 76, (ctx) => {
        const bob = pose === 'idle1' ? 2 : pose === 'walk0' ? -1.5 : pose === 'walk1' ? 1.5 : pose === 'jump' ? -3 : 0;
        const leftLeg = pose === 'walk0' ? -6 : pose === 'walk1' ? 6 : pose === 'jump' ? -4 : 0;
        const rightLeg = pose === 'walk0' ? 6 : pose === 'walk1' ? -6 : pose === 'jump' ? 5 : 0;
        const capeSwing = pose === 'jump' ? -8 : pose === 'walk0' ? -5 : pose === 'walk1' ? -2 : 0;

        // Ground shadow
        if (pose !== 'jump') {
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.beginPath();
          ctx.ellipse(28, 70, 15, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Flowing cape behind
        ctx.fillStyle = this.hex(g.cloak);
        ctx.strokeStyle = this.hex(g.cloakTrim);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(21, 29 + bob);
        ctx.quadraticCurveTo(8 + capeSwing, 48 + bob, 11 + capeSwing, 60 + bob);
        ctx.lineTo(35, 58 + bob);
        ctx.lineTo(36, 29 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Boots/legs
        ctx.fillStyle = '#2b1f2e';
        ctx.beginPath();
        ctx.roundRect(19 + leftLeg, 54 + bob, 8, 14, 3);
        ctx.roundRect(29 + rightLeg, 54 + bob, 8, 14, 3);
        ctx.fill();

        // Tunic body
        ctx.fillStyle = this.hex(g.tunic);
        ctx.strokeStyle = this.hex(g.cloakTrim);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(18, 30 + bob, 20, 26, 6);
        ctx.fill();
        ctx.stroke();

        // Belt & emblem
        ctx.fillStyle = this.hex(g.cloakTrim);
        ctx.fillRect(18, 45 + bob, 20, 4);
        ctx.beginPath();
        ctx.arc(28, 47 + bob, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Scarf
        ctx.fillStyle = this.hex(g.scarf);
        ctx.beginPath();
        ctx.roundRect(17, 27 + bob, 22, 6, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(19, 32 + bob);
        ctx.lineTo(10 + capeSwing * 0.6, 40 + bob);
        ctx.lineTo(16, 42 + bob);
        ctx.closePath();
        ctx.fill();

        // Head
        ctx.fillStyle = this.hex(g.skin);
        ctx.beginPath();
        ctx.arc(28, 18 + bob, 11, 0, Math.PI * 2);
        ctx.fill();

        // Hair
        ctx.fillStyle = this.hex(g.hair);
        ctx.beginPath();
        ctx.arc(28, 15 + bob, 11.5, Math.PI * 0.92, Math.PI * 2.08, false);
        ctx.lineTo(39, 18 + bob);
        ctx.quadraticCurveTo(28, 11 + bob, 17, 19 + bob);
        ctx.closePath();
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#1b1426';
        ctx.beginPath();
        ctx.arc(24, 19 + bob, 2, 0, Math.PI * 2);
        ctx.arc(33, 19 + bob, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(24.7, 18.2 + bob, 0.8, 0, Math.PI * 2);
        ctx.arc(33.7, 18.2 + bob, 0.8, 0, Math.PI * 2);
        ctx.fill();

        // Guardian headband gem
        ctx.fillStyle = this.hex(g.aura);
        ctx.beginPath();
        ctx.arc(28, 11 + bob, 2.7, 0, Math.PI * 2);
        ctx.fill();

        // Lantern staff
        ctx.strokeStyle = '#d4a373';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(42, 61 + bob);
        ctx.lineTo(44, 24 + bob);
        ctx.stroke();
        ctx.fillStyle = this.hex(g.aura);
        ctx.beginPath();
        ctx.arc(44, 21 + bob, 5, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  }
}
