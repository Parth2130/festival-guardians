import { SaveSystem } from './SaveSystem.js';
import { AudioSystem } from './AudioSystem.js';

export const ABILITY_DEFS = [
  { key: 'lightVision', slot: 1, name: 'Light Vision', short: 'Light', cooldownMs: 5500, durationMs: 4200, color: 0xffb703, css: '#ffb703' },
  { key: 'colourMagic', slot: 2, name: 'Colour Magic', short: 'Colour', cooldownMs: 6000, durationMs: 3600, color: 0xf43f5e, css: '#f43f5e' },
  { key: 'frostControl', slot: 3, name: 'Frost Control', short: 'Frost', cooldownMs: 7000, durationMs: 3800, color: 0x38bdf8, css: '#38bdf8' },
  { key: 'shadowWalk', slot: 4, name: 'Shadow Walk', short: 'Shadow', cooldownMs: 6500, durationMs: 3000, color: 0xa855f7, css: '#a855f7' },
  { key: 'dragonSpirit', slot: 5, name: 'Dragon Spirit', short: 'Dragon', cooldownMs: 7500, durationMs: 2800, color: 0xfbbf24, css: '#fbbf24' }
];

export class AbilitySystem {
  constructor(scene, allowedKeys = null) {
    this.scene = scene;
    this.allowedKeys = allowedKeys; // array of ability keys allowed in this world (or null = unlocked)
    this.cooldowns = {};
    this.activeUntil = {};
  }

  isUnlocked(key) {
    if (this.allowedKeys && this.allowedKeys.includes(key)) return true;
    return SaveSystem.hasAbility(key);
  }

  isActive(key) {
    return (this.activeUntil[key] || 0) > this.scene.time.now;
  }

  getCooldownRatio(key) {
    const def = ABILITY_DEFS.find((d) => d.key === key);
    if (!def) return 0;
    const rem = (this.cooldowns[key] || 0) - this.scene.time.now;
    if (rem <= 0) return 0;
    return Math.min(1, rem / def.cooldownMs);
  }

  trigger(key, player, onActivate) {
    const def = ABILITY_DEFS.find((d) => d.key === key);
    if (!def) return false;
    if (!this.isUnlocked(key)) return false;
    const now = this.scene.time.now;
    if ((this.cooldowns[key] || 0) > now) return false;

    this.cooldowns[key] = now + def.cooldownMs;
    this.activeUntil[key] = now + def.durationMs;
    AudioSystem.playAbility();

    // Expanding magical ring effect
    if (player) {
      const ring = this.scene.add.circle(player.x, player.y, 18, def.color, 0.35);
      ring.setStrokeStyle(3, 0xffffff, 0.9);
      ring.setDepth(40);
      this.scene.tweens.add({
        targets: ring,
        radius: 170,
        alpha: 0,
        duration: 520,
        ease: 'Cubic.easeOut',
        onComplete: () => ring.destroy()
      });

      this.scene.add.particles(player.x, player.y, 'spark', {
        speed: { min: 60, max: 200 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: def.color,
        lifespan: 520,
        quantity: 18,
        emitting: false
      }).explode(18);
    }

    if (onActivate) onActivate(def);
    return true;
  }

  triggerPrimary(player, onActivate) {
    // Prefer world's newest unlocked ability or lightVision
    const order = ['lightVision', 'colourMagic', 'frostControl', 'shadowWalk', 'dragonSpirit'];
    const target = order.find((k) => this.allowedKeys?.includes(k)) ||
      order.reverse().find((k) => this.isUnlocked(k));
    if (!target) return false;
    return this.trigger(target, player, onActivate);
  }
}
