import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guardianSummary, revealCount, REVEAL_TIMES, FINALE_END } from '../src/finale/guardianSummary.js';
import { CHAPTER_IDS } from '../src/systems/campaign.js';
import { LEVELS } from '../src/levels/index.js';
import { COLOUR_ORDER } from '../src/core/colours.js';

test('full campaign summary derives 4 chapters, 100 harmony and 23 puzzles', () => {
  const s = guardianSummary(CHAPTER_IDS, LEVELS);
  assert.equal(s.chapters, 4);
  assert.equal(s.harmony, 100);
  assert.equal(s.puzzles, 23);
  assert.deepEqual(s.mastered, COLOUR_ORDER);
  assert.equal(s.title, 'Guardian of Harmony');
});

test('partial campaign statistics use only completed chapters', () => {
  const s = guardianSummary(CHAPTER_IDS.slice(0, 2), LEVELS);
  assert.equal(s.chapters, 2);
  assert.equal(s.harmony, 50);
  assert.equal(s.puzzles, LEVELS[0].puzzles.length + LEVELS[1].puzzles.length);
  assert.notEqual(s.title, 'Guardian of Harmony');
});

test('invalid and duplicate progress cannot inflate the summary', () => {
  const s = guardianSummary([CHAPTER_IDS[0], CHAPTER_IDS[0], CHAPTER_IDS[3]], LEVELS);
  assert.equal(s.chapters, 1);
  assert.equal(s.harmony, 25);
  assert.equal(s.puzzles, LEVELS[0].puzzles.length);
});

test('empty campaign has no fabricated mastery or puzzle count', () => {
  const s = guardianSummary([], LEVELS);
  assert.equal(s.puzzles, 0);
  assert.equal(s.harmony, 0);
  assert.deepEqual(s.mastered, []);
});

test('six colours reveal in order and the finale has a finite end', () => {
  assert.equal(revealCount(0), 0);
  REVEAL_TIMES.forEach((time, i) => {
    assert.equal(revealCount(time - 0.001), i);
    assert.equal(revealCount(time), i + 1);
  });
  assert.equal(revealCount(FINALE_END), 6);
  assert.ok(FINALE_END > REVEAL_TIMES.at(-1));
});

test('summary does not mutate the saved campaign list', () => {
  const saved = Object.freeze([...CHAPTER_IDS]);
  guardianSummary(saved, LEVELS);
  assert.deepEqual(saved, CHAPTER_IDS);
});
