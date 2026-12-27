import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseRangPose, RANG_POSES } from '../src/entities/RangAnimation.js';
import { TutorialTracker, interactionHint, lockedColourHint } from '../src/systems/TutorialTracker.js';
import { COLOUR_ORDER } from '../src/core/colours.js';

test('pose selection distinguishes ascent, descent, landing, running and idle', () => {
  assert.equal(chooseRangPose(false, -10, 0, 0), 'rise');
  assert.equal(chooseRangPose(false, 20, 1, 0), 'fall');
  assert.equal(chooseRangPose(true, 0, 1, 100), 'land');
  assert.equal(chooseRangPose(true, 0, -1, 0), 'run');
  assert.equal(chooseRangPose(true, 0, 0, 0), 'idle');
  for (const pose of ['rise', 'fall', 'land']) assert.ok(RANG_POSES.includes(pose));
});

test('tutorials advance on understood actions and disappear after completion', () => {
  const t = new TutorialTracker();
  assert.match(t.hint(), /Move/);
  t.mark('jump');
  assert.match(t.hint(), /Move/);
  t.mark('move');
  assert.match(t.hint(), /orb/);
  for (const action of ['collect', 'solve', 'fuse']) t.mark(action);
  assert.equal(t.hint(), '');
});

test('interaction hints distinguish hidden, equipped, selectable and fusion cases', () => {
  assert.match(interactionHint('yellow', 'red', ['red'], true), /Hidden/);
  assert.match(interactionHint('red', 'red', ['red']), /E.*Activate Red/);
  assert.match(interactionHint('blue', 'red', ['red', 'blue']), /Press 2/);
  assert.match(interactionHint('purple', 'red', ['red', 'blue']), /F: Blue \+ Red/);
});

test('every locked colour explains its unlock requirement', () => {
  for (const colour of COLOUR_ORDER) assert.match(lockedColourHint(colour), /Find|requires/);
  assert.match(lockedColourHint('green'), /Blue \+ Yellow/);
});

import { readFileSync } from 'node:fs';
test('HUD contains the live counter and tutorial targets', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const id of ['hud-mechanisms', 'hud-tutorial']) assert.equal(html.split('id="' + id + '"').length - 1, 1);
});

import { COLOUR_MARKS, markSvg } from '../src/core/colourMarks.js';
import { abilityOffset } from '../src/feedback/abilityPatterns.js';
test('every ability has a distinct accessible mark and finite feedback trajectory', () => {
  assert.equal(new Set(Object.values(COLOUR_MARKS)).size, 6);
  for (const colour of COLOUR_ORDER) {
    assert.match(markSvg(colour), /<svg/);
    const point = abilityOffset(colour, 2, 8);
    assert.ok(Number.isFinite(point.x) && Number.isFinite(point.y));
  }
});
