// The game state and its rules: three rounds, a rack of base words each
// round, and forging — pick two words, and when they join into a real
// compound word you score its length. Forges that share a word with the
// forge just before them chain, and each extra link pays a bonus. A forge
// attempt, hit or miss, costs one strike; a round ends when the strikes run
// out or every forgeable pair in the rack has been found.

import {
  ATTEMPTS_PER_ROUND,
  CHAIN_BONUS,
  HINT_COST,
  MIN_PAIRS_PER_ROUND,
  RACK_SIZE,
  ROUNDS,
  SEED,
  TARGETS,
} from './config.js';
import { BASE_WORDS, COMPOUNDS, compoundOf, compoundParts, forgeablePairs } from './words.js';
import { shuffled } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_FINAL = 'final';

export const EVENT_NONE = 0;
export const EVENT_FORGED = 1;
export const EVENT_MISS = 2;
export const EVENT_ROUND_END = 4;
export const EVENT_GAME_END = 8;

/** Words with three or more compound partners: good hubs for a rack, since
 *  several pairs share the hub word and chains are on the table. */
const HUB_WORDS = (() => {
  const partners = new Map();
  for (const [a, b] of COMPOUNDS) {
    partners.set(a, (partners.get(a) ?? 0) + 1);
    partners.set(b, (partners.get(b) ?? 0) + 1);
  }
  return [...partners.entries()].filter(([, count]) => count >= 3).map(([word]) => word);
})();

function buildRack(seed) {
  const rack = [];
  const inRack = new Set();
  const addWord = (word) => {
    if (inRack.has(word) || rack.length >= RACK_SIZE) return false;
    inRack.add(word);
    rack.push(word);
    return true;
  };
  // A hub word and several of its partners first, so the rack has a spine
  // of pairs that share a word and chains are possible.
  for (const hub of shuffled(HUB_WORDS, seed + 7)) {
    const partners = COMPOUNDS.filter(([a, b]) => a === hub || b === hub).map(([a, b]) => (a === hub ? b : a));
    if (partners.length < 3) continue;
    addWord(hub);
    for (const partner of shuffled(partners, seed + 8)) {
      if (rack.length >= 6) break;
      addWord(partner);
    }
    break;
  }
  // Then whole compounds, until the rack holds enough forgeable pairs.
  for (const [a, b] of shuffled(COMPOUNDS, seed + 101)) {
    if (forgeablePairs(rack).length >= MIN_PAIRS_PER_ROUND) break;
    addWord(a);
    addWord(b);
  }
  // Then decoys: words that forge with nothing already on the rack.
  for (const word of shuffled(BASE_WORDS, seed + 202)) {
    if (rack.length >= RACK_SIZE) break;
    if (inRack.has(word)) continue;
    let forges = false;
    for (const other of rack) {
      if (compoundOf(word, other) !== null) {
        forges = true;
        break;
      }
    }
    if (!forges) addWord(word);
  }
  // Still short of pairs (a full rack of whole compounds can land under
  // the mark): swap a word that sits in no pair for one that pairs up.
  while (forgeablePairs(rack).length < MIN_PAIRS_PER_ROUND) {
    const deadAt = rack.findIndex((word) =>
      rack.every((other) => other === word || compoundOf(word, other) === null),
    );
    if (deadAt === -1) break;
    let swapped = false;
    for (const [a, b] of shuffled(COMPOUNDS, seed + 303 + deadAt)) {
      for (const candidate of [a, b]) {
        if (inRack.has(candidate)) continue;
        const trial = rack.slice();
        trial[deadAt] = candidate;
        const pairs = forgeablePairs(trial);
        if (pairs.length > forgeablePairs(rack).length && pairs.some(([x, y]) => x === candidate || y === candidate)) {
          inRack.delete(rack[deadAt]);
          inRack.add(candidate);
          rack[deadAt] = candidate;
          swapped = true;
          break;
        }
      }
      if (swapped) break;
    }
    if (!swapped) break;
  }
  return rack;
}

/** Deal one round's rack: 10 words with at least MIN_PAIRS_PER_ROUND
 *  forgeable pairs. Racks are dealt from the seed, retrying with derived
 *  seeds until one qualifies, so the same seed always deals the same rack. */
export function dealRack(seed) {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const rack = buildRack(seed + attempt * 131);
    if (rack.length === RACK_SIZE && forgeablePairs(rack).length >= MIN_PAIRS_PER_ROUND) {
      return shuffled(rack, seed + attempt * 131 + 404);
    }
  }
  return shuffled(buildRack(seed), seed + 404);
}

export function createWorld(seed = SEED) {
  return {
    seed,
    screen: SCREEN_TITLE,
    round: 1,
    rack: [],
    selected: [],
    forged: [],
    forgedKeys: new Set(),
    lastForgeWords: [],
    chain: 0,
    bestChain: 0,
    roundScore: 0,
    totalScore: 0,
    attemptsLeft: ATTEMPTS_PER_ROUND,
    hintPair: null,
    hintUsed: 0,
    message: '',
    messageKind: '',
    totalForged: 0,
    roundsWon: 0,
  };
}

/** Start (or restart) the game from round 1. */
export function startGame(world) {
  world.round = 1;
  world.totalScore = 0;
  world.totalForged = 0;
  world.bestChain = 0;
  world.roundsWon = 0;
  startRound(world);
  world.screen = SCREEN_PLAY;
  return world;
}

function startRound(world) {
  world.rack = dealRack(world.seed + world.round * 7919);
  world.selected = [];
  world.forged = [];
  world.forgedKeys = new Set();
  world.lastForgeWords = [];
  world.chain = 0;
  world.roundScore = 0;
  world.attemptsLeft = ATTEMPTS_PER_ROUND;
  world.hintPair = null;
  world.hintUsed = 0;
  world.message = `Round ${world.round}: forge compounds to reach ${TARGETS[world.round - 1]} points.`;
  world.messageKind = '';
}

export function roundTarget(world) {
  return TARGETS[world.round - 1];
}

export function roundPairsLeft(world) {
  return forgeablePairs(world.rack).filter(
    ([a, b]) => !world.forgedKeys.has(`${a}|${b}`) && !world.forgedKeys.has(`${b}|${a}`),
  );
}

/** Pick or unpick a rack word. Returns true when the pick changed. */
export function toggleSelect(world, word) {
  const at = world.selected.indexOf(word);
  if (at !== -1) {
    world.selected.splice(at, 1);
    return true;
  }
  if (world.selected.length >= 2) return false;
  world.selected.push(word);
  return true;
}

/**
 * Forge the two selected words. A real compound scores its length plus a
 * chain bonus when it shares a word with the forge just before it; a miss
 * costs a strike and breaks the chain. Either way a strike is spent, and
 * the round ends when strikes run out or no pair is left to find.
 */
export function forgeSelected(world) {
  if (world.selected.length !== 2) return EVENT_NONE;
  const [a, b] = world.selected;
  const key = `${a}|${b}`;
  const reverseKey = `${b}|${a}`;
  world.selected = [];
  world.hintPair = null;
  if (world.forgedKeys.has(key) || world.forgedKeys.has(reverseKey)) {
    world.message = `${a} + ${b} is already forged — find a new pair.`;
    world.messageKind = 'info';
    return EVENT_NONE;
  }
  world.attemptsLeft -= 1;
  const word = compoundOf(a, b);
  if (word === null) {
    world.chain = 0;
    world.message = `${a} + ${b} is not a word. No compound there — try another pair.`;
    world.messageKind = 'bad';
    return endRoundIfDone(world) | EVENT_MISS;
  }
  const sharesWord = world.lastForgeWords.includes(a) || world.lastForgeWords.includes(b);
  world.chain = sharesWord ? world.chain + 1 : 1;
  world.bestChain = Math.max(world.bestChain, world.chain);
  const bonus = (world.chain - 1) * CHAIN_BONUS;
  const points = word.length + bonus;
  world.roundScore += points;
  world.totalScore += points;
  world.totalForged += 1;
  const [first, second] = compoundParts(word) ?? [a, b];
  world.forged.push({ a: first, b: second, word, points, chain: world.chain });
  world.forgedKeys.add(key);
  world.lastForgeWords = [a, b];
  world.message =
    bonus > 0
      ? `${word}! +${points} — chain x${world.chain}, ${a} links your forges!`
      : `${word}! +${points} points.`;
  world.messageKind = 'good';
  return endRoundIfDone(world) | EVENT_FORGED;
}

function endRoundIfDone(world) {
  if (world.attemptsLeft > 0 && roundPairsLeft(world).length > 0) return EVENT_NONE;
  if (world.roundScore >= roundTarget(world)) world.roundsWon += 1;
  return world.round >= ROUNDS ? EVENT_GAME_END : EVENT_ROUND_END;
}

/** Move on from a finished round: the next round, or the final screen. */
export function advanceRound(world) {
  if (world.round >= ROUNDS) {
    world.screen = SCREEN_FINAL;
    return;
  }
  world.round += 1;
  startRound(world);
  world.screen = SCREEN_PLAY;
}

/** Show one forgeable pair the player has not found yet; costs HINT_COST points. */
export function useHint(world) {
  const left = roundPairsLeft(world);
  if (left.length === 0) {
    world.message = 'Nothing left to find in this rack.';
    world.messageKind = 'info';
    return false;
  }
  if (world.roundScore < HINT_COST && world.totalScore < HINT_COST) {
    world.message = `A hint costs ${HINT_COST} points — forge something first.`;
    world.messageKind = 'info';
    return false;
  }
  const [a, b] = left[Math.floor(Math.random() * left.length)];
  world.hintPair = [a, b];
  world.hintUsed += 1;
  world.roundScore = Math.max(0, world.roundScore - HINT_COST);
  world.totalScore = Math.max(0, world.totalScore - HINT_COST);
  world.message = `Hint: ${a} and ${b} might belong together… (−${HINT_COST} pts)`;
  world.messageKind = 'info';
  return true;
}
