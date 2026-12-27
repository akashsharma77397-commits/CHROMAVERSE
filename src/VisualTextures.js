import { drawRangFrame } from './entities/RangAnimation.js';
/**
 * Procedural visual texture generator for CHROMAVERSE — The Lost Colours.
 * Compatible with Phaser 3.90 Graphics APIs without external asset dependencies.
 */

export const COLOR_THEMES = {
  base:   { fill: 0xf3f4f6, accent: 0x6b7280, scarf: 0x9ca3af, symbol: 'none' },
  red:    { fill: 0xf87171, accent: 0xdc2626, scarf: 0xe63946, symbol: 'slash' },
  blue:   { fill: 0x60a5fa, accent: 0x1d4ed8, scarf: 0x2563eb, symbol: 'wave' },
  yellow: { fill: 0xfde047, accent: 0xca8a04, scarf: 0xeab308, symbol: 'diamond' },
  purple: { fill: 0xc084fc, accent: 0x6d28d9, scarf: 0x7c3aed, symbol: 'rings' },
  green:  { fill: 0x4ade80, accent: 0x15803d, scarf: 0x059669, symbol: 'leaf' },
  orange: { fill: 0xfb923c, accent: 0xc2410c, scarf: 0xea580c, symbol: 'gear' }
};

function hasTexture(scene, key) {
  return Boolean(scene?.textures && scene.textures.exists(key));
}

function drawAccessibilitySymbol(g, symbol, cx, cy, color = 0x111827) {
  g.lineStyle(1.5, color, 0.92);
  switch (symbol) {
    case 'slash':
      g.lineBetween(cx - 4, cy + 4, cx + 4, cy - 4);
      break;
    case 'wave':
      g.strokeCircle(cx, cy + 1, 3.2);
      break;
    case 'diamond':
      g.strokeRect(cx - 3, cy - 3, 6, 6);
      break;
    case 'rings':
      g.strokeCircle(cx, cy, 4.5);
      break;
    case 'leaf':
      g.strokeEllipse(cx, cy, 9, 4.5);
      break;
    case 'gear':
      g.strokeCircle(cx, cy, 3);
      g.lineBetween(cx - 5, cy, cx + 5, cy);
      break;
    default:
      break;
  }
}

function createRangTexture(scene, key, theme) {
  if (hasTexture(scene, key)) return;

  const w = 32;
  const h = 44;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  drawRangFrame(g, theme);

  g.generateTexture(key, w, h);
  g.destroy();
}

function createOrbTexture(scene) {
  const key = 'orb';
  if (hasTexture(scene, key)) return;

  const size = 24;
  const cx = size / 2;
  const cy = size / 2;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  g.fillStyle(0xffffff, 0.25);
  g.fillCircle(cx, cy, 11);
  g.fillStyle(0xffffff, 0.95);
  g.fillCircle(cx, cy, 8);
  g.lineStyle(1.5, 0x1f2937, 0.85);
  g.strokeCircle(cx, cy, 8);

  // Inner diamond cue so orbs are readable before tinting
  g.strokeRect(cx - 3, cy - 3, 6, 6);

  g.generateTexture(key, size, size);
  g.destroy();
}

function createGateTexture(scene) {
  const key = 'gate';
  if (hasTexture(scene, key)) return;

  const w = 72;
  const h = 96;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // Outer arch frame scaled proportionally for 72x96
  g.fillStyle(0x4b5563, 1);
  g.fillRoundedRect(0, 0, w, h, 6);
  g.lineStyle(2.5, 0xd1d5db, 0.88);
  g.strokeRoundedRect(2, 2, w - 4, h - 4, 6);

  // Side pillars & top lintel
  g.fillStyle(0x6b7280, 1);
  g.fillRect(4, 4, 10, h - 8);
  g.fillRect(w - 14, 4, 10, h - 8);
  g.fillRect(4, 4, w - 8, 12);

  // Horizontal bars across the gate span
  g.lineStyle(2.5, 0x9ca3af, 0.92);
  for (let y = 28; y < h - 10; y += 18) {
    g.lineBetween(14, y, w - 14, y);
  }

  // Center lock emblem
  g.fillStyle(0x374151, 1);
  g.fillCircle(w / 2, h / 2, 11);
  g.lineStyle(2, 0xe5e7eb, 0.92);
  g.strokeCircle(w / 2, h / 2, 11);
  g.strokeCircle(w / 2, h / 2, 5);

  g.generateTexture(key, w, h);
  g.destroy();
}

function createParticleTexture(scene) {
  const key = 'particle';
  if (hasTexture(scene, key)) return;

  const size = 8;
  const cx = size / 2;
  const cy = size / 2;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // Soft outer halo and bright core scaled proportionally for 8x8
  g.fillStyle(0xffffff, 0.35);
  g.fillCircle(cx, cy, 3.75);
  g.fillStyle(0xffffff, 0.95);
  g.fillCircle(cx, cy, 2);

  g.generateTexture(key, size, size);
  g.destroy();
}

function createStonePlatformTexture(scene) {
  const key = 'platform-stone';
  if (hasTexture(scene, key)) return;

  const size = 48;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  g.fillStyle(0x525866, 1);
  g.fillRect(0, 0, size, size);
  g.fillStyle(0x7c8494, 1);
  g.fillRect(0, 0, size, 6);

  g.lineStyle(1.5, 0x333842, 0.9);
  g.strokeRect(0.5, 0.5, size - 1, size - 1);
  g.lineBetween(0, 24, size, 24);
  g.lineBetween(24, 6, 24, 24);
  g.lineBetween(12, 24, 12, 48);
  g.lineBetween(36, 24, 36, 48);

  g.generateTexture(key, size, size);
  g.destroy();
}

function createCrackedBarrierTexture(scene) {
  const key = 'barrier-cracked';
  if (hasTexture(scene, key)) return;

  const w = 36;
  const h = 96;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  g.fillStyle(0x7f3b42, 1);
  g.fillRoundedRect(1, 1, w - 2, h - 2, 3);
  g.lineStyle(2, 0xe63946, 0.9);
  g.strokeRoundedRect(1, 1, w - 2, h - 2, 3);

  // Fracture lines + chevron accessibility cue
  g.lineStyle(1.8, 0x2b1619, 0.92);
  g.lineBetween(6, 16, 20, 34);
  g.lineBetween(20, 34, 12, 58);
  g.lineBetween(30, 28, 17, 52);
  g.lineBetween(17, 52, 26, 80);
  drawAccessibilitySymbol(g, 'slash', w / 2, h / 2, 0xfecaca);

  g.generateTexture(key, w, h);
  g.destroy();
}

function createGhostPlatformTexture(scene) {
  const key = 'platform-ghost';
  if (hasTexture(scene, key)) return;

  const w = 96;
  const h = 20;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  g.fillStyle(0x7c3aed, 0.22);
  g.fillRoundedRect(0, 0, w, h, 4);

  g.lineStyle(1.8, 0xc4b5fd, 0.9);
  for (let x = 4; x < w - 6; x += 14) {
    g.lineBetween(x, 2, Math.min(x + 8, w - 4), 2);
    g.lineBetween(x, h - 2, Math.min(x + 8, w - 4), h - 2);
  }
  drawAccessibilitySymbol(g, 'rings', w / 2, h / 2, 0xede9fe);

  g.generateTexture(key, w, h);
  g.destroy();
}

function createVineBridgeTexture(scene) {
  const key = 'bridge-vine';
  if (hasTexture(scene, key)) return;

  const w = 160;
  const h = 20;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  g.lineStyle(4, 0x15803d, 1);
  g.lineBetween(0, 10, w, 10);

  g.fillStyle(0x22c55e, 1);
  for (let x = 14; x < w - 10; x += 24) {
    g.fillEllipse(x, 5, 10, 5);
    g.fillEllipse(x + 10, 15, 10, 5);
  }
  drawAccessibilitySymbol(g, 'leaf', w / 2, h / 2, 0xdcfce7);

  g.generateTexture(key, w, h);
  g.destroy();
}

function createShrineAltarTexture(scene) {
  const key = 'shrine-altar';
  if (hasTexture(scene, key)) return;

  const w = 72;
  const h = 96;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  g.fillStyle(0x4b5563, 1);
  g.fillRect(6, 80, 60, 16);
  g.fillStyle(0x6b7280, 1);
  g.fillRect(12, 34, 10, 46);
  g.fillRect(50, 34, 10, 46);
  g.fillStyle(0x9ca3af, 1);
  g.fillTriangle(8, 36, 36, 6, 64, 36);
  g.fillStyle(0xd1d5db, 0.45);
  g.fillRect(25, 44, 22, 36);

  g.generateTexture(key, w, h);
  g.destroy();
}

function createVillageBackgroundTexture(scene) {
  const key = 'bg-village';
  if (hasTexture(scene, key)) return;

  const w = 960;
  const h = 540;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // Desaturated sky & horizon for 960x540 viewport
  g.fillStyle(0x2d323b, 1);
  g.fillRect(0, 0, w, 270);
  g.fillStyle(0x3b414d, 1);
  g.fillRect(0, 270, w, 270);

  // Rolling hills
  g.fillStyle(0x464d59, 1);
  g.fillEllipse(210, 420, 560, 190);
  g.fillEllipse(710, 430, 640, 205);

  // Village rooftops & domes
  g.fillStyle(0x343a44, 1);
  const huts = [
    [80, 345, 96, 85],
    [255, 368, 84, 65],
    [590, 338, 112, 92],
    [785, 356, 104, 76]
  ];
  for (const [x, y, bw, bh] of huts) {
    g.fillRect(x, y, bw, bh);
    g.fillTriangle(x - 10, y, x + bw / 2, y - 34, x + bw + 10, y);
  }

  g.generateTexture(key, w, h);
  g.destroy();
}

export const VisualTextures = {
  /**
   * Ensures all preserved and optional procedural textures exist on the given scene.
   * Safe to call repeatedly; skips any key that already exists.
   */
  ensureAll(scene, options = {}) {
    if (!scene) return;
    const { includeOptional = true } = options;

    // Preserved player keys (32x44)
    createRangTexture(scene, 'player', COLOR_THEMES.base);
    createRangTexture(scene, 'player-red', COLOR_THEMES.red);
    createRangTexture(scene, 'player-blue', COLOR_THEMES.blue);
    createRangTexture(scene, 'player-yellow', COLOR_THEMES.yellow);
    createRangTexture(scene, 'player-purple', COLOR_THEMES.purple);
    createRangTexture(scene, 'player-green', COLOR_THEMES.green);
    createRangTexture(scene, 'player-orange', COLOR_THEMES.orange);

    // Preserved entity keys
    createOrbTexture(scene);
    createGateTexture(scene);
    createParticleTexture(scene);

    // Optional visual textures (960x540 adapted)
    if (includeOptional) {
      createStonePlatformTexture(scene);
      createCrackedBarrierTexture(scene);
      createGhostPlatformTexture(scene);
      createVineBridgeTexture(scene);
      createShrineAltarTexture(scene);
      createVillageBackgroundTexture(scene);
    }
  },

  /**
   * Returns the preserved player texture key for the active selection/combination.
   */
  getPlayerTextureKey(colorState = 'base') {
    const normalized = String(colorState || 'base').toLowerCase();
    return Object.prototype.hasOwnProperty.call(COLOR_THEMES, normalized) && normalized !== 'base'
      ? `player-${normalized}`
      : 'player';
  }
};