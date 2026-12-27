import { COLOUR_ORDER, COLOURS } from '../core/colours.js';
import { FINALE_END, revealCount } from './guardianSummary.js';

export const MAX_FINALE_SECONDS = 8;

// The existing music element supplies the clock. A monotonic fallback keeps
// the presentation usable when playback is blocked or unavailable.
export class FinaleDirector {
  constructor() { this.frame = null; this.running = false; }

  start({ animate, clock = () => null }) {
    this.stop();
    this.stage = document.getElementById('finale-stage');
    this.screen = document.getElementById('screen-victory');
    this.skip = document.getElementById('skip-finale');
    if (!this.stage || !this.screen || !this.skip) return;
    this.clock = clock;
    this.step = -1;
    this.lastTime = 0;
    if (!animate) { this.finish(); return; }
    this.running = true;
    this.screen.classList.add('is-finale-playing');
    this.skip.hidden = false;
    this.onSkip = () => this.finish();
    this.onKey = event => {
      if (event.code === 'Escape') {
        event.preventDefault(); event.stopImmediatePropagation(); this.finish();
      }
    };
    this.skip.addEventListener('click', this.onSkip);
    window.addEventListener('keydown', this.onKey, true);
    this.started = performance.now();
    this.tick();
  }

  tick() {
    if (!this.running) return;
    const elapsed = (performance.now() - this.started) / 1000;
    // A stalled media clock must never leave the victory UI animating indefinitely.
    if (elapsed >= MAX_FINALE_SECONDS) { this.finish(); return; }
    const mediaTime = this.clock();
    const time = typeof mediaTime === 'number' && mediaTime > 0
      ? mediaTime : Math.max(0, elapsed - 1.2);
    this.lastTime = Math.max(this.lastTime, time);
    const count = revealCount(this.lastTime);
    if (count !== this.step) {
      for (let i = Math.max(0, this.step); i < count; i++) this.burst(i);
      this.step = count;
      this.screen.style.setProperty('--restoration', String(count / COLOUR_ORDER.length));
      this.screen.querySelectorAll('[data-finale-colour]').forEach((card, i) => card.classList.toggle('is-revealed', i < count));
      this.stage.querySelectorAll('[data-finale-petal]').forEach((petal, i) => petal.classList.toggle('is-revealed', i < count));
    }
    if (this.lastTime >= FINALE_END) { this.finish(); return; }
    this.frame = requestAnimationFrame(() => this.tick());
  }

  burst(index) {
    const colour = COLOUR_ORDER[index];
    if (!colour) return;
    const ink = '#' + COLOURS[colour].hex.toString(16).padStart(6, '0');
    for (let i = 0; i < 12; i++) {
      const dot = document.createElement('span');
      const angle = (i / 12) * Math.PI * 2;
      dot.className = 'finale-powder';
      dot.style.setProperty('--ink', ink);
      dot.style.setProperty('--x', Math.cos(angle) * (45 + i % 3 * 15) + 'px');
      dot.style.setProperty('--y', Math.sin(angle) * (45 + i % 3 * 15) + 'px');
      dot.style.left = index % 2 ? '88%' : '12%';
      dot.style.top = (26 + (index % 3) * 19) + '%';
      dot.addEventListener('animationend', () => dot.remove(), { once: true });
      this.stage.append(dot);
    }
  }

  finish() {
    this.stop();
    this.screen?.style.setProperty('--restoration', '1');
    this.screen?.querySelectorAll('[data-finale-colour]').forEach(card => card.classList.add('is-revealed'));
    this.stage?.querySelectorAll('[data-finale-petal]').forEach(petal => petal.classList.add('is-revealed'));
  }

  stop() {
    this.running = false;
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
    if (this.onSkip) this.skip?.removeEventListener('click', this.onSkip);
    if (this.onKey) window.removeEventListener('keydown', this.onKey, true);
    this.onSkip = this.onKey = null;
    if (this.skip) this.skip.hidden = true;
    this.screen?.classList.remove('is-finale-playing');
    this.stage?.querySelectorAll('.finale-powder').forEach(dot => dot.remove());
  }
}

export const finale = new FinaleDirector();
