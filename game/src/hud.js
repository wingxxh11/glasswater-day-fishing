import {PHASES, DAY_GOAL, TAU} from './config.js'; import {caughtCount, dayTotal, logRows} from './catchLog.js';
import {SHOP_ITEMS, canAfford} from './shop.js'; import {zoneHeight} from './reelFight.js';
import {drawFish} from './fishArt.js'; const bp = c => c.beginPath(), fl = c => c.fill(), sk = c => c.stroke();
const disc = (c, x, y, r) => { bp(c); c.arc(x, y, r, 0, TAU); fl(c); };
const ring = (c, x, y, r) => { bp(c); c.arc(x, y, r, 0, TAU); sk(c); };
const rr = (c, x, y, w, h, r) => { bp(c); c.roundRect(x, y, w, h, r); fl(c); };
const rrS = (c, x, y, w, h, r) => { bp(c); c.roundRect(x, y, w, h, r); sk(c); };
const font = px => `bold ${px}px system-ui, sans-serif`; export const STAKES_PX = [46, 48, 56];
export const HUD_PX = 44; export const DAY_TOTAL_PX = 56; export const SAFE_INSET = 72;
function pill(c, x, y, w, h, fill, r = 16){ c.fillStyle = fill;
 rr(c, x, y, w, h, r);
}
function coinIcon(c, x, y, r){ const g = c.createRadialGradient(x - r*.35, y - r*.35, 2, x, y, r);
 g.addColorStop(0, '#ffe9a0'); g.addColorStop(.7, '#ffd166'); g.addColorStop(1, '#e0a52e'); c.fillStyle = g;
 disc(c, x, y, r); c.strokeStyle = '#b97e14'; c.lineWidth = 2.4; ring(c, x, y, r - 3.5);
 c.fillStyle = '#8a5a00'; c.font = font(Math.round(r*1.15)); c.textAlign = 'center'; c.textBaseline = 'middle';
 c.fillText('c', x, y + 1);
}
function levelBar(c, x, y, w, level, max = 3){ c.fillStyle = 'rgba(255,255,255,.25)';
 rr(c, x, y, w, 9, 4.5); if(level > 0){ c.fillStyle = '#57cc5e';
  rr(c, x, y, Math.max(12, (w*level)/max), 9, 4.5);
 }
}
export function drawTopHud(c, st){ const phase = PHASES[st.phaseIndex];
 pill(c, SAFE_INSET, 26, 1136, 72, 'rgba(14,30,48,.82)'); c.strokeStyle = 'rgba(255,209,102,.35)';
 c.lineWidth = 2; rrS(c, SAFE_INSET + 2, 28, 1132, 68, 15); c.textBaseline = 'middle'; c.textAlign = 'left';
 c.fillStyle = '#ffd166'; c.font = font(36); c.fillText(phase.name, SAFE_INSET + 26, 52); c.font = font(24);
 let spotCursor = SAFE_INSET + 26; PHASES.forEach((p, i) => { const done = i < st.phaseIndex;
  const now = i === st.phaseIndex; const label = p.id.toUpperCase(); const labelW = c.measureText(label).width;
  c.fillStyle = now ? '#fff' : done ? '#57cc5e' : 'rgba(255,255,255,.5)'; c.fillText(label, spotCursor, 82);
  if(now){ c.fillStyle = '#ffd166';
   rr(c, spotCursor, 92, labelW, 5, 2.5);
  }
  spotCursor += labelW; if(i < 2){ c.fillStyle = 'rgba(255,255,255,.55)';
   c.fillText('›', spotCursor + 8, 82); spotCursor += 30;
  }
 }); SHOP_ITEMS.forEach((item, i) => { const x = 410 + i*94;
  const level = st.gear[item.id];
  pill(c, x, 36, 88, 52, level ? 'rgba(87,204,94,.22)' : 'rgba(255,255,255,.09)', 12);
  c.fillStyle = level ? '#fff' : 'rgba(255,255,255,.6)'; c.font = font(26); c.textAlign = 'center';
  c.fillText(item.id.toUpperCase(), x + 44, 54); levelBar(c, x + 16, 70, 56, level); c.textAlign = 'left';
 }); c.fillStyle = '#fff'; c.font = font(HUD_PX); c.textAlign = 'right';
 c.fillText(`${caughtCount(st)}/${DAY_GOAL} CAUGHT`, 1208 - 252, 63); coinIcon(c, 1208 - 196, 62, 17);
 c.fillStyle = '#fff'; c.font = font(HUD_PX); c.fillText(String(st.coins), 1208 - 26, 63); c.textAlign = 'left';
}
export function drawStakes(c, text, px, x = 640, y = 148){ c.font = font(px);
 c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(text).width;
 const bx = x - w/2 - 32; const by = y - px*.74; const bw = w + 64; const bh = px*1.48; c.save();
 c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
 const g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#d63a2c');
 g.addColorStop(1, '#a81e26'); pill(c, bx, by, bw, bh, g, 18); c.restore();
 c.strokeStyle = 'rgba(255,220,170,.85)'; c.lineWidth = 3; rrS(c, bx + 3, by + 3, bw - 6, bh - 6, 15);
 c.fillStyle = '#fff'; c.fillText(text, x, y + 2); c.textAlign = 'left'; return w;
}
export function drawPrompt(c, text, y = 664){ c.font = font(30);
 c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(text).width;
 pill(c, 640 - w/2 - 26, y - 28, w + 52, 56, 'rgba(14,30,48,.84)'); c.strokeStyle = 'rgba(255,255,255,.22)';
 c.lineWidth = 2; rrS(c, 640 - w/2 - 24, y - 26, w + 48, 52, 15); c.fillStyle = '#fff';
 c.fillText(text, 640, y + 1); c.textAlign = 'left';
}
export function drawCatchBar(c, st){ const f = st.fight;
 if(!f) return; const x = 1086; const y0 = 196; const h = 380; const zoneH = zoneHeight(st);
 pill(c, x - 18, y0 - 26, 122, h + 92, 'rgba(14,30,48,.86)'); c.strokeStyle = 'rgba(255,209,102,.35)';
 c.lineWidth = 2; rrS(c, x - 16, y0 - 24, 118, h + 88, 15);
 const water = c.createLinearGradient(0, y0, 0, y0 + h); water.addColorStop(0, '#9fd8f0');
 water.addColorStop(1, '#2e7ea6'); c.fillStyle = water; rr(c, x, y0, 52, h, 12);
 c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for(let i = 1; i < 5; i++){ bp(c);
  c.moveTo(x + 6, y0 + (h/5)*i); c.lineTo(x + 18, y0 + (h/5)*i); sk(c);
 }
 c.fillStyle = 'rgba(255,255,255,.55)'; for(let i = 0; i < 9; i++){ const bx = x + 12 + ((i*29)%30);
  const by = y0 + 24 + ((i*67)%(h - 48)); disc(c, bx, by, 2.6 + (i%3));
 }
 const zoneY = y0 + (1 - f.zoneY - zoneH/2)*h;
 const zoneGrad = c.createLinearGradient(0, zoneY, 0, zoneY + zoneH*h); if(f.inZone){
  zoneGrad.addColorStop(0, '#7ee787'); zoneGrad.addColorStop(1, '#35a852');
 } else { zoneGrad.addColorStop(0, '#ffd166');
  zoneGrad.addColorStop(1, '#e8a52e');
 }
 c.fillStyle = zoneGrad; rr(c, x - 4, zoneY, 60, zoneH*h, 10); c.strokeStyle = 'rgba(255,255,255,.85)';
 c.lineWidth = 2.5; rrS(c, x - 4, zoneY, 60, zoneH*h, 10); const fishY = y0 + (1 - f.fishY)*h;
 if(st.hookedSpecies)drawFish(c, x + 26, fishY, 60, st.hookedSpecies); c.fillStyle = 'rgba(255,255,255,.22)';
 rr(c, x + 66, y0, 20, h, 9); const ph = Math.max(0, Math.min(1, f.progress))*h;
 const progGrad = c.createLinearGradient(0, y0 + h - ph, 0, y0 + h);
 progGrad.addColorStop(0, f.progress > .65 ? '#7ee787' : '#ffd166');
 progGrad.addColorStop(1, f.progress > .65 ? '#35a852' : '#e8a52e'); c.fillStyle = progGrad;
 rr(c, x + 66, y0 + h - ph, 20, ph, 9); c.fillStyle = '#fff'; c.font = font(29); c.textAlign = 'center';
 c.textBaseline = 'middle'; c.fillText(`${Math.round(f.progress*100)}%`, x + 34, y0 - 2); c.font = font(31);
 c.fillText('REEL!', x + 34, y0 + h + 40); c.textAlign = 'left';
}
export function drawPowerMeter(c, st){ const x = 470;
 const y = 600; const w = 420; pill(c, x - 18, y - 44, w + 36, 92, 'rgba(14,30,48,.86)'); c.fillStyle = '#fff';
 c.font = font(26); c.textAlign = 'left'; c.textBaseline = 'middle';
 c.fillText('CAST POWER — deep water, rare fish', x, y - 16); c.fillStyle = 'rgba(255,255,255,.25)';
 rr(c, x, y + 2, w, 26, 12); const grad = c.createLinearGradient(x, 0, x + w, 0);
 grad.addColorStop(0, '#57cc5e'); grad.addColorStop(.6, '#ffd166'); grad.addColorStop(1, '#e63946');
 c.fillStyle = grad; rr(c, x, y + 2, Math.max(26, w*st.castPower), 26, 12); c.fillStyle = '#fff';
 c.fillRect(x + w*.62, y - 2, 4, 34); c.font = font(19); c.fillText('SHALLOW', x, y + 42);
 c.textAlign = 'right'; c.fillText('DEEP · RARE', x + w, y + 42); c.textAlign = 'left';
}
export function drawCatchCard(c, st){ const e = st.lastCatch;
 if(!e) return; const x = SAFE_INSET; const y = 506; c.save(); c.shadowColor = 'rgba(0,0,0,.35)';
 c.shadowBlur = 16; c.shadowOffsetY = 6; pill(c, x, y, 500, 128, 'rgba(255,248,230,.97)', 18); c.restore();
 c.strokeStyle = '#c9a86a'; c.lineWidth = 3; rrS(c, x + 4, y + 4, 492, 120, 15);
 drawFish(c, x + 92, y + 64, 142, e.species); c.textBaseline = 'middle'; c.textAlign = 'left';
 c.fillStyle = '#20303e'; c.font = font(38); c.fillText(e.name.toUpperCase(), x + 178, y + 40);
 if(st.mode === 'fight'){ c.fillStyle = '#b45f06';
  c.font = font(40); c.fillText(`${e.size} cm${e.perfect ? ' ★' : ''}`, x + 178, y + 88);
  pill(c, x + 344, y - 16, 156, 36, '#e8a52e', 10); c.fillStyle = '#20303e'; c.font = font(22);
  c.textAlign = 'center'; c.fillText('ON THE LINE', x + 422, y + 3); c.textAlign = 'left'; return;
 }
 c.fillStyle = '#b45f06'; c.font = font(36); const coinsText = `+${e.coins} coins${e.perfect ? ' ★' : ''}`;
 c.fillText(coinsText, x + 178, y + 86); const coinsW = c.measureText(coinsText).width; c.fillStyle = '#5a6b7a';
 c.font = font(30); c.fillText(`${e.size} cm`, x + 196 + coinsW, y + 88);
 pill(c, x + 398, y - 16, 102, 36, '#35a852', 10); c.fillStyle = '#fff'; c.font = font(22);
 c.textAlign = 'center'; c.fillText('LOG ✓', x + 449, y + 3); c.textAlign = 'left';
}
export function drawBoard(c, st, shopOpen){ const x = 716;
 const y = 128; const w = 492; const h = 532; c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 20;
 c.shadowOffsetY = 8; pill(c, x, y, w, h, 'rgba(22,38,30,.96)', 20); c.restore(); c.strokeStyle = '#c9a86a';
 c.lineWidth = 5; rrS(c, x + 8, y + 8, w - 16, h - 16, 15); c.textBaseline = 'middle'; c.textAlign = 'left';
 c.fillStyle = '#ffd166'; c.font = font(42); c.fillText('DAY LOG', x + 36, y + 52);
 pill(c, x + 222, y + 33, 146, 38, 'rgba(255,209,102,.18)', 11); c.strokeStyle = 'rgba(255,209,102,.6)';
 c.lineWidth = 2; rrS(c, x + 223, y + 34, 144, 36, 10); c.fillStyle = '#ffd166'; c.font = font(25);
 c.textAlign = 'center'; c.fillText(`TOP 3 OF ${caughtCount(st)}`, x + 295, y + 53); c.textAlign = 'left';
 c.fillStyle = '#fff'; c.font = font(HUD_PX); c.textAlign = 'right';
 c.fillText(`${caughtCount(st)}/${DAY_GOAL}`, x + w - 36, y + 52); c.textAlign = 'left';
 c.strokeStyle = 'rgba(201,168,106,.55)'; c.lineWidth = 2.5;
 bp(c); c.moveTo(x + 36, y + 82); c.lineTo(x + w - 36, y + 82); sk(c); const rows = logRows(st);
 rows.forEach((row, i) => { const ry = y + 122 + i*68;
  pill(c, x + 28, ry - 32, w - 56, 64, 'rgba(255,255,255,.1)', 13); drawFish(c, x + 98, ry, 112, row.species);
  c.fillStyle = '#fff'; c.font = font(40); c.fillText(row.short, x + 176, ry - 12);
  c.fillStyle = 'rgba(255,255,255,.75)'; c.font = font(29); c.fillText(`${row.bestSize} cm`, x + 178, ry + 20);
  coinIcon(c, x + w - 142, ry, 15); c.fillStyle = '#ffd166'; c.font = font(40); c.textAlign = 'right';
  c.fillText(`${row.best}c`, x + w - 42, ry + 1); c.textAlign = 'left';
 }); const shopY = y + 122 + Math.max(1, rows.length)*68 + 6; c.fillStyle = '#a8e6b0'; c.font = font(31);
 c.fillText(shopOpen ? 'SHORE SHOP · KEYS 1-3' : 'SHORE SHOP', x + 36, shopY);
 c.fillStyle = 'rgba(255,255,255,.85)'; c.font = font(28); c.textAlign = 'right';
 c.fillText(`wallet ${st.coins}c`, x + w - 36, shopY); c.textAlign = 'left'; SHOP_ITEMS.forEach((item, i) => {
  const cx = x + 28 + i*150; const cy = shopY + 18; const cw = 138; const chh = 102;
  const level = st.gear[item.id]; const ok = canAfford(st, item);
  pill(c, cx, cy, cw, chh, level ? 'rgba(87,204,94,.18)' : 'rgba(255,255,255,.09)', 13);
  c.strokeStyle = level ? 'rgba(87,204,94,.65)' : 'rgba(255,255,255,.25)'; c.lineWidth = 2.5;
  rrS(c, cx + 2, cy + 2, cw - 4, chh - 4, 11); const [firstWord, secondWord] = item.name.split(' ');
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = font(27); c.fillText(firstWord, cx + cw/2, cy + 27);
  c.fillStyle = level ? '#a8e6b0' : '#fff';
  c.fillText(level ? `${secondWord} Lv${level}` : secondWord, cx + cw/2, cy + 57);
  coinIcon(c, cx + cw/2 - 40, cy + 86, 12); c.fillStyle = ok||level ? '#ffd166' : 'rgba(255,209,102,.5)';
  c.font = font(33); c.fillText(`${item.price}c`, cx + cw/2 + 15, cy + 87); c.textAlign = 'left'; if(shopOpen){
   pill(c, cx + 8, cy + 8, 30, 30, '#ffd166', 8); c.fillStyle = '#20303e'; c.font = font(22);
   c.textAlign = 'center'; c.fillText(String(i + 1), cx + 23, cy + 24); c.textAlign = 'left';
  }
 }); c.fillStyle = '#ffd166'; c.font = font(DAY_TOTAL_PX);
 c.fillText(`DAY TOTAL ${dayTotal(st)}`, x + 36, y + h - 40);
}
