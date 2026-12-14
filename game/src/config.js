export const PI = Math.PI, TAU = PI*2; export const VIEW_W = 1280; export const VIEW_H = 720;
export const DAY_GOAL = 8; export const FIGHT_TIERS = [ {zone: .2, speed: 1.2, dart: 3},
 {zone: .2, speed: 2, dart: 3}, {zone: .16, speed: 1.6, dart: 3},
]; export const PROGRESS_START = .35; export const FILL_PER_SEC = .25; export const DRAIN_PER_SEC = .21;
export const ZONE_SPEED_CAP = 1.15; export const PHASES = [ {
  id: 'dawn', name: 'DAWN POND', quota: 3, tier: 0, skyTop: '#2e4a7a', skyMid: '#e8875a', skyLow: '#ffd9a0',
  waterTop: '#3d7ea6', waterLow: '#173f5e', sun: '#fff3c4',
  sunX: 880, sunY: 300, hill: '#274b63', reed: '#1d3a2e',
  biteWindow: .9, note: 'Still water. Read the ripples.',
 }, { id: 'midday', name: 'MIDDAY RIVER', quota: 3, tier: 1,
  skyTop: '#3a7bd5', skyMid: '#8ec9e8', skyLow: '#e8f6ff',
  waterTop: '#2e8b9a', waterLow: '#14505e', sun: '#fff',
  sunX: 1020, sunY: 120, hill: '#2f6b4f', reed: '#1e4d33',
  biteWindow: .75, note: 'Fast water. Short casts, quick hands.',
 }, { id: 'dusk', name: 'DUSK DEEP', quota: 2, tier: 2, skyTop: '#241f4e', skyMid: '#8a3b63', skyLow: '#f2994a',
  waterTop: '#35507e', waterLow: '#101c38', sun: '#ffb347',
  sunX: 640, sunY: 340, hill: '#1c2340', reed: '#121a2a',
  biteWindow: .6, note: 'Deep water. Something golden moves.',
 },
]; export const SPECIES = [ [
  {name: 'Sun Perch', short: 'PERCH', coins: 8, weight: 5, body: '#e8a83c', belly: '#ffe9b8', fin: '#c85a24', pattern: 'bars', size: [18, 30]},
  {name: 'Mirror Carp', short: 'CARP', coins: 24, rare: true, weight: 3, body: '#b9cdd9', belly: '#f6fafc', fin: '#7d9fb4', pattern: 'scales', size: [34, 52]},
  {name: 'Dawn Trout', short: 'TROUT', coins: 38, rare: true, weight: 1.4, body: '#6f9e62', belly: '#f7e8b0', fin: '#4c7a45', pattern: 'spots', size: [30, 46]},
 ], [
  {name: 'River Bass', short: 'BASS', coins: 16, weight: 5, body: '#5d8a4a', belly: '#e6efc8', fin: '#3c5c30', pattern: 'stripe', size: [28, 44]},
  {name: 'Silver Dace', short: 'DACE', coins: 22, weight: 3, body: '#d7e6ee', belly: '#fff', fin: '#93b4c6', pattern: 'scales', size: [20, 32]},
  {name: 'Copper Pike', short: 'PIKE', coins: 46, rare: true, weight: 1.2, body: '#8a7a34', belly: '#f0dfae', fin: '#6e4a22', pattern: 'spots', size: [48, 70]},
 ], [
  {name: 'Night Catfish', short: 'CATFISH', coins: 30, weight: 4, body: '#4a5a7a', belly: '#a8b8d0', fin: '#2e3a52', pattern: 'plain', size: [44, 66]},
  {name: 'Violet Eel', short: 'EEL', coins: 44, rare: true, weight: 2.2, body: '#7a4a9e', belly: '#c8a8e0', fin: '#4e2e6b', pattern: 'stripe', size: [52, 80]},
  {name: 'Golden Koi', short: 'KOI', coins: 60, rare: true, weight: 1, body: '#f5ae28', belly: '#fff0c0', fin: '#dd741f', pattern: 'patches', size: [46, 64]},
 ],
]; export function makeRng(seedText){ let h = 2166136261;
 for(const ch of String(seedText)){h^=ch.codePointAt(0); h = Math.imul(h, 16777619); }
 let a = h>>>0; return function rng(){ a|=0; a = (a + 0x6d2b79f5)|0;
  let t = Math.imul(a^(a>>>15), 1|a); t = (t + Math.imul(t^(t>>>7), 61|t))^t;
  return ((t^(t>>>14))>>>0)/4294967296;
 };
}
