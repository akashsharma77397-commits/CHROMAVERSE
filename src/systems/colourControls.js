import { COLOUR_ORDER, COLOURS, PRIMARIES } from '../core/colours.js';

/**
 * Turns key presses into ColourSystem calls. Number keys select a colour.
 * F starts a fusion, then two number keys pick the primaries.
 * Every action returns the feedback message to show.
 */
export function createColourControls(colours) {
  let picks = null; // null = not fusing, otherwise the primaries chosen so far

  const nameOf = (colour) => COLOURS[colour].name;

  return {
    isFusing: () => picks !== null,

    toggleFusion() {
      if (picks !== null) {
        picks = null;
        return 'Fusion cancelled';
      }
      if (PRIMARIES.filter((c) => colours.isUnlocked(c)).length < 2) {
        return 'Fusion needs two primary colours';
      }
      picks = [];
      return 'Fusion: press two of 1, 2, 3 (F cancels)';
    },

    pressNumber(number) {
      const colour = COLOUR_ORDER[number - 1];
      if (!colour) return '';
      if (picks === null) {
        return colours.select(colour)
          ? `${nameOf(colour)} selected`
          : `${nameOf(colour)} is still locked`;
      }

      if (!PRIMARIES.includes(colour)) return 'Only primary colours (1, 2, 3) can be fused';
      if (!colours.isUnlocked(colour)) return `${nameOf(colour)} is still locked`;
      if (picks.includes(colour)) return 'Pick two different colours';
      picks.push(colour);
      if (picks.length < 2) return `${nameOf(colour)} + ?`;

      const [first, second] = picks;
      picks = null;
      const result = colours.mix(first, second);
      colours.select(result);
      return `${nameOf(first)} + ${nameOf(second)} = ${nameOf(result)}`;
    }
  };
}
