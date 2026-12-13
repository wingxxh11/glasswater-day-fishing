// The reel fight: hold to lift your zone, let go to drop it, keep
// the fish inside. Progress fills in the zone and drains outside it.
// The fish retargets and darts; reading its rhythm beats mashing.

import {
  FIGHT_TIERS, PROGRESS_START, FILL_PER_SEC, DRAIN_PER_SEC, ZONE_SPEED_CAP,
} from './config.js';
import { recordCatch } from './catchLog.js';

export function fightTier(state) {
  return FIGHT_TIERS[state.phaseIndex];
}

export function zoneHeight(state) {
  // A better rod widens the window, a little at a time.
  return fightTier(state).zone + Math.min(0.06, state.gear.rod * 0.02);
}

export function startFight(state) {
  state.mode = 'fight';
  state.modeT = 0;
  state.fight = {
    fishY: 0.55,
    fishTarget: 0.55,
    fishVel: 0,
    zoneY: 0.45,
    zoneVel: 0,
    progress: PROGRESS_START,
    retargetIn: 0.4,
    leftZone: false,
    perfect: true,
  };
}

export function updateFight(state, dt, holding, events) {
  const f = state.fight;
  const tier = fightTier(state);
  const zoneH = zoneHeight(state);
  state.modeT += dt;

  // Fish: dart toward a moving target, retarget on its own clock.
  f.retargetIn -= dt;
  if (f.retargetIn <= 0) {
    f.fishTarget = 0.08 + state.rng() * 0.84;
    f.retargetIn = 0.55 + state.rng() * 0.9;
  }
  const pull = (f.fishTarget - f.fishY) * tier.dart;
  f.fishVel += pull * dt * tier.speed;
  f.fishVel *= Math.pow(0.12, dt);
  f.fishY += f.fishVel * dt;
  if (f.fishY < 0.03) { f.fishY = 0.03; f.fishVel = Math.abs(f.fishVel) * 0.5; }
  if (f.fishY > 0.97) { f.fishY = 0.97; f.fishVel = -Math.abs(f.fishVel) * 0.5; }

  // Zone: hold rises, release falls, smoothed so it has weight.
  const want = holding ? ZONE_SPEED_CAP : -ZONE_SPEED_CAP;
  f.zoneVel += (want - f.zoneVel) * Math.min(1, dt * 4);
  f.zoneY += f.zoneVel * dt;
  f.zoneY = Math.max(zoneH / 2, Math.min(1 - zoneH / 2, f.zoneY));

  const inZone = Math.abs(f.fishY - f.zoneY) <= zoneH / 2;
  if (!inZone) f.perfect = false;
  const drain = DRAIN_PER_SEC * (1 - Math.min(0.3, state.gear.line * 0.1));
  f.progress += (inZone ? FILL_PER_SEC : -drain) * dt;
  f.inZone = inZone;

  if (f.progress >= 1) {
    recordCatch(state, f.perfect);
    state.mode = 'card';
    state.modeT = 0;
    events.push('catch');
  } else if (f.progress <= 0) {
    state.mode = 'escaped';
    state.modeT = 0;
    state.message = 'IT BROKE FREE!';
    events.push('escape');
  }
}
