import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InputRouter } from '../src/input.js';
import { VisualTextures } from '../src/VisualTextures.js';
import { SaveSystem, SAVE_KEY } from '../src/systems/SaveSystem.js';
import { CHAPTER_IDS } from '../src/systems/campaign.js';
import { LEVELS } from '../src/levels/index.js';

test('reset keeps stale storage from reappearing in the current session if removal fails', () => {
  const raw = JSON.stringify({ version: 1, completed: CHAPTER_IDS });
  const save = new SaveSystem(() => ({
    getItem: () => raw,
    removeItem: () => { throw Error('blocked'); }
  }));
  assert.deepEqual(save.load().completed, CHAPTER_IDS);
  assert.equal(save.reset(), false);
  assert.deepEqual(save.load().completed, []);
  assert.deepEqual(save.load().completed, []);
});

test('successful reset removes the persisted save and subsequent saves work', () => {
  const data = new Map();
  const storage = { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k) };
  const save = new SaveSystem(() => storage);
  save.save({ completed: CHAPTER_IDS.slice(0, 2) });
  assert.equal(save.reset(), true);
  assert.equal(storage.getItem(SAVE_KEY), null);
  assert.equal(save.save({ completed: CHAPTER_IDS.slice(0, 1) }), true);
  assert.deepEqual(save.load().completed, CHAPTER_IDS.slice(0, 1));
});

test('unified input consumes jump once and clears held keys on blur', () => {
  const handlers = {};
  const target = { addEventListener: (name, fn) => { handlers[name] = fn; } };
  const input = new InputRouter();
  let screen = 'hud';
  const actions = [];
  input.install(target, () => screen, code => { actions.push(code); return true; });
  const press = code => handlers.keydown({ code, preventDefault() {} });
  press('KeyA'); press('Space');
  assert.equal(input.down('left'), true);
  assert.equal(input.consumeJump(), true);
  assert.equal(input.consumeJump(), false);
  handlers.keyup({ code: 'KeyA' });
  assert.equal(input.down('left'), false);
  handlers.blur();
  assert.equal(input.down('jump'), false);
  screen = 'pause'; press('KeyA'); press('Escape');
  assert.equal(input.down('left'), false);
  assert.deepEqual(actions, ['Escape']);
});

test('Gemini textures preserve the player and entity keys and dimensions', () => {
  const textures = new Map();
  const scene = {
    textures: { exists: key => textures.has(key) },
    make: { graphics: () => new Proxy({}, {
      get: (_, name) => name === 'generateTexture'
        ? (key, w, h) => textures.set(key, [w, h])
        : () => {}
    }) }
  };
  VisualTextures.ensureAll(scene);
  for (const colour of ['base','red','blue','yellow','purple','green','orange']) {
    const key = VisualTextures.getPlayerTextureKey(colour);
    assert.deepEqual(textures.get(key), [32, 44]);
  }
  assert.deepEqual(textures.get('orb'), [24, 24]);
  assert.deepEqual(textures.get('gate'), [72, 96]);
  assert.deepEqual(textures.get('particle'), [8, 8]);
  const count = textures.size;
  VisualTextures.ensureAll(scene);
  assert.equal(textures.size, count);
});

test('all M4 chapters and puzzles remain present', () => {
  assert.equal(LEVELS.length, 4);
  assert.equal(LEVELS.reduce((n, level) => n + level.puzzles.length, 0), 23);
  assert.deepEqual(LEVELS.map(level => level.id), CHAPTER_IDS);
});
