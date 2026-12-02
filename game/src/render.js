// The renderer: turns the world state into the DOM. It builds the rack
// tiles once per round and updates the score, target bar, strikes, chain,
// forged list and message banner on every change; the overlays (title,
// round end, final) are written here too, so the screenshots show the
// rules, the controls and the twist in the wordplay.

import { ATTEMPTS_PER_ROUND, BEST_KEY, CHAIN_BONUS, HINT_COST, TARGETS } from './config.js';
import { SCREEN_FINAL, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE, roundPairsLeft, roundTarget } from './world.js';

const $ = (id) => document.getElementById(id);

export function bestScore() {
  return Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
}

export function saveBest(score) {
  if (score > bestScore()) window.localStorage.setItem(BEST_KEY, String(score));
}

function tileKey(index) {
  return String((index + 1) % 10);
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function render(world) {
  $('score-value').textContent = String(world.totalScore);
  $('round-value').textContent = `${Math.min(world.round, 3)} / 3`;
  $('target-label').textContent = `TARGET ${roundTarget(world)}`;
  $('target-fill').style.width = `${Math.min(100, (world.roundScore / roundTarget(world)) * 100)}%`;
  $('strikes-value').textContent = String(world.attemptsLeft);
  $('best-value').textContent = `x${Math.max(1, world.bestChain)}`;
  $('best-line').textContent =
    bestScore() > 0 ? `Best total: ${bestScore()} pts` : 'First play — set a best total!';
  $('chain-value').textContent = `x${Math.max(1, world.chain)}`;

  const rack = $('rack');
  const rackKey = world.rack.join(',');
  if (rack.dataset.rackKey !== rackKey) {
    rack.dataset.rackKey = rackKey;
    rack.innerHTML = '';
    world.rack.forEach((word, index) => {
      const tile = document.createElement('button');
      tile.className = 'tile';
      tile.dataset.word = word;
      tile.dataset.index = String(index);
      tile.innerHTML = `<span class="word">${escapeHtml(word)}</span><span class="key">${tileKey(index)}</span>`;
      rack.appendChild(tile);
    });
  }
  for (const tile of rack.children) {
    const word = tile.dataset.word;
    tile.classList.toggle('picked', world.selected.includes(word));
    tile.classList.toggle(
      'hinted',
      world.hintPair !== null && world.hintPair.includes(word),
    );
    tile.classList.toggle(
      'used',
      world.forged.some((entry) => entry.a === word || entry.b === word) &&
        roundPairsLeft(world).every(([a, b]) => a !== word && b !== word),
    );
  }

  const slotA = $('slot-a');
  const slotB = $('slot-b');
  slotA.textContent = world.selected[0] ?? '—';
  slotB.textContent = world.selected[1] ?? '—';
  slotA.classList.toggle('filled', world.selected.length >= 1);
  slotB.classList.toggle('filled', world.selected.length >= 2);
  $('forge-btn').disabled = world.selected.length !== 2 || world.screen !== SCREEN_PLAY;
  $('hint-btn').disabled = world.screen !== SCREEN_PLAY;

  const banner = $('banner');
  banner.textContent = world.message;
  banner.className = world.messageKind;
  $('status').textContent = world.message;

  const list = $('forged-list');
  if (world.forged.length === 0) {
    list.innerHTML = '<li class="empty">Nothing forged yet — pick two words and strike the anvil.</li>';
  } else {
    list.innerHTML = world.forged
      .map(
        (entry) =>
          `<li><span><span class="word">${escapeHtml(entry.word)}</span> ` +
          `<span class="parts">${escapeHtml(entry.a)} + ${escapeHtml(entry.b)}</span></span>` +
          `<span class="pts">+${entry.points}${entry.chain > 1 ? ` · chain x${entry.chain}` : ''}</span></li>`,
      )
      .join('');
  }
  const left = roundPairsLeft(world).length;
  $('pairs-left').textContent =
    world.screen === SCREEN_PLAY
      ? `${left} compound${left === 1 ? '' : 's'} still hidden in this rack.`
      : '';

  renderOverlay(world);
}

function renderOverlay(world) {
  const overlay = $('overlay');
  const card = $('overlay-card');
  if (world.screen === SCREEN_TITLE) {
    overlay.hidden = false;
    card.innerHTML = `
      <h1>⚒ WORDFORGE</h1>
      <p class="tagline">Plain words go in. Real compound words come out.</p>
      <ul class="rules">
        <li><b>The twist:</b> forge <b>compound words</b> — two plain words joined into one real word. SUN + FLOWER = <b>SUNFLOWER</b>.</li>
        <li><b>Score:</b> a forged word is worth its length in points. Reach the round target before your strikes run out.</li>
        <li><b>Chains:</b> forge pairs that share a word with the forge just before them (SUN + FLOWER, then SUN + LIGHT) and each extra link pays +${CHAIN_BONUS} bonus points.</li>
        <li><b>Strikes:</b> every forge attempt costs one strike, hit or miss. ${ATTEMPTS_PER_ROUND} strikes a round, 3 rounds.</li>
        <li><b>Stuck?</b> the Hint button reveals a pair for −${HINT_COST} points. A pair that is not a real compound costs a strike and breaks your chain.</li>
      </ul>
      <p class="tagline">Controls: click two words (or keys 1–0), then FORGE or Enter. H hint, M mute.</p>
      ${world.rack.length > 0
        ? '<button class="big-btn" id="resume-btn">BACK TO THE FORGE</button>'
        : '<button class="big-btn" id="start-btn">START FORGING</button>'}
      ${bestScore() > 0 ? `<p class="score-line">Best total: <b>${bestScore()} pts</b></p>` : ''}`;
    return;
  }
  if (world.screen === SCREEN_ROUND) {
    overlay.hidden = false;
    const met = world.roundScore >= roundTarget(world);
    card.innerHTML = `
      <h2>ROUND ${world.round} ${met ? '— TARGET MET!' : '— OVER'}</h2>
      <p class="score-line">Round score: <b>${world.roundScore} pts</b> (target ${roundTarget(world)})</p>
      <p class="score-line">Words forged: <b>${world.forged.length}</b> · Best chain: <b>x${Math.max(1, world.bestChain)}</b></p>
      <p class="score-line">Total score: <b>${world.totalScore} pts</b></p>
      <p class="final-words">${world.forged.map((entry) => escapeHtml(entry.word)).join(' · ') || 'No words forged this round.'}</p>
      <button class="big-btn" id="next-btn">ROUND ${world.round + 1} →</button>`;
    return;
  }
  if (world.screen === SCREEN_FINAL) {
    saveBest(world.totalScore);
    overlay.hidden = false;
    const met = world.roundsWon;
    card.innerHTML = `
      <h2>${met === 3 ? 'MASTER SMITH!' : met > 0 ? 'FINE FORGING!' : 'THE FORGE COOLS'}</h2>
      <p class="score-line">Final total: <b>${world.totalScore} pts</b></p>
      <p class="score-line">Rounds where you met the target: <b>${met} / 3</b></p>
      <p class="score-line">Words forged: <b>${world.totalForged}</b> · Best chain: <b>x${Math.max(1, world.bestChain)}</b></p>
      <p class="score-line">Best total ever: <b>${bestScore()} pts</b></p>
      <p class="final-words">Targets were ${TARGETS.join(', ')} points. Chain shared words to beat them — SUN + FLOWER, then SUN + LIGHT.</p>
      <button class="big-btn" id="again-btn">FORGE AGAIN (R)</button>`;
    return;
  }
  overlay.hidden = true;
}
