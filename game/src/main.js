import {VIEW_W,VIEW_H,PHASES,SPECIES,makeRng,TAU} from './config.js';
import {chargePower,launchCast,updateCast} from './cast.js';
import {updateWaiting,updateBite,pressHook} from './bite.js'; import {updateFight} from './reelFight.js';
import {phaseComplete,dayComplete} from './catchLog.js'; import {buyItem,SHOP_ITEMS} from './shop.js';
import {playEvent} from './audio.js'; import { staticLayer,drawWater,drawDock,drawReeds,drawSplash,
  drawFisher,drawRodAndLine,drawBobber,lineTarget,
} from './scene.js'; import {drawFish} from './fishArt.js'; import {
  drawTopHud,drawStakes,drawPrompt,drawCatchBar,drawPowerMeter,drawCatchCard,drawBoard,STAKES_PX,
} from './hud.js'; const bp = c => c.beginPath(),fl = c => c.fill(),sk = c => c.stroke();
const params = new URLSearchParams(location.search); const shot = params.get('shot');

export function newGame(seed = 'glasswater-1') { return {
    rng: makeRng(seed),phaseIndex: 0,phaseCaught: 0,mode: 'castReady',modeT: 0,castPower: 0,castDir: 1,
    charging: false,holding: false,bobber: null,nibbles: 0,nibbleT: 0,nextNibble: 0,biteAt: 0,
    hookedSpecies: null,hookedSize: 0,fight: null,fishX: 820,fishYpx: 508,log: [],coins: 0,
    gear: {rod: 0,line: 0,bait: 0},lastCatch: null,message: '',shopNote: '',splash: null,
    startedAt: performance.now(),firstBiteAt: null,
  };
}
const st = newGame(params.get('seed') || 'glasswater-1'); const canvas = document.getElementById('game');
canvas.width = VIEW_W; canvas.height = VIEW_H; const c = canvas.getContext('2d');

function seedCatch(phaseIndex,speciesIndex,size,coins,perfect = false) {
  const sp = SPECIES[phaseIndex][speciesIndex]; st.log.push({
    name: sp.name,short: sp.short,size,coins,perfect,phase: PHASES[phaseIndex].name,species: sp,
  }); st.coins += coins; return st.log[st.log.length - 1];
}

function stageShot(name) { if (name === 'cover') {
    st.phaseIndex = 0; st.phaseCaught = 2; seedCatch(0,0,24,12); seedCatch(0,0,28,14);
    seedCatch(0,1,44,28,true); st.mode = 'fight'; st.hookedSpecies = SPECIES[0][1]; st.hookedSize = 44;
    st.fishX = 828; st.fishYpx = 498; st.gear.bait = 1; st.fight = {
      fishY: .62,fishTarget: .62,fishVel: 0,zoneY: .6,zoneVel: 0,
      progress: .7,retargetIn: 9,perfect: true,inZone: true,
    }; st.lastCatch = st.log[st.log.length - 1]; st.bobber = {x: 836,y: 502,power: .72};
  } else if (name === 'bite') { st.phaseIndex = 1;
    st.phaseCaught = 2; seedCatch(0,0,24,12); seedCatch(0,1,44,28,true); seedCatch(0,2,40,42);
    seedCatch(1,0,38,24); seedCatch(1,1,28,28); st.mode = 'bite'; st.gear.rod = 1;
    st.hookedSpecies = SPECIES[1][2]; st.hookedSize = 62; st.bobber = {x: 884,y: 516,power: .66};
    st.fishX = 884; st.fishYpx = 548;
  } else if (name === 'log') { st.phaseIndex = 2;
    st.phaseCaught = 2; seedCatch(0,0,22,6); seedCatch(0,0,24,6); seedCatch(0,1,40,18,true);
    seedCatch(1,0,34,8); seedCatch(1,1,26,5); seedCatch(1,2,58,32); seedCatch(2,0,52,5);
    seedCatch(2,2,58,68,true); st.gear.rod = 1; st.gear.line = 1; st.gear.bait = 1; st.mode = 'dayEnd';
    st.hookedSpecies = SPECIES[2][2]; st.hookedSize = 58; st.lastCatch = st.log[st.log.length - 1];
  }
}
if (shot)stageShot(shot);

function advanceAfterCard() { if (dayComplete(st)) {
    st.mode = 'dayEnd';
  } else if (phaseComplete(st)) { st.mode = 'shop';
  } else { st.mode = 'castReady';
    st.castPower = 0; st.castDir = 1;
  }
  st.modeT = 0; st.fight = null; st.bobber = null;
}

function nextPhase() { st.phaseIndex = Math.min(2,st.phaseIndex + 1);
  st.phaseCaught = 0; st.mode = 'castReady'; st.modeT = 0; st.castPower = 0; st.castDir = 1;
}

function press() { if (shot) return;
  const events = []; if (st.mode === 'castReady') { st.charging = true;
  } else if (st.mode === 'waiting' || st.mode === 'bite') { pressHook(st,events);
  } else if (st.mode === 'fight') { st.holding = true;
  } else if (st.mode === 'card') { advanceAfterCard();
  } else if (st.mode === 'shop') { nextPhase();
  } else if (st.mode === 'dayEnd') { Object.assign(st,newGame('glasswater-' + Date.now()));
  }
  events.forEach(playEvent);
}

function release() { if (shot) return;
  if (st.mode === 'castReady' && st.charging) { st.charging = false;
    launchCast(st); playEvent('cast');
  }
  st.holding = false;
}
window.addEventListener('keydown',(e) => { if (e.repeat) return;
  if (e.code === 'Space' || e.code === 'Enter') {e.preventDefault(); press(); }
  if (st.mode === 'shop' && ['1','2','3'].includes(e.key)) {
    if (buyItem(st,SHOP_ITEMS[Number(e.key) - 1].id))playEvent('buy');
  }
}); window.addEventListener('keyup',(e) => { if (e.code === 'Space' || e.code === 'Enter')release();
}); canvas.addEventListener('pointerdown',press); window.addEventListener('pointerup',release);

function update(dt) { if (shot) return;
  const events = []; st.modeT += dt; if (st.splash)st.splash.t += dt;
  if (st.mode === 'castReady' && st.charging)chargePower(st,dt); else if (st.mode === 'casting')updateCast(st,dt);
  else if (st.mode === 'waiting')updateWaiting(st,dt,events); else if (st.mode === 'bite') {
    if (st.firstBiteAt === null)st.firstBiteAt = performance.now() - st.startedAt; updateBite(st,dt,events);
  } else if (st.mode === 'fight')updateFight(st,dt,st.holding,events);
  else if (st.mode === 'escaped' && st.modeT > 1.6) { st.mode = 'castReady';
    st.castPower = 0; st.castDir = 1; st.bobber = null; st.fight = null;
  }
  events.forEach(playEvent);
}

function stakesFor() { if (st.mode === 'fight') {
    const rare = st.hookedSpecies && st.hookedSpecies.rare; return rare ? 'RARE FISH ON!' : 'FISH ON!';
  }
  if (st.mode === 'bite') return 'BITE! HOOK IT!'; if (st.mode === 'dayEnd') return 'GOLDEN KOI!';
  if (st.mode === 'shop') return 'SHORE SHOP'; if (st.mode === 'escaped') return st.message || 'IT GOT AWAY!';
  return null;
}

function promptFor() { switch (st.mode) {
    case 'castReady': return 'HOLD SPACE / MOUSE — RELEASE TO CAST DEEP'; case 'casting': return '…';
    case 'waiting': return 'WAIT FOR THE BITE — NIBBLES LIE'; case 'bite': return 'PRESS NOW!';
    case 'fight': return 'HOLD TO LIFT · KEEP THE FISH IN THE GREEN';
    case 'card': return 'COUNTED! PRESS FOR THE NEXT CAST'; case 'shop': return 'KEYS 1-3 BUY · SPACE: NEXT SPOT';
    case 'dayEnd': return 'THE DAY IS YOURS — PRESS TO FISH AGAIN'; default: return '';
  }
}

export function render(t) { c.drawImage(staticLayer(st.phaseIndex),0,0);
  drawWater(c,st,t); drawDock(c,st); const pose = st.mode === 'dayEnd' ? 'hold'
    : st.mode === 'fight' ? 'fight' : 'cast';
  const grip = drawFisher(c,st,t,pose); c.save(); c.globalAlpha = .15; const cruise = SPECIES[st.phaseIndex];
  drawFish(c,612 + Math.sin(t*.35)*26,624,112,cruise[0],.04);
  drawFish(c,968 + Math.cos(t*.28)*22,686,88,cruise[1],-.03,true); c.restore();
  if (st.mode === 'bite' && st.hookedSpecies) { c.save();
    c.globalAlpha = .58; drawFish(c,st.bobber.x + 120,st.bobber.y + 70,272,st.hookedSpecies,.34);
    c.restore(); c.fillStyle = 'rgba(120,200,235,.13)'; bp(c);
    c.ellipse(st.bobber.x + 92,st.bobber.y + 66,158,40,.12,0,TAU); fl(c);
    [[70,16,.7,4.5],[112,25,.45,4],[156,34,.28,3.5]].forEach(([rx,ry,a,lw]) => {
      c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = lw; bp(c);
      c.ellipse(st.bobber.x,st.bobber.y + 12,rx,ry,0,0,TAU); sk(c);
    }); c.strokeStyle = '#e88ca0'; c.lineWidth = 5; c.lineCap = 'round'; bp(c);
    c.moveTo(st.bobber.x,st.bobber.y + 16);
    c.quadraticCurveTo(st.bobber.x + 12,st.bobber.y + 30,st.bobber.x + 2,st.bobber.y + 42); sk(c);
    drawSplash(c,st.bobber.x,st.bobber.y,t,true);
  }
  const target = lineTarget(st,t); const bend = st.mode === 'fight' ? 1 : st.mode === 'bite' ? .45 : .12;
  if (st.mode !== 'dayEnd' && st.mode !== 'shop') { drawRodAndLine(c,grip,target,bend,t);
  }
  if (st.bobber && ['casting','waiting','bite'].includes(st.mode)) {
    const pos = st.mode === 'casting' ? target : st.bobber; const submerged = st.mode === 'bite' || st.nibbleT > 0;
    drawBobber(c,pos.x,pos.y,submerged,t); if (st.mode === 'waiting') { c.strokeStyle = 'rgba(255,255,255,.5)';
      c.lineWidth = 2.5; bp(c); c.ellipse(pos.x,pos.y + 8,44 + Math.sin(t*3)*7,11,0,0,TAU); sk(c);
    }
  }
  if ((st.mode === 'fight' || st.mode === 'card') && st.hookedSpecies) { const fx = st.fishX;
    const fy = st.fishYpx + Math.sin(t*5)*5; const halo = c.createRadialGradient(fx,fy,8,fx,fy,150);
    halo.addColorStop(0,'rgba(255,240,180,.75)'); halo.addColorStop(1,'rgba(255,240,180,0)');
    c.fillStyle = halo; c.fillRect(fx - 155,fy - 155,310,310); drawSplash(c,fx,fy + 30,t,true);
    drawFish(c,fx,fy,264,st.hookedSpecies,-.34 + Math.sin(t*6)*.07); c.strokeStyle = 'rgba(255,255,255,.75)';
    c.lineWidth = 2; for (let i = 0; i < 7; i++) { const bx = fx - 110 + ((i*43)%190);
      const by = fy + 44 + ((i*29)%46) - Math.abs(Math.sin(t*3 + i*1.7))*14;
      bp(c); c.arc(bx,by,3.5 + (i%3)*1.8,0,TAU); sk(c);
    }
  }
  if (st.mode === 'dayEnd' && st.hookedSpecies) { const fx = 508;
    const fy = 352; const halo = c.createRadialGradient(fx,fy,8,fx,fy,205);
    halo.addColorStop(0,'rgba(255,230,160,.85)'); halo.addColorStop(1,'rgba(255,230,160,0)');
    c.fillStyle = halo; c.fillRect(fx - 210,fy - 210,420,420); const mouthX = fx - 156; const mouthY = fy - 35;
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; bp(c); c.moveTo(grip.gripX,grip.gripY);
    c.quadraticCurveTo(grip.gripX + 8,(grip.gripY + mouthY)/2,mouthX,mouthY); sk(c); c.strokeStyle = '#d9dee3';
    c.lineWidth = 3.5; bp(c); c.arc(mouthX,mouthY,9,0,TAU); sk(c);
    drawFish(c,fx,fy,320,st.hookedSpecies,.22); c.fillStyle = 'rgba(255,230,150,.95)';
    for (let i = 0; i < 10; i++) { const sx = fx - 130 + ((i*61)%270);
      const sy = fy - 62 + ((i*37)%110); const r = 3 + Math.abs(Math.sin(t*3 + i*2.1))*5; bp(c);
      c.moveTo(sx,sy - r); c.lineTo(sx + r*.3,sy); c.lineTo(sx,sy + r); c.lineTo(sx - r*.3,sy);
      c.closePath(); fl(c);
    }
  }
  drawReeds(c,st,t); drawTopHud(c,st); const stakes = stakesFor(); if (stakes) {
    const px = st.mode === 'dayEnd' ? STAKES_PX[2] : st.mode === 'bite' ? STAKES_PX[1] : STAKES_PX[0];
    const sx = st.mode === 'dayEnd' ? 382 : 640; drawStakes(c,stakes,px,sx,150);
  }
  if (st.mode === 'bite') { c.font = 'bold 92px system-ui, sans-serif';
    c.textAlign = 'center'; c.fillStyle = '#e63946'; c.strokeStyle = '#fff'; c.lineWidth = 10;
    c.strokeText('!',st.bobber.x,st.bobber.y - 86); c.fillText('!',st.bobber.x,st.bobber.y - 86);
    c.textAlign = 'left';
  }
  if (st.mode === 'fight') { drawCatchBar(c,st);
    drawCatchCard(c,st);
  }
  if (st.mode === 'card')drawCatchCard(c,st); if (st.mode === 'castReady')drawPowerMeter(c,st);
  if (st.mode === 'shop' || st.mode === 'dayEnd') { drawBoard(c,st,st.mode === 'shop');
  }
  const prompt = promptFor(); if (prompt && st.mode !== 'dayEnd')drawPrompt(c,prompt);
}
let last = performance.now(); let firstFrameMs = null;

function frame(now) {
  const dt = Math.min(.05,(now - last)/1000); last = now; update(dt); const t = shot ? 2.4 : now/1000;
  const drawStart = performance.now(); render(t); st.lastDrawMs = performance.now() - drawStart;
  if (firstFrameMs === null)firstFrameMs = Math.max(0,performance.now() - st.startedAt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__glasswater = {state: st,press,release,render,firstFrame: () => firstFrameMs};
