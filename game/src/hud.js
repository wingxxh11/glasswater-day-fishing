// Interface that stays out of the water: a top strip for the count
// and the coins, one stakes line, the catch bar at the right edge
// (inset so a crop can never eat it), and the log/shop board.

import { PHASES, DAY_GOAL } from './config.js';
import { caughtCount, dayTotal, logRows } from './catchLog.js';
import { SHOP_ITEMS, canAfford, gearSummary } from './shop.js';
import { zoneHeight } from './reelFight.js';
import { drawFish } from './scene.js';

export const STAKES_PX = [46, 48, 56];
export const HUD_PX = 44;
export const DAY_TOTAL_PX = 56;
export const SAFE_INSET = 72;

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
}

export function drawTopHud(ctx, state) {
  const phase = PHASES[state.phaseIndex];
  pill(ctx, SAFE_INSET, 26, 1136, 72, 'rgba(16,32,48,0.78)');
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(phase.name, SAFE_INSET + 26, 63);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${HUD_PX}px system-ui, sans-serif`;
  ctx.textAlign = 'right';
  ctx.fillText(`${caughtCount(state)}/${DAY_GOAL} CAUGHT`, 1208 - 250, 63);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(1208 - 196, 62, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a00';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', 1208 - 196, 64);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${HUD_PX}px system-ui, sans-serif`;
  ctx.textAlign = 'right';
  ctx.fillText(String(state.coins), 1208 - 26, 63);
  ctx.textAlign = 'left';
}

export function drawStakes(ctx, text, px, x = 640, y = 148) {
  ctx.font = `bold ${px}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width;
  pill(ctx, x - w / 2 - 30, y - px * 0.72, w + 60, px * 1.44, 'rgba(180,40,30,0.88)');
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, x, y + 2);
  ctx.textAlign = 'left';
  return w;
}

export function drawPrompt(ctx, text, y = 664) {
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width;
  pill(ctx, 640 - w / 2 - 26, y - 28, w + 52, 56, 'rgba(16,32,48,0.8)');
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, 640, y + 1);
  ctx.textAlign = 'left';
}

// Vertical catch bar: fish marker, your zone, progress beside it.
export function drawCatchBar(ctx, state) {
  const f = state.fight;
  if (!f) return;
  const x = 1086;
  const y0 = 196;
  const h = 380;
  const zoneH = zoneHeight(state);
  pill(ctx, x - 18, y0 - 26, 122, h + 92, 'rgba(16,32,48,0.82)');
  ctx.fillStyle = '#7fc8e8';
  ctx.beginPath(); ctx.roundRect(x, y0, 52, h, 12); ctx.fill();
  const zoneY = y0 + (1 - f.zoneY - zoneH / 2) * h;
  ctx.fillStyle = f.inZone ? '#57cc5e' : '#ffd166';
  ctx.beginPath(); ctx.roundRect(x - 4, zoneY, 60, zoneH * h, 10); ctx.fill();
  const fishY = y0 + (1 - f.fishY) * h;
  if (state.hookedSpecies) drawFish(ctx, x + 26, fishY, 58, state.hookedSpecies);
  // Progress rail
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.roundRect(x + 66, y0, 20, h, 9); ctx.fill();
  ctx.fillStyle = f.progress > 0.65 ? '#57cc5e' : '#ffd166';
  const ph = Math.max(0, Math.min(1, f.progress)) * h;
  ctx.beginPath(); ctx.roundRect(x + 66, y0 + h - ph, 20, ph, 9); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('REEL!', x + 34, y0 + h + 38);
  ctx.textAlign = 'left';
}

export function drawPowerMeter(ctx, state) {
  const x = 470;
  const y = 600;
  const w = 420;
  pill(ctx, x - 18, y - 44, w + 36, 92, 'rgba(16,32,48,0.82)');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CAST POWER — deep water, rare fish', x, y - 16);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.roundRect(x, y + 2, w, 26, 12); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57cc5e'); grad.addColorStop(0.6, '#ffd166'); grad.addColorStop(1, '#e63946');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y + 2, Math.max(26, w * state.castPower), 26, 12); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w * 0.62, y - 2, 4, 34);
}

export function drawCatchCard(ctx, state) {
  const e = state.lastCatch;
  if (!e) return;
  const x = SAFE_INSET;
  const y = 512;
  pill(ctx, x, y, 486, 118, 'rgba(255,248,230,0.96)');
  drawFish(ctx, x + 82, y + 58, 126, e.species);
  ctx.fillStyle = '#20303e';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(e.name.toUpperCase(), x + 160, y + 42);
  ctx.fillStyle = '#b45f06';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText(`+${e.coins} coins${e.perfect ? ' ★' : ''}`, x + 160, y + 88);
}

// The day board: split scene + board, never a full-screen panel.
// Three species rows, one shop line, the day total big.
export function drawBoard(ctx, state, shopOpen) {
  const x = 716;
  const y = 128;
  const w = 492;
  const h = 532;
  pill(ctx, x, y, w, h, 'rgba(24,36,28,0.94)');
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(x + 8, y + 8, w - 16, h - 16, 14); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 42px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DAY LOG', x + 36, y + 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${HUD_PX}px system-ui, sans-serif`;
  ctx.textAlign = 'right';
  ctx.fillText(`${caughtCount(state)}/${DAY_GOAL}`, x + w - 36, y + 58);
  ctx.textAlign = 'left';

  const rows = logRows(state);
  rows.forEach((row, i) => {
    const ry = y + 128 + i * 84;
    pill(ctx, x + 30, ry - 34, w - 60, 70, 'rgba(255,255,255,0.1)');
    drawFish(ctx, x + 96, ry, 104, row.species);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText(row.short, x + 168, ry + 2);
    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'right';
    ctx.fillText(`${row.best}c`, x + w - 44, ry + 2);
    ctx.textAlign = 'left';
  });

  const shopY = y + 128 + Math.max(1, rows.length) * 84 + 16;
  if (shopOpen) {
    SHOP_ITEMS.forEach((item, i) => {
      const iy = shopY + i * 56;
      const ok = canAfford(state, item);
      ctx.fillStyle = ok ? '#ffffff' : 'rgba(255,255,255,0.42)';
      ctx.font = 'bold 32px system-ui, sans-serif';
      ctx.fillText(`${i + 1} ${item.name}`, x + 36, iy);
      ctx.textAlign = 'right';
      ctx.fillText(`${item.price}c`, x + w - 44, iy);
      ctx.textAlign = 'left';
    });
  } else {
    ctx.fillStyle = '#a8e6b0';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(`SHOP: ${gearSummary(state)}`, x + 36, shopY + 8);
  }

  ctx.fillStyle = '#ffd166';
  ctx.font = `bold ${DAY_TOTAL_PX}px system-ui, sans-serif`;
  ctx.fillText(`DAY TOTAL ${dayTotal(state)}`, x + 36, y + h - 44);
}
