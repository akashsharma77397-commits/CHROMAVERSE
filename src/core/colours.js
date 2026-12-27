/** Colour data shared by the systems and scenes. */
export const PRIMARIES = Object.freeze(['red', 'blue', 'yellow']);
export const SECONDARIES = Object.freeze(['purple', 'green', 'orange']);

/** Order defines the number keys: 1 = red ... 6 = orange. */
export const COLOUR_ORDER = Object.freeze([...PRIMARIES, ...SECONDARIES]);

export const COLOURS = Object.freeze({
  red: { name: 'Red', hex: 0xe5383b },
  blue: { name: 'Blue', hex: 0x2f7de1 },
  yellow: { name: 'Yellow', hex: 0xffd23f },
  purple: { name: 'Purple', hex: 0x9b5de5 },
  green: { name: 'Green', hex: 0x3bb273 },
  orange: { name: 'Orange', hex: 0xff8c2b }
});

/** RYB fusion rules. Keys are the two primaries in alphabetical order. */
export const RECIPES = Object.freeze({
  'blue+red': 'purple',
  'blue+yellow': 'green',
  'red+yellow': 'orange'
});
