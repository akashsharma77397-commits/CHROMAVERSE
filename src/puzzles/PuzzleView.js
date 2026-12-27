import { COLOURS } from '../core/colours.js';
import { PALETTE, TEXT_STYLE } from '../core/constants.js';
import { PUZZLE_TYPES, symbolTexture } from '../core/puzzleTypes.js';

const WATER_DRY = 0x3d3d47;

/** What one puzzle looks like in the world, and what happens when it is solved. */
export class PuzzleView {
  constructor(scene, config, platforms) {
    this.scene = scene;
    this.config = config;
    this.platforms = platforms;
    this.type = PUZZLE_TYPES[config.type];
    this.walls = this.type.action === 'remove' ? config.blocks.map((b) => this.addBlock(b)) : [];
    this.water = this.createWater();
    this.createStation();
  }

  createStation() {
    const { x, y, type, hidden } = this.config;
    const { name, hex } = COLOURS[this.type.colour];
    this.scene.add.rectangle(x, y - 12, 34, 24, PALETTE.STONE_EDGE);
    this.plate = this.scene.add.circle(x, y - 70, 20, hex, 0.9);
    this.symbol = this.scene.add.image(x, y - 70, symbolTexture(type));
    this.focusRing = this.scene.add.circle(x, y - 70, 25).setStrokeStyle(3, 0xffffff, 0.95).setVisible(false);
    this.label = this.scene.add
      .text(x, y - 104, name, { ...TEXT_STYLE, fontSize: '14px', backgroundColor: '#18202e', padding: { x: 5, y: 2 } })
      .setOrigin(0.5);
    if (hidden) this.setRevealed(false);
  }

  setFocus(focused) {
    this.focusRing.setVisible(focused);
  }

  /** Hidden stations show a "?" until Rang wears their colour. */
  setRevealed(revealed) {
    this.plate.setFillStyle(revealed ? COLOURS[this.type.colour].hex : PALETTE.STONE, 0.9);
    this.symbol.setVisible(revealed);
    this.label.setText(revealed ? COLOURS[this.type.colour].name : '?');
  }

  createWater() {
    if (!this.config.water) return null;
    const [from, to] = this.config.water;
    return this.scene.add.rectangle(from, 500, to - from, 40, WATER_DRY).setOrigin(0);
  }

  /** A solid rectangle stamped with the puzzle's symbol. */
  addBlock({ x, y, w, h }) {
    const rect = this.scene.add
      .rectangle(x, y, w, h, COLOURS[this.type.colour].hex, 0.75)
      .setOrigin(0)
      .setStrokeStyle(2, 0xffffff);
    this.platforms.add(rect);
    rect.body.updateFromGameObject();
    const texture = { barrier: 'barrier-cracked', platforms: 'platform-ghost', vine: 'bridge-vine' }[this.config.type];
    if (texture) {
      rect.decoration = this.scene.add.image(x, y, texture).setOrigin(0).setDisplaySize(w, h);
    }

    const tall = h > w;
    const count = Math.max(1, Math.floor((tall ? h : w) / 60));
    rect.symbols = Array.from({ length: count }, (_, i) => {
      const offset = ((i + 0.5) * (tall ? h : w)) / count;
      return this.scene.add
        .image(tall ? x + w / 2 : x + offset, tall ? y + offset : y + h / 2, symbolTexture(this.config.type))
        .setScale(0.6);
    });
    return rect;
  }

  solve() {
    this.setFocus(false);
    this.setRevealed(true);
    this.label.setText('Done');
    this.plate.setStrokeStyle(4, 0xffffff);
    if (this.water) this.water.setFillStyle(COLOURS.blue.hex);

    if (this.type.action === 'add') {
      this.config.blocks.forEach((block) => this.addBlock(block));
      return;
    }
    for (const wall of this.walls) {
      wall.symbols.forEach((symbol) => symbol.destroy());
      wall.decoration?.destroy();
      wall.destroy(); // also removes its physics body
    }
    this.walls = [];
  }
}
