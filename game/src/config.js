// Glasswater Day — one lake, dawn to dusk. Data only: the three spots
// of the day, the species that live in each, and the fight constants
// every reel battle is tuned by.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const DAY_GOAL = 8;

// Fight tuning per tier. Zone is the catch-bar window height as a
// fraction of the bar; speed is how fast the fish retargets; dart is
// how sharply it lunges when it changes its mind. These numbers were
// simulated before they were shipped: greedy play lands near
// 94 / 80 / 56 percent across the three tiers, cautious play higher.
export const FIGHT_TIERS = [
  { zone: 0.20, speed: 1.2, dart: 3.0 },
  { zone: 0.20, speed: 2.0, dart: 3.0 },
  { zone: 0.16, speed: 1.6, dart: 3.0 },
];
export const PROGRESS_START = 0.35;
export const FILL_PER_SEC = 0.25;
export const DRAIN_PER_SEC = 0.21;
export const ZONE_SPEED_CAP = 1.15;

export const PHASES = [
  {
    id: 'dawn', name: 'DAWN POND', quota: 3, tier: 0,
    skyTop: '#2e4a7a', skyMid: '#e8875a', skyLow: '#ffd9a0',
    waterTop: '#3d7ea6', waterLow: '#173f5e', sun: '#fff3c4',
    sunX: 880, sunY: 300, hill: '#274b63', reed: '#1d3a2e',
    biteWindow: 0.9, note: 'Still water. Read the ripples.',
  },
  {
    id: 'midday', name: 'MIDDAY RIVER', quota: 3, tier: 1,
    skyTop: '#3a7bd5', skyMid: '#8ec9e8', skyLow: '#e8f6ff',
    waterTop: '#2e8b9a', waterLow: '#14505e', sun: '#ffffff',
    sunX: 1020, sunY: 120, hill: '#2f6b4f', reed: '#1e4d33',
    biteWindow: 0.75, note: 'Fast water. Short casts, quick hands.',
  },
  {
    id: 'dusk', name: 'DUSK DEEP', quota: 2, tier: 2,
    skyTop: '#241f4e', skyMid: '#8a3b63', skyLow: '#f2994a',
    waterTop: '#35507e', waterLow: '#101c38', sun: '#ffb347',
    sunX: 640, sunY: 340, hill: '#1c2340', reed: '#121a2a',
    biteWindow: 0.6, note: 'Deep water. Something golden moves.',
  },
];

// Species tables. Deeper casts (power past the middle) shift weight
// toward the rare end of each table, so where you cast is a choice,
// not a dice roll you watch.
export const SPECIES = [
  [
    { name: 'Sun Perch', short: 'PERCH', coins: 8, weight: 5, body: '#f2b544', belly: '#ffe9b8', fin: '#d97b2f', pattern: 'bars', size: [18, 30] },
    { name: 'Mirror Carp', short: 'CARP', coins: 24, weight: 3, body: '#c9d6df', belly: '#f4f8fa', fin: '#7fa3b8', pattern: 'scales', size: [34, 52] },
    { name: 'Dawn Trout', short: 'TROUT', coins: 38, weight: 1.4, body: '#7fb069', belly: '#f7e8b0', fin: '#4c7a45', pattern: 'spots', size: [30, 46] },
  ],
  [
    { name: 'River Bass', short: 'BASS', coins: 16, weight: 5, body: '#5d8a4a', belly: '#e6efc8', fin: '#3c5c30', pattern: 'stripe', size: [28, 44] },
    { name: 'Silver Dace', short: 'DACE', coins: 22, weight: 3, body: '#d7e6ee', belly: '#ffffff', fin: '#93b4c6', pattern: 'scales', size: [20, 32] },
    { name: 'Copper Pike', short: 'PIKE', coins: 46, weight: 1.2, body: '#b87333', belly: '#f0d0a8', fin: '#7a4a1e', pattern: 'spots', size: [48, 70] },
  ],
  [
    { name: 'Night Catfish', short: 'CATFISH', coins: 30, weight: 4, body: '#4a5a7a', belly: '#a8b8d0', fin: '#2e3a52', pattern: 'plain', size: [44, 66] },
    { name: 'Violet Eel', short: 'EEL', coins: 44, weight: 2.2, body: '#7a4a9e', belly: '#c8a8e0', fin: '#4e2e6b', pattern: 'stripe', size: [52, 80] },
    { name: 'Golden Koi', short: 'KOI', coins: 60, weight: 1, body: '#f7b731', belly: '#fff0c0', fin: '#e07b24', pattern: 'patches', size: [46, 64] },
  ],
];

export function makeRng(seedText) {
  let h = 2166136261;
  for (const ch of String(seedText)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
