import { COLOUR_ORDER, PRIMARIES, RECIPES } from '../core/colours.js';

/**
 * Inventory, selection and fusion. No Phaser dependency.
 * `onChange` is called with a snapshot after every real state change.
 */
export class ColourSystem {
  constructor(onChange = () => {}) {
    this.onChange = onChange;
    this.unlocked = new Set();
    this.selected = null;
  }

  /** @returns {boolean} true only if the colour is newly unlocked. */
  unlock(colour) {
    if (!COLOUR_ORDER.includes(colour) || this.unlocked.has(colour)) return false;
    this.unlocked.add(colour);
    this.notify();
    return true;
  }

  isUnlocked(colour) {
    return this.unlocked.has(colour);
  }

  /** @returns {boolean} false if the colour is locked or unknown. */
  select(colour) {
    if (!this.isUnlocked(colour)) return false;
    if (this.selected !== colour) {
      this.selected = colour;
      this.notify();
    }
    return true;
  }

  getSelected() {
    return this.selected;
  }

  /**
   * Fuses two different, unlocked primaries and unlocks the result.
   * @returns {string|null} the fused colour, or null if the fusion is invalid.
   */
  mix(first, second) {
    const valid = [first, second].every((c) => PRIMARIES.includes(c) && this.isUnlocked(c));
    if (!valid || first === second) return null;
    const result = RECIPES[[first, second].sort().join('+')];
    this.unlock(result);
    return result;
  }

  /** Unlocked colours in number-key order. */
  getUnlockedColours() {
    return COLOUR_ORDER.filter((colour) => this.unlocked.has(colour));
  }

  reset() {
    this.unlocked.clear();
    this.selected = null;
    this.notify();
  }

  notify() {
    this.onChange({ unlocked: this.getUnlockedColours(), selected: this.selected });
  }
}
