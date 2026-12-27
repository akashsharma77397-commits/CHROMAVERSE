import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canRestartFrom, playAgain } from '../src/systems/releaseActions.js';
import { restartChapter } from '../src/systems/restartChapter.js';
import { CHAPTER_IDS } from '../src/systems/campaign.js';
import { SaveSystem } from '../src/systems/SaveSystem.js';
import { SCENES } from '../src/core/constants.js';

test('restart shortcut is available wherever Restart Chapter is offered', () => {
  for (const screen of ['hud', 'pause', 'chapter-complete']) assert.equal(canRestartFrom(screen), true);
  for (const screen of ['menu', 'settings', 'fusion', 'victory', 'picker']) assert.equal(canRestartFrom(screen), false);
});

test('Play Again starts the first chapter without erasing campaign progress', () => {
  const data = new Map();
  const storage = { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k) };
  const save = new SaveSystem(() => storage);
  save.save({ completed: CHAPTER_IDS });
  let started;
  playAgain(id => { started = id; });
  assert.equal(started, CHAPTER_IDS[0]);
  assert.deepEqual(new SaveSystem(() => storage).load().completed, CHAPTER_IDS);
});

test('completion restart launches the selected chapter with a fresh run', () => {
  const calls = [];
  restartChapter({ sys: { settings: { key: SCENES.VICTORY } },
    scene: { start: (...args) => calls.push(args) } }, { levelId: CHAPTER_IDS[2] });
  assert.deepEqual(calls, [[SCENES.GAME, { levelId: CHAPTER_IDS[2] }]]);
});

test('stale completion data cannot restart a menu scene', () => {
  restartChapter({ sys: { settings: { key: SCENES.MENU } },
    scene: { start: () => assert.fail('unexpected start') } }, { levelId: CHAPTER_IDS[0] });
});
