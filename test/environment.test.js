import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENVIRONMENT_PALETTES, getEnvironmentPalette } from '../src/assets/EnvironmentPalettes.js';
import { ENVIRONMENT_IDS, EnvironmentLayers, PARALLAX, tileOffset, zoneBounds } from '../src/assets/EnvironmentLayers.js';
import { CHAPTERS } from '../src/core/chapters.js';

test('each chapter has distinct grey and restored palettes', () => {
  assert.deepEqual(ENVIRONMENT_IDS, CHAPTERS.map(c => c.id));
  for (const id of ENVIRONMENT_IDS) {
    const p = getEnvironmentPalette(id);
    assert.equal(p.id, id);
    for (const role of ['skyTop', 'skyBottom', 'far', 'mid', 'accent', 'ground']) {
      assert.ok(Number.isInteger(p.grey[role]) && Number.isInteger(p.color[role]));
      assert.notEqual(p.grey[role], p.color[role]);
    }
  }
  assert.equal(getEnvironmentPalette('unknown'), ENVIRONMENT_PALETTES['silent-village']);
});

test('parallax wraps at texture boundaries, including negative scroll', () => {
  assert.ok(PARALLAX.far < PARALLAX.mid);
  assert.equal(tileOffset(6400, PARALLAX.far), 0);
  assert.equal(tileOffset(-100, PARALLAX.mid), 920);
  assert.equal(tileOffset(250, PARALLAX.mid), 100);
});

test('restoration zones clamp to world bounds', () => {
  assert.deepEqual(zoneBounds(-10, 5000, 4400), [0, 4400]);
  assert.deepEqual(zoneBounds(700, 1260, 4400), [700, 1260]);
});

test('texture generation is idempotent and keeps supplied trim keys', () => {
  const keys = new Set();
  const graphics = new Proxy({}, {
    get(_target, method) {
      if (method === 'generateTexture') return key => { assert.ok(!keys.has(key)); keys.add(key); };
      return () => graphics;
    }
  });
  const scene = { textures: { exists: key => keys.has(key) }, make: { graphics: () => graphics } };
  const first = EnvironmentLayers.ensureChapter(scene, ENVIRONMENT_IDS[0]);
  const count = keys.size;
  assert.deepEqual(EnvironmentLayers.ensureChapter(scene, ENVIRONMENT_IDS[0]), first);
  assert.equal(keys.size, count);
  for (const key of ['fg-rangoli-medallion', 'fg-diya-lamp', 'fg-bunting-strip']) assert.ok(keys.has(key));
  for (const id of ENVIRONMENT_IDS.slice(1)) EnvironmentLayers.ensureChapter(scene, id);
  assert.equal(keys.size, 23);
});

test('missing texture manager is handled', () => {
  assert.equal(EnvironmentLayers.ensureChapter({}, 'silent-village'), null);
});
