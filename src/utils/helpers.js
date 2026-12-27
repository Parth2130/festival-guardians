export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

export function lerpColor(c1, c2, t) {
  const k = clamp(t, 0, 1);
  const r1 = (c1 >> 16) & 255;
  const g1 = (c1 >> 8) & 255;
  const b1 = c1 & 255;
  const r2 = (c2 >> 16) & 255;
  const g2 = (c2 >> 8) & 255;
  const b2 = c2 & 255;
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return (r << 16) | (g << 8) | b;
}

export function formatTime(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function hexToCss(hex) {
  return '#' + hex.toString(16).padStart(6, '0');
}

export const COLOR_MIX_MAP = {
  'red+yellow': 'orange',
  'yellow+red': 'orange',
  'blue+yellow': 'green',
  'yellow+blue': 'green',
  'red+blue': 'purple',
  'blue+red': 'purple'
};

export const COLOR_DEFS = {
  red: { label: 'Red', hex: 0xff3b5c, css: '#ff3b5c' },
  yellow: { label: 'Yellow', hex: 0xffd60a, css: '#ffd60a' },
  blue: { label: 'Blue', hex: 0x3b82f6, css: '#3b82f6' },
  orange: { label: 'Orange', hex: 0xff7b00, css: '#ff7b00' },
  green: { label: 'Green', hex: 0x22c55e, css: '#22c55e' },
  purple: { label: 'Purple', hex: 0xa855f7, css: '#a855f7' }
};

export function mixColours(a, b) {
  if (!a) return b;
  if (!b) return a;
  if (a === b) return a;
  return COLOR_MIX_MAP[`${a}+${b}`] || b;
}

export function isMobileDevice() {
  return (
    typeof window !== 'undefined' &&
    (('ontouchstart' in window && navigator.maxTouchPoints > 0) ||
      window.matchMedia('(pointer: coarse)').matches)
  );
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
