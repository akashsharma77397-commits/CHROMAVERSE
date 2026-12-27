import { COLOURS, COLOUR_ORDER, RECIPES } from '../core/colours.js';

const steps = [
  ['move', 'Move with A / D or the arrow keys.'],
  ['jump', 'Jump with Space, W or the up arrow. Hold briefly for height.'],
  ['collect', 'Touch a pigment orb to collect its colour.'],
  ['solve', 'Match the station symbol, then press E to activate it.'],
  ['fuse', 'Press F to combine two collected primaries into a secondary.']
];

export class TutorialTracker {
  constructor() { this.seen = new Set(); }
  mark(action) { this.seen.add(action); }
  hint() { return steps.find(([action]) => !this.seen.has(action))?.[1] ?? ''; }
}

// Session knowledge survives chapter restarts without altering campaign saves.
export const tutorial = new TutorialTracker();

export function interactionHint(colour, selected, unlocked, hidden = false) {
  if (hidden && selected !== colour) return 'Hidden switch · Try a colour to reveal it';
  if (selected === colour) return 'E · Activate ' + COLOURS[colour].name;
  if (unlocked.includes(colour)) return COLOURS[colour].name + ' · Press ' + (COLOUR_ORDER.indexOf(colour) + 1);
  const recipe = Object.entries(RECIPES).find(([, result]) => result === colour)?.[0].split('+');
  if (recipe) return COLOURS[colour].name + ' · F: ' + recipe.map(c => COLOURS[c].name).join(' + ');
  return COLOURS[colour].name + ' · Find its pigment orb';
}

export function lockedColourHint(colour) {
  const recipe = Object.entries(RECIPES).find(([, result]) => result === colour)?.[0].split('+');
  return recipe ? COLOURS[colour].name + ' requires ' + recipe.map(c => COLOURS[c].name).join(' + ') + '. Press F to fuse.'
    : 'Find the ' + COLOURS[colour].name + ' pigment orb to unlock it.';
}
