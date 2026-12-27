import { CHAPTER_IDS, createWorld } from '../systems/campaign.js';
import { COLOUR_ORDER } from '../core/colours.js';
import { PUZZLE_TYPES } from '../core/puzzleTypes.js';

// Campaign completion requires every mechanism in a chapter. The save records
// completed chapters, so these totals can be derived without new save fields.
export function guardianSummary(completed, levels) {
  const valid = [];
  for (const id of CHAPTER_IDS) {
    if (completed?.[valid.length] !== id) break;
    valid.push(id);
  }
  const puzzles = valid.flatMap(id => levels.find(level => level.id === id)?.puzzles ?? []);
  const used = new Set(puzzles.map(p => PUZZLE_TYPES[p.type]?.colour).filter(Boolean));
  const harmony = createWorld(valid).getHarmony();
  return {
    chapters: valid.length,
    harmony,
    puzzles: puzzles.length,
    mastered: COLOUR_ORDER.filter(colour => used.has(colour)),
    title: harmony === 100 ? 'Guardian of Harmony' : 'Colour Guardian'
  };
}

export const REVEAL_TIMES = Object.freeze([0.25, 0.90, 1.55, 2.20, 2.85, 3.50]);
export const FINALE_END = 4.6;
export function revealCount(seconds) {
  return REVEAL_TIMES.filter(time => seconds >= time).length;
}
