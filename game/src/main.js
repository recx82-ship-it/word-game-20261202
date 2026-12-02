// Boot: build the world, wire the input, and render. With ?shot=start|play|end
// the game stages a deterministic screenshot scene instead of waiting for a
// player; otherwise it opens on the title screen with its rules.

import { SEED } from './config.js';
import { EVENT_GAME_END, EVENT_ROUND_END, SCREEN_ROUND, createWorld, startGame } from './world.js';
import { render } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number(params.get('seed') ?? SEED);
const seed = Number.isFinite(seedParam) ? seedParam : SEED;

let world = createWorld(seed);
if (shot !== null) {
  world = stageShot(shot, world);
}

const hooks = {
  onChange(result = 0) {
    if (result & EVENT_GAME_END) {
      world.screen = 'final';
      sfx.round();
    } else if (result & EVENT_ROUND_END) {
      world.screen = SCREEN_ROUND;
      sfx.round();
    }
    render(world);
  },
  onStart() {
    startGame(world);
    sfx.round();
    render(world);
  },
  onResume() {
    world.screen = 'play';
    render(world);
  },
  onRestart() {
    const fresh = createWorld(seed);
    for (const key of Object.keys(world)) delete world[key];
    Object.assign(world, fresh);
    startGame(world);
    render(world);
  },
  onHelp() {
    if (world.screen === 'play') {
      world.screen = 'title';
      render(world);
    } else if (world.screen === 'title' && world.rack.length > 0) {
      world.screen = 'play';
      render(world);
    }
  },
};

wireInput(world, hooks);
render(world);
