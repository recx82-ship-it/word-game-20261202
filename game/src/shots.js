// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game with a fixed seed, so the frame is what a
// short game really looks like and the same seed always gives the same frame:
// the title screen with its rules, a round in progress with forged words and
// a chain, and the final screen after all three rounds.

import { EVENT_GAME_END, EVENT_ROUND_END, advanceRound, createWorld, forgeSelected, roundPairsLeft, startGame } from './world.js';

/** Forge the first still-unfound pair in the rack, `count` times at most,
 *  preferring pairs that share a word with the forge just before them, so
 *  the play scene shows a chain growing. */
function forgeSomePairs(world, count) {
  for (let n = 0; n < count; n += 1) {
    const left = roundPairsLeft(world);
    if (left.length === 0) break;
    const chained = left.find(
      ([a, b]) => world.lastForgeWords.includes(a) || world.lastForgeWords.includes(b),
    );
    const [a, b] = chained ?? left[0];
    world.selected = [a, b];
    const result = forgeSelected(world);
    if (result & (EVENT_ROUND_END | EVENT_GAME_END)) break;
  }
}

/** Play every round to its end by forging each pair the rack hides. */
function playToTheEnd(world) {
  for (;;) {
    const left = roundPairsLeft(world);
    if (left.length === 0 || world.attemptsLeft === 0) {
      if (world.round >= 3) {
        world.screen = 'final';
        return;
      }
      advanceRound(world);
      continue;
    }
    const [a, b] = left[0];
    world.selected = [a, b];
    const result = forgeSelected(world);
    if (result & EVENT_GAME_END) {
      world.screen = 'final';
      return;
    }
    if (result & EVENT_ROUND_END) {
      advanceRound(world);
    }
  }
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the world, ready for the renderer.
 */
export function stageShot(name, world) {
  const fresh = createWorld(world.seed);
  if (name === 'play') {
    startGame(fresh);
    forgeSomePairs(fresh, 5);
    return fresh;
  }
  if (name === 'end') {
    startGame(fresh);
    playToTheEnd(fresh);
    return fresh;
  }
  return fresh;
}
