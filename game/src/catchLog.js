// The catch log: every landed fish is counted, priced, and written
// down. The log is what the day was worth, and it is also the score —
// coins buy gear, the count opens the next spot.

import { PHASES, DAY_GOAL } from './config.js';

export function recordCatch(state, perfect) {
  const species = state.hookedSpecies;
  const size = state.hookedSize;
  const sizeBonus = Math.round((size - species.size[0]) * 0.4);
  const coins = species.coins + sizeBonus + (perfect ? 10 : 0);
  const entry = {
    name: species.name, short: species.short, size, coins,
    perfect, phase: PHASES[state.phaseIndex].name, species,
  };
  state.log.push(entry);
  state.coins += coins;
  state.lastCatch = entry;
  state.phaseCaught += 1;
  return entry;
}

export function caughtCount(state) {
  return state.log.length;
}

export function dayTotal(state) {
  return state.log.reduce((sum, e) => sum + e.coins, 0);
}

// Best three species rows for the board: one row per species, its best
// price, biggest first. Short names only — the board is read small.
export function logRows(state) {
  const byShort = new Map();
  for (const e of state.log) {
    const row = byShort.get(e.short) || { short: e.short, count: 0, best: 0, species: e.species };
    row.count += 1;
    row.best = Math.max(row.best, e.coins);
    byShort.set(e.short, row);
  }
  return [...byShort.values()].sort((a, b) => b.best - a.best).slice(0, 3);
}

export function phaseComplete(state) {
  return state.phaseCaught >= PHASES[state.phaseIndex].quota;
}

export function dayComplete(state) {
  return caughtCount(state) >= DAY_GOAL;
}
