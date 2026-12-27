/**
 * CHROMAVERSE — Lightweight Gulal Powder & Celebration Particle Layer
 * Pure 2D Canvas, auto-paused on Reduced Motion or Low Graphics mode.
 */

const PALETTE = ['#e54d52', '#468ef7', '#f5bc38', '#9d72f5', '#31bd7e', '#f48334'];

export class GulalParticles {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.particles = [];
    this.rafId = null;
    this.width = 0;
    this.height = 0;
    this.mode = 'subtle'; // 'off' | 'subtle' | 'celebration'
    this.reducedMotion = false;
    this.quality = 'balanced';
    this.handleResize = this.resize.bind(this);
    this.handleTick = this.tick.bind(this);
  }

  start() {
    if (!this.canvas || !this.ctx) return;
    this.resize();
    window.addEventListener('resize', this.handleResize);
    this.seed();
    this.rafId = window.requestAnimationFrame(this.handleTick);
  }

  destroy() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.handleResize);
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  configure({ mode, reducedMotion, quality }) {
    const changed = mode !== this.mode || quality !== this.quality;
    this.mode = mode;
    this.reducedMotion = reducedMotion;
    this.quality = quality;

    if (this.reducedMotion || this.quality === 'low' || this.mode === 'off') {
      this.ctx && this.ctx.clearRect(0, 0, this.width, this.height);
      return;
    }
    if (changed) {
      this.seed();
    }
  }

  seed() {
    const baseCount = this.mode === 'celebration' ? 54 : 22;
    const scale = this.quality === 'high' ? 1.25 : 1;
    const count = Math.round(baseCount * scale);

    this.particles = Array.from({ length: count }, (_, idx) => {
      const celebration = this.mode === 'celebration';
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: celebration ? 2.5 + Math.random() * 4.5 : 1.5 + Math.random() * 2.5,
        vx: (Math.random() - 0.5) * (celebration ? 0.65 : 0.22),
        vy: celebration ? -0.35 - Math.random() * 0.55 : -0.14 - Math.random() * 0.18,
        alpha: celebration ? 0.28 + Math.random() * 0.44 : 0.14 + Math.random() * 0.22,
        color: PALETTE[idx % PALETTE.length],
        phase: Math.random() * Math.PI * 2,
      };
    });
  }

  tick() {
    if (!this.ctx) return;
    if (this.reducedMotion || this.quality === 'low' || this.mode === 'off') {
      this.rafId = window.requestAnimationFrame(this.handleTick);
      return;
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (const p of this.particles) {
      p.phase += 0.014;
      p.x += p.vx + Math.sin(p.phase) * 0.18;
      p.y += p.vy;

      if (p.y < -12) {
        p.y = this.height + 12;
        p.x = Math.random() * this.width;
      }
      if (p.x < -12) p.x = this.width + 12;
      if (p.x > this.width + 12) p.x = -12;

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    this.rafId = window.requestAnimationFrame(this.handleTick);
  }
}
