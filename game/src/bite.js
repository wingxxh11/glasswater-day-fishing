// The bite: fake nibbles teach patience, the real bite is a short
// window you have to read. Hooking on a nibble scares the fish;
// waiting through the window loses it. That read is the game.

import { PHASES } from './config.js';
import { pickSpecies, rollSize } from './cast.js';
import { startFight } from './reelFight.js';

export function updateWaiting(state, dt, events) {
  state.modeT += dt;
  if (state.modeT >= state.nextNibble && state.nibbles < 2 && state.modeT < state.biteAt - 0.5) {
    state.nibbles += 1;
    state.nibbleT = 0.35;
    state.nextNibble = state.modeT + 0.8 + state.rng() * 0.9;
    events.push('nibble');
  }
  if (state.nibbleT > 0) state.nibbleT -= dt;
  if (state.modeT >= state.biteAt) {
    state.mode = 'bite';
    state.modeT = 0;
    state.hookedSpecies = pickSpecies(state);
    state.hookedSize = rollSize(state, state.hookedSpecies);
    state.splash = { x: state.bobber.x, y: state.bobber.y, t: 0 };
    events.push('bite');
  }
}

export function updateBite(state, dt, events) {
  state.modeT += dt;
  const window = PHASES[state.phaseIndex].biteWindow;
  if (state.modeT > window) {
    state.mode = 'escaped';
    state.modeT = 0;
    state.message = 'TOO SLOW!';
    events.push('escape');
  }
}

// One press, three meanings depending on what the water is doing.
export function pressHook(state, events) {
  if (state.mode === 'waiting') {
    state.mode = 'escaped';
    state.modeT = 0;
    state.message = 'JUST A NIBBLE!';
    events.push('escape');
    return false;
  }
  if (state.mode === 'bite') {
    startFight(state);
    events.push('hook');
    return true;
  }
  return false;
}
