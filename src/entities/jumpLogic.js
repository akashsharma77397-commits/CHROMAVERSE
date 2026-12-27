import { PLAYER } from '../core/constants.js';

/**
 * Pure jump-timing rules (coyote time and jump buffering), kept free of Phaser
 * so they can be unit tested.
 */
export function createJumpState() {
  return { coyote: 0, buffer: 0 };
}

export function stepJump(state, { grounded, pressed, delta }) {
  const coyote = grounded ? PLAYER.COYOTE_MS : Math.max(0, state.coyote - delta);
  const buffer = pressed ? PLAYER.BUFFER_MS : Math.max(0, state.buffer - delta);
  const jump = coyote > 0 && buffer > 0;
  return { coyote: jump ? 0 : coyote, buffer: jump ? 0 : buffer, jump };
}
