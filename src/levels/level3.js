/** Chapter 3: Temple of Light. A climb: the shrine stands on the upper terrace. */
export const level3 = Object.freeze({
  id: 'temple-of-light',
  name: 'Temple of Light',
  chapter: 3,
  theme: { sky: '#2f2a24', hill: 0x40382e, stone: 0x61574a, edge: 0xa3957c },
  size: { width: 3200, height: 540 },
  spawn: { x: 100, y: 440 },
  goal: { x: 3060, y: 260 },
  orbs: [
    { colour: 'yellow', x: 300, y: 458 },
    { colour: 'red', x: 780, y: 458 },
    { colour: 'blue', x: 1360, y: 458 }
  ],
  platforms: [
    { x: 0, y: 480, w: 900, h: 60 },
    { x: 1240, y: 480, w: 560, h: 60 },
    { x: 1800, y: 260, w: 700, h: 280 },
    { x: 2860, y: 260, w: 340, h: 280 }
  ],
  puzzles: [
    { id: 'door', type: 'switch', x: 560, y: 480, zone: [0, 700], hidden: true,
      blocks: [{ x: 640, y: 120, w: 40, h: 360 }] },
    { id: 'lightpath', type: 'energy', x: 860, y: 480, zone: [700, 1260],
      blocks: [{ x: 900, y: 480, w: 340, h: 18 }] },
    { id: 'stair', type: 'platforms', x: 1520, y: 480, zone: [1260, 1900], ledge: 260,
      blocks: [{ x: 1550, y: 400, w: 120, h: 20 }, { x: 1690, y: 330, w: 110, h: 20 }] },
    { id: 'inner-door', type: 'switch', x: 1950, y: 260, zone: [1900, 2120], hidden: true,
      blocks: [{ x: 2030, y: 0, w: 40, h: 260 }] },
    { id: 'idol-wall', type: 'barrier', x: 2200, y: 260, zone: [2120, 2400],
      blocks: [{ x: 2280, y: 0, w: 40, h: 260 }] },
    { id: 'sunbridge', type: 'energy', x: 2440, y: 260, zone: [2400, 3200],
      blocks: [{ x: 2500, y: 260, w: 360, h: 18 }] }
  ],
  hints: [
    { x: 330, y: 300, text: 'The temple hides its switches. Wear Yellow' },
    { x: 3060, y: 100, text: 'The Temple Shrine' }
  ]
});
