import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, PHYSICS, SCENES } from '../utils/constants.js';
import { getFestivalById } from '../data/festivals.js';
import { KNOWLEDGE_CARDS } from '../data/knowledgeCards.js';
import { lerpColor } from '../utils/helpers.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { AbilitySystem } from '../systems/AbilitySystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { TouchControls } from '../systems/TouchControls.js';
import { GameHUD } from '../ui/GameHUD.js';
import { OverlayUI } from '../ui/OverlayUI.js';

export class BaseFestivalScene extends Phaser.Scene {
  constructor(sceneKey, festivalId, worldWidth = 2600) {
    super(sceneKey);
    this.festivalId = festivalId;
    this.worldWidth = worldWidth;
    this.groundY = 605;
  }

  createBase(allowedAbilities = []) {
    this.meta = getFestivalById(this.festivalId);
    this.startTimeMs = Date.now();
    this.score = 0;
    this.restoration = 0;
    this.itemsCollected = 0;
    this.itemsTotal = 0;
    this.puzzleDone = false;
    this.bossDefeated = false;
    this.paused = false;
    this.interactables = [];
    this.enemies = [];
    this.hiddenPaths = [];
    this.darkOverlays = [];
    this.litDecor = [];
    this.npcs = [];
    this.boss = null;
    this.levelCompleteTriggered = false;

    this.physics.world.setBounds(0, 0, this.worldWidth, GAME_HEIGHT);
    this.physics.world.gravity.y = PHYSICS.GRAVITY;

    TouchControls.setVisible(true);
    AudioSystem.ensureContext();
    AudioSystem.playMusic(this.festivalId, this.festivalId === 'halloween' ? 540 : 450);

    // Dynamic Sky & Horizon that transforms as Restoration increases (0 -> 100)
    this.skyGfx = this.add.graphics().setScrollFactor(0).setDepth(0);
    this.starsGroup = this.add.group();
    for (let i = 0; i < 42; i++) {
      const s = this.add.circle(
        Math.random() * GAME_WIDTH,
        Math.random() * 340,
        Math.random() * 1.8 + 0.6,
        0xffffff,
        Math.random() * 0.6 + 0.25
      ).setScrollFactor(0).setDepth(1);
      this.starsGroup.add(s);
    }

    // Celestial moon / sun
    this.celestial = this.add.circle(1040, 125, 48, this.meta.palette.accentSoft, 0.9)
      .setScrollFactor(0.05)
      .setDepth(1);
    this.celestialGlow = this.add.circle(1040, 125, 86, this.meta.palette.accent, 0.2)
      .setScrollFactor(0.05)
      .setDepth(0);

    // Parallax mountain ridge
    this.hills = this.add.graphics().setScrollFactor(0.25).setDepth(2);
    this.hills.fillStyle(this.meta.palette.horizonDark, 0.85);
    this.hills.beginPath();
    this.hills.moveTo(0, GAME_HEIGHT);
    for (let x = 0; x <= this.worldWidth; x += 220) {
      this.hills.lineTo(x, 420 + Math.sin(x * 0.008) * 55);
    }
    this.hills.lineTo(this.worldWidth, GAME_HEIGHT);
    this.hills.closePath();
    this.hills.fill();

    // Solid platforms group
    this.platforms = this.physics.add.staticGroup();
    this.groundRect = this.add.rectangle(this.worldWidth / 2, this.groundY + 60, this.worldWidth, 120, this.meta.palette.groundDark).setDepth(6);
    this.groundTrim = this.add.rectangle(this.worldWidth / 2, this.groundY + 2, this.worldWidth, 10, this.meta.palette.accent, 0.35).setDepth(7);
    this.physics.add.existing(this.groundRect, true);
    this.platforms.add(this.groundRect);

    // Darkness veil that lifts as restoration grows
    this.darkVeil = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x05020d, 0.42)
      .setScrollFactor(0)
      .setDepth(45);

    // Player & abilities
    this.player = new Player(this, 130, this.groundY - 58);
    this.physics.add.collider(this.player, this.platforms);

    this.abilitySystem = new AbilitySystem(this, allowedAbilities);
    this.hud = new GameHUD(this, this.meta, this.abilitySystem);

    // Camera follow
    this.cameras.main.setBounds(0, 0, this.worldWidth, GAME_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.09, 0.09);

    // ESC pause
    this.input.keyboard.on('keydown-ESC', () => {
      if (OverlayUI.isOpen()) {
        OverlayUI.close();
        this.paused = false;
      } else {
        this.openPause();
      }
    });

    // Festival ambient particles
    this.spawnAmbientParticles();
    this.redrawSky();
  }

  redrawSky() {
    const t = Math.max(0, Math.min(1, this.restoration / 100));
    const p = this.meta.palette;
    const top = lerpColor(p.darkSky, p.brightSky, t);
    const bot = lerpColor(p.horizonDark, p.horizonBright, t);
    this.skyGfx.clear();
    this.skyGfx.fillGradientStyle(top, top, bot, bot, 1);
    this.skyGfx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    if (this.groundRect) {
      this.groundRect.setFillStyle(lerpColor(p.groundDark, p.groundBright, t));
    }
    if (this.groundTrim) {
      this.groundTrim.setAlpha(0.28 + t * 0.65);
    }
    if (this.darkVeil) {
      this.darkVeil.setAlpha(Math.max(0, 0.36 * (1 - t * 0.92)));
    }

    // Light up village props & celebrate NPCs dynamically!
    this.litDecor.forEach((d) => {
      d.setAlpha(Math.max(0.12, t));
    });
  }

  addRestoration(amount) {
    const prev = this.restoration;
    this.restoration = Math.min(100, this.restoration + amount);
    this.redrawSky();
    if (prev < 100 && this.restoration >= 100) {
      this.celebrateNpcs();
      this.hud.toast(`${this.meta.name} is fully restored! Celebrate!`, 3200);
    }
  }

  addPlatform(x, y, w, h = 22, color = null, hidden = false) {
    const c = color ?? this.meta.palette.groundBright;
    const plat = this.add.rectangle(x, y, w, h, c)
      .setStrokeStyle(2, this.meta.palette.accent, 0.55)
      .setDepth(8);
    this.physics.add.existing(plat, true);
    this.platforms.add(plat);
    if (hidden) {
      plat.setAlpha(0.18);
      plat.isHiddenPath = true;
      this.hiddenPaths.push(plat);
    }
    return plat;
  }

  addHouse(x, w, h, wallColor, roofColor, litWindowColor = 0xffd166) {
    const body = this.add.rectangle(x, this.groundY - h / 2, w, h, wallColor)
      .setStrokeStyle(2, 0x0f0a1f, 0.65)
      .setDepth(4);
    const roof = this.add.triangle(x, this.groundY - h, -w * 0.58, 0, 0, -48, w * 0.58, 0, roofColor)
      .setOrigin(0.5, 0)
      .setDepth(5);
    const door = this.add.rectangle(x, this.groundY - 28, 30, 56, 0x2b1b16).setDepth(5);

    // Windows glow brighter as festival restores!
    const w1 = this.add.rectangle(x - w * 0.28, this.groundY - h * 0.6, 22, 24, litWindowColor, 0.14).setDepth(5);
    const w2 = this.add.rectangle(x + w * 0.28, this.groundY - h * 0.6, 22, 24, litWindowColor, 0.14).setDepth(5);
    this.litDecor.push(w1, w2);
    return { body, roof, door, w1, w2 };
  }

  addNpc(x, y, name, hintText, restoredText) {
    const sprite = this.add.image(x, y, `npc_${this.festivalId}`).setDepth(13);
    this.npcs.push({ sprite, baseY: y, celebrating: false });
    this.addInteractable({
      x,
      y,
      radius: 78,
      prompt: `[E] Talk to ${name}`,
      onInteract: () => {
        const text = this.restoration >= 75 ? (restoredText || hintText) : hintText;
        this.paused = true;
        OverlayUI.showDialogue(name, text, `${this.meta.name} Villager`, () => {
          this.paused = false;
        });
      }
    });
    return sprite;
  }

  celebrateNpcs() {
    this.npcs.forEach((n, i) => {
      if (n.celebrating) return;
      n.celebrating = true;
      this.tweens.add({
        targets: n.sprite,
        y: n.baseY - 18,
        duration: 360 + i * 60,
        yoyo: true,
        repeat: -1,
        ease: 'Quad.easeOut'
      });
    });
  }

  addEnemy(x, y, minX, maxX, speed = 90, tint = 0xffffff) {
    const e = new Enemy(this, x, y, { minX, maxX, speed, tint });
    this.enemies.push(e);
    this.physics.add.overlap(this.player, e, () => {
      if (e.defeated || e.frozenUntil > this.time.now) return;
      const knock = this.player.x < e.x ? -200 : 200;
      this.player.takeDamage(1, knock);
    });
    return e;
  }

  addKnowledgeCards() {
    const cards = KNOWLEDGE_CARDS.filter((c) => c.festivalId === this.festivalId);
    const positions = [
      { x: 460, y: 455 },
      { x: 1180, y: 390 },
      { x: 1780, y: 430 }
    ];
    cards.forEach((card, i) => {
      const pos = positions[i] || { x: 600 + i * 480, y: 450 };
      const sprite = this.add.image(pos.x, pos.y, 'knowledge_card').setDepth(14);
      this.tweens.add({ targets: sprite, y: pos.y - 10, duration: 1100 + i * 160, yoyo: true, repeat: -1 });

      const zone = this.add.zone(pos.x, pos.y, 44, 48);
      this.physics.add.existing(zone, true);
      let taken = false;
      this.physics.add.overlap(this.player, zone, () => {
        if (taken) return;
        taken = true;
        AudioSystem.playCollect();
        const isNew = SaveSystem.addKnowledgeCard(card.id);
        this.score += isNew ? 150 : 60;
        sprite.destroy();
        zone.destroy();
        this.paused = true;
        OverlayUI.showKnowledgeCard(card, () => {
          this.paused = false;
        });
      });
    });
  }

  addInteractable(obj) {
    this.interactables.push(obj);
    return obj;
  }

  spawnAmbientParticles() {
    const tintMap = {
      diwali: [0xffd166, 0xff9f1c],
      holi: [0xf43f5e, 0xfde047, 0x3b82f6, 0x22c55e, 0xa855f7],
      christmas: [0xffffff, 0xbae6fd],
      halloween: [0xf97316, 0xc084fc],
      cny: [0xfbbf24, 0xef4444],
      void: [0xc084fc, 0x38bdf8]
    };
    const isSnow = this.festivalId === 'christmas';
    this.add.particles(0, isSnow ? 0 : GAME_HEIGHT, 'spark', {
      x: { min: 0, max: this.worldWidth },
      y: isSnow ? 0 : { min: 250, max: GAME_HEIGHT },
      speedY: isSnow ? { min: 35, max: 85 } : { min: -35, max: -12 },
      speedX: { min: -16, max: 16 },
      scale: { start: isSnow ? 0.5 : 0.35, end: 0 },
      alpha: { start: 0.7, end: 0 },
      tint: tintMap[this.festivalId] || [0xffd166],
      lifespan: isSnow ? 6500 : 4000,
      frequency: isSnow ? 110 : 210
    }).setDepth(3);
  }

  openPause() {
    if (this.paused) return;
    this.paused = true;
    this.physics.pause();
    OverlayUI.showPause({
      onResume: () => {
        this.paused = false;
        this.physics.resume();
      },
      onRestart: () => {
        this.paused = false;
        this.scene.restart();
      },
      onWorldMap: () => {
        this.paused = false;
        this.scene.start(SCENES.WORLD_MAP);
      },
      onSettings: () => {
        this.paused = false;
        this.physics.resume();
      }
    });
  }

  onPlayerFallen() {
    this.player.healFull();
    this.player.setPosition(Math.max(120, this.player.x - 180), this.groundY - 80);
    this.hud.toast('Your lantern light steadies you! Try again.', 2200);
  }

  activateAbilityKey(key) {
    if (this.paused) return;
    this.abilitySystem.trigger(key, this.player, (def) => {
      this.hud.toast(`${def.name} activated!`, 1600);
      if (def.key === 'lightVision') {
        this.hiddenPaths.forEach((p) => {
          this.tweens.add({ targets: p, alpha: 0.95, duration: 240 });
        });
        this.time.delayedCall(def.durationMs, () => {
          this.hiddenPaths.forEach((p) => {
            if (p.active) this.tweens.add({ targets: p, alpha: 0.2, duration: 400 });
          });
        });
      }
      if (def.key === 'frostControl') {
        this.enemies.forEach((e) => {
          if (!e.defeated && Math.abs(e.x - this.player.x) < 380) {
            e.freeze(def.durationMs);
          }
        });
      }
      if (def.key === 'shadowWalk') {
        this.player.isEthereal = true;
        this.time.delayedCall(def.durationMs, () => {
          if (this.player) this.player.isEthereal = false;
        });
      }
      if (def.key === 'colourMagic') {
        this.enemies.forEach((e) => {
          if (!e.defeated && Math.abs(e.x - this.player.x) < 220) e.defeat();
        });
      }
      if (def.key === 'dragonSpirit') {
        if (this.boss && !this.boss.defeated && this.boss.vulnerable && Math.abs(this.boss.x - this.player.x) < 340) {
          this.boss.takeHit(1);
        }
      }
      if (this.onAbilityUsed) this.onAbilityUsed(def.key);
    });
  }

  completeLevel(nextWorldId) {
    if (this.levelCompleteTriggered) return;
    this.levelCompleteTriggered = true;
    this.addRestoration(100);
    AudioSystem.playVictory();

    const timeMs = Date.now() - this.startTimeMs;
    const bonus = Math.max(0, 600 - Math.floor(timeMs / 1000) * 3) + (this.player.damageTaken === 0 ? 300 : 0);
    const finalScore = this.score + 500 + bonus;

    const newAch = SaveSystem.recordWorldCompletion({
      worldId: this.festivalId,
      artifactId: this.meta.artifactId,
      abilityKey: this.meta.abilityKey,
      score: finalScore,
      timeMs,
      damageTaken: this.player.damageTaken,
      restoration: 100,
      nextWorldId
    });

    this.time.delayedCall(900, () => {
      TouchControls.setVisible(false);
      this.scene.start(SCENES.MISSION_COMPLETE, {
        festivalId: this.festivalId,
        score: finalScore,
        timeMs,
        damageTaken: this.player.damageTaken,
        nextWorldId,
        newAchievements: newAch
      });
    });
  }

  getNearestInteractable() {
    let best = null;
    let bestD = PHYSICS.INTERACT_RADIUS;
    this.interactables.forEach((it) => {
      if (it.enabled === false) return;
      const r = it.radius || PHYSICS.INTERACT_RADIUS;
      const d = Math.hypot(this.player.x - it.x, this.player.y - it.y);
      if (d < r && d < bestD + 20) {
        bestD = d;
        best = it;
      }
    });
    return best;
  }

  updateBase(time, delta) {
    if (this.paused) return;
    const dt = Math.min(0.05, delta / 1000);
    const input = this.player.getInput(time);

    if (input.pausePressed) {
      this.openPause();
      return;
    }

    this.player.updateMovement(dt, time, input);

    if (input.ability) {
      this.abilitySystem.triggerPrimary(this.player, (def) => {
        if (this.onAbilityUsed) this.onAbilityUsed(def.key);
      });
    }
    if (input.slot1) this.activateAbilityKey('lightVision');
    if (input.slot2) this.activateAbilityKey('colourMagic');
    if (input.slot3) this.activateAbilityKey('frostControl');
    if (input.slot4) this.activateAbilityKey('shadowWalk');
    if (input.slot5) this.activateAbilityKey('dragonSpirit');

    this.enemies.forEach((e) => e.update(time, dt));

    const nearest = this.getNearestInteractable();
    if (input.interact && nearest && nearest.onInteract) {
      nearest.onInteract();
    }

    // Update boss if present & check boss projectile damage
    if (this.boss && !this.boss.defeated) {
      const frozen = this.abilitySystem.isActive('frostControl');
      this.boss.updateBoss(dt, this.player, frozen);
      this.boss.projectiles.getChildren().forEach((orb) => {
        if (Phaser.Math.Distance.Between(this.player.x, this.player.y, orb.x, orb.y) < 34) {
          orb.destroy();
          this.player.takeDamage(1, this.player.x < this.boss.x ? -200 : 200);
        }
      });
    }

    this.hud.update({
      hp: this.player.hp,
      mission: this.getMissionText ? this.getMissionText() : this.meta.subtitle,
      collectLabel: `${this.collectLabelName || 'Items'}: ${this.itemsCollected}/${this.itemsTotal}`,
      score: this.score,
      restoration: this.restoration,
      prompt: nearest ? nearest.prompt : '',
      promptX: this.player.x,
      promptY: this.player.y
    });
  }
}
