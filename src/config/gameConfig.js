import Phaser from 'phaser';
import { GAME, PHYSICS } from '../core/constants.js';
import { BootScene } from '../scenes/BootScene.js';
import { MenuScene } from '../scenes/MenuScene.js';
import { GameScene } from '../scenes/GameScene.js';
import { VictoryScene } from '../scenes/VictoryScene.js';

export const gameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME.WIDTH,
  height: GAME.HEIGHT,
  backgroundColor: GAME.BACKGROUND,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: PHYSICS.GRAVITY }, debug: false }
  },
  input: { keyboard: false },
  scene: [BootScene, MenuScene, GameScene, VictoryScene]
};
