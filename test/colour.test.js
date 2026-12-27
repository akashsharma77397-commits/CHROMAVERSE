import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ColourSystem } from '../src/systems/ColourSystem.js';
import { createColourControls } from '../src/systems/colourControls.js';
import { COLOUR_ORDER, PRIMARIES, SECONDARIES } from '../src/core/colours.js';
import { LEVELS } from '../src/levels/index.js';

const withPrimaries = () => {
  const colours = new ColourSystem();
  PRIMARIES.forEach((c) => colours.unlock(c));
  return colours;
};

test('unlocks a colour once and ignores duplicates and unknown names', () => {
  let changes = 0;
  const colours = new ColourSystem(() => changes++);
  assert.equal(colours.unlock('red'), true);
  assert.equal(colours.unlock('red'), false);
  assert.equal(colours.unlock('pink'), false);
  assert.deepEqual(colours.getUnlockedColours(), ['red']);
  assert.equal(changes, 1);
});

test('selects only unlocked colours', () => {
  const colours = new ColourSystem();
  assert.equal(colours.select('blue'), false);
  assert.equal(colours.getSelected(), null);
  colours.unlock('blue');
  assert.equal(colours.select('blue'), true);
  assert.equal(colours.select('red'), false);
  assert.equal(colours.getSelected(), 'blue');
});

test('fuses every recipe in either order', () => {
  const cases = [['red', 'yellow', 'orange'], ['red', 'blue', 'purple'], ['blue', 'yellow', 'green']];
  for (const [a, b, result] of cases) {
    for (const [first, second] of [[a, b], [b, a]]) {
      const colours = withPrimaries();
      assert.equal(colours.mix(first, second), result);
      assert.equal(colours.isUnlocked(result), true);
    }
  }
});

test('rejects invalid fusions without changing the inventory', () => {
  const colours = withPrimaries();
  colours.mix('red', 'blue');
  const before = colours.getUnlockedColours();
  for (const [a, b] of [['red', 'red'], ['purple', 'yellow'], ['red', 'pink'], ['red', undefined]]) {
    assert.equal(colours.mix(a, b), null);
  }
  assert.deepEqual(colours.getUnlockedColours(), before);

  const onlyRed = new ColourSystem();
  onlyRed.unlock('red');
  assert.equal(onlyRed.mix('red', 'blue'), null);
});

test('reset clears the inventory and selection', () => {
  const colours = withPrimaries();
  colours.select('red');
  colours.reset();
  assert.deepEqual(colours.getUnlockedColours(), []);
  assert.equal(colours.getSelected(), null);
});

test('controls: F then two numbers fuses and selects the result', () => {
  const colours = withPrimaries();
  const controls = createColourControls(colours);
  controls.toggleFusion();
  controls.pressNumber(1);
  assert.equal(controls.pressNumber(1), 'Pick two different colours');
  assert.equal(controls.pressNumber(2), 'Red + Blue = Purple');
  assert.equal(colours.getSelected(), 'purple');
  assert.equal(controls.isFusing(), false);
});

test('controls: fusion needs two primaries and can be cancelled', () => {
  const colours = new ColourSystem();
  const controls = createColourControls(colours);
  colours.unlock('red');
  controls.toggleFusion();
  assert.equal(controls.isFusing(), false);
  colours.unlock('blue');
  controls.toggleFusion();
  controls.toggleFusion();
  assert.equal(controls.isFusing(), false);
});

test('each level offers all three primaries, and no secondary orbs', () => {
  for (const level of LEVELS) {
    assert.deepEqual(level.orbs.map((o) => o.colour).sort(), [...PRIMARIES].sort());
    assert.equal(level.orbs.some((o) => SECONDARIES.includes(o.colour)), false);
    assert.equal(COLOUR_ORDER.length, 6);
  }
});
