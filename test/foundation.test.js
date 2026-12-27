import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createJumpState, stepJump } from '../src/entities/jumpLogic.js';
import { LEVELS } from '../src/levels/index.js';

const frame = 16;

test('jumps when pressed on the ground', () => {
  assert.equal(stepJump(createJumpState(), { grounded: true, pressed: true, delta: frame }).jump, true);
});

test('coyote time allows a late jump, but not a very late one', () => {
  const onLedge = stepJump(createJumpState(), { grounded: true, pressed: false, delta: frame });
  assert.equal(stepJump(onLedge, { grounded: false, pressed: true, delta: 50 }).jump, true);
  assert.equal(stepJump(onLedge, { grounded: false, pressed: true, delta: 150 }).jump, false);
});

test('an early press is buffered until landing', () => {
  const early = stepJump(createJumpState(), { grounded: false, pressed: true, delta: frame });
  assert.equal(stepJump(early, { grounded: true, pressed: false, delta: 50 }).jump, true);
});

test('no double jump in mid-air', () => {
  const first = stepJump(createJumpState(), { grounded: true, pressed: true, delta: frame });
  assert.equal(stepJump(first, { grounded: false, pressed: true, delta: frame }).jump, false);
});

test('every level has ground under its spawn and goal', () => {
  for (const level of LEVELS) {
    for (const point of [level.spawn, level.goal]) {
      const supported = level.platforms.some(
        (p) => point.x >= p.x && point.x <= p.x + p.w && p.y >= point.y
      );
      assert.ok(supported, `${level.id}: nothing under x=${point.x}`);
    }
  }
});
