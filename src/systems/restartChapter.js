import { SCENES } from '../core/constants.js';

/** Restart the running chapter, or launch it from the completion scene. */
export function restartChapter(scene, summary) {
  if (scene.sys.settings.key === SCENES.GAME) {
    scene.scene.restart({ levelId: scene.level.id, falls: 0 });
  } else if (scene.sys.settings.key === SCENES.VICTORY && summary) {
    scene.scene.start(SCENES.GAME, { levelId: summary.levelId });
  }
}
