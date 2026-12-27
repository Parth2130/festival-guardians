import Phaser from 'phaser';
import { AudioSystem } from '../systems/AudioSystem.js';

export class Boss extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, config) {
    super(scene, x, y, config.texture || 'boss_shadow');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.scene = scene;
    this.name = config.name || 'Guardian';
    this.maxHp = config.maxHp || 3;
    this.hp = this.maxHp;
    this.baseX = x;
    this.baseY = y;
    this.vulnerable = config.alwaysVulnerable ?? false;
    this.defeated = false;
    this.attackCooldown = 2.6;
    this.hoverPhase = 0;
    this.attackColor = config.attackColor || 0xc084fc;
    this.onDefeat = config.onDefeat;

    this.body.setAllowGravity(false);
    this.setImmovable(true);
    this.setSize(96, 96);
    this.setDepth(17);

    // Floating HP bar above boss
    this.hpBg = scene.add.rectangle(x, y - 84, 150, 14, 0x0f0a1e, 0.85).setStrokeStyle(2, 0xffd166, 0.8).setDepth(30);
    this.hpFill = scene.add.rectangle(x - 73, y - 84, 146, 10, this.attackColor).setOrigin(0, 0.5).setDepth(31);
    this.nameText = scene.add.text(x, y - 104, this.name, {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffe699',
      stroke: '#000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(31);

    this.shieldRing = scene.add.circle(x, y, 74, this.attackColor, 0.14)
      .setStrokeStyle(3, this.attackColor, 0.8)
      .setDepth(16);

    this.projectiles = scene.physics.add.group();
    this.setVisible(true);
    this.syncUi();
  }

  setVulnerable(state) {
    this.vulnerable = state;
    if (state) {
      this.shieldRing.setStrokeStyle(3, 0x4ade80, 0.95);
      this.shieldRing.setFillStyle(0x4ade80, 0.18);
      this.scene.tweens.add({
        targets: this,
        scale: 1.06,
        yoyo: true,
        duration: 240,
        repeat: 2
      });
    } else {
      this.shieldRing.setStrokeStyle(3, this.attackColor, 0.8);
      this.shieldRing.setFillStyle(this.attackColor, 0.14);
    }
  }

  syncUi() {
    if (this.defeated) return;
    this.hpBg.setPosition(this.x, this.y - 84);
    this.hpFill.setPosition(this.x - 73, this.y - 84);
    this.hpFill.width = 146 * Math.max(0, this.hp / this.maxHp);
    this.hpFill.setFillStyle(this.vulnerable ? 0x4ade80 : this.attackColor);
    this.nameText.setPosition(this.x, this.y - 104);
    this.shieldRing.setPosition(this.x, this.y);
  }

  updateBoss(dt, player, frozen = false) {
    if (this.defeated || !this.active) return;

    this.hoverPhase += dt * (frozen ? 0.4 : 2.1);
    const rangeX = this.vulnerable ? 32 : 85;
    this.x = this.baseX + Math.sin(this.hoverPhase * 0.7) * rangeX;
    this.y = this.baseY + Math.sin(this.hoverPhase) * 20;
    this.syncUi();

    if (frozen) return;

    this.attackCooldown -= dt;
    if (this.attackCooldown <= 0 && player && Math.abs(player.x - this.x) < 620) {
      this.fireOrb(player);
      this.attackCooldown = this.vulnerable ? 3.2 : 2.3;
    }

    // Cleanup offscreen orbs
    this.projectiles.getChildren().forEach((orb) => {
      if (orb.age !== undefined) orb.age += dt;
      if (orb.age > 4.2 || orb.y > 900 || orb.y < -100) {
        orb.destroy();
      }
    });
  }

  fireOrb(player) {
    const orb = this.scene.add.circle(this.x, this.y + 10, 12, this.attackColor, 1);
    orb.setStrokeStyle(2.5, 0xffffff, 0.9);
    orb.setDepth(22);
    this.scene.physics.add.existing(orb);
    orb.body.setAllowGravity(false);
    orb.age = 0;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const speed = 220;
    orb.body.setVelocity((dx / len) * speed, (dy / len) * speed);
    this.projectiles.add(orb);
  }

  takeHit(amount = 1) {
    if (this.defeated || !this.vulnerable) return false;
    this.hp = Math.max(0, this.hp - amount);
    AudioSystem.playBossHit();
    this.setTintFill(0xffffff);
    this.scene.cameras.main.shake(200, 0.011);
    this.scene.time.delayedCall(120, () => {
      if (!this.defeated) this.clearTint();
    });

    this.scene.add.particles(this.x, this.y, 'spark', {
      speed: { min: 70, max: 240 },
      scale: { start: 1, end: 0 },
      tint: this.attackColor,
      lifespan: 480,
      quantity: 22,
      emitting: false
    }).explode(22);

    this.syncUi();
    if (this.hp <= 0) {
      this.defeat();
    }
    return true;
  }

  defeat() {
    if (this.defeated) return;
    this.defeated = true;
    this.projectiles.clear(true, true);
    this.hpBg.destroy();
    this.hpFill.destroy();
    this.nameText.destroy();
    this.shieldRing.destroy();

    this.scene.add.particles(this.x, this.y, 'spark', {
      speed: { min: 80, max: 320 },
      scale: { start: 1.2, end: 0 },
      tint: [0xffd166, 0xffffff, this.attackColor],
      lifespan: 820,
      quantity: 45,
      emitting: false
    }).explode(45);

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scale: 1.5,
      duration: 500,
      onComplete: () => {
        if (this.onDefeat) this.onDefeat();
        this.destroy();
      }
    });
  }
}
