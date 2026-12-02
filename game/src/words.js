// The wordplay at the heart of Wordforge: every compound is two plain base
// words joined into one real English word. Each entry lists the two parts in
// the order they join, and the word they make. Only real compounds are here;
// a pair not in this list is not a forge, however plausible it sounds.

export const COMPOUNDS = [
  ['SUN', 'FLOWER', 'SUNFLOWER'],
  ['SUN', 'LIGHT', 'SUNLIGHT'],
  ['SUN', 'SET', 'SUNSET'],
  ['SUN', 'RISE', 'SUNRISE'],
  ['SUN', 'SHINE', 'SUNSHINE'],
  ['SUN', 'BEAM', 'SUNBEAM'],
  ['SUN', 'DAY', 'SUNDAY'],
  ['MOON', 'LIGHT', 'MOONLIGHT'],
  ['MOON', 'BEAM', 'MOONBEAM'],
  ['MOON', 'SHINE', 'MOONSHINE'],
  ['STAR', 'FISH', 'STARFISH'],
  ['STAR', 'LIGHT', 'STARLIGHT'],
  ['FIRE', 'FLY', 'FIREFLY'],
  ['FIRE', 'WORK', 'FIREWORK'],
  ['FIRE', 'HOUSE', 'FIREHOUSE'],
  ['RAIN', 'BOW', 'RAINBOW'],
  ['RAIN', 'COAT', 'RAINCOAT'],
  ['RAIN', 'DROP', 'RAINDROP'],
  ['SNOW', 'MAN', 'SNOWMAN'],
  ['SNOW', 'BALL', 'SNOWBALL'],
  ['SNOW', 'FLAKE', 'SNOWFLAKE'],
  ['SEA', 'FOOD', 'SEAFOOD'],
  ['SEA', 'SIDE', 'SEASIDE'],
  ['SEA', 'SHORE', 'SEASHORE'],
  ['DAY', 'DREAM', 'DAYDREAM'],
  ['DAY', 'LIGHT', 'DAYLIGHT'],
  ['DAY', 'TIME', 'DAYTIME'],
  ['NIGHT', 'MARE', 'NIGHTMARE'],
  ['NIGHT', 'TIME', 'NIGHTTIME'],
  ['LIGHT', 'HOUSE', 'LIGHTHOUSE'],
  ['BOOK', 'WORM', 'BOOKWORM'],
  ['BOOK', 'MARK', 'BOOKMARK'],
  ['NOTE', 'BOOK', 'NOTEBOOK'],
  ['HAND', 'BOOK', 'HANDBOOK'],
  ['KEY', 'BOARD', 'KEYBOARD'],
  ['FOOT', 'BALL', 'FOOTBALL'],
  ['FOOT', 'STEP', 'FOOTSTEP'],
  ['FOOT', 'PRINT', 'FOOTPRINT'],
  ['BASKET', 'BALL', 'BASKETBALL'],
  ['BASE', 'BALL', 'BASEBALL'],
  ['PAN', 'CAKE', 'PANCAKE'],
  ['CUP', 'CAKE', 'CUPCAKE'],
  ['TEA', 'CUP', 'TEACUP'],
  ['TEA', 'POT', 'TEAPOT'],
  ['DOOR', 'BELL', 'DOORBELL'],
  ['DOOR', 'STEP', 'DOORSTEP'],
  ['HONEY', 'MOON', 'HONEYMOON'],
  ['HONEY', 'COMB', 'HONEYCOMB'],
  ['BUTTER', 'FLY', 'BUTTERFLY'],
  ['BUTTER', 'CUP', 'BUTTERCUP'],
  ['WATER', 'FALL', 'WATERFALL'],
  ['WATER', 'MELON', 'WATERMELON'],
  ['PLAY', 'GROUND', 'PLAYGROUND'],
  ['PLAY', 'TIME', 'PLAYTIME'],
  ['WORK', 'SHOP', 'WORKSHOP'],
  ['WORK', 'PLACE', 'WORKPLACE'],
  ['FINGER', 'PRINT', 'FINGERPRINT'],
  ['OVER', 'COAT', 'OVERCOAT'],
  ['UNDER', 'DOG', 'UNDERDOG'],
  ['EARTH', 'QUAKE', 'EARTHQUAKE'],
];

/** Every base word that appears in any compound, sorted for a stable rack. */
export const BASE_WORDS = (() => {
  const seen = new Set();
  for (const [a, b] of COMPOUNDS) {
    seen.add(a);
    seen.add(b);
  }
  return [...seen].sort();
})();

/** Pair key, order-free: "FLOWER|SUN" is the same pair as "SUN|FLOWER". */
export function pairKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/** The compound a pair of base words forges, or null when it forges nothing. */
export const COMPOUND_BY_PAIR = new Map(
  COMPOUNDS.map(([a, b, word]) => [pairKey(a, b), word]),
);

export function compoundOf(a, b) {
  return COMPOUND_BY_PAIR.get(pairKey(a, b)) ?? null;
}

/** The two parts of a compound word, in the order they join. */
export function compoundParts(word) {
  const found = COMPOUNDS.find(([, , made]) => made === word);
  return found === undefined ? null : [found[0], found[1]];
}

/** Every forgeable pair among the words of a rack, as [a, b, word] triples. */
export function forgeablePairs(rack) {
  const found = [];
  for (let i = 0; i < rack.length; i += 1) {
    for (let j = i + 1; j < rack.length; j += 1) {
      const word = compoundOf(rack[i], rack[j]);
      if (word !== null) found.push([rack[i], rack[j], word]);
    }
  }
  return found;
}
