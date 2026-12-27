import { guardianSummary } from './finale/guardianSummary.js';
import { finale } from './finale/FinaleDirector.js';
import { music } from './audio/music.js';
import { story } from './story/StoryDirector.js';
import { STORY, ENDING } from './story/storyData.js';
import { ChromaverseUIController } from './ui/js/ui.js';
import { uiStore } from './ui/js/state.js';
import { CHAPTER_IDS, completeChapter, continueId, isUnlocked, nextChapterId, createWorld } from './systems/campaign.js';
import { LEVELS } from './levels/index.js';
import { SCENES } from './core/constants.js';
import { input } from './input.js';
import { restartChapter } from './systems/restartChapter.js';
import { canRestartFrom, playAgain } from './systems/releaseActions.js';

let controller;
let current;
let picking = false;
let pickerOpener;
let summary = null;
const el = id => document.getElementById(id);
export function registerScene(scene) { current = scene; input.clear(); }
export function enterGame() { screen('hud'); }
export function setTutorialHint(message) {
  const node = el('hud-tutorial');
  if (node) { node.textContent = message; node.hidden = !message || !uiStore.get().settings.showHints; }
}
export function notify(message) { controller?.showToast(message); }
function screen(id) { controller.goToScreen(id); }
function start(id) {
  const completed = current.registry.get('save').load().completed;
  if (!isUnlocked(completed, id)) return;
  current.scene.start(SCENES.GAME, { levelId: id });
}
function menu() { current.scene.start(SCENES.MENU); }
export function showMenu(scene) {
  const save = scene.registry.get('save');
  const completed = save.load().completed;
  controller.connectColourSystem(null);
  uiStore.patch({ chapterIndex: Math.min(completed.length, 3), harmony: createWorld(completed).getHarmony(),
    currentColour: null, unlockedColours: [], hasSavedRun: completed.length > 0, customObjective: null }, 'campaign');
  screen('menu');
  if (save.damaged) notify('The saved game was unreadable and has been ignored');
}
export function syncGame(scene) {
  if (!scene.level || !scene.restoration) return;
  const index = CHAPTER_IDS.indexOf(scene.level.id);
  const colours = scene.colours;
  if (colours && controller.colourSystem !== colours) controller.connectColourSystem(colours);
  uiStore.patch({ chapterIndex: index, harmony: scene.restoration.getHarmony(),
    currentColour: colours?.getSelected() ?? null, unlockedColours: colours?.getUnlockedColours() ?? [],
    customObjective: 'Restore every mechanism and reach the shrine',
    hasSavedRun: scene.completed.length > 0 }, 'game');
  const progress = scene.puzzles?.getProgress();
  if (progress) el('hud-mechanisms').textContent = 'Mechanisms ' + progress.solved + ' / ' + progress.total;
  el('hud-chapter-name').textContent = scene.level.name;
  el('pause-title').textContent = scene.level.name;
}
export function showCompletion(scene, data) {
  const index = CHAPTER_IDS.indexOf(data.levelId);
  const completed = scene.registry.get('save').load().completed;
  summary = { ...data, index };
  el('complete-story').textContent = STORY[data.levelId]?.restored ?? '';
  el('victory-story').textContent = ENDING;
  uiStore.patch({ chapterIndex: index, harmony: createWorld(completed).getHarmony(),
    currentColour: null, unlockedColours: data.unlocked ?? [], hasSavedRun: true, summary,
    guardianSummary: guardianSummary(completed, LEVELS) }, 'completion');
  screen(nextChapterId(data.levelId) ? 'chapter-complete' : 'victory');
}
function closePicker() {
  picking = false;
  el('chapter-picker').classList.remove('is-active');
  pickerOpener?.focus();
}
function openPicker(event) {
  pickerOpener = event?.currentTarget ?? el('btn-chapters');
  finale.finish();
  const completed = current.registry.get('save').load().completed;
  const list = el('chapter-list');
  list.replaceChildren();
  LEVELS.forEach((level, i) => {
    const button = document.createElement('button');
    button.className = 'cv-btn cv-btn-secondary';
    button.disabled = !isUnlocked(completed, level.id);
    button.textContent = `${i + 1}. ${level.name} · ${completed.includes(level.id) ? 'Restored' : button.disabled ? 'Locked' : 'Available'}`;
    button.onclick = () => { closePicker(); start(level.id); };
    list.append(button);
  });
  picking = true;
  el('chapter-picker').classList.add('is-active');
  list.querySelector('button:not(:disabled)')?.focus();
}
export function initUI() {
  controller = new ChromaverseUIController();
  controller.configure({ handleShortcuts: false, autoStartLoading: false });
  controller.init();
  // Modal screens suspend the real scene, including physics, tweens and timers.
  const go = controller.goToScreen.bind(controller);
  controller.goToScreen = (id, options) => {
    if (uiStore.get().activeScreen !== id) input.clear();
    if (current?.sys.settings.key === SCENES.GAME) {
      if (id !== 'hud') story.dismiss();
      music.setPaused(['pause', 'fusion', 'settings'].includes(id));
      const previous = uiStore.get().activeScreen;
      if (previous === 'hud' && ['pause', 'fusion', 'settings'].includes(id)) current.scene.pause();
      if (id === 'hud' && previous !== 'hud' && current.scene.isPaused()) current.scene.resume();
    }
    go(id, options);
    if (id === 'chapter-complete' && summary) renderSummary(summary);
  };
  controller.bindHandlers({
    onStartGame: () => start(CHAPTER_IDS[0]),
    onContinueGame: () => {
      const next = continueId(current.registry.get('save').load().completed);
      if (next) start(next);
      else current.scene.start(SCENES.VICTORY, { levelId: CHAPTER_IDS.at(-1) });
    },
    onPause: () => screen('pause'),
    onResume: () => screen('hud'),
    onRestartChapter: () => restartChapter(current, summary),
    onReturnToMenu: menu,
    onNextChapter: () => start(nextChapterId(summary.levelId)),
    onPlayAgain: () => playAgain(start),
    onResetProgress: () => { const ok = reset(); menu(); return ok; }
  });
  function reset() {
    const ok = current.registry.get('save').reset();
    if (!ok) notify('Storage could not be cleared. Progress is reset for this session only.');
    return ok;
  }
  el('btn-chapters').onclick = openPicker;
  el('btn-victory-chapters').onclick = openPicker;
  el('close-chapters').onclick = closePicker;
  input.install(window, () => picking ? 'picker' : uiStore.get().activeScreen, (code, active) => {
    if (active === 'picker') { if (code === 'Escape') { closePicker(); return true; } return false; }
    if (code === 'KeyR' && canRestartFrom(active)) {
      restartChapter(current, summary);
      return true;
    }
    if (active === 'hud') {
      if (code === 'Escape') { screen('pause'); return true; }
      if (code === 'KeyF') { screen('fusion'); return true; }
      if (code === 'KeyE') { current.interact(); return true; }
      if (/^Digit[1-6]$/.test(code)) { controller.selectColourBySlot(Number(code.slice(-1))); return true; }
    }
    if (code === 'Escape') return controller.closeActiveModal();
    if (active === 'menu' && code === 'Enter') {
      const next = continueId(current.registry.get('save').load().completed);
      if (next) start(next); else current.scene.start(SCENES.VICTORY, { levelId: CHAPTER_IDS.at(-1) });
      return true;
    }
    return false;
  });
}
function renderSummary(data) {
  el('complete-title').textContent = LEVELS[data.index].name;
  el('complete-harmony-percent').textContent = `${uiStore.get().harmony}%`;
  el('complete-stat-colours').textContent = String(data.unlocked?.length ?? 0);
  el('complete-stat-mechs').textContent = String(data.solved ?? 0);
  el('complete-stat-time').textContent = data.elapsed == null ? '—' : `${Math.floor(data.elapsed / 60)}:${String(data.elapsed % 60).padStart(2, '0')}`;
}
