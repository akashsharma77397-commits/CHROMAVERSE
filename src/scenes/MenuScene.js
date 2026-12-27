import Phaser from 'phaser';
import { SCENES } from '../core/constants.js';
import { music } from '../audio/music.js';
import { registerScene, showMenu } from '../uiBridge.js';
export class MenuScene extends Phaser.Scene {
  constructor() { super(SCENES.MENU); }
  create() { music.setMode('off'); registerScene(this); showMenu(this); }
}
