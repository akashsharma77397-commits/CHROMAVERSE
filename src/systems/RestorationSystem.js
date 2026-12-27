import { CHAPTERS } from '../core/chapters.js';

/** Portion of a chapter's share that puzzles alone can earn; the shrine gives the rest. */
const PUZZLE_PORTION = 0.8;

export class RestorationSystem {
  constructor(chapters = CHAPTERS) {
    this.shares = new Map(chapters.map(({ id, share }) => [id, share]));
    this.ratios = new Map();
  }

  /** Partial restoration from solved puzzles. Never lowers a region. */
  setRegionProgress(id, solved, total) {
    if (!this.shares.has(id) || total <= 0) return;
    const ratio = Math.min(solved / total, 1) * PUZZLE_PORTION;
    this.ratios.set(id, Math.max(ratio, this.ratios.get(id) ?? 0));
  }

  /** @returns {boolean} true only the first time a known region is fully restored. */
  restoreRegion(id) {
    if (!this.shares.has(id) || this.ratios.get(id) === 1) return false;
    this.ratios.set(id, 1);
    return true;
  }

  getHarmony() {
    let harmony = 0;
    for (const [id, ratio] of this.ratios) harmony += this.shares.get(id) * ratio;
    return Math.floor(harmony);
  }

  isWorldRestored() {
    return this.getHarmony() === 100;
  }
}
