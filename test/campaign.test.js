import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from '../src/core/chapters.js';
import { PUZZLE_TYPES } from '../src/core/puzzleTypes.js';
import { LEVELS } from '../src/levels/index.js';
import { validateLevel } from '../src/levels/validateLevel.js';
import { CHAPTER_IDS, completeChapter, continueId, createWorld, isUnlocked, nextChapterId } from '../src/systems/campaign.js';
import { isValidSave, SAVE_KEY, SaveSystem } from '../src/systems/SaveSystem.js';

function fakeStorage(initial) {
  const data = new Map(initial === undefined ? [] : [[SAVE_KEY, initial]]);
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k)
  };
}

test('chapters unlock in order only', () => {
  assert.equal(isUnlocked([], CHAPTER_IDS[0]), true);
  assert.equal(isUnlocked([], CHAPTER_IDS[1]), false);
  assert.equal(isUnlocked([], 'nowhere'), false);
  assert.deepEqual(completeChapter([], CHAPTER_IDS[2]), []);
  const one = completeChapter([], CHAPTER_IDS[0]);
  assert.equal(isUnlocked(one, CHAPTER_IDS[1]), true);
  assert.deepEqual(completeChapter(one, CHAPTER_IDS[0]), one, 'replay changes nothing');
  assert.equal(continueId(one), CHAPTER_IDS[1]);
  assert.equal(continueId(CHAPTER_IDS), null);
  assert.equal(nextChapterId(CHAPTER_IDS[3]), null);
});

test('campaign harmony goes 25, 50, 75, 100 and includes earlier chapters', () => {
  let completed = [];
  for (const [i, id] of CHAPTER_IDS.entries()) {
    const world = createWorld(completed);
    world.setRegionProgress(id, 1, 5);
    assert.equal(world.getHarmony(), i * 25 + 4);
    completed = completeChapter(completed, id);
    assert.equal(createWorld(completed).getHarmony(), (i + 1) * 25);
  }
  assert.equal(createWorld(completed).isWorldRestored(), true);
});

test('save then load returns the same progress', () => {
  const storage = fakeStorage();
  assert.equal(new SaveSystem(() => storage).save({ completed: CHAPTER_IDS.slice(0, 2) }), true);
  assert.deepEqual(new SaveSystem(() => storage).load().completed, CHAPTER_IDS.slice(0, 2));
});

test('damaged or tampered saves are ignored', () => {
  const bad = [
    'not json', '{}', 'null', '{"version":2,"completed":[]}',
    '{"version":1,"completed":"all"}', '{"version":1,"completed":["temple-of-light"]}',
    JSON.stringify({ version: 1, completed: [...CHAPTER_IDS, 'extra'] })
  ];
  for (const raw of bad) {
    const save = new SaveSystem(() => fakeStorage(raw));
    assert.deepEqual(save.load().completed, [], raw);
    assert.equal(save.damaged, true, raw);
  }
  assert.equal(isValidSave(undefined), false);
  assert.equal(new SaveSystem(() => fakeStorage()).save({ completed: ['x'] }), false);
});

test('reset erases progress', () => {
  const storage = fakeStorage();
  const save = new SaveSystem(() => storage);
  save.save({ completed: CHAPTER_IDS });
  save.reset();
  assert.deepEqual(save.load().completed, []);
  assert.equal(storage.getItem(SAVE_KEY), null);
});

test('blocked storage still keeps progress for the session', () => {
  const save = new SaveSystem(() => { throw new Error('blocked'); });
  assert.deepEqual(save.load().completed, []);
  assert.equal(save.save({ completed: [CHAPTER_IDS[0]] }), false);
  assert.deepEqual(save.load().completed, [CHAPTER_IDS[0]]);
  save.reset();
  assert.deepEqual(save.load().completed, []);
});

test('there is one level per chapter, in order, with its own layout', () => {
  assert.deepEqual(LEVELS.map((l) => l.id), CHAPTERS.map((c) => c.id));
  assert.equal(new Set(LEVELS.map((l) => l.puzzles.map((p) => p.type).join())).size, 4);
});

test('every level passes validation', () => {
  for (const level of LEVELS) assert.deepEqual(validateLevel(level), [], level.id);
});

test('validation catches broken levels', () => {
  const broken = structuredClone(LEVELS[0]);
  broken.orbs = broken.orbs.filter((o) => o.colour !== 'red');
  broken.puzzles[0].blocks[0].y = 420; // wall now jumpable
  broken.puzzles[1].blocks[0].w = 100; // gap now jumpable
  const errors = validateLevel(broken).join('; ');
  assert.match(errors, /red is not collectable/);
  assert.match(errors, /wall can be jumped/);
  assert.match(errors, /gap can be jumped/);
});

test('chapters 1 and 4 use all six abilities', () => {
  for (const level of [LEVELS[0], LEVELS[3]]) {
    assert.deepEqual(level.puzzles.map((p) => p.type).sort(), Object.keys(PUZZLE_TYPES).sort());
  }
});
