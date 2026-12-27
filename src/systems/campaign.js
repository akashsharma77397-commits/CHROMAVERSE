import { CHAPTERS } from '../core/chapters.js';
import { RestorationSystem } from './RestorationSystem.js';

/**
 * Sequential chapter rules. `completed` is always the first N chapter ids in order.
 * No Phaser dependency.
 */
export const CHAPTER_IDS = Object.freeze(CHAPTERS.map((chapter) => chapter.id));

export function isUnlocked(completed, id) {
  const index = CHAPTER_IDS.indexOf(id);
  return index >= 0 && index <= completed.length;
}

/** Replays and out-of-order calls leave the list unchanged. */
export function completeChapter(completed, id) {
  return id === CHAPTER_IDS[completed.length] ? [...completed, id] : completed;
}

/** The chapter to continue with, or null when the campaign is finished. */
export const continueId = (completed) => CHAPTER_IDS[completed.length] ?? null;

/** The chapter after `id`, or null after the last one. */
export const nextChapterId = (id) => CHAPTER_IDS[CHAPTER_IDS.indexOf(id) + 1] ?? null;

/** A RestorationSystem that already includes every completed chapter. */
export function createWorld(completed) {
  const world = new RestorationSystem();
  completed.forEach((id) => world.restoreRegion(id));
  return world;
}
