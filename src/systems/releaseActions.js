import { CHAPTER_IDS } from './campaign.js';

export const canRestartFrom = screen => ['hud', 'pause', 'chapter-complete'].includes(screen);

// Starting a playthrough leaves the campaign save intact. Erasing progress
// remains a separate, confirmed action in Settings.
export function playAgain(startChapter) {
  startChapter(CHAPTER_IDS[0]);
}
