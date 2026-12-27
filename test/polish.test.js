import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InputRouter } from '../src/input.js';
import { CHAPTER_IDS, createWorld } from '../src/systems/campaign.js';
import { restartChapter } from '../src/systems/restartChapter.js';
import { SCENES } from '../src/core/constants.js';

test('completion restart launches the completed game chapter', () => {
  const calls = [];
  const scene = { sys: { settings: { key: SCENES.VICTORY } },
    scene: { start: (...args) => calls.push(args), restart: () => assert.fail('wrong scene') } };
  restartChapter(scene, { levelId: CHAPTER_IDS[1] });
  assert.deepEqual(calls, [[SCENES.GAME, { levelId: CHAPTER_IDS[1] }]]);
});

test('in-game restart clears the fall count', () => {
  const calls = [];
  const scene = { sys: { settings: { key: SCENES.GAME } }, level: { id: CHAPTER_IDS[0] },
    scene: { restart: args => calls.push(args) } };
  restartChapter(scene);
  assert.deepEqual(calls, [{ levelId: CHAPTER_IDS[0], falls: 0 }]);
});

test('replaying a completed chapter gains no additional Harmony', () => {
  const world = createWorld(CHAPTER_IDS.slice(0, 3));
  const before = world.getHarmony();
  world.setRegionProgress(CHAPTER_IDS[1], 3, 5);
  assert.equal(world.restoreRegion(CHAPTER_IDS[1]), false);
  assert.equal(world.getHarmony() - before, 0);
});

test('new chapter Harmony gain reflects the actual restored region', () => {
  const world = createWorld(CHAPTER_IDS.slice(0, 2));
  const before = world.getHarmony();
  world.setRegionProgress(CHAPTER_IDS[2], 6, 6);
  world.restoreRegion(CHAPTER_IDS[2]);
  assert.equal(world.getHarmony() - before, 25);
});

test('held keys do not resume movement after modal input is cleared', () => {
  const handlers = {};
  const router = new InputRouter();
  router.install({ addEventListener: (name, fn) => { handlers[name] = fn; } }, () => 'hud', () => false);
  const event = repeat => ({ code: 'KeyD', repeat, preventDefault() {} });
  handlers.keydown(event(false));
  assert.equal(router.down('right'), true);
  router.clear();
  handlers.keydown(event(true));
  assert.equal(router.down('right'), false);
  handlers.keyup({ code: 'KeyD' });
  handlers.keydown(event(false));
  assert.equal(router.down('right'), true);
});
