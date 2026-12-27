import { CHAPTER_IDS } from './campaign.js';

export const SAVE_KEY = 'chromaverse.save';
const VERSION = 1;

export function isValidSave(data) {
  return (
    data?.version === VERSION &&
    Array.isArray(data.completed) &&
    data.completed.length <= CHAPTER_IDS.length &&
    data.completed.every((id, index) => id === CHAPTER_IDS[index])
  );
}

/**
 * Campaign progress in localStorage. Storage can be missing, blocked or full,
 * so the latest progress is also kept in memory for the current session.
 */
export class SaveSystem {
  /** @param {() => Storage} getStorage a function, because reading `localStorage` itself can throw. */
  constructor(getStorage = () => globalThis.localStorage) {
    this.getStorage = getStorage;
    this.memory = null;
    this.damaged = false;
  }

  /** @returns {{completed: string[]}} empty progress when there is no usable save. */
  load() {
    if (this.memory) return { completed: [...this.memory] };
    this.damaged = false;
    try {
      const raw = this.getStorage().getItem(SAVE_KEY);
      if (raw !== null) {
        const data = JSON.parse(raw);
        if (isValidSave(data)) return { completed: [...data.completed] };
        this.damaged = true;
      }
    } catch (error) {
      this.damaged = error instanceof SyntaxError;
    }
    return { completed: [] };
  }

  /** @returns {boolean} true if the progress was written to storage. */
  save({ completed }) {
    const data = { version: VERSION, completed };
    if (!isValidSave(data)) return false;
    this.damaged = false;
    try {
      this.getStorage().setItem(SAVE_KEY, JSON.stringify(data));
      this.memory = null;
      return true;
    } catch {
      this.memory = [...completed];
      return false;
    }
  }

  /** Clear the session even when storage removal is blocked. */
  reset() {
    this.memory = [];
    this.damaged = false;
    try {
      this.getStorage().removeItem(SAVE_KEY);
      return true;
    } catch {
      return false;
    }
  }
}
