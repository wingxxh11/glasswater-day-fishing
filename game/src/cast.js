// Casting: hold to charge, release to throw. Power decides where the
// bobber lands, and where it lands decides which fish can find it —
// the deep water past the middle holds the rare end of every table.

import { SPECIES } from './config.js';

export function chargePower(state, dt) {
  state.castPower += state.castDir * dt * 0.85;
  if (state.castPower >= 1) { state.castPower = 1; state.castDir = -1; }
  if (state.castPower <= 0) { state.castPower = 0; state.castDir = 1; }
}

export function launchCast(state) {
  const power = state.castPower;
  state.bobber = {
    fromX: 430, fromY: 250,
    x: 560 + power * 520,
    y: 512 - power * 58,
    t: 0, power,
  };
  state.mode = 'casting';
  state.modeT = 0;
  return power;
}

export function updateCast(state, dt) {
  state.modeT += dt;
  const b = state.bobber;
  b.t = Math.min(1, state.modeT / 0.75);
  if (b.t >= 1) {
    state.mode = 'waiting';
    state.modeT = 0;
    state.nibbles = 0;
    state.nextNibble = 0.9 + state.rng() * 1.1;
    state.biteAt = 2.6 + state.rng() * 1.8;
    state.splash = { x: b.x, y: b.y, t: 0 };
  }
}

export function bobberFlightPos(b) {
  const t = b.t;
  const x = b.fromX + (b.x - b.fromX) * t;
  const y = b.fromY + (b.y - b.fromY) * t - Math.sin(t * Math.PI) * 190;
  return { x, y };
}

// Weighted pick: a deep cast multiplies rare weights, a shallow cast
// multiplies common ones. Bait from the shop adds a flat rare bonus.
export function pickSpecies(state) {
  const table = SPECIES[state.phaseIndex];
  const power = state.bobber ? state.bobber.power : 0.5;
  const deep = Math.max(0, power - 0.45) * 2;
  const shallow = Math.max(0, 0.45 - power) * 2;
  const weights = table.map((s, i) => {
    const rarity = i / (table.length - 1);
    let w = s.weight * (1 + deep * rarity * 2.2) * (1 + shallow * (1 - rarity) * 1.4);
    if (state.gear.bait > 0) w *= 1 + rarity * 0.35 * state.gear.bait;
    return w;
  });
  let roll = state.rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < table.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return table[i];
  }
  return table[table.length - 1];
}

export function rollSize(state, species) {
  const [lo, hi] = species.size;
  return Math.round(lo + state.rng() * (hi - lo));
}
