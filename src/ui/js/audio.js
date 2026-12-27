/**
 * CHROMAVERSE — Lightweight Web Audio UI Feedback Synth
 * Zero external audio files required; respects mute & volume sliders.
 */

class SoundFX {
  constructor() {
    this.ctx = null;
    this.output = null;
    this.getSettings = () => ({ muted: false, masterVolume: 75, sfxVolume: 80 });
  }

  bindSettings(getter) {
    this.getSettings = getter;
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    this.output = this.ctx.createGain();
    this.output.connect(this.ctx.destination);
    this.updateSettings();
    return this.ctx;
  }

  updateSettings() {
    if (!this.output) return;
    const s = this.getSettings();
    this.output.gain.setTargetAtTime(s.muted ? 0 : s.masterVolume / 100, this.ctx.currentTime, 0.015);
  }

  gainScale() {
    const s = this.getSettings();
    if (s.muted || s.sfxMuted) return 0;
    return (s.sfxVolume / 100) * 0.14;
  }

  tone(freq, duration = 0.09, type = 'sine', delay = 0) {
    const vol = this.gainScale();
    if (vol <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.output);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.tone(520, 0.06, 'triangle');
  }

  selectColour(index = 0) {
    // Gentle pentatonic Indian raga-inspired intervals (Bhupali-like)
    const notes = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33];
    this.tone(notes[index % notes.length], 0.14, 'sine');
  }

  fuseSuccess() {
    this.tone(392.0, 0.2, 'sine', 0);
    this.tone(493.88, 0.24, 'sine', 0.07);
    this.tone(587.33, 0.34, 'triangle', 0.14);
  }

  chapterComplete() {
    [293.66, 392.0, 440.0, 587.33].forEach((freq, idx) => {
      this.tone(freq, 0.32, 'sine', idx * 0.085);
    });
  }

  jump() {
    this.tone(330, 0.07, 'sine');
    this.tone(440, 0.08, 'sine', 0.035);
  }

  collect() {
    [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 0.16, 'sine', i * 0.045));
  }

  solve() {
    [261.63, 392, 523.25].forEach((f, i) => this.tone(f, 0.22, 'triangle', i * 0.07));
  }

  fall() {
    [330, 247, 165].forEach((f, i) => this.tone(f, 0.12, 'sine', i * 0.055));
  }

  shrine() {
    [261.63, 392, 523.25, 659.25, 783.99].forEach((f, i) =>
      this.tone(f, 0.48, 'sine', i * 0.09));
  }

  warning() {
    this.tone(220, 0.12, 'triangle');
  }
}

export const sfx = new SoundFX();
