// Every tuning number and colour in one place. The game is a fixed 1280x800
// layout; the page scales it to the window, so no rule below depends on the
// screen size.
export const ROUNDS = 3;
export const RACK_SIZE = 10;
export const ATTEMPTS_PER_ROUND = 14;
export const TARGETS = [40, 50, 60];
export const HINT_COST = 3;
/** Bonus points per extra link in a chain, on top of the word's length. */
export const CHAIN_BONUS = 4;
/** How many forgeable pairs a round rack is built to hold, at least. */
export const MIN_PAIRS_PER_ROUND = 7;

/** The seed each round's rack is dealt from; shots reuse it for determinism. */
export const SEED = 20261202;

export const PALETTE = {
  backdrop: '#171310',
  panel: '#221b16',
  panelEdge: '#4a3626',
  ember: '#f59e2c',
  emberDeep: '#c2571b',
  gold: '#f2c94c',
  cream: '#f5ead6',
  muted: '#b09a7d',
  tile: '#2e241c',
  tileEdge: '#6b4e2e',
  tilePicked: '#f59e2c',
  good: '#7dc96b',
  bad: '#e5534b',
  chain: '#e88fd0',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best total score is kept between visits (this browser only). */
export const BEST_KEY = 'wordforge.best';
