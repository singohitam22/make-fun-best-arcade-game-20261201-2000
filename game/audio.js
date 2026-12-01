'use strict';
/* MOTHLIGHT HARVEST — audio.js
   Every sound in the game is synthesized live with the WebAudio API
   (oscillators and gain envelopes only). No audio files, no network
   requests, nothing loaded from outside game/. The context is created
   lazily on the first user gesture, so browsers never block it. */

const AudioSys = {
  ctx: null,
  master: null,
  muted: false,

  /* Create (or resume) the audio context. Safe to call on every gesture. */
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.45;
      this.master.connect(this.ctx.destination);
    } catch (err) {
      this.ctx = null;
    }
  },

  /* One oscillator note: frequency slides from `from` to `to` over `dur`
     seconds, with a quick attack and an exponential fade-out. */
  tone(from, to, dur, type, vol) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch (err) {
      /* Audio is garnish: a failure here must never break the game. */
    }
  },

  /* A short rising blip; the pitch climbs with the combo multiplier. */
  pickup(combo) {
    const base = 520 + combo * 80;
    this.tone(base, base * 1.7, 0.12, 'sine', 0.16);
  },

  /* Golden pollen: a brighter two-note chime. */
  golden(combo) {
    const base = 660 + combo * 80;
    this.tone(base, base * 1.5, 0.1, 'triangle', 0.18);
    const self = this;
    setTimeout(() => self.tone(base * 1.5, base * 2.2, 0.14, 'triangle', 0.14), 60);
  },

  /* The light pulse: a fast downward zap. */
  zap() {
    this.tone(920, 110, 0.18, 'sawtooth', 0.14);
    this.tone(1400, 300, 0.1, 'square', 0.06);
  },

  /* Taking a hit: a low, unhappy drone. */
  hit() {
    this.tone(170, 55, 0.35, 'sawtooth', 0.22);
    this.tone(120, 45, 0.3, 'square', 0.1);
  },

  /* Clearing a wave: a bright four-note arpeggio. */
  waveClear() {
    const notes = [523, 659, 784, 1046];
    const self = this;
    notes.forEach((freq, i) => {
      setTimeout(() => self.tone(freq, freq, 0.16, 'triangle', 0.16), i * 70);
    });
  },

  /* Game over: four descending notes, slow and final. */
  gameOver() {
    const notes = [392, 330, 262, 196];
    const self = this;
    notes.forEach((freq, i) => {
      setTimeout(() => self.tone(freq, freq * 0.94, 0.28, 'triangle', 0.16), i * 160);
    });
  },

  /* A tiny tick when a near-miss pays out. */
  nearMiss() {
    this.tone(1150, 1350, 0.06, 'sine', 0.08);
  },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
