import {VIEW_W, VIEW_H, PHASES, TAU, PI} from './config.js'; import {bobberFlightPos} from './cast.js';
const bp = c => c.beginPath(), fl = c => c.fill(), sk = c => c.stroke();
const ell = (c, x, y, rx, ry, rot = 0) => { bp(c); c.ellipse(x, y, rx, ry, rot, 0, TAU); fl(c); };
const ellS = (c, x, y, rx, ry, rot = 0) => { bp(c); c.ellipse(x, y, rx, ry, rot, 0, TAU); sk(c); };
const disc = (c, x, y, r) => { bp(c); c.arc(x, y, r, 0, TAU); fl(c); };
const ring = (c, x, y, r) => { bp(c); c.arc(x, y, r, 0, TAU); sk(c); };
const rr = (c, x, y, w, h, r) => { bp(c); c.roundRect(x, y, w, h, r); fl(c); };
export {drawFish} from './fishArt.js'; const staticCache = new Map(); function hash(n){
 const v = Math.sin(n*127.1 + 311.7)*43758.5453; return v - Math.floor(v);
}
function gradient(c, y0, y1, stops){ const g = c.createLinearGradient(0, y0, 0, y1);
 for(const [at, color] of stops)g.addColorStop(at, color); return g;
}
export function staticLayer(phaseIndex){ if(staticCache.has(phaseIndex)) return staticCache.get(phaseIndex);
 const p = PHASES[phaseIndex]; const cv = document.createElement('canvas');
 cv.width = VIEW_W; cv.height = VIEW_H; const c = cv.getContext('2d');
 c.fillStyle = gradient(c, 0, 470, [[0, p.skyTop], [.55, p.skyMid], [1, p.skyLow]]);
 c.fillRect(0, 0, VIEW_W, 470); for(let i = 0; i < 240; i++){ const y = hash(i*3 + phaseIndex)**1.6*450;
  const x = hash(i*7 + 1)*1240; const w = 40 + hash(i*11)*130; c.fillStyle = y > 300
   ? `rgba(255,214,160,${.05 + hash(i)*.09})`
   : `rgba(255,255,255,${.03 + hash(i)*.06})`;
  ell(c, x, y, w/2, 3.5 + hash(i*5)*4);
 }
 if(phaseIndex === 2){ c.fillStyle = 'rgba(255,248,220,.9)';
  for(let i = 0; i < 90; i++){ const x = hash(i*13)*1280;
   const y = hash(i*17)*240; const r = .8 + hash(i*19)*1.7; c.globalAlpha = .35 + hash(i*23)*.65;
   disc(c, x, y, r);
  }
  c.globalAlpha = 1;
 }
 const halo = c.createRadialGradient(p.sunX, p.sunY, 10, p.sunX, p.sunY, 230);
 halo.addColorStop(0, 'rgba(255,244,200,.9)'); halo.addColorStop(.35, 'rgba(255,214,150,.38)');
 halo.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = halo;
 c.fillRect(p.sunX - 240, p.sunY - 240, 480, 480); c.fillStyle = p.sun; disc(c, p.sunX, p.sunY, 44);
 c.fillStyle = 'rgba(255,255,255,.75)'; disc(c, p.sunX - 10, p.sunY - 12, 30);
 const clouds = [[210, 118, 170], [540, 82, 125], [960, 158, 185], [1185, 88, 110], [740, 120, 95]];
 for(const [x, y, w] of clouds){ for(let i = 0; i < 5; i++){
   const cx = x + i*w*.2 - w*.38; const cy = y + (i%2)*11 - Math.sin(i/4*PI)*12;
   c.fillStyle = phaseIndex === 1 ? 'rgba(255,255,255,.75)' : 'rgba(255,226,196,.5)'; ell(c, cx, cy, w*.3, 21);
   c.fillStyle = phaseIndex === 2 ? 'rgba(70,50,95,.4)' : 'rgba(120,130,165,.3)';
   ell(c, cx + 6, cy + 13, w*.26, 13);
  }
 }
 c.strokeStyle = phaseIndex === 1 ? 'rgba(30,60,90,.65)' : 'rgba(35,30,55,.75)'; c.lineWidth = 3;
 c.lineCap = 'round';
 for(const [bx, by, s] of [[330, 150, 15], [392, 128, 11], [452, 158, 13], [1050, 205, 12], [1108, 186, 9]]){
  bp(c); c.moveTo(bx - s, by); c.quadraticCurveTo(bx - s*.4, by - s*.62, bx, by);
  c.quadraticCurveTo(bx + s*.4, by - s*.62, bx + s, by); sk(c);
 }
 c.fillStyle = p.hill; c.globalAlpha = .38; bp(c); c.moveTo(0, 438);
 c.lineTo(180, 322); c.lineTo(330, 396); c.lineTo(520, 298);
 c.lineTo(700, 388); c.lineTo(900, 316); c.lineTo(1080, 398);
 c.lineTo(1280, 330); c.lineTo(1280, 472); c.lineTo(0, 472); c.closePath(); fl(c); c.globalAlpha = .5;
 c.strokeStyle = 'rgba(255,230,190,.8)'; c.lineWidth = 3; bp(c); c.moveTo(180, 322); c.lineTo(330, 396);
 c.moveTo(520, 298); c.lineTo(700, 388); c.moveTo(900, 316); c.lineTo(1080, 398); sk(c); c.globalAlpha = .72;
 c.fillStyle = p.hill; bp(c); c.moveTo(0, 452); c.quadraticCurveTo(300, 356, 620, 428);
 c.quadraticCurveTo(940, 362, 1280, 438); c.lineTo(1280, 486); c.lineTo(0, 486); c.closePath(); fl(c);
 c.globalAlpha = 1; bp(c); c.moveTo(0, 468); c.quadraticCurveTo(420, 404, 820, 456);
 c.quadraticCurveTo(1080, 424, 1280, 460); c.lineTo(1280, 492); c.lineTo(0, 492); c.closePath(); fl(c);
 for(let row = 0; row < 2; row++){ for(let x = 6 + row*24; x < 1290; x += 44){
   const hgt = (row ? 58 : 40) + hash(x*(row + 2))*42; const baseY = 478 - row*6 - hash(x)*12;
   const wdt = 15 + hash(x*3)*9; c.fillStyle = row ? p.reed : p.hill;
   c.fillRect(x + wdt - 2.5, baseY - hgt*.22, 5, hgt*.24); for(let tier = 0; tier < 3; tier++){
    const ty = baseY - hgt*(.18 + tier*.26); const tw = wdt*(1 - tier*.26); bp(c); c.moveTo(x + wdt - tw, ty);
    c.lineTo(x + wdt, ty - hgt*.42); c.lineTo(x + wdt + tw, ty); c.closePath(); fl(c);
   }
  }
 }
 const mist = gradient(c, 442, 492, [
  [0, 'rgba(255,240,220,0)'], [.55, 'rgba(255,240,220,.34)'], [1, 'rgba(255,240,220,0)'],
 ]); c.fillStyle = mist; c.fillRect(0, 442, VIEW_W, 50); staticCache.set(phaseIndex, cv); return cv;
}
export function drawWater(c, st, t){ const p = PHASES[st.phaseIndex];
 c.fillStyle = gradient(c, 462, VIEW_H, [[0, p.waterTop], [.45, p.waterTop], [1, p.waterLow]]);
 c.fillRect(0, 462, VIEW_W, VIEW_H - 462); for(let i = 0; i < 340; i++){
  const y = 468 + hash(i*3 + 40)**1.25*246; const x = hash(i*7 + 3)*1260;
  const w = 16 + hash(i*11)*(26 + (y - 462)*.22); const drift = Math.sin(t*.9 + i*1.7)*6;
  const light = hash(i*13) > .52; c.fillStyle = light ? `rgba(210,240,255,${.05 + hash(i)*.11})`
   : `rgba(6,30,55,${.05 + hash(i)*.12})`;
  ell(c, x + drift, y, w/2, 2.2 + (y - 462)*.008);
 }
 c.strokeStyle = 'rgba(10,35,40,.2)'; c.lineWidth = 4; c.lineCap = 'round'; for(let x = 24; x < 1280; x += 44){
  const len = 14 + hash(x*5)*24; const wob = Math.sin(t*1.6 + x*.05)*4; bp(c); c.moveTo(x + wob, 486);
  c.quadraticCurveTo(x - wob, 486 + len*.55, x + wob*1.4, 486 + len); sk(c);
 }
 for(let i = 0; i < 52; i++){ const y = 472 + i*4.8;
  const spread = 30 + i*3.4; const wob = Math.sin(t*1.9 + i*1.9)*15; const w = 16 + hash(i*29)*52;
  c.fillStyle = `rgba(255,228,165,${Math.max(.06, .55 - i*.009)})`;
  ell(c, p.sunX - spread/2 + wob + hash(i*31)*spread, y, w/2, 2.4);
 }
 c.fillStyle = 'rgba(255,255,255,.9)'; for(let i = 0; i < 42; i++){ const x = hash(i*37 + 5)*1260 + 10;
  const y = 480 + hash(i*41)*220; const tw = Math.max(0, Math.sin(t*2.6 + i*2.39)); if(tw < .55)continue;
  const r = 2 + tw*4; c.globalAlpha = (tw - .5)*1.5; bp(c); c.moveTo(x, y - r); c.lineTo(x + r*.32, y);
  c.lineTo(x, y + r); c.lineTo(x - r*.32, y); c.closePath(); fl(c);
 }
 c.globalAlpha = 1; c.strokeStyle = 'rgba(255,255,255,.26)'; c.lineWidth = 2; for(let i = 0; i < 22; i++){
  const x = (i*173 + Math.sin(t*.6 + i)*18)%1280; const y = 496 + ((i*61)%196);
  const r = 15 + ((i*31)%32) + Math.sin(t*2 + i*2.4)*3; ellS(c, x, y, r, r*.24);
 }
 if(st.phaseIndex === 0){
  for(const [x, y, r] of [[700, 622, 36], [792, 654, 27], [1012, 602, 31], [428, 670, 29], [588, 688, 24]]){
   c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, x + 4, y + 7, r, r*.34); c.fillStyle = '#2e7d4f';
   bp(c); c.ellipse(x, y, r, r*.36, 0, .45, TAU - .45); fl(c); c.fillStyle = '#3f9e63';
   bp(c); c.ellipse(x - r*.22, y - 3, r*.62, r*.22, 0, .45, TAU - .45); fl(c);
   c.strokeStyle = 'rgba(20,80,45,.65)'; c.lineWidth = 2; for(let v = 0; v < 5; v++){ const a = .7 + v*1.05;
    bp(c); c.moveTo(x, y); c.lineTo(x + Math.cos(a)*r*.9, y + Math.sin(a)*r*.32); sk(c);
   }
   c.fillStyle = '#f7a8c4'; for(let pt = 0; pt < 5; pt++){ const a = -PI/2 + (pt - 2)*.55;
    ell(c, x + 9 + Math.cos(a)*8, y - 8 + Math.sin(a)*6, 6.5, 10, a + PI/2);
   }
   c.fillStyle = '#ffd166'; disc(c, x + 9, y - 9, 4.5);
  }
 } else if(st.phaseIndex === 1){
  for(const [x, y, r] of [[640, 644, 54], [922, 680, 68], [1122, 618, 45], [478, 692, 40]]){
   c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
   bp(c); c.ellipse(x, y + 4, r*1.14, r*.3, 0, .15, PI - .15); sk(c); c.fillStyle = '#5d6f7e';
   bp(c); c.ellipse(x, y, r, r*.46, 0, PI, TAU); fl(c); c.fillStyle = '#7e93a5';
   bp(c); c.ellipse(x - r*.24, y - r*.18, r*.58, r*.3, -.18, PI, TAU); fl(c);
   c.fillStyle = 'rgba(255,255,255,.65)'; ell(c, x - r*.34, y - r*.34, r*.34, 5, -.3); c.fillStyle = '#4a7a52';
   ell(c, x + r*.3, y - r*.22, r*.3, r*.13, .2);
  }
 } else { for(const x of [560, 824, 1084]){
   const flicker = .9 + Math.sin(t*7 + x)*.1; const g = c.createRadialGradient(x, 548, 4, x, 548, 105*flicker);
   g.addColorStop(0, 'rgba(255,196,96,.6)'); g.addColorStop(1, 'rgba(255,196,96,0)'); c.fillStyle = g;
   c.fillRect(x - 110, 448, 220, 220); for(let i = 0; i < 14; i++){ const ry = 540 + i*11;
    const rw = 12 + hash(i*7 + x)*30 + i*1.6; c.fillStyle = `rgba(255,205,110,${.5 - i*.032})`;
    ell(c, x + Math.sin(t*2.2 + i*1.8)*7, ry, rw/2, 2.4);
   }
   c.fillStyle = '#ffdf9e'; ell(c, x, 512, 17, 21); c.strokeStyle = 'rgba(160,90,30,.55)'; c.lineWidth = 2;
   for(const off of [-10, 0, 10]){ ellS(c, x + off*.4, 512, 17 - Math.abs(off), 21);
   }
   c.fillStyle = '#8a4a22'; c.fillRect(x - 9, 488, 18, 7); c.fillRect(x - 9, 530, 18, 6);
   c.strokeStyle = '#c7431f'; c.lineWidth = 3; bp(c); c.moveTo(x, 536); c.lineTo(x, 552); sk(c);
  }
 }
 c.fillStyle = gradient(c, 600, VIEW_H, [[0, 'rgba(4,18,38,0)'], [1, 'rgba(4,18,38,.34)']]);
 c.fillRect(0, 600, VIEW_W, VIEW_H - 600);
}
export function drawDock(c, st){ c.fillStyle = '#453016';
 for(const x of [92, 210, 340])c.fillRect(x, 500, 20, 140); c.strokeStyle = 'rgba(255,255,255,.4)';
 c.lineWidth = 2.5; for(const x of [102, 220, 350]){ ellS(c, x, 566, 30, 7);
 }
 c.fillStyle = '#5a3d24'; c.fillRect(56, 484, 338, 24); for(let x = 60; x < 390; x += 42){
  c.fillStyle = x%84 === 60 ? '#77522f' : '#6a4828'; c.fillRect(x, 484, 38, 24);
  c.strokeStyle = 'rgba(40,24,10,.55)'; c.lineWidth = 1.6; bp(c);
  c.moveTo(x + 5, 492); c.quadraticCurveTo(x + 19, 490, x + 33, 493);
  c.moveTo(x + 5, 501); c.quadraticCurveTo(x + 19, 503, x + 33, 500); sk(c); c.fillStyle = '#2e2012';
  disc(c, x + 6, 489, 2.2); disc(c, x + 32, 489, 2.2);
 }
 c.fillStyle = 'rgba(255,225,180,.35)'; c.fillRect(56, 484, 338, 4); c.fillStyle = 'rgba(0,0,0,.25)';
 c.fillRect(56, 640, 338, 13); c.fillStyle = '#2e6b4f'; rr(c, 96, 446, 72, 40, 6); c.fillStyle = '#3c8a66';
 rr(c, 96, 446, 72, 15, 6); c.strokeStyle = '#d9dee3'; c.lineWidth = 4;
 bp(c); c.arc(132, 448, 13, PI, TAU); sk(c); c.fillStyle = '#ffd166'; c.fillRect(124, 458, 16, 12);
 c.fillStyle = 'rgba(190,225,240,.55)'; rr(c, 176, 448, 34, 38, 7); c.fillStyle = '#5a4030';
 rr(c, 179, 466, 28, 17, 5); c.strokeStyle = '#e88ca0'; c.lineWidth = 3.4; c.lineCap = 'round';
 bp(c); c.moveTo(186, 464); c.quadraticCurveTo(193, 454, 200, 463); sk(c); c.fillStyle = '#c7431f';
 c.fillRect(174, 442, 38, 9); const kept = st ? Math.min(3, st.log.length) : 0; c.fillStyle = '#2f5578'; bp(c);
 c.moveTo(316, 436); c.lineTo(378, 436); c.lineTo(367, 490); c.lineTo(327, 490); c.closePath(); fl(c);
 c.fillStyle = '#3f6f9c'; bp(c); c.moveTo(316, 436); c.lineTo(344, 436); c.lineTo(340, 490); c.lineTo(327, 490);
 c.closePath(); fl(c); c.fillStyle = '#a8dcf0'; ell(c, 347, 438, 30, 8); c.strokeStyle = '#d9dee3';
 c.lineWidth = 3.5; bp(c); c.arc(347, 440, 29, PI*1.08, PI*1.92); sk(c);
 const tailColors = ['#e8a83c', '#b9cdd9', '#f5ae28']; for(let i = 0; i < kept; i++){ const tx = 330 + i*17;
  c.fillStyle = tailColors[i]; bp(c); c.moveTo(tx, 440); c.lineTo(tx - 8, 416 - i*3);
  c.quadraticCurveTo(tx + 2, 428, tx + 9, 414 - i*2); c.closePath(); fl(c);
 }
}
export function drawReeds(c, st, t){ const p = PHASES[st.phaseIndex];
 c.lineCap = 'round'; const blade = (x, baseY, topY, sway, w, color) => { c.strokeStyle = color;
  c.lineWidth = w; bp(c); c.moveTo(x, baseY);
  c.quadraticCurveTo(x + sway*.35, (baseY + topY)/2, x + sway, topY); sk(c);
 }; for(let i = 0; i < 30; i++){ const x = 8 + i*7.5 + hash(i*3)*7;
  const sway = Math.sin(t*1.25 + i*.8)*8; const topY = 528 + hash(i*7)*92;
  blade(x, 722, topY, sway, 4.6, i%3 ? p.reed : '#2e6b4f'); if(i%5 === 2){ c.fillStyle = '#6b4423';
   ell(c, x + sway, topY + 16, 5.5, 17, sway*.012); c.strokeStyle = '#c9a86a'; c.lineWidth = 2.4; bp(c);
   c.moveTo(x + sway, topY + 2); c.lineTo(x + sway*1.15, topY - 16); sk(c);
  }
 }
 for(let i = 0; i < 20; i++){ const x = 1152 + i*7;
  const sway = Math.sin(t*1.1 + i*1.3)*7; const topY = 566 + hash(i*11)*70;
  blade(x, 722, topY, sway, 4.4, i%3 ? p.reed : '#2e6b4f'); if(i%6 === 3){ c.fillStyle = '#6b4423';
   ell(c, x + sway, topY + 15, 5, 15, sway*.012);
  }
 }
 for(let i = 0; i < 7; i++){
  blade(-6 + i*16, 724, 596 + hash(i*17)*60, Math.sin(t + i)*10 + 26, 7, 'rgba(16,44,34,.9)');
  blade(1286 - i*16, 724, 610 + hash(i*19)*56, Math.sin(t*.9 + i*2)*10 - 26, 7, 'rgba(16,44,34,.9)');
 }
}
export function drawSplash(c, x, y, t, big = false){ const r = (big ? 96 : 54)*(.72 + .28*Math.sin(t*6));
 c.fillStyle = 'rgba(255,255,255,.75)'; for(let i = 0; i < 16; i++){ const a = (i/16)*TAU;
  const fx = x + Math.cos(a)*r*.72; const fy = y + Math.sin(a)*r*.2; ell(c, fx, fy, 9 + hash(i*7)*9, 4.5);
 }
 c.lineWidth = 4; for(let i = 0; i < 3; i++){ c.strokeStyle = `rgba(255,255,255,${.85 - i*.24})`;
  ellS(c, x, y, r*(.55 + i*.32), r*(.16 + i*.09));
 }
 const drops = big ? 30 : 16; for(let i = 0; i < drops; i++){ const a = (i/drops)*PI - PI;
  const d = (big ? 88 : 48)*(.5 + hash(i*37)*.62); const dx = Math.cos(a)*d;
  const dy = Math.sin(a)*d*.78 - Math.abs(Math.sin(t*7 + i*1.3))*20;
  c.fillStyle = i%5 === 0 ? 'rgba(255,226,160,.95)' : 'rgba(255,255,255,.92)';
  disc(c, x + dx, y + dy, 2.4 + hash(i*41)*2.6);
 }
}
export function drawFisher(c, st, t, pose){ const x = 228;
 const feetY = 488; const lean = pose === 'fight' ? -12 : pose === 'hold' ? 8 : 0; const hipX = x + lean*.4;
 const hipY = feetY - 118; const shX = x + lean; const shY = hipY - 104; c.strokeStyle = '#2e4055';
 c.lineWidth = 21; c.lineCap = 'round'; bp(c); c.moveTo(hipX, hipY); c.lineTo(x - 34, feetY - 8); sk(c);
 bp(c); c.moveTo(hipX, hipY); c.lineTo(x + 44, feetY - 8); sk(c); c.strokeStyle = 'rgba(140,180,215,.5)';
 c.lineWidth = 6; bp(c); c.moveTo(hipX - 4, hipY + 8); c.lineTo(x - 38, feetY - 16); sk(c);
 bp(c); c.moveTo(hipX + 6, hipY + 8); c.lineTo(x + 40, feetY - 16); sk(c); c.fillStyle = '#24303e';
 rr(c, x - 60, feetY - 15, 46, 16, 5); rr(c, x + 24, feetY - 15, 48, 16, 5);
 c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - 56, feetY - 14, 30, 4);
 c.fillRect(x + 28, feetY - 14, 32, 4); c.fillStyle = '#e4572e'; bp(c); c.moveTo(hipX - 34, hipY + 12);
 c.quadraticCurveTo(shX - 40, shY + 30, shX - 26, shY - 6); c.lineTo(shX + 30, shY - 6);
 c.quadraticCurveTo(shX + 42, shY + 44, hipX + 36, hipY + 12); c.closePath(); fl(c);
 c.fillStyle = 'rgba(140,40,15,.45)'; bp(c); c.moveTo(hipX - 34, hipY + 12);
 c.quadraticCurveTo(shX - 40, shY + 30, shX - 26, shY - 6); c.lineTo(shX - 8, shY - 6);
 c.quadraticCurveTo(shX - 18, shY + 50, hipX - 14, hipY + 12); c.closePath(); fl(c); c.fillStyle = '#c7431f';
 c.fillRect(shX - 3, shY - 2, 8, 118); c.fillStyle = '#ffd166'; for(let i = 0; i < 4; i++){
  disc(c, shX + 1, shY + 18 + i*28, 3.2);
 }
 c.fillStyle = 'rgba(140,40,15,.6)'; rr(c, shX - 30, hipY - 34, 24, 26, 4);
 rr(c, shX + 12, hipY - 34, 24, 26, 4); c.fillStyle = '#ffd166'; c.fillRect(hipX - 36, hipY - 2, 74, 12);
 c.fillStyle = '#8a5a00'; c.fillRect(shX - 7, hipY - 1, 16, 10); c.strokeStyle = '#6b4423'; c.lineWidth = 5;
 bp(c); c.moveTo(shX - 22, shY + 4); c.lineTo(hipX - 40, hipY - 6); sk(c); c.fillStyle = '#b98a4e';
 rr(c, hipX - 66, hipY - 8, 42, 44, 7); c.strokeStyle = 'rgba(90,58,25,.7)'; c.lineWidth = 2.4;
 for(let i = 1; i < 4; i++){
  bp(c); c.moveTo(hipX - 66, hipY - 8 + i*11); c.lineTo(hipX - 24, hipY - 8 + i*11); sk(c);
 }
 c.fillStyle = '#8a6234'; rr(c, hipX - 68, hipY - 14, 46, 12, 5); c.fillStyle = '#2e7d8c';
 ell(c, shX + 2, shY - 8, 24, 11); c.fillStyle = '#f2c49b'; disc(c, shX + 4, shY - 38, 27);
 c.fillStyle = 'rgba(232,150,110,.55)'; disc(c, shX + 19, shY - 28, 7); c.fillStyle = '#3a2a1c';
 bp(c); c.arc(shX - 9, shY - 31, 22, PI*.68, PI*1.78); fl(c); c.fillStyle = '#f4d35e';
 ell(c, shX + 4, shY - 58, 54, 13.5, -.06); c.fillStyle = '#e8bc3e';
 bp(c); c.ellipse(shX + 4, shY - 55, 54, 11, -.06, 0, PI); fl(c); c.fillStyle = '#f4d35e';
 bp(c); c.ellipse(shX + 2, shY - 68, 30, 18, 0, PI, TAU); fl(c); c.fillStyle = '#c7431f';
 c.fillRect(shX - 28, shY - 66, 60, 8); c.fillStyle = '#14202c'; disc(c, shX + 20, shY - 40, 3.8);
 c.strokeStyle = '#8a5a34'; c.lineWidth = 3; c.lineCap = 'round';
 bp(c); c.arc(shX + 17, shY - 27, 8.5, .3, 1.75); sk(c); const gripX = pose === 'hold' ? shX + 66 : shX + 74;
 const gripY = pose === 'hold' ? shY - 74 : shY + 34; c.strokeStyle = '#e4572e'; c.lineWidth = 18;
 bp(c); c.moveTo(shX + 18, shY + 12); c.quadraticCurveTo(shX + 58, gripY + 16, gripX, gripY); sk(c);
 c.strokeStyle = '#c7431f'; bp(c); c.moveTo(shX - 14, shY + 16);
 c.quadraticCurveTo(shX + 30, gripY + 40, gripX - 16, gripY + 14); sk(c);
 c.strokeStyle = 'rgba(255,190,150,.55)'; c.lineWidth = 5; bp(c); c.moveTo(shX + 20, shY + 6);
 c.quadraticCurveTo(shX + 56, gripY + 10, gripX - 4, gripY - 4); sk(c); c.fillStyle = '#f2c49b';
 disc(c, gripX, gripY, 11); disc(c, gripX - 16, gripY + 14, 10); return {gripX, gripY, shX, shY};
}
export function drawRodAndLine(c, grip, target, bend, t = 0){ const tipX = grip.gripX + 238 - bend*66;
 const tipY = grip.gripY - 148 + bend*92; const ctrlX = grip.gripX + 150;
 const ctrlY = grip.gripY - 118 + bend*30; const buttX = grip.gripX - 38; const buttY = grip.gripY + 24;
 c.strokeStyle = '#c99a63'; c.lineWidth = 11; c.lineCap = 'round';
 bp(c); c.moveTo(buttX, buttY); c.lineTo(grip.gripX + 26, grip.gripY - 8); sk(c);
 c.strokeStyle = 'rgba(120,80,40,.7)'; c.lineWidth = 2; for(let i = 0; i < 4; i++){ const f = i/4;
  bp(c); c.moveTo(buttX + (grip.gripX + 26 - buttX)*f, buttY + (grip.gripY - 8 - buttY)*f - 5);
  c.lineTo(buttX + (grip.gripX + 26 - buttX)*f + 4, buttY + (grip.gripY - 8 - buttY)*f + 5); sk(c);
 }
 c.strokeStyle = '#4a3220'; c.lineWidth = 7; bp(c); c.moveTo(grip.gripX + 10, grip.gripY - 4);
 c.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY); sk(c); c.strokeStyle = '#9a6a3c'; c.lineWidth = 2.6; bp(c);
 c.moveTo(grip.gripX + 10, grip.gripY - 7); c.quadraticCurveTo(ctrlX, ctrlY - 3, tipX, tipY - 1); sk(c);
 c.strokeStyle = '#d9dee3'; c.lineWidth = 2.4; for(const f of [.34, .56, .76, .92]){
  const gx = (1 - f)**2*(grip.gripX + 10) + 2*(1 - f)*f*ctrlX + f*f*tipX;
  const gy = (1 - f)**2*(grip.gripY - 4) + 2*(1 - f)*f*ctrlY + f*f*tipY; ring(c, gx, gy + 6, 5.5 - f*2);
 }
 c.fillStyle = '#38618c'; disc(c, grip.gripX + 8, grip.gripY + 22, 15); c.fillStyle = '#d9dee3';
 disc(c, grip.gripX + 8, grip.gripY + 22, 10.5); c.strokeStyle = '#8a97a5'; c.lineWidth = 2;
 ring(c, grip.gripX + 8, grip.gripY + 22, 7); c.fillStyle = '#24303e';
 disc(c, grip.gripX + 8, grip.gripY + 22, 3.6); c.strokeStyle = '#24303e'; c.lineWidth = 3.4; bp(c);
 c.moveTo(grip.gripX + 8, grip.gripY + 22); c.lineTo(grip.gripX + 24, grip.gripY + 34); sk(c);
 c.fillStyle = '#c7431f'; disc(c, grip.gripX + 26, grip.gripY + 36, 5); if(target){
  const sag = bend > .4 ? 5 : 34; if(bend > .4){ c.strokeStyle = 'rgba(255,255,255,.35)';
   c.lineWidth = 1.6; bp(c); c.moveTo(tipX, tipY); c.quadraticCurveTo( (tipX + target.x)/2 + Math.sin(t*34)*3,
    (tipY + target.y)/2 + sag + Math.cos(t*29)*3, target.x, target.y,
   ); sk(c);
  }
  c.strokeStyle = 'rgba(255,255,255,.94)'; c.lineWidth = 2.6; bp(c); c.moveTo(tipX, tipY);
  c.quadraticCurveTo((tipX + target.x)/2, (tipY + target.y)/2 + sag, target.x, target.y); sk(c);
 }
 return {tipX, tipY};
}
export function drawBobber(c, x, y, submerged, t){ const bob = submerged ? 9 : Math.sin(t*2.6)*3;
 const cy = y + bob; c.fillStyle = 'rgba(6,30,55,.3)'; ell(c, x + 3, cy + 12, 17, 5);
 c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.4; ellS(c, x, cy + 10, 20, 5.5);
 const grad = c.createLinearGradient(x - 13, cy, x + 13, cy); grad.addColorStop(0, '#c1272d');
 grad.addColorStop(.45, '#f04a4a'); grad.addColorStop(1, '#a81e26'); c.fillStyle = grad;
 bp(c); c.arc(x, cy, 14, PI, TAU); fl(c); const wgrad = c.createLinearGradient(x - 13, cy, x + 13, cy);
 wgrad.addColorStop(0, '#cfdde6'); wgrad.addColorStop(.45, '#fff'); wgrad.addColorStop(1, '#b9c9d4');
 c.fillStyle = wgrad; bp(c); c.arc(x, cy, 14, 0, PI); fl(c); c.strokeStyle = 'rgba(20,32,44,.6)';
 c.lineWidth = 2; ring(c, x, cy, 14); c.fillStyle = 'rgba(255,255,255,.85)'; ell(c, x - 5, cy - 7, 4.5, 3, -.6);
 c.strokeStyle = '#e63946'; c.lineWidth = 4.5; c.lineCap = 'round';
 bp(c); c.moveTo(x, cy - 12); c.lineTo(x, cy - 30); sk(c); c.fillStyle = '#ffd166'; disc(c, x, cy - 33, 5.5);
}
export function lineTarget(st, t){ if(st.mode === 'casting'&&st.bobber) return bobberFlightPos(st.bobber);
 if(st.mode === 'fight'||st.mode === 'card'){ return {x: st.fishX - 122, y: st.fishYpx + 42 + Math.sin(t*5)*5};
 }
 if(st.bobber) return {x: st.bobber.x, y: st.bobber.y}; return null;
}
