// Input: mouse clicks on tiles and buttons, plus the keyboard — number keys
// pick rack words, Enter or Space forges, H hints, M mutes, R restarts,
// Escape clears the two picked words.

import { EVENT_FORGED, EVENT_MISS, advanceRound, forgeSelected, toggleSelect, useHint } from './world.js';
import { sfx } from './audio.js';

export function wireInput(world, hooks) {
  const rack = document.getElementById('rack');

  rack.addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (tile === null || world.screen !== 'play') return;
    sfx.unlock();
    if (toggleSelect(world, tile.dataset.word)) sfx.click();
    hooks.onChange();
  });

  document.getElementById('forge-btn').addEventListener('click', () => {
    if (world.screen !== 'play') return;
    forge(world, hooks);
  });

  document.getElementById('hint-btn').addEventListener('click', () => {
    if (world.screen !== 'play') return;
    sfx.unlock();
    if (useHint(world)) sfx.click();
    hooks.onChange();
  });

  document.getElementById('mute-btn').addEventListener('click', (event) => {
    const muted = sfx.toggleMute();
    event.currentTarget.classList.toggle('muted', muted);
  });

  document.getElementById('help-btn').addEventListener('click', () => {
    hooks.onHelp();
  });

  document.addEventListener('click', (event) => {
    if (event.target.id === 'start-btn') {
      sfx.unlock();
      hooks.onStart();
    } else if (event.target.id === 'resume-btn') {
      sfx.unlock();
      hooks.onResume();
    } else if (event.target.id === 'next-btn') {
      sfx.unlock();
      advanceRound(world);
      sfx.round();
      hooks.onChange();
    } else if (event.target.id === 'again-btn') {
      sfx.unlock();
      hooks.onRestart();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLInputElement) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      const muted = sfx.toggleMute();
      document.getElementById('mute-btn').classList.toggle('muted', muted);
      return;
    }
    if (key === 'h' && world.screen === 'play') {
      if (useHint(world)) sfx.click();
      hooks.onChange();
      return;
    }
    if (key === 'escape') {
      world.selected = [];
      world.hintPair = null;
      hooks.onChange();
      return;
    }
    if (key === 'r' && (world.screen === 'final' || world.screen === 'title')) {
      hooks.onRestart();
      return;
    }
    if (world.screen !== 'play') return;
    if (key === 'enter' || key === ' ') {
      event.preventDefault();
      forge(world, hooks);
      return;
    }
    const digit = key >= '1' && key <= '9' ? Number(key) - 1 : key === '0' ? 9 : -1;
    if (digit >= 0 && digit < world.rack.length) {
      sfx.unlock();
      if (toggleSelect(world, world.rack[digit])) sfx.click();
      hooks.onChange();
    }
  });
}

function forge(world, hooks) {
  if (world.selected.length !== 2) return;
  const result = forgeSelected(world);
  if (result & EVENT_FORGED) {
    if (world.chain > 1) sfx.chain();
    else sfx.forge();
  } else if (result & EVENT_MISS) {
    sfx.miss();
    const rack = document.getElementById('rack');
    for (const tile of rack.children) tile.classList.add('shake');
    window.setTimeout(() => {
      for (const tile of rack.children) tile.classList.remove('shake');
    }, 320);
  }
  hooks.onChange(result);
}
