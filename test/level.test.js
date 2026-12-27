import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PuzzleSystem } from '../src/systems/PuzzleSystem.js';
import { RestorationSystem } from '../src/systems/RestorationSystem.js';

test('puzzle system: needs the right colour and solves only once', () => {
  const puzzles = new PuzzleSystem();
  assert.equal(puzzles.registerPuzzle({ id: 'a', type: 'barrier' }), true);
  assert.equal(puzzles.registerPuzzle({ id: 'a', type: 'water' }), false);
  assert.equal(puzzles.registerPuzzle({ id: 'b', type: 'nonsense' }), false);
  assert.equal(puzzles.tryActivate('a', null).reason, 'wrong-colour');
  assert.equal(puzzles.tryActivate('a', 'blue').reason, 'wrong-colour');
  assert.equal(puzzles.tryActivate('zzz', 'red').reason, 'unknown');
  assert.equal(puzzles.tryActivate('a', 'red').ok, true);
  assert.equal(puzzles.tryActivate('a', 'red').reason, 'already');
  assert.equal(puzzles.isSolved('a'), true);
  assert.deepEqual(puzzles.getProgress(), { solved: 1, total: 1 });
});

test('harmony: puzzles give part of a chapter, the shrine completes it', () => {
  const world = new RestorationSystem();
  world.setRegionProgress('silent-village', 6, 6);
  assert.equal(world.getHarmony(), 20);
  assert.equal(world.restoreRegion('silent-village'), true);
  assert.equal(world.restoreRegion('silent-village'), false);
  assert.equal(world.getHarmony(), 25);
  const expected = [50, 75, 100];
  ['forgotten-river', 'temple-of-light', 'festival-of-harmony'].forEach((id, i) => {
    world.restoreRegion(id);
    assert.equal(world.getHarmony(), expected[i]);
  });
  assert.equal(world.isWorldRestored(), true);
});

