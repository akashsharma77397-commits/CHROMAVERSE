/**
 * Chapter 1: The Silent Village.
 * All values are world pixels. Platforms and blocks use their top-left corner.
 *
 * Jump reach is about 112 px up and 240 px across, so every obstacle a puzzle
 * solves is clearly larger than that (checked by test/level.test.js).
 *
 * Puzzle: x, y = where Rang stands to interact; zone = area that regains colour;
 * blocks = the wall it removes, or the walkable pieces it adds.
 */
export const level1 = Object.freeze({
  id: 'silent-village',
  name: 'The Silent Village',
  chapter: 1,
  size: { width: 4400, height: 540 },
  spawn: { x: 100, y: 440 },
  goal: { x: 4200, y: 480 }, // bottom centre of the shrine
  orbs: [
    { colour: 'red', x: 300, y: 458 },
    { colour: 'blue', x: 800, y: 458 },
    { colour: 'yellow', x: 1340, y: 458 }
  ],
  platforms: [
    { x: 0, y: 480, w: 900, h: 60 }, // village street
    { x: 1240, y: 480, w: 760, h: 60 }, // far bank
    { x: 2000, y: 260, w: 500, h: 280 }, // cliff
    { x: 2860, y: 260, w: 240, h: 280 }, // far cliff
    { x: 3100, y: 480, w: 400, h: 60 }, // lower road
    { x: 3860, y: 480, w: 540, h: 60 } // shrine courtyard
  ],
  puzzles: [
    { id: 'wall', type: 'barrier', x: 580, y: 480, zone: [0, 700],
      blocks: [{ x: 640, y: 120, w: 40, h: 360 }] },
    { id: 'channel', type: 'water', x: 860, y: 480, zone: [700, 1260], water: [900, 1240],
      blocks: [{ x: 900, y: 480, w: 340, h: 20 }] },
    { id: 'lantern', type: 'switch', x: 1520, y: 480, zone: [1260, 1680], hidden: true,
      blocks: [{ x: 1640, y: 120, w: 40, h: 360 }] },
    { id: 'steps', type: 'platforms', x: 1720, y: 480, zone: [1680, 2100], ledge: 260,
      blocks: [{ x: 1750, y: 400, w: 120, h: 20 }, { x: 1890, y: 330, w: 110, h: 20 }] },
    { id: 'ravine', type: 'vine', x: 2420, y: 260, zone: [2100, 3100],
      blocks: [{ x: 2500, y: 260, w: 360, h: 18 }] },
    { id: 'bridge', type: 'energy', x: 3420, y: 480, zone: [3100, 4400],
      blocks: [{ x: 3500, y: 480, w: 360, h: 18 }] }
  ],
  hints: [
    { x: 240, y: 340, text: 'Move: Arrows or A / D    Jump: Space, W or Up' },
    { x: 380, y: 270, text: 'Wear the matching colour, stand by the symbol, press E' },
    { x: 1480, y: 300, text: 'Something is hidden here. Yellow reveals it' },
    { x: 1800, y: 230, text: 'Fuse colours: F, then two numbers' },
    { x: 4200, y: 330, text: 'The Village Shrine' }
  ]
});
