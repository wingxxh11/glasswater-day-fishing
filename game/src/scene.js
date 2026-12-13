// The scene: sky, hills, water, dock, fisher, fish. Everything is
// drawn, nothing is loaded. The static layer (sky, hills, far shore)
// is pre-rendered once per spot; water light and actors move on top.

import { VIEW_W, VIEW_H, PHASES } from './config.js';
import { bobberFlightPos } from './cast.js';

const staticCache = new Map();

function gradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function staticLayer(phaseIndex) {
  if (staticCache.has(phaseIndex)) return staticCache.get(phaseIndex);
  const p = PHASES[phaseIndex];
  const c = document.createElement('canvas');
  c.width = VIEW_W; c.height = VIEW_H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = gradient(ctx, 0, 470, [[0, p.skyTop], [0.55, p.skyMid], [1, p.skyLow]]);
  ctx.fillRect(0, 0, VIEW_W, 470);

  // Sun with a halo, low over the water at dawn and dusk.
  const halo = ctx.createRadialGradient(p.sunX, p.sunY, 10, p.sunX, p.sunY, 210);
  halo.addColorStop(0, 'rgba(255,244,200,0.85)');
  halo.addColorStop(0.35, 'rgba(255,214,150,0.35)');
  halo.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(p.sunX - 220, p.sunY - 220, 440, 440);
  ctx.fillStyle = p.sun;
  ctx.beginPath(); ctx.arc(p.sunX, p.sunY, 44, 0, Math.PI * 2); ctx.fill();

  // Clouds as soft stacked ellipses.
  ctx.fillStyle = 'rgba(255,246,230,0.34)';
  const clouds = [[210, 110, 150], [520, 76, 110], [980, 150, 170], [1180, 84, 100]];
  for (const [x, y, w] of clouds) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(x + i * w * 0.22 - w * 0.3, y + (i % 2) * 10, w * 0.34, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Two hill ridges and a pine shore.
  ctx.fillStyle = p.hill;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(300, 300, 620, 408);
  ctx.quadraticCurveTo(940, 320, 1280, 420);
  ctx.lineTo(1280, 470); ctx.lineTo(0, 470); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(0, 462);
  ctx.quadraticCurveTo(420, 386, 820, 448);
  ctx.quadraticCurveTo(1080, 410, 1280, 452);
  ctx.lineTo(1280, 486); ctx.lineTo(0, 486); ctx.closePath(); ctx.fill();
  ctx.fillStyle = p.reed;
  for (let x = 18; x < 1280; x += 46) {
    const h = 44 + ((x * 37) % 40);
    const y = 470 - ((x * 13) % 18);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + 13, y - h); ctx.lineTo(x + 26, y);
    ctx.closePath(); ctx.fill();
  }
  staticCache.set(phaseIndex, c);
  return c;
}

export function drawWater(ctx, state, t) {
  const p = PHASES[state.phaseIndex];
  ctx.fillStyle = gradient(ctx, 462, VIEW_H, [[0, p.waterTop], [1, p.waterLow]]);
  ctx.fillRect(0, 462, VIEW_W, VIEW_H - 462);

  // Sun path on the water: broken bright dashes under the sun.
  ctx.save();
  for (let i = 0; i < 46; i++) {
    const y = 472 + i * 5.4;
    const spread = 26 + i * 3.2;
    const wob = Math.sin(t * 1.7 + i * 1.9) * 14;
    const w = 18 + ((i * 53) % 46);
    ctx.fillStyle = `rgba(255,226,160,${0.5 - i * 0.008})`;
    ctx.fillRect(p.sunX - spread / 2 + wob + ((i * 29) % 30), y, w, 3);
  }
  ctx.restore();

  // Ripple rings drifting across the surface.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + Math.sin(t * 0.6 + i) * 18) % 1280;
    const y = 492 + ((i * 61) % 200);
    const r = 16 + ((i * 31) % 34) + Math.sin(t * 2 + i * 2.4) * 3;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // Lily pads at dawn, river rocks at midday, lantern glow at dusk.
  if (state.phaseIndex === 0) {
    for (const [x, y, r] of [[700, 620, 34], [790, 652, 26], [1010, 600, 30], [420, 668, 28]]) {
      ctx.fillStyle = '#2e7d4f';
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0.4, Math.PI * 2 - 0.4); ctx.fill();
      ctx.fillStyle = '#f7a8c4';
      ctx.beginPath(); ctx.arc(x + 8, y - 6, 7, 0, Math.PI * 2); ctx.fill();
    }
  } else if (state.phaseIndex === 1) {
    for (const [x, y, r] of [[640, 640, 52], [920, 676, 66], [1120, 616, 44]]) {
      ctx.fillStyle = '#6b7c8c';
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.28, r * 0.4, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    for (const x of [560, 820, 1080]) {
      const g = ctx.createRadialGradient(x, 560, 4, x, 560, 90);
      g.addColorStop(0, 'rgba(255,190,90,0.55)');
      g.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 95, 465, 190, 190);
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.arc(x, 512, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2a2118'; ctx.lineWidth = 3;
      ctx.strokeRect(x - 13, 496, 26, 34);
    }
  }
}

export function drawDock(ctx) {
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(60, 486, 330, 22);
  ctx.fillStyle = '#6f4c2c';
  for (let x = 66; x < 386; x += 42) ctx.fillRect(x, 486, 36, 22);
  ctx.fillStyle = '#453016';
  for (const x of [92, 210, 340]) ctx.fillRect(x, 508, 20, 130);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(60, 642, 330, 12);
  // Bucket with the day's keepers beside the fisher.
  ctx.fillStyle = '#38618c';
  ctx.beginPath();
  ctx.moveTo(318, 438); ctx.lineTo(376, 438); ctx.lineTo(366, 488); ctx.lineTo(328, 488);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9fd4e8';
  ctx.beginPath(); ctx.ellipse(347, 440, 28, 7, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawReeds(ctx, state, t) {
  const p = PHASES[state.phaseIndex];
  ctx.strokeStyle = p.reed;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const x = 14 + i * 9 + ((i * 17) % 8);
    const sway = Math.sin(t * 1.3 + i) * 7;
    ctx.beginPath();
    ctx.moveTo(x, 720);
    ctx.quadraticCurveTo(x + sway * 0.4, 620, x + sway, 540 - ((i * 23) % 60));
    ctx.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const x = 1170 + i * 8;
    const sway = Math.sin(t * 1.1 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(x, 720);
    ctx.quadraticCurveTo(x + sway * 0.4, 640, x + sway, 576 - ((i * 19) % 44));
    ctx.stroke();
  }
}

// A fish you can name by its paint: bars, spots, scales, a stripe,
// koi patches. Drawn facing left, length in pixels.
export function drawFish(ctx, x, y, len, species, angle = 0, flip = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  const h = len * 0.42;
  // Tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.36, 0);
  ctx.lineTo(len * 0.62, -h * 0.72);
  ctx.quadraticCurveTo(len * 0.52, 0, len * 0.62, h * 0.72);
  ctx.closePath(); ctx.fill();
  // Body
  const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  bodyGrad.addColorStop(0, species.body);
  bodyGrad.addColorStop(0.62, species.body);
  bodyGrad.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.quadraticCurveTo(-len * 0.18, -h * 0.62, len * 0.22, -h * 0.4);
  ctx.quadraticCurveTo(len * 0.44, -h * 0.16, len * 0.42, 0);
  ctx.quadraticCurveTo(len * 0.44, h * 0.16, len * 0.22, h * 0.4);
  ctx.quadraticCurveTo(-len * 0.18, h * 0.62, -len / 2, 0);
  ctx.fill();
  // Dorsal fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.08, -h * 0.46);
  ctx.quadraticCurveTo(len * 0.1, -h * 0.95, len * 0.3, -h * 0.36);
  ctx.quadraticCurveTo(len * 0.08, -h * 0.3, -len * 0.08, -h * 0.46);
  ctx.fill();
  // Pattern, clipped to the body
  ctx.save();
  ctx.clip();
  if (species.pattern === 'bars') {
    ctx.fillStyle = 'rgba(90,50,10,0.5)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.28 + i * len * 0.17, -h / 2, len * 0.07, h);
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(30,24,14,0.72)';
    for (let i = 0; i < 20; i++) {
      const sx = -len * 0.4 + ((i * 47) % 100) / 100 * len * 0.78;
      const sy = -h * 0.36 + ((i * 31) % 100) / 100 * h * 0.66;
      ctx.beginPath(); ctx.arc(sx, sy, len * 0.036, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(247,120,90,0.8)';
    ctx.beginPath(); ctx.ellipse(-len * 0.3, h * 0.08, len * 0.09, h * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  } else if (species.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(20,40,20,0.55)';
    ctx.fillRect(-len / 2, -h * 0.1, len, h * 0.2);
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = '#e4572e';
    for (const [px, py, r] of [[-0.3, -0.14, 0.13], [0.02, 0.1, 0.16], [0.28, -0.18, 0.11]]) {
      ctx.beginPath(); ctx.ellipse(px * len, py * h * 2, r * len, r * len * 0.66, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.ellipse(-0.12 * len, 0.16 * h * 2, 0.1 * len, 0.07 * len, -0.3, 0, Math.PI * 2); ctx.fill();
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(70,110,140,0.5)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.34 + i * len * 0.13, -h * 0.24 + row * h * 0.24, len * 0.07, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
  // Gill, pectoral fin, eye, mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-len * 0.3, 0, h * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.ellipse(-len * 0.14, h * 0.22, len * 0.11, h * 0.16, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-len * 0.38, -h * 0.14, len * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202c';
  ctx.beginPath(); ctx.arc(-len * 0.39, -h * 0.14, len * 0.026, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-len * 0.48, h * 0.06, len * 0.045, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

export function drawSplash(ctx, x, y, t, big = false) {
  const r = (big ? 90 : 52) * (0.7 + 0.3 * Math.sin(t * 6));
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y, r * (0.55 + i * 0.3), r * (0.16 + i * 0.09), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < (big ? 22 : 12); i++) {
    const a = (i / 22) * Math.PI - Math.PI;
    const d = (big ? 78 : 44) * (0.55 + ((i * 37) % 50) / 90);
    const dx = Math.cos(a) * d;
    const dy = Math.sin(a) * d * 0.72 - Math.abs(Math.sin(t * 7 + i)) * 16;
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

// The fisher: hat, orange jacket, braced legs on the dock. Rod bend
// and arm pose follow what the line is doing.
export function drawFisher(ctx, state, t, pose) {
  const x = 228;
  const feetY = 488;
  const lean = pose === 'fight' ? -12 : pose === 'hold' ? 8 : 0;
  const hipX = x + lean * 0.4;
  const hipY = feetY - 118;
  const shoulderX = x + lean;
  const shoulderY = hipY - 104;

  // Legs and boots
  ctx.strokeStyle = '#2e4055';
  ctx.lineWidth = 21;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(x - 34, feetY - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(x + 44, feetY - 8); ctx.stroke();
  ctx.fillStyle = '#24303e';
  ctx.fillRect(x - 58, feetY - 14, 44, 15);
  ctx.fillRect(x + 26, feetY - 14, 46, 15);

  // Jacket torso
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(hipX - 34, hipY + 12);
  ctx.quadraticCurveTo(shoulderX - 40, shoulderY + 30, shoulderX - 26, shoulderY - 6);
  ctx.lineTo(shoulderX + 30, shoulderY - 6);
  ctx.quadraticCurveTo(shoulderX + 42, shoulderY + 44, hipX + 36, hipY + 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c7431f';
  ctx.fillRect(shoulderX - 4, shoulderY - 2, 9, 118);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(hipX - 36, hipY - 2, 74, 12);

  // Head, hair, wide hat
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(shoulderX + 4, shoulderY - 38, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath(); ctx.arc(shoulderX - 8, shoulderY - 30, 22, Math.PI * 0.7, Math.PI * 1.75); ctx.fill();
  ctx.fillStyle = '#f4d35e';
  ctx.beginPath(); ctx.ellipse(shoulderX + 4, shoulderY - 58, 52, 13, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(shoulderX + 2, shoulderY - 68, 30, 17, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202c';
  ctx.beginPath(); ctx.arc(shoulderX + 20, shoulderY - 40, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(shoulderX + 18, shoulderY - 26, 8, 0.3, 1.7); ctx.stroke();

  // Arms to the rod grip; raised high when holding the catch up.
  const gripX = pose === 'hold' ? shoulderX + 66 : shoulderX + 74;
  const gripY = pose === 'hold' ? shoulderY - 74 : shoulderY + 34;
  ctx.strokeStyle = '#e4572e';
  ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(shoulderX + 18, shoulderY + 12);
  ctx.quadraticCurveTo(shoulderX + 58, gripY + 16, gripX, gripY); ctx.stroke();
  ctx.strokeStyle = '#c7431f';
  ctx.beginPath(); ctx.moveTo(shoulderX - 14, shoulderY + 16);
  ctx.quadraticCurveTo(shoulderX + 30, gripY + 40, gripX - 16, gripY + 14); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(gripX, gripY, 11, 0, Math.PI * 2); ctx.fill();
  return { gripX, gripY, shoulderX, shoulderY };
}

// Rod and line. Bend deepens under fight load; the line runs taut
// from the tip to whatever is on the end of it.
export function drawRodAndLine(ctx, grip, target, bend) {
  const tipX = grip.gripX + 238 - bend * 66;
  const tipY = grip.gripY - 148 + bend * 92;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.gripX - 34, grip.gripY + 22);
  ctx.quadraticCurveTo(grip.gripX + 150, grip.gripY - 118 + bend * 30, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(grip.gripX - 34, grip.gripY + 22);
  ctx.quadraticCurveTo(grip.gripX + 150, grip.gripY - 122 + bend * 30, tipX, tipY);
  ctx.stroke();
  // Reel
  ctx.fillStyle = '#d9dee3';
  ctx.beginPath(); ctx.arc(grip.gripX + 6, grip.gripY + 20, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#38618c';
  ctx.beginPath(); ctx.arc(grip.gripX + 6, grip.gripY + 20, 6, 0, Math.PI * 2); ctx.fill();
  if (target) {
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    const sag = bend > 0.4 ? 6 : 34;
    ctx.quadraticCurveTo((tipX + target.x) / 2, (tipY + target.y) / 2 + sag, target.x, target.y);
    ctx.stroke();
  }
  return { tipX, tipY };
}

export function drawBobber(ctx, x, y, submerged, t) {
  const bob = submerged ? 7 : Math.sin(t * 2.6) * 3;
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(x, y + bob, 13, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y + bob, 13, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,44,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y + bob, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y + bob - 12); ctx.lineTo(x, y + bob - 26); ctx.stroke();
}

export function lineTarget(state, t) {
  if (state.mode === 'casting' && state.bobber) return bobberFlightPos(state.bobber);
  if (state.mode === 'fight' || state.mode === 'card') {
    return { x: state.fishX, y: state.fishYpx + Math.sin(t * 5) * 5 };
  }
  if (state.bobber) return { x: state.bobber.x, y: state.bobber.y };
  return null;
}
