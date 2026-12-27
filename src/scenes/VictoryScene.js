import { finale } from '../finale/FinaleDirector.js';
import { uiStore } from '../ui/js/state.js';
import Phaser from 'phaser';
import { SCENES } from '../core/constants.js';
import { music } from '../audio/music.js';
import { registerScene, showCompletion } from '../uiBridge.js';
export class VictoryScene extends Phaser.Scene {
  constructor() { super(SCENES.VICTORY); }
  create(data) {
    registerScene(this);
    const completed = this.registry.get('save').load().completed;
    if (completed.length === 4 && data?.harmonyGain > 0) music.setMode('victory');
    showCompletion(this, data);
    if (completed.length === 4) {
      const reduced = uiStore.get().settings.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      finale.start({
        animate: data?.harmonyGain > 0 && !reduced,
        clock: () => music.track === 'victory' ? music.audio?.currentTime ?? null : null
      });
    }
    this.events.once('shutdown', () => { finale.stop(); music.setMode('off'); });
  }
}
