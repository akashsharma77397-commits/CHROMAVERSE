import { MusicController } from './MusicController.js';
import { uiStore } from '../ui/js/state.js';
import gameplay from '../assets/audio/Chromaverse-Gameplay.mp3?url';
import victory from '../assets/audio/Chromaverse-Victory.mp3?url';

export const music = new MusicController({
  createAudio: () => new Audio(),
  tracks: { gameplay, victory },
  settings: () => uiStore.get().settings,
  requestFrame: callback => requestAnimationFrame(callback),
  cancelFrame: id => cancelAnimationFrame(id),
  now: () => performance.now()
});

export function installMusic() {
  // Capture the first gesture before the game handles its buttons or keys.
  const unlock = () => music.unlock();
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  document.addEventListener('visibilitychange', () => music.setHidden(document.hidden));
  uiStore.subscribe((_state, reason) => { if (reason === 'settings') music.sync(); });
}
