/** Chapter 4: Festival of Harmony. All colours at the start, then every ability in turn. */
export const level4 = Object.freeze({
  id: 'festival-of-harmony',
  name: 'Festival of Harmony',
  chapter: 4,
  theme: { sky: '#2e2535', hill: 0x403349, stone: 0x5d5068, edge: 0x9d8aae },
  size: { width: 4500, height: 540 },
  spawn: { x: 100, y: 440 },
  goal: { x: 4200, y: 480 },
  orbs: [
    { colour: 'red', x: 240, y: 458 },
    { colour: 'yellow', x: 380, y: 458 },
    { colour: 'blue', x: 520, y: 458 }
  ],
  platforms: [
    { x: 0, y: 480, w: 900, h: 60 },
    { x: 1240, y: 480, w: 400, h: 60 },
    { x: 1640, y: 260, w: 460, h: 280 },
    { x: 2460, y: 260, w: 300, h: 280 },
    { x: 2760, y: 480, w: 540, h: 60 },
    { x: 3640, y: 480, w: 860, h: 60 }
  ],
  puzzles: [
    { id: 'lamps', type: 'energy', x: 840, y: 480, zone: [0, 1260],
      blocks: [{ x: 900, y: 480, w: 340, h: 18 }] },
    { id: 'balconies', type: 'platforms', x: 1360, y: 480, zone: [1260, 1800], ledge: 260,
      blocks: [{ x: 1390, y: 400, w: 120, h: 20 }, { x: 1530, y: 330, w: 110, h: 20 }] },
    { id: 'garlands', type: 'vine', x: 2040, y: 260, zone: [1800, 2460],
      blocks: [{ x: 2100, y: 260, w: 360, h: 18 }] },
    { id: 'greywall', type: 'barrier', x: 2600, y: 260, zone: [2460, 2900],
      blocks: [{ x: 2680, y: 0, w: 40, h: 260 }] },
    { id: 'fountain', type: 'water', x: 3240, y: 480, zone: [2900, 3660], water: [3300, 3640],
      blocks: [{ x: 3300, y: 480, w: 340, h: 20 }] },
    { id: 'last-gate', type: 'switch', x: 3800, y: 480, zone: [3660, 4500], hidden: true,
      blocks: [{ x: 3880, y: 120, w: 40, h: 360 }] }
  ],
  hints: [
    { x: 420, y: 300, text: 'The last Grey. Bring every colour together' },
    { x: 4200, y: 330, text: 'The Festival Shrine' }
  ]
});
