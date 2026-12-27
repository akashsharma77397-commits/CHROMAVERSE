/** Chapter 2: The Forgotten River. Format: see level1.js. `ledge` = height the hidden steps lead to. */
export const level2 = Object.freeze({
  id: 'forgotten-river',
  name: 'The Forgotten River',
  chapter: 2,
  theme: { sky: '#232d38', hill: 0x2c3b48, stone: 0x4a5663, edge: 0x7f93a6 },
  size: { width: 3900, height: 540 },
  spawn: { x: 100, y: 440 },
  goal: { x: 3720, y: 480 },
  orbs: [
    { colour: 'blue', x: 300, y: 458 },
    { colour: 'yellow', x: 1180, y: 458 },
    { colour: 'red', x: 2000, y: 458 }
  ],
  platforms: [
    { x: 0, y: 480, w: 700, h: 60 },
    { x: 1040, y: 480, w: 500, h: 60 },
    { x: 1900, y: 480, w: 460, h: 60 },
    { x: 2360, y: 260, w: 300, h: 280 },
    { x: 2660, y: 480, w: 400, h: 60 },
    { x: 3400, y: 480, w: 500, h: 60 }
  ],
  puzzles: [
    { id: 'ford', type: 'water', x: 640, y: 480, zone: [0, 1060], water: [700, 1040],
      blocks: [{ x: 700, y: 480, w: 340, h: 20 }] },
    { id: 'reeds', type: 'vine', x: 1480, y: 480, zone: [1060, 1900],
      blocks: [{ x: 1540, y: 480, w: 360, h: 18 }] },
    { id: 'falls', type: 'platforms', x: 2080, y: 480, zone: [1900, 2460], ledge: 260,
      blocks: [{ x: 2110, y: 400, w: 120, h: 20 }, { x: 2250, y: 330, w: 110, h: 20 }] },
    { id: 'sluice', type: 'switch', x: 2500, y: 260, zone: [2460, 2900], hidden: true,
      blocks: [{ x: 2580, y: 0, w: 40, h: 260 }] },
    { id: 'ferry', type: 'water', x: 3000, y: 480, zone: [2900, 3900], water: [3060, 3400],
      blocks: [{ x: 3060, y: 480, w: 340, h: 20 }] }
  ],
  hints: [
    { x: 330, y: 300, text: 'The river is too wide to jump' },
    { x: 3720, y: 330, text: 'The River Shrine' }
  ]
});
