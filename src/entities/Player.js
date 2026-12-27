import Phaser from 'phaser';
import { PHYSICS } from '../utils/constants.js';
import { GUARDIANS } from '../data/guardians.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { TouchControls } from '../systems/TouchControls.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    const gId = SaveSystem.get().selectedGuardian || 'dawn';
    const guardian = GUARDIANS.find((g) => g.id === gId) || GUARDIANS[0];
    super(scene, x, y, `guardian_${guardian.id}_idle0`);

    this.guardian = guardian;
    this.scene = scene;
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setSize(28, 56);
    this.setOffset(14, 14);
    this.setCollideWorldBounds(true);
    this.setMaxVelocity(PHYSICS.PLAYER_RUN_SPEED + 60, PHYSICS.MAX_FALL);
    this.setDepth(20);

    this.hp = 5;
    this.maxHp = 5;
    this.damageTaken = 0;
    this.invulnUntil = 0;
    this.coyoteUntil = 0;
    this.jumpBufferUntil = 0;
    this.wasOnGround = false;
    this.animTimer = 0;
    this.animFrame = 0;
    this.stepTimer = 0;
    this.isEthereal = false;
    this.frozen = false;

    // Soft aura glow around guardian lantern
    this.aura = scene.add.circle(x, y, 36, guardian.aura, 0.14);
    this.aura.setDepth(18);
    this.aura.setBlendMode(Phaser.BlendModes.ADD);

    this.cursors = scene.input.keyboard.createCursorKeys();
    this.keys = scene.input.keyboard.addKeys({
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      shift: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      e: Phaser.Input.Keyboard.KeyCodes.E,
      q: Phaser.Input.Keyboard.KeyCodes.Q,
      one: Phaser.Input.Keyboard.KeyCodes.ONE,
      two: Phaser.Input.Keyboard.KeyCodes.TWO,
      three: Phaser.Input.Keyboard.KeyCodes.THREE,
      four: Phaser.Input.Keyboard.KeyCodes.FOUR,
      five: Phaser.Input.Keyboard.KeyCodes.FIVE
    });
  }

  getInput(now) {
    const touch = TouchControls.consumeTriggers();
    const left = this.cursors.left.isDown || this.keys.a.isDown || touch.left;
    const right = this.cursors.right.isDown || this.keys.d.isDown || touch.right;
    const run = this.keys.shift.isDown;
    const jumpJust =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.w) ||
      Phaser.Input.Keyboard.JustDown(this.keys.space) ||
      touch.jumpPressed;
    const jumpHeld =
      this.cursors.up.isDown ||
      this.keys.w.isDown ||
      this.keys.space.isDown ||
      touch.jumpHeld;
    const interact = Phaser.Input.Keyboard.JustDown(this.keys.e) || touch.interactPressed;
    const ability = Phaser.Input.Keyboard.JustDown(this.keys.q) || touch.abilityPressed;

    if (jumpJust) {
      this.jumpBufferUntil = now + PHYSICS.JUMP_BUFFER_MS;
    }

    return {
      left,
      right,
      run,
      jumpHeld,
      interact,
      ability,
      pausePressed: touch.pausePressed,
      slot1: Phaser.Input.Keyboard.JustDown(this.keys.one),
      slot2: Phaser.Input.Keyboard.JustDown(this.keys.two),
      slot3: Phaser.Input.Keyboard.JustDown(this.keys.three),
      slot4: Phaser.Input.Keyboard.JustDown(this.keys.four),
      slot5: Phaser.Input.Keyboard.JustDown(this.keys.five)
    };
  }

  updateMovement(dt, now, input) {
    if (this.frozen) {
      this.setVelocityX(0);
      this.aura.setPosition(this.x, this.y - 6);
      return;
    }

    const onGround = this.body.blocked.down || this.body.touching.down;
    if (onGround) {
      this.coyoteUntil = now + PHYSICS.COYOTE_MS;
      if (!this.wasOnGround) {
        AudioSystem.playLand();
        this.setScale(1.12, 0.9);
      }
    }
    this.wasOnGround = onGround;

    // Ease squash/stretch back to normal
    this.scaleX += (1 - this.scaleX) * Math.min(1, dt * 14);
    this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 14);

    const speed = input.run ? PHYSICS.PLAYER_RUN_SPEED : PHYSICS.PLAYER_SPEED;
    let vx = 0;
    if (input.left && !input.right) {
      vx = -speed;
      this.setFlipX(true);
    } else if (input.right && !input.left) {
      vx = speed;
      this.setFlipX(false);
    }
    this.setVelocityX(vx);

    // Coyote time + jump buffering
    if (this.jumpBufferUntil > now && this.coyoteUntil > now) {
      this.setVelocityY(PHYSICS.JUMP_VELOCITY);
      this.jumpBufferUntil = 0;
      this.coyoteUntil = 0;
      this.setScale(0.88, 1.14);
      AudioSystem.playJump();
    }

    // Variable jump height cut
    if (!input.jumpHeld && this.body.velocity.y < -220) {
      this.setVelocityY(this.body.velocity.y * 0.88);
    }

    // Sprite frame animations
    const gId = this.guardian.id;
    this.animTimer += dt;
    if (!onGround) {
      this.setTexture(`guardian_${gId}_jump`);
    } else if (Math.abs(vx) > 20) {
      if (this.animTimer > (input.run ? 0.11 : 0.16)) {
        this.animTimer = 0;
        this.animFrame = 1 - this.animFrame;
        this.setTexture(`guardian_${gId}_walk${this.animFrame}`);
      }
      this.stepTimer += dt;
      if (this.stepTimer > (input.run ? 0.24 : 0.34)) {
        this.stepTimer = 0;
        AudioSystem.playStep();
      }
    } else {
      if (this.animTimer > 0.45) {
        this.animTimer = 0;
        this.animFrame = 1 - this.animFrame;
        this.setTexture(`guardian_${gId}_idle${this.animFrame}`);
      }
    }

    // Aura & ethereal visual
    this.aura.setPosition(this.x + (this.flipX ? -12 : 12), this.y - 12);
    if (this.isEthereal) {
      this.setAlpha(0.5);
      this.aura.setFillStyle(0xa855f7, 0.38);
    } else if (this.invulnUntil > now) {
      this.setAlpha(Math.sin(now * 0.04) > 0 ? 0.45 : 1);
      this.aura.setFillStyle(this.guardian.aura, 0.14);
    } else {
      this.setAlpha(1);
      this.aura.setFillStyle(this.guardian.aura, 0.15);
    }
  }

  takeDamage(amount = 1, knockX = 0) {
    if (this.isEthereal) return false;
    const now = this.scene.time.now;
    if (this.invulnUntil > now) return false;

    this.hp = Math.max(0, this.hp - amount);
    this.damageTaken += amount;
    this.invulnUntil = now + 1100;
    this.setVelocity(knockX || (this.flipX ? 180 : -180), -280);
    AudioSystem.playHit();
    this.scene.cameras.main.shake(180, 0.009);
    this.setTintFill(0xff5d73);
    this.scene.time.delayedCall(120, () => this.clearTint());

    if (this.hp <= 0) {
      // Gentle respawn rather than hard frustration
      this.scene.time.delayedCall(350, () => {
        if (this.scene.onPlayerFallen) {
          this.scene.onPlayerFallen();
        }
      });
    }
    return true;
  }

  healFull() {
    this.hp = this.maxHp;
  }
}
