import { COLOURS } from '../core/colours.js';
import { TEXTURES } from '../core/constants.js';

/** Short gulal-style puff of coloured dots. */
export function burst(scene, x, y, colour, radius = 48) {
  if (!colour) return;
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * 2 * i) / 12;
    const dot = scene.add.image(x, y, TEXTURES.PARTICLE).setTint(COLOURS[colour].hex);
    scene.tweens.add({
      targets: dot,
      x: x + Math.cos(angle) * radius,
      y: y + Math.sin(angle) * radius,
      alpha: 0,
      duration: 450,
      onComplete: () => dot.destroy()
    });
  }
}

/** Brings colour back to one zone: ground edges, hills, flowers and bunting. */
export function restoreZone(scene, [from, to], colour, { edges, hills }) {
  const { hex } = COLOURS[colour];
  const inZone = (x) => x >= from && x < to;

  for (const edge of edges) if (inZone(edge.x)) edge.setFillStyle(hex);
  for (const hill of hills) if (inZone(hill.x)) hill.setFillStyle(hex, 0.25);

  for (let x = from + 30; x < to; x += 70) {
    // Flags hang from the top of the screen; petals drift below them.
    const flag = scene.add.triangle(x, 205, 0, 0, 24, 0, 12, 26, hex).setAlpha(0).setDepth(-1);
    const petal = scene.add.image(x + 35, 230, TEXTURES.PARTICLE).setTint(hex).setAlpha(0).setDepth(-1);
    scene.tweens.add({ targets: [flag, petal], alpha: 1, duration: 700, delay: (x - from) / 2 });
  }
}
