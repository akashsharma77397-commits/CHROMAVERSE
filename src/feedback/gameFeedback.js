import { abilityOffset } from './abilityPatterns.js';
import { COLOURS } from '../core/colours.js';
import { symbolTexture, typeForColour } from '../core/puzzleTypes.js';
import { uiStore } from '../ui/js/state.js';

const reduced = () => uiStore.get().settings.reducedMotion;

function fade(scene, object, options) {
  scene.tweens.add({ targets: object, ...options, onComplete: () => object.destroy() });
}

// Short-lived, non-physical effects. No camera shake obscures the next landing.
export function stepFeedback(scene, x, y, kind) {
  const land = kind === 'land';
  const ring = scene.add.ellipse(x, y - 2, land ? 28 : 18, 5, 0xc7d5e5, 0.45).setDepth(3);
  fade(scene, ring, { alpha: 0, scaleX: reduced() ? 1 : land ? 2.2 : 1.6, duration: 260 });
  if (reduced()) return;
  for (let i = 0; i < 3; i++) {
    const side = i - 1;
    const dot = scene.add.image(x + side * 8, y - 3, 'particle').setTint(0xc7d5e5).setDepth(3);
    fade(scene, dot, { x: x + side * (land ? 24 : 14), y: y - 9 - (i % 2) * 5, alpha: 0, duration: 250 });
  }
}

export function abilityFeedback(scene, x, y, colour) {
  const info = COLOURS[colour];
  if (!info) return;
  const ring = scene.add.circle(x, y, 14).setStrokeStyle(3, info.hex, 1).setDepth(4);
  fade(scene, ring, { scale: reduced() ? 1 : 2.8, alpha: 0, duration: 420 });
  const symbol = scene.add.image(x, y, symbolTexture(typeForColour(colour))).setDepth(5);
  fade(scene, symbol, { y: reduced() ? y : y - 24, alpha: 0, duration: 480 });
  if (reduced()) return;
  const count = { red: 6, blue: 8, yellow: 10, purple: 8, green: 7, orange: 9 }[colour];
  for (let i = 0; i < count; i++) {
    const offset = abilityOffset(colour, i, count);
    const dot = scene.add.image(x, y, 'particle').setTint(info.hex).setDepth(4);
    fade(scene, dot, { x: x + offset.x, y: y + offset.y,
      alpha: 0, duration: 380 + (i % 3) * 40 });
  }
}

export function checkpointFeedback(scene, x, y, respawn = false) {
  const ring = scene.add.ellipse(x, y - 3, 42, 10).setStrokeStyle(3, 0x8de8d1, 1).setDepth(4);
  fade(scene, ring, { scaleX: reduced() ? 1 : 1.9, alpha: 0, duration: 550 });
  const label = scene.add.text(x, y - 55, respawn ? 'Checkpoint respawn' : 'Checkpoint saved', {
    fontFamily: 'system-ui, sans-serif', fontSize: '15px', color: '#e1fff4',
    backgroundColor: '#172b31', padding: { x: 7, y: 4 }
  }).setOrigin(0.5).setDepth(12);
  fade(scene, label, { alpha: 0, delay: 550, duration: 300 });
}
