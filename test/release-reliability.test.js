import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FinaleDirector, MAX_FINALE_SECONDS } from '../src/finale/FinaleDirector.js';
import { ChromaverseUIController } from '../src/ui/js/ui.js';

test('a stalled victory audio clock cannot hold the finale open', () => {
  const director = new FinaleDirector();
  let finished = false;
  director.running = true;
  director.started = performance.now() - (MAX_FINALE_SECONDS + 1) * 1000;
  director.clock = () => 0.5;
  director.finish = () => { finished = true; };
  director.tick();
  assert.equal(finished, true);
});

test('the media clock can finish the finale before the wall timeout', () => {
  const director = new FinaleDirector();
  let finished = false;
  director.running = true;
  director.started = performance.now();
  director.lastTime = 0;
  director.clock = () => 5;
  director.screen = { style: { setProperty() {} }, querySelectorAll: () => [] };
  director.stage = { querySelectorAll: () => [] };
  director.burst = () => {};
  director.finish = () => { finished = true; };
  director.tick();
  assert.equal(finished, true);
});

test('settings sync writes the music volume control once', () => {
  let musicWrites = 0;
  const nodes = new Map();
  const previous = globalThis.document;
  globalThis.document = {
    getElementById(id) {
      if (!nodes.has(id)) {
        const node = { setAttribute() {}, classList: { toggle() {} } };
        if (id === 'opt-music-vol') Object.defineProperty(node, 'value', {
          set(value) { musicWrites++; assert.equal(value, '42'); }
        });
        nodes.set(id, node);
      }
      return nodes.get(id);
    },
    querySelectorAll: () => []
  };
  try {
    ChromaverseUIController.prototype.syncSettings.call({}, {
      settings: { masterVolume: 75, musicVolume: 42, sfxVolume: 80 }
    });
    assert.equal(musicWrites, 1);
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});
