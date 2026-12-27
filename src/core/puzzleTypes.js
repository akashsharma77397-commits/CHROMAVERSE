/**
 * The six puzzle kinds. `action` is all a handler needs to know:
 * 'remove' clears an obstacle, 'add' creates walkable blocks.
 * Each type also has its own symbol (texture `sym-<type>`), so puzzles
 * can be told apart without relying on colour.
 */
export const PUZZLE_TYPES = Object.freeze({
  barrier: { colour: 'red', action: 'remove', done: 'The cracked barrier shatters!' },
  water: { colour: 'blue', action: 'add', done: 'Water flows and lifts a raft!' },
  switch: { colour: 'yellow', action: 'remove', done: 'The hidden switch opens the gate!' },
  platforms: { colour: 'purple', action: 'add', done: 'Hidden platforms appear!' },
  vine: { colour: 'green', action: 'add', done: 'A vine bridge grows!' },
  energy: { colour: 'orange', action: 'add', done: 'Energy bridge powered!' }
});

export const symbolTexture = (type) => `sym-${type}`;

export const typeForColour = (colour) =>
  Object.keys(PUZZLE_TYPES).find((type) => PUZZLE_TYPES[type].colour === colour);
