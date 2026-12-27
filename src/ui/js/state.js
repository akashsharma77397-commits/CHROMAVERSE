/**
 * CHROMAVERSE — Framework-Agnostic UI State Store
 *
 * Ownership split:
 * - Persisted in localStorage: UI preferences (settings) & display keybindings ONLY.
 * - Driven by the game engine / ColourSystem: chapterIndex, harmony, currentColour,
 *   unlockedColours, customObjective, hasSavedRun. Zero simulated progress.
 */

import { CHAPTERS, DEFAULT_KEYBINDINGS, DEFAULT_SETTINGS } from './config.js';

const STORAGE_KEY = 'chromaverse.ui.prefs.v1';

function createInitialState() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    activeScreen: 'loading',
    previousScreen: 'menu',
    chapterIndex: 0,      // 0..3 -> Chapters 1..4 (pushed by game scene)
    customObjective: null,
    harmony: 0,           // 0..100 (real game progress only; never simulated by UI)
    worldMood: 'grey',    // 'grey' | 'restoring' | 'restored' (backdrop contrast state)
    currentColour: null,  // Active colour ID from ColourSystem, or null if none collected
    unlockedColours: [],  // Unlocked colour IDs from ColourSystem
    fusionA: 'red',
    fusionB: 'blue',
    lastFused: null,
    hasSavedRun: false,   // Set by game save state via updateHUD({ hasSavedRun })
    loadingProgress: 0,
    loadingTipIndex: 0,
    prototypeBarCollapsed: false,
    settings: {
      ...DEFAULT_SETTINGS,
      reducedMotion: prefersReduced,
    },
    keybindings: DEFAULT_KEYBINDINGS.map((k) => ({ ...k })),
  };
}

class UIStore {
  constructor() {
    this.listeners = new Set();
    this.state = this.load();
  }

  load() {
    const base = createInitialState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      return {
        ...base,
        settings: {
          ...base.settings,
          ...(saved.settings || {}),
        },
        keybindings:
          Array.isArray(saved.keybindings) && saved.keybindings.length === DEFAULT_KEYBINDINGS.length
            ? saved.keybindings
            : base.keybindings,
      };
    } catch {
      return base;
    }
  }

  persistPreferences() {
    try {
      const payload = {
        settings: this.state.settings,
        keybindings: this.state.keybindings,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  get() {
    return this.state;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(reason = 'update') {
    for (const fn of this.listeners) {
      fn(this.state, reason);
    }
  }

  patch(partial, reason = 'update', savePrefs = false) {
    this.state = { ...this.state, ...partial };
    if (savePrefs) this.persistPreferences();
    this.emit(reason);
  }

  updateSetting(key, value) {
    this.state = {
      ...this.state,
      settings: { ...this.state.settings, [key]: value },
    };
    this.persistPreferences();
    this.emit('settings');
  }

  updateKeybinding(id, newKeyLabel) {
    this.state = {
      ...this.state,
      keybindings: this.state.keybindings.map((kb) =>
        kb.id === id ? { ...kb, keys: newKeyLabel } : kb
      ),
    };
    this.persistPreferences();
    this.emit('controls');
  }

  resetControls() {
    this.state = {
      ...this.state,
      keybindings: DEFAULT_KEYBINDINGS.map((k) => ({ ...k })),
    };
    this.persistPreferences();
    this.emit('controls');
  }

  resetProgress() {
    this.state = {
      ...this.state,
      chapterIndex: 0,
      customObjective: null,
      harmony: 0,
      worldMood: 'grey',
      currentColour: null,
      unlockedColours: [],
      hasSavedRun: false,
      lastFused: null,
    };
    this.emit('progress-reset');
  }

  getCurrentChapter() {
    return CHAPTERS[this.state.chapterIndex] || CHAPTERS[0];
  }
}

export const uiStore = new UIStore();
