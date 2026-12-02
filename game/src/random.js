// A tiny seeded generator (mulberry32) so a round's rack and every screenshot
// scene deal the same words every time for the same seed.

export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy of `items`, dealt from `seed`. */
export function shuffled(items, seed) {
  const copy = items.slice();
  const rand = mulberry32(seed);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/** An integer in [0, count) from a seeded generator. */
export function pickIndex(rand, count) {
  return Math.floor(rand() * count);
}
