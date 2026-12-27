import { AudioSystem } from '../systems/AudioSystem.js';

/**
 * Diwali Light Reflection Puzzle
 * Uses real direction-based ray propagation across rotatable mirrors to ignite 3 magical lamps.
 * Directions: 0 = Right (E), 1 = Down (S), 2 = Left (W), 3 = Up (N)
 */
const DIR_VEC = [
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: -1 }
];

export class LightPuzzle {
  constructor(scene, config) {
    this.scene = scene;
    this.emitter = config.emitter; // { x, y, dir: 0 }
    this.mirrors = config.mirrors.map((m) => ({
      ...m,
      dir: m.initialDir ?? 1,
      sprite: scene.add.image(m.x, m.y + 10, 'mirror_stand').setDepth(11),
      plate: scene.add.rectangle(m.x, m.y - 12, 42, 10, 0x93c5fd)
        .setStrokeStyle(2, 0xffd166)
        .setDepth(13),
      label: scene.add.text(m.x, m.y - 34, '[E] Rotate', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '11px',
        color: '#ffe699',
        backgroundColor: 'rgba(15,10,30,0.75)',
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5).setDepth(14)
    }));

    this.lamps = config.lamps.map((l) => ({
      ...l,
      lit: false,
      sprite: scene.add.image(l.x, l.y, 'diya_unlit').setScale(1.25).setDepth(12),
      glow: scene.add.circle(l.x, l.y - 4, 34, 0xffb703, 0).setDepth(10)
    }));

    this.emitterOrb = scene.add.circle(this.emitter.x, this.emitter.y, 14, 0xffd166, 1)
      .setStrokeStyle(3, 0xffffff, 0.9)
      .setDepth(14);
    this.emitterGlow = scene.add.circle(this.emitter.x, this.emitter.y, 38, 0xffb703, 0.25)
      .setDepth(9);

    this.beamGfx = scene.add.graphics().setDepth(11);
    this.onSolved = config.onSolved;
    this.onLampLit = config.onLampLit;
    this.solved = false;

    this.mirrors.forEach((m) => this.syncMirrorVisual(m));
    this.recompute();
  }

  syncMirrorVisual(m) {
    // Visual angle reflects outgoing direction clearly
    const angles = [0, 90, 180, -90];
    m.plate.setAngle(angles[m.dir]);
  }

  getNearestMirror(x, y, maxDist = 86) {
    let best = null;
    let bestD = maxDist;
    this.mirrors.forEach((m) => {
      const d = Math.hypot(x - m.x, y - m.y);
      if (d < bestD) {
        bestD = d;
        best = m;
      }
    });
    return best;
  }

  rotateMirror(mirror) {
    if (!mirror) return;
    mirror.dir = (mirror.dir + 1) % 4;
    this.syncMirrorVisual(mirror);
    AudioSystem.playInteract();
    this.recompute();
  }

  recompute() {
    this.beamGfx.clear();

    // Trace beam segments starting from emitter
    const litIds = new Set();
    let curX = this.emitter.x;
    let curY = this.emitter.y;
    let curDir = this.emitter.dir;
    const visitedMirrors = new Set();

    // Each beam step finds nearest mirror or edge along current ray
    const segments = [];
    for (let bounce = 0; bounce < 8; bounce++) {
      const v = DIR_VEC[curDir];
      let hitMirror = null;
      let hitDist = 720;

      this.mirrors.forEach((m) => {
        if (visitedMirrors.has(m.id)) return;
        const dx = m.x - curX;
        const dy = m.y - curY;
        const proj = dx * v.dx + dy * v.dy;
        const perp = Math.abs(dx * -v.dy + dy * v.dx);
        if (proj > 12 && perp < 44 && proj < hitDist) {
          hitDist = proj;
          hitMirror = m;
        }
      });

      const endX = hitMirror ? hitMirror.x : curX + v.dx * hitDist;
      const endY = hitMirror ? hitMirror.y : curY + v.dy * hitDist;
      segments.push({ x1: curX, y1: curY, x2: endX, y2: endY });

      // Check lamps touched by this segment
      this.lamps.forEach((l) => {
        const dx = l.x - curX;
        const dy = l.y - curY;
        const proj = dx * v.dx + dy * v.dy;
        const perp = Math.abs(dx * -v.dy + dy * v.dx);
        if (proj >= -8 && proj <= hitDist + 16 && perp < 52) {
          litIds.add(l.id);
        }
      });

      if (!hitMirror) break;
      visitedMirrors.add(hitMirror.id);
      curX = hitMirror.x;
      curY = hitMirror.y;
      curDir = hitMirror.dir;
    }

    // Draw outer warm beam + inner bright core
    segments.forEach((s) => {
      this.beamGfx.lineStyle(16, 0xff9f1c, 0.24);
      this.beamGfx.lineBetween(s.x1, s.y1, s.x2, s.y2);
      this.beamGfx.lineStyle(7, 0xffd166, 0.72);
      this.beamGfx.lineBetween(s.x1, s.y1, s.x2, s.y2);
      this.beamGfx.lineStyle(2.5, 0xffffff, 0.95);
      this.beamGfx.lineBetween(s.x1, s.y1, s.x2, s.y2);
    });

    // Update lamps
    let litCount = 0;
    this.lamps.forEach((l) => {
      const shouldBeLit = l.lit || litIds.has(l.id);
      if (shouldBeLit && !l.lit) {
        l.lit = true;
        l.sprite.setTexture('diya_lit');
        l.glow.setAlpha(0.32);
        AudioSystem.playCollect();
        this.scene.add.particles(l.x, l.y - 8, 'spark', {
          speed: { min: 40, max: 140 },
          scale: { start: 0.75, end: 0 },
          tint: 0xffd166,
          lifespan: 480,
          quantity: 14,
          emitting: false
        }).explode(14);
        if (this.onLampLit) this.onLampLit(l);
      }
      if (l.lit) litCount++;
    });

    if (litCount === this.lamps.length && !this.solved) {
      this.solved = true;
      AudioSystem.playPuzzleSolved();
      if (this.onSolved) this.onSolved();
    }
  }

  getLitCount() {
    return this.lamps.filter((l) => l.lit).length;
  }
}
