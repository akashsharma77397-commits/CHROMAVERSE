import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MusicController, musicLevel } from '../src/audio/MusicController.js';
import { OPENING, STORY, ENDING } from '../src/story/storyData.js';
import { CHAPTER_IDS } from '../src/systems/campaign.js';

function fixture() {
  let time = 0, next = 0, settings = { masterVolume: 100, musicVolume: 100 };
  const frames = new Map(), calls = [];
  const audio = {
    volume: 1, paused: true, src: '', loop: false, preload: '', listeners: {},
    addEventListener(name, fn) { this.listeners[name] = fn; },
    play() { this.paused = false; calls.push(['play', this.src]); return Promise.resolve(); },
    pause() { this.paused = true; calls.push(['pause', this.src]); },
    removeAttribute() { this.src = ''; }, load() {}
  };
  let created = 0;
  const music = new MusicController({
    createAudio: () => { created++; return audio; },
    tracks: { gameplay: 'game.mp3', victory: 'win.mp3' },
    settings: () => settings,
    requestFrame: fn => { const id = ++next; frames.set(id, fn); return id; },
    cancelFrame: id => frames.delete(id), now: () => time
  });
  function advance(ms = 1000) {
    time += ms;
    const pending = [...frames.values()]; frames.clear();
    pending.forEach(fn => fn());
  }
  return { music, audio, calls, advance, settings, created: () => created };
}

test('music waits for a gesture and loops gameplay at low volume', () => {
  const f = fixture();
  f.music.setMode('gameplay');
  assert.equal(f.created(), 0);
  f.music.unlock(); f.advance();
  assert.equal(f.created(), 1);
  assert.equal(f.audio.src, 'game.mp3');
  assert.equal(f.audio.loop, true);
  assert.equal(f.audio.volume, 0.35);
});

test('pause and resume retain the same track and do not create another player', () => {
  const f = fixture();
  f.music.unlock(); f.music.setMode('gameplay'); f.advance();
  f.music.setPaused(true); f.advance();
  assert.equal(f.audio.paused, true);
  f.music.setPaused(false); f.advance();
  assert.equal(f.audio.paused, false);
  assert.equal(f.audio.src, 'game.mp3');
  assert.equal(f.created(), 1);
});

test('switching tracks fades out before starting the one-shot victory track', () => {
  const f = fixture();
  f.music.unlock(); f.music.setMode('gameplay'); f.advance();
  f.music.setMode('off'); f.music.setMode('victory');
  assert.equal(f.audio.src, 'game.mp3');
  f.advance();
  assert.equal(f.audio.src, 'win.mp3');
  assert.equal(f.audio.loop, false);
  f.advance(); f.audio.listeners.ended();
  const count = f.calls.filter(([type]) => type === 'play').length;
  f.music.sync(); f.advance();
  assert.equal(f.calls.filter(([type]) => type === 'play').length, count);
});

test('a restart cancels an obsolete fade without overlapping players', () => {
  const f = fixture();
  f.music.unlock(); f.music.setMode('gameplay'); f.advance();
  f.music.setMode('off'); f.music.setMode('gameplay'); f.advance();
  assert.equal(f.created(), 1);
  assert.equal(f.audio.paused, false);
  assert.equal(f.audio.src, 'game.mp3');
});

test('music mute and volume are independent of effects settings', () => {
  assert.equal(musicLevel({ masterVolume: 100, musicVolume: 50, sfxMuted: true }, 'gameplay'), 0.175);
  assert.equal(musicLevel({ masterVolume: 100, musicVolume: 50, musicMuted: true }, 'gameplay'), 0);
  assert.equal(musicLevel({ masterVolume: 100, musicVolume: 50, muted: true }, 'victory'), 0);
});

test('background tabs suspend music without clearing a gameplay pause', () => {
  const f = fixture();
  f.music.unlock(); f.music.setMode('gameplay'); f.advance();
  f.music.setPaused(true); f.advance();
  f.music.setHidden(true); f.music.setHidden(false); f.advance();
  assert.equal(f.audio.paused, true);
  f.music.setPaused(false); f.advance();
  assert.equal(f.audio.paused, false);
});

test('each chapter has a short introduction and unique restoration message', () => {
  assert.equal(OPENING.length, 3);
  assert.deepEqual(Object.keys(STORY), CHAPTER_IDS);
  assert.equal(new Set(Object.values(STORY).map(s => s.restored)).size, 4);
  for (const story of Object.values(STORY)) assert.ok(story.intro && story.restored);
  assert.match(ENDING, /Rang/);
});

test('music preferences do not require a campaign save change', () => {
  const f = fixture();
  f.music.setMode('gameplay'); f.music.setMode('off'); f.advance();
  assert.equal(f.created(), 0);
});
