export const GAME = Object.freeze({
  WIDTH: 960,
  HEIGHT: 540,
  BACKGROUND: '#2b2b33'
});

export const PHYSICS = Object.freeze({ GRAVITY: 1400 });

export const PLAYER = Object.freeze({
  SPEED: 240,
  JUMP_VELOCITY: -560, // about 112 px of jump height
  JUMP_CUT: 0.5, // releasing jump early shortens the jump
  COYOTE_MS: 100, // grace period after walking off a ledge
  BUFFER_MS: 120, // a jump pressed just before landing still counts
  MAX_FALL: 900
});

export const SCENES = Object.freeze({
  BOOT: 'BootScene',
  MENU: 'MenuScene',
  GAME: 'GameScene',
  HUD: 'HUDScene',
  VICTORY: 'VictoryScene'
});

export const TEXTURES = Object.freeze({
  PLAYER: 'player',
  GATE: 'gate',
  ORB: 'orb',
  PARTICLE: 'particle'
});

/** Texture of Rang wearing a colour; no colour gives the plain texture. */
export const playerTexture = (colour) =>
  colour ? `${TEXTURES.PLAYER}-${colour}` : TEXTURES.PLAYER;

export const PALETTE = Object.freeze({
  STONE: 0x55555f,
  STONE_EDGE: 0x8b8b96,
  HILL: 0x34343d,
  SKIN: 0xe8d3c0,
  CLOTH: 0xf4f4f4,
  SASH: 0xff4f81,
  GATE: 0xffc43d
});

export const TEXT_STYLE = Object.freeze({
  fontFamily: 'system-ui, sans-serif',
  color: '#f4f4f4',
  fontSize: '18px'
});
