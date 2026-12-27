import { SaveSystem } from './SaveSystem.js';

// Festival-specific musical scales (Hz) for procedural Web Audio BGM & SFX
const SCALES = {
  menu: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
  diwali: [293.66, 329.63, 369.99, 440.0, 493.88, 554.37, 587.33],
  holi: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
  christmas: [329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 659.25],
  halloween: [220.0, 233.08, 261.63, 293.66, 311.13, 349.23, 392.0],
  cny: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25],
  void: [146.83, 155.56, 174.61, 207.65, 220.0, 261.63, 293.66],
  boss: [196.0, 207.65, 233.08, 261.63, 293.66, 311.13, 392.0],
  victory: [261.63, 329.63, 392.0, 523.25, 659.25, 783.99]
};

const PATTERNS = {
  menu: [0, 2, 4, 3, 2, 4, 5, 4],
  diwali: [0, 3, 4, 6, 4, 3, 2, 0],
  holi: [0, 2, 4, 5, 4, 2, 3, 5],
  christmas: [2, 4, 6, 5, 4, 2, 1, 2],
  halloween: [0, 1, 3, 2, 0, 4, 2, 1],
  cny: [0, 2, 3, 4, 5, 4, 3, 2],
  void: [0, 0, 3, 2, 4, 1, 0, 3],
  boss: [0, 4, 2, 5, 3, 6, 4, 2],
  victory: [0, 1, 2, 3, 4, 5, 4, 3]
};

class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.bgmTimer = null;
    this.currentTrack = null;
    this.step = 0;
    this.unlocked = false;
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.applySettings();
      this.unlocked = true;
      return true;
    } catch {
      return false;
    }
  }

  applySettings() {
    if (!this.ctx || !this.musicGain || !this.sfxGain) return;
    const { musicVolume, sfxVolume, muted } = SaveSystem.get().settings;
    const m = muted ? 0 : musicVolume;
    const s = muted ? 0 : sfxVolume;
    this.musicGain.gain.setTargetAtTime(m * 0.28, this.ctx.currentTime, 0.04);
    this.sfxGain.gain.setTargetAtTime(s * 0.4, this.ctx.currentTime, 0.04);
  }

  stopMusic() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.currentTrack = null;
  }

  playMusic(track = 'menu', tempoMs = 460) {
    if (this.currentTrack === track && this.bgmTimer) return;
    this.stopMusic();
    this.currentTrack = track;
    this.step = 0;

    const tick = () => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const { muted, musicVolume } = SaveSystem.get().settings;
      if (muted || musicVolume <= 0.001) return;

      const scale = SCALES[track] || SCALES.menu;
      const pattern = PATTERNS[track] || PATTERNS.menu;
      const idx = pattern[this.step % pattern.length];
      const freq = scale[idx % scale.length];
      const now = this.ctx.currentTime;

      // Soft melodic chime/pad
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = track === 'halloween' || track === 'void' ? 'triangle' : track === 'boss' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const vol = track === 'boss' ? 0.14 : 0.24;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (tempoMs / 1000) * 1.45);

      // Gentle low-pass filter on harsher waveforms
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = track === 'boss' ? 1100 : 2200;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + (tempoMs / 1000) * 1.6);

      // Warm bass drone every 4 beats
      if (this.step % 4 === 0) {
        const bass = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(scale[0] * 0.5, now);
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.exponentialRampToValueAtTime(0.22, now + 0.1);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + (tempoMs / 1000) * 3.6);
        bass.connect(bGain);
        bGain.connect(this.musicGain);
        bass.start(now);
        bass.stop(now + (tempoMs / 1000) * 3.8);
      }

      this.step++;
    };

    this.bgmTimer = setInterval(tick, tempoMs);
    tick();
  }

  tone(freq, endFreq, duration, type = 'sine', volume = 0.35, delay = 0) {
    if (!this.ensureContext()) return;
    if (SaveSystem.get().settings.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJump() {
    this.tone(240, 520, 0.16, 'triangle', 0.35);
  }

  playLand() {
    this.tone(130, 68, 0.09, 'sine', 0.2);
  }

  playStep() {
    this.tone(160 + Math.random() * 40, 90, 0.045, 'triangle', 0.08);
  }

  playCollect() {
    this.tone(523.25, 523.25, 0.1, 'sine', 0.3, 0);
    this.tone(659.25, 659.25, 0.12, 'sine', 0.3, 0.07);
    this.tone(783.99, 1046.5, 0.22, 'triangle', 0.32, 0.14);
  }

  playPuzzleSolved() {
    [440, 554.37, 659.25, 880].forEach((n, i) => {
      this.tone(n, n * 1.01, 0.28, 'triangle', 0.34, i * 0.09);
    });
  }

  playInteract() {
    this.tone(392, 587.33, 0.11, 'sine', 0.24);
  }

  playAbility() {
    this.tone(330, 990, 0.28, 'sine', 0.35, 0);
    this.tone(660, 1320, 0.32, 'triangle', 0.25, 0.06);
  }

  playHit() {
    this.tone(180, 58, 0.22, 'sawtooth', 0.34);
  }

  playBossHit() {
    this.tone(310, 110, 0.2, 'square', 0.28);
    this.tone(620, 220, 0.24, 'triangle', 0.24, 0.04);
  }

  playUi() {
    this.tone(520, 680, 0.07, 'sine', 0.2);
  }

  playVictory() {
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      this.tone(n, n, 0.4, 'triangle', 0.32, i * 0.1);
    });
  }
}

export const AudioSystem = new AudioManager();
