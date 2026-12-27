import Phaser from 'phaser';
import { SCENES } from '../core/constants.js';
import { PUZZLE_TYPES, symbolTexture } from '../core/puzzleTypes.js';
import { VisualTextures, COLOR_THEMES } from '../VisualTextures.js';
import { ensureRangAnimations } from '../entities/RangAnimation.js';
import { SaveSystem } from '../systems/SaveSystem.js';
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.BOOT);
  }

  create() {
    VisualTextures.ensureAll(this);
    ensureRangAnimations(this, COLOR_THEMES);
    this.createSymbolTextures();
    this.registry.set('save', new SaveSystem());
    this.scene.start(SCENES.MENU);
  }

  /** One white 28x28 shape per puzzle type. */
  createSymbolTextures() {
    const line = (g, ...points) => {
      g.beginPath();
      g.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
      g.strokePath();
    };
    const shapes = {
      barrier: (g) => { line(g, 6, 6, 22, 22); line(g, 22, 6, 6, 22); },
      water: (g) => [9, 19].forEach((y) => line(g, 3, y, 9, y - 4, 16, y + 3, 25, y - 3)),
      switch: (g) => {
        g.strokeCircle(14, 14, 5);
        for (let i = 0; i < 8; i++) {
          const [c, s] = [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)];
          line(g, 14 + c * 9, 14 + s * 9, 14 + c * 13, 14 + s * 13);
        }
      },
      platforms: (g) => line(g, 14, 3, 25, 14, 14, 25, 3, 14, 14, 3),
      vine: (g) => { line(g, 6, 23, 22, 5); line(g, 12, 16, 5, 9, 12, 16); line(g, 17, 11, 24, 16, 17, 11); },
      energy: (g) => line(g, 17, 3, 7, 15, 14, 15, 11, 25, 21, 12, 14, 12, 17, 3)
    };
    for (const type of Object.keys(PUZZLE_TYPES)) {
      const g = this.make.graphics({ add: false });
      g.lineStyle(3, 0xffffff);
      shapes[type](g);
      g.generateTexture(symbolTexture(type), 28, 28);
      g.destroy();
    }
  }

}
