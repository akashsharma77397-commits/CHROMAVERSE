import { PUZZLE_TYPES } from '../core/puzzleTypes.js';

/** Which puzzles exist and which are solved. No Phaser dependency. */
export class PuzzleSystem {
  constructor() {
    this.puzzles = new Map();
    this.solved = new Set();
  }

  /** @returns {boolean} false for a duplicate id or unknown type. */
  registerPuzzle({ id, type }) {
    if (!id || this.puzzles.has(id) || !Object.hasOwn(PUZZLE_TYPES, type)) return false;
    this.puzzles.set(id, type);
    return true;
  }

  /** @returns {{ok: boolean, reason: 'solved'|'unknown'|'already'|'wrong-colour'}} */
  tryActivate(id, colour) {
    const type = this.puzzles.get(id);
    if (!type) return { ok: false, reason: 'unknown' };
    if (this.solved.has(id)) return { ok: false, reason: 'already' };
    if (PUZZLE_TYPES[type].colour !== colour) return { ok: false, reason: 'wrong-colour' };
    this.solved.add(id);
    return { ok: true, reason: 'solved' };
  }

  isSolved(id) {
    return this.solved.has(id);
  }

  getProgress() {
    return { solved: this.solved.size, total: this.puzzles.size };
  }
}
