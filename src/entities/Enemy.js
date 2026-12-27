import Phaser from 'phaser';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, options = {}) {
    super(scene, x, y, options.texture || 'enemy_shadow');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.minX = options.minX ?? x - 120;
    this.maxX = options.maxX ?? x + 120;
    this.baseSpeed = options.speed ?? 90;
    this.dir = 1;
    this.frozenUntil = 0;
    this.defeated = false;
    this.setDepth(16);
    this.body.setAllowGravity(false);
    this.setSize(34, 34);
    this.baseY = y;
    this.phase = Math.random() * Math.PI * 2;
    this.setTint(options.tint || 0xffffff);
  }

  freeze(durationMs = 3800) {
    this.frozenUntil = this.scene.time.now + durationMs;
    this.setTint(0x7dd3fc);
    this.setVelocityX(0);
  }

  update(now, dt) {
    if (this.defeated || !this.active) return;

    if (this.frozenUntil > now) {
      this.setVelocityX(0);
      return;
    } else if (this.tintTopLeft === 0x7dd3fc) {
      this.clearTint();
    }

    this.phase += dt * 3;
    this.y = this.baseY + Math.sin(this.phase) * 8;
    this.setVelocityX(this.dir * this.baseSpeed);

    if (this.x <= this.minX) this.dir = 1;
    if (this.x >= this.maxX) this.dir = -1;
    this.setFlipX(this.dir < 0);
  }

  defeat() {
    if (this.defeated) return;
    this.defeated = true;
    this.scene.add.particles(this.x, this.y, 'spark', {
      speed: { min: 40, max: 160 },
      scale: { start: 0.7, end: 0 },
      tint: 0xc084fc,
      lifespan: 420,
      quantity: 14,
      emitting: false
    }).explode(14);
    this.destroy();
  }
}
