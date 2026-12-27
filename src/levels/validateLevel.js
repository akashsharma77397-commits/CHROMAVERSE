import { PHYSICS, PLAYER } from '../core/constants.js';
import { PUZZLE_TYPES } from '../core/puzzleTypes.js';

const speedUp = -PLAYER.JUMP_VELOCITY;
export const JUMP_HEIGHT = speedUp ** 2 / (2 * PHYSICS.GRAVITY);
/** Widest level-ground gap, with coyote time and the player's body width. */
export const JUMP_REACH =
  PLAYER.SPEED * ((2 * speedUp) / PHYSICS.GRAVITY + PLAYER.COYOTE_MS / 1000) + 24;

const PARTS = {
  red: ['red'], blue: ['blue'], yellow: ['yellow'],
  purple: ['red', 'blue'], green: ['blue', 'yellow'], orange: ['red', 'yellow']
};

/** Returns a list of problems that could make a level unfair or unfinishable. */
export function validateLevel(level) {
  const errors = [];
  const check = (ok, message) => ok || errors.push(message);
  const onGround = ({ x, y }) =>
    level.platforms.some((p) => p.y === y && x >= p.x && x <= p.x + p.w);

  check(onGround(level.goal), 'goal is not on solid ground');
  check(
    level.platforms.some((p) => level.spawn.x >= p.x && level.spawn.x <= p.x + p.w && p.y > level.spawn.y),
    'nothing under the spawn point'
  );

  const ids = new Set();
  let previousX = level.spawn.x;
  for (const puzzle of level.puzzles) {
    const { id, type, x, y, blocks, ledge } = puzzle;
    check(!ids.has(id), `${id}: duplicate id`);
    ids.add(id);
    if (!PUZZLE_TYPES[type]) {
      errors.push(`${id}: unknown type`);
      continue;
    }
    check(onGround(puzzle), `${id}: station is not on solid ground`);
    check(x - previousX > 130, `${id}: too close to the previous station or out of order`);
    check(x < level.goal.x, `${id}: beyond the shrine`);
    previousX = x;

    for (const primary of PARTS[PUZZLE_TYPES[type].colour]) {
      const orb = level.orbs.find((o) => o.colour === primary);
      check(orb && orb.x < x, `${id}: ${primary} is not collectable in time`);
    }

    if (type === 'barrier' || type === 'switch') {
      check(y - blocks[0].y > JUMP_HEIGHT * 2, `${id}: wall can be jumped`);
    } else if (type === 'platforms') {
      const tops = [y, ...blocks.map((b) => b.y), ledge];
      check(y - ledge > JUMP_HEIGHT * 1.5, `${id}: ledge reachable without steps`);
      check(
        tops.slice(1).every((top, i) => tops[i] - top < JUMP_HEIGHT - 20),
        `${id}: a step is too high`
      );
    } else {
      check(blocks[0].w > JUMP_REACH + 60, `${id}: gap can be jumped`);
    }
  }
  return errors;
}
