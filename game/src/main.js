// Glasswater Day — a one-day fishing game. Hold to cast deep, read
// the nibbles, hook the bite, keep the fish in your zone, count the
// catch, spend it at the shore shop, and finish the day at dusk.
// Keyboard and mouse both play every beat.

import { VIEW_W, VIEW_H, PHASES, SPECIES, makeRng } from './config.js';
import { chargePower, launchCast, updateCast } from './cast.js';
import { updateWaiting, updateBite, pressHook } from './bite.js';
import { updateFight } from './reelFight.js';
import { phaseComplete, dayComplete } from './catchLog.js';
import { buyItem, SHOP_ITEMS } from './shop.js';
import { playEvent } from './audio.js';
import {
  staticLayer, drawWater, drawDock, drawReeds, drawFish, drawSplash,
  drawFisher, drawRodAndLine, drawBobber, lineTarget,
} from './scene.js';
import {
  drawTopHud, drawStakes, drawPrompt, drawCatchBar, drawPowerMeter,
  drawCatchCard, drawBoard, STAKES_PX,
} from './hud.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

export function newGame(seed = 'glasswater-1') {
  return {
    rng: makeRng(seed),
    phaseIndex: 0,
    phaseCaught: 0,
    mode: 'castReady',
    modeT: 0,
    castPower: 0,
    castDir: 1,
    charging: false,
    holding: false,
    bobber: null,
    nibbles: 0,
    nibbleT: 0,
    nextNibble: 0,
    biteAt: 0,
    hookedSpecies: null,
    hookedSize: 0,
    fight: null,
    fishX: 820,
    fishYpx: 508,
    log: [],
    coins: 0,
    gear: { rod: 0, line: 0, bait: 0 },
    lastCatch: null,
    message: '',
    shopNote: '',
    splash: null,
    startedAt: performance.now(),
    firstBiteAt: null,
  };
}

const state = newGame(params.get('seed') || 'glasswater-1');
const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

function seedCatch(phaseIndex, speciesIndex, size, coins, perfect = false) {
  const species = SPECIES[phaseIndex][speciesIndex];
  state.log.push({
    name: species.name, short: species.short, size, coins, perfect,
    phase: PHASES[phaseIndex].name, species,
  });
  state.coins += coins;
  return state.log[state.log.length - 1];
}

// Staged stills for the screenshots: real game states, posed at the
// beat each still has to prove. The same states occur in play.
function stageShot(name) {
  if (name === 'cover') {
    state.phaseIndex = 0;
    state.phaseCaught = 2;
    seedCatch(0, 0, 24, 12);
    seedCatch(0, 0, 28, 14);
    seedCatch(0, 1, 44, 28, true);
    state.mode = 'fight';
    state.hookedSpecies = SPECIES[0][2];
    state.hookedSize = 42;
    state.fishX = 836;
    state.fishYpx = 502;
    state.fight = {
      fishY: 0.62, fishTarget: 0.62, fishVel: 0, zoneY: 0.6, zoneVel: 0,
      progress: 0.7, retargetIn: 9, perfect: true, inZone: true,
    };
    state.lastCatch = state.log[state.log.length - 1];
    state.bobber = { x: 836, y: 502, power: 0.72 };
  } else if (name === 'bite') {
    state.phaseIndex = 1;
    state.phaseCaught = 2;
    seedCatch(0, 0, 24, 12);
    seedCatch(0, 1, 44, 28, true);
    seedCatch(0, 2, 40, 42);
    seedCatch(1, 0, 38, 24);
    seedCatch(1, 1, 28, 28);
    state.mode = 'bite';
    state.hookedSpecies = SPECIES[1][2];
    state.hookedSize = 62;
    state.bobber = { x: 884, y: 516, power: 0.66 };
    state.fishX = 884;
    state.fishYpx = 548;
  } else if (name === 'log') {
    state.phaseIndex = 2;
    state.phaseCaught = 2;
    seedCatch(0, 0, 22, 6);
    seedCatch(0, 0, 24, 6);
    seedCatch(0, 1, 40, 18, true);
    seedCatch(1, 0, 34, 8);
    seedCatch(1, 1, 26, 5);
    seedCatch(1, 2, 58, 32);
    seedCatch(2, 0, 52, 5);
    seedCatch(2, 2, 58, 68, true);
    state.coins = 148;
    state.gear.rod = 1;
    state.mode = 'dayEnd';
    state.hookedSpecies = SPECIES[2][2];
    state.hookedSize = 58;
    state.lastCatch = state.log[state.log.length - 1];
  }
}
if (shot) stageShot(shot);

function advanceAfterCard() {
  if (dayComplete(state)) {
    state.mode = 'dayEnd';
  } else if (phaseComplete(state)) {
    state.mode = 'shop';
  } else {
    state.mode = 'castReady';
    state.castPower = 0;
    state.castDir = 1;
  }
  state.modeT = 0;
  state.fight = null;
  state.bobber = null;
}

function nextPhase() {
  state.phaseIndex = Math.min(2, state.phaseIndex + 1);
  state.phaseCaught = 0;
  state.mode = 'castReady';
  state.modeT = 0;
  state.castPower = 0;
  state.castDir = 1;
}

function press() {
  if (shot) return;
  const events = [];
  if (state.mode === 'castReady') {
    state.charging = true;
  } else if (state.mode === 'waiting' || state.mode === 'bite') {
    pressHook(state, events);
  } else if (state.mode === 'fight') {
    state.holding = true;
  } else if (state.mode === 'card') {
    advanceAfterCard();
  } else if (state.mode === 'shop') {
    nextPhase();
  } else if (state.mode === 'dayEnd') {
    Object.assign(state, newGame('glasswater-' + Date.now()));
  }
  events.forEach(playEvent);
}

function release() {
  if (shot) return;
  if (state.mode === 'castReady' && state.charging) {
    state.charging = false;
    launchCast(state);
    playEvent('cast');
  }
  state.holding = false;
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); press(); }
  if (state.mode === 'shop' && ['1', '2', '3'].includes(e.key)) {
    if (buyItem(state, SHOP_ITEMS[Number(e.key) - 1].id)) playEvent('buy');
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') release();
});
canvas.addEventListener('pointerdown', press);
window.addEventListener('pointerup', release);

function update(dt) {
  if (shot) return;
  const events = [];
  state.modeT += dt;
  if (state.splash) state.splash.t += dt;
  if (state.mode === 'castReady' && state.charging) chargePower(state, dt);
  else if (state.mode === 'casting') updateCast(state, dt);
  else if (state.mode === 'waiting') updateWaiting(state, dt, events);
  else if (state.mode === 'bite') {
    if (state.firstBiteAt === null) state.firstBiteAt = performance.now() - state.startedAt;
    updateBite(state, dt, events);
  } else if (state.mode === 'fight') updateFight(state, dt, state.holding, events);
  else if (state.mode === 'escaped' && state.modeT > 1.6) {
    state.mode = 'castReady';
    state.castPower = 0;
    state.castDir = 1;
    state.bobber = null;
    state.fight = null;
  }
  events.forEach(playEvent);
}

function stakesFor() {
  if (state.mode === 'fight') {
    const rare = state.hookedSpecies && state.hookedSpecies.coins >= 38;
    return rare ? 'RARE FISH ON!' : 'FISH ON!';
  }
  if (state.mode === 'bite') return 'BITE! HOOK IT!';
  if (state.mode === 'dayEnd') return 'GOLDEN KOI!';
  if (state.mode === 'shop') return 'SHORE SHOP';
  if (state.mode === 'escaped') return state.message || 'IT GOT AWAY!';
  return null;
}

function promptFor() {
  switch (state.mode) {
    case 'castReady': return 'HOLD SPACE / MOUSE — RELEASE TO CAST DEEP';
    case 'casting': return '…';
    case 'waiting': return 'WAIT FOR THE BITE — NIBBLES LIE';
    case 'bite': return 'PRESS NOW!';
    case 'fight': return 'HOLD TO LIFT · KEEP THE FISH IN THE GREEN';
    case 'card': return 'COUNTED! PRESS FOR THE NEXT CAST';
    case 'shop': return 'KEYS 1-3 BUY · SPACE: NEXT SPOT';
    case 'dayEnd': return 'THE DAY IS YOURS — PRESS TO FISH AGAIN';
    default: return '';
  }
}

export function render(t) {
  ctx.drawImage(staticLayer(state.phaseIndex), 0, 0);
  drawWater(ctx, state, t);
  drawDock(ctx);

  const pose = state.mode === 'dayEnd' ? 'hold'
    : state.mode === 'fight' ? 'fight' : 'cast';
  const grip = drawFisher(ctx, state, t, pose);

  // Underwater shadow of the fish that is about to bite.
  if (state.mode === 'bite' && state.hookedSpecies) {
    ctx.save();
    ctx.globalAlpha = 0.42;
    drawFish(ctx, state.bobber.x - 30, state.bobber.y + 48, 220, state.hookedSpecies, -0.12);
    ctx.restore();
    drawSplash(ctx, state.bobber.x, state.bobber.y, t, true);
  }

  const target = lineTarget(state, t);
  const bend = state.mode === 'fight' ? 1 : state.mode === 'bite' ? 0.45 : 0.12;
  if (state.mode !== 'dayEnd' && state.mode !== 'shop') {
    drawRodAndLine(ctx, grip, target, bend);
  }

  if (state.bobber && ['casting', 'waiting', 'bite'].includes(state.mode)) {
    const pos = state.mode === 'casting' ? target : state.bobber;
    const submerged = state.mode === 'bite' || state.nibbleT > 0;
    drawBobber(ctx, pos.x, pos.y, submerged, t);
    if (state.mode === 'waiting') {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 8, 44 + Math.sin(t * 3) * 7, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // The fighting fish at the surface, haloed, on the end of the line.
  if ((state.mode === 'fight' || state.mode === 'card') && state.hookedSpecies) {
    const fx = state.fishX;
    const fy = state.fishYpx + Math.sin(t * 5) * 5;
    const halo = ctx.createRadialGradient(fx, fy, 8, fx, fy, 150);
    halo.addColorStop(0, 'rgba(255,240,180,0.75)');
    halo.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(fx - 155, fy - 155, 310, 310);
    drawSplash(ctx, fx, fy + 26, t, true);
    drawFish(ctx, fx, fy, 230, state.hookedSpecies, -0.34 + Math.sin(t * 6) * 0.07);
  }

  // Day-end trophy: the golden koi held high beside the board.
  if (state.mode === 'dayEnd' && state.hookedSpecies) {
    const fx = 452;
    const fy = 286;
    const halo = ctx.createRadialGradient(fx, fy, 8, fx, fy, 190);
    halo.addColorStop(0, 'rgba(255,230,160,0.85)');
    halo.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(fx - 195, fy - 195, 390, 390);
    drawFish(ctx, fx, fy, 290, state.hookedSpecies, -0.1);
  }

  drawReeds(ctx, state, t);
  drawTopHud(ctx, state);

  const stakes = stakesFor();
  if (stakes) {
    const px = state.mode === 'dayEnd' ? STAKES_PX[2]
      : state.mode === 'bite' ? STAKES_PX[1] : STAKES_PX[0];
    const sx = state.mode === 'dayEnd' ? 360 : 640;
    drawStakes(ctx, stakes, px, sx, 150);
  }

  if (state.mode === 'bite') {
    ctx.font = 'bold 92px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e63946';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeText('!', state.bobber.x, state.bobber.y - 86);
    ctx.fillText('!', state.bobber.x, state.bobber.y - 86);
    ctx.textAlign = 'left';
  }

  if (state.mode === 'fight') {
    drawCatchBar(ctx, state);
    drawCatchCard(ctx, state);
  }
  if (state.mode === 'card') drawCatchCard(ctx, state);
  if (state.mode === 'castReady') drawPowerMeter(ctx, state);
  if (state.mode === 'shop' || state.mode === 'dayEnd') {
    drawBoard(ctx, state, state.mode === 'shop');
  }
  const prompt = promptFor();
  if (prompt && state.mode !== 'dayEnd') drawPrompt(ctx, prompt);
}

let last = performance.now();
let firstFrameMs = null;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  const t = shot ? 2.4 : now / 1000;
  const drawStart = performance.now();
  render(t);
  state.lastDrawMs = performance.now() - drawStart;
  if (firstFrameMs === null) firstFrameMs = Math.max(0, performance.now() - state.startedAt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Hooks for playtest measurement (not used by the game itself).
window.__glasswater = { state, press, release, render, firstFrame: () => firstFrameMs };
