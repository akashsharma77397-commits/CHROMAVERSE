// A single streaming media element owns both tracks. Effects use their own AudioContext.
const clamp = n => Math.max(0, Math.min(1, n));
export function musicLevel(settings, mode) {
  if (settings.muted || settings.musicMuted) return 0;
  const master = clamp((settings.masterVolume ?? 75) / 100);
  const volume = clamp((settings.musicVolume ?? 60) / 100);
  return master * volume * (mode === 'victory' ? 0.7 : 0.35);
}

export class MusicController {
  constructor({ createAudio, tracks, settings, requestFrame, cancelFrame, now }) {
    Object.assign(this, { createAudio, tracks, settings, requestFrame, cancelFrame, now });
    this.mode = 'off';
    this.track = null;
    this.allowed = false;
    this.paused = false;
    this.hidden = false;
    this.ended = false;
    this.generation = 0;
    this.frame = null;
    this.audio = null;
  }

  unlock() {
    if (this.allowed && !this.audio?.paused) return;
    this.allowed = true;
    this.sync();
  }

  setMode(mode) {
    if (!['off', 'gameplay', 'victory'].includes(mode) || this.mode === mode) return;
    this.mode = mode;
    this.paused = false;
    this.sync();
  }

  setPaused(paused) {
    if (this.paused === paused) return;
    this.paused = paused;
    this.sync();
  }

  setHidden(hidden) {
    if (this.hidden === hidden) return;
    this.hidden = hidden;
    if (hidden && this.audio) { this.audio.pause(); this.audio.volume = 0; }
    this.sync();
  }

  fade(target, duration, generation, done = () => {}) {
    const audio = this.audio;
    if (!audio) { done(); return; }
    const from = audio.volume, start = this.now();
    const tick = () => {
      if (generation !== this.generation) return;
      const t = duration ? Math.min(1, (this.now() - start) / duration) : 1;
      audio.volume = clamp(from + (target - from) * t);
      if (t < 1) this.frame = this.requestFrame(tick);
      else { this.frame = null; done(); }
    };
    tick();
  }

  sync() {
    const generation = ++this.generation;
    if (this.frame !== null) this.cancelFrame(this.frame);
    this.frame = null;
    if (!this.allowed) return;
    if (!this.audio && this.mode !== 'off' && !this.paused && !this.hidden) {
      this.audio = this.createAudio();
      this.audio.preload = 'none';
      this.audio.volume = 0;
      this.audio.addEventListener('ended', () => { this.ended = true; });
    }
    if (!this.audio) return;
    const audio = this.audio;
    if (this.mode === 'off' || this.paused || this.hidden) {
      this.fade(0, 250, generation, () => {
        audio.pause();
        if (this.mode === 'off') {
          this.track = null;
          this.ended = false;
          audio.removeAttribute('src');
          audio.load();
        }
      });
      return;
    }
    const mode = this.mode;
    const start = () => {
      if (generation !== this.generation) return;
      if (this.track !== mode) {
        audio.pause();
        audio.src = this.tracks[mode];
        audio.loop = mode === 'gameplay';
        this.track = mode;
        this.ended = false;
      }
      if (this.ended && mode === 'victory') return;
      const play = audio.play();
      play?.catch(() => { /* Browser may require another gesture. */ });
      this.fade(musicLevel(this.settings(), mode), 450, generation);
    };
    if (this.track && this.track !== mode && !audio.paused) this.fade(0, 220, generation, start);
    else start();
  }
}
