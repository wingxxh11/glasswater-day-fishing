import {TAU, PI} from './config.js'; const bp = c => c.beginPath(), fl = c => c.fill(), sk = c => c.stroke();
const ell = (c, x, y, rx, ry, rot = 0) => { bp(c); c.ellipse(x, y, rx, ry, rot, 0, TAU); fl(c); };
const disc = (c, x, y, r) => { bp(c); c.arc(x, y, r, 0, TAU); fl(c); }; function bodyPlan(sp){ switch(sp.short){
  case 'PIKE': return {depth: .3, snout: .62, tail: .3}; case 'EEL': return {depth: .22, snout: .5, tail: .34};
  case 'CATFISH': return {depth: .36, snout: .42, tail: .3};
  case 'CARP': case 'KOI': return {depth: .5, snout: .44, tail: .34};
  case 'PERCH': return {depth: .52, snout: .46, tail: .3};
  case 'DACE': return {depth: .34, snout: .48, tail: .32}; default: return {depth: .42, snout: .5, tail: .32};
 }
}
function finShape(c, pts, fill, alpha = .92){ c.save();
 c.globalAlpha = alpha; c.fillStyle = fill; bp(c); c.moveTo(pts[0][0], pts[0][1]);
 for(let i = 1; i < pts.length; i++){ const [x, y] = pts[i];
  const [px, py] = pts[i - 1]; c.quadraticCurveTo(px, py, (px + x)/2, (py + y)/2);
 }
 c.closePath(); fl(c); c.restore();
}
function finRays(c, x0, y0, x1, y1, n, spread){ c.save();
 c.strokeStyle = 'rgba(20,30,40,.28)'; c.lineWidth = Math.max(1.2, spread*.02); for(let i = 0; i < n; i++){
  const f = n === 1 ? .5 : i/(n - 1); bp(c); c.moveTo(x0, y0);
  c.lineTo(x1 + (f - .5)*spread, y1 + Math.abs(f - .5)*spread*.4); sk(c);
 }
 c.restore();
}
export function drawFish(c, x, y, len, sp, angle = 0, flip = false){ const plan = bodyPlan(sp);
 const h = len*plan.depth; c.save(); c.translate(x, y); c.rotate(angle); if(flip)c.scale(-1, 1);
 const tx = len*.34; finShape(c, [ [tx, -h*.16], [len*(.34 + plan.tail), -h*.66],
  [len*(.42 + plan.tail*.6), 0], [len*(.34 + plan.tail), h*.66], [tx, h*.16],
 ], sp.fin); finRays(c, tx, 0, len*(.36 + plan.tail), -h*.5, 5, h*.5);
 finRays(c, tx, 0, len*(.36 + plan.tail), h*.5, 5, h*.5);
 finShape(c, [[len*.08, h*.34], [len*.3, h*.34], [len*.34, h*.72], [len*.16, h*.62]], sp.fin, .85);
 finShape(c, [[-len*.12, h*.4], [len*.02, h*.42], [-len*.02, h*.74]], sp.fin, .8); const noseX = -len/2;
 const bodyPath = () => { bp(c);
  c.moveTo(noseX, h*.04); c.quadraticCurveTo(noseX + len*plan.snout*.34, -h*.58, -len*.08, -h*.52);
  c.quadraticCurveTo(len*.24, -h*.44, len*.4, -h*.14); c.quadraticCurveTo(len*.44, 0, len*.4, h*.14);
  c.quadraticCurveTo(len*.24, h*.44, -len*.08, h*.54);
  c.quadraticCurveTo(noseX + len*plan.snout*.3, h*.56, noseX, h*.04); c.closePath();
 }; const grad = c.createLinearGradient(0, -h/2, 0, h/2); grad.addColorStop(0, sp.body);
 grad.addColorStop(.45, sp.body); grad.addColorStop(.78, sp.belly); grad.addColorStop(1, sp.belly); bodyPath();
 c.fillStyle = grad; fl(c); c.save(); bodyPath(); c.clip(); c.fillStyle = 'rgba(10,30,50,.20)';
 c.fillRect(-len/2, -h*.56, len, h*.3); c.fillStyle = 'rgba(255,255,255,.20)';
 ell(c, -len*.05, h*.34, len*.34, h*.2); if(sp.pattern === 'scales'){ const rows = 4;
  const cols = 7; for(let r = 0; r < rows; r++){ for(let i = 0; i < cols; i++){
    const sx = -len*.36 + i*len*.115 + (r%2)*len*.05; const sy = -h*.34 + r*h*.23; const sr = len*.075;
    c.fillStyle = (i + r*2)%5 === 0 ? 'rgba(214,178,106,.5)' : 'rgba(255,255,255,.34)'; bp(c);
    c.arc(sx, sy, sr, .15*PI, .95*PI); c.closePath(); fl(c); c.strokeStyle = 'rgba(70,105,135,.55)';
    c.lineWidth = Math.max(1.4, len*.008); bp(c); c.arc(sx, sy, sr, .15*PI, .95*PI); sk(c);
   }
  }
 } else if(sp.pattern === 'bars'){ c.fillStyle = 'rgba(96,52,10,.55)';
  for(let i = 0; i < 5; i++){ const bx = -len*.3 + i*len*.16;
   bp(c); c.moveTo(bx, -h*.55); c.quadraticCurveTo(bx + len*.05, 0, bx, h*.55); c.lineTo(bx + len*.07, h*.55);
   c.quadraticCurveTo(bx + len*.11, 0, bx + len*.07, -h*.55); c.closePath(); fl(c);
  }
  c.fillStyle = 'rgba(214,69,32,.85)'; c.fillRect(-len*.2, h*.3, len*.55, h*.26);
 } else if(sp.pattern === 'spots'){ if(sp.short === 'TROUT'){
   const band = c.createLinearGradient(-len/2, 0, len/2, 0); band.addColorStop(0, 'rgba(232,120,140,.75)');
   band.addColorStop(.5, 'rgba(240,150,110,.65)'); band.addColorStop(1, 'rgba(232,120,140,.4)');
   c.fillStyle = band; ell(c, 0, h*.02, len*.46, h*.17); c.fillStyle = 'rgba(240,130,150,.8)';
   ell(c, -len*.33, h*.1, len*.09, h*.24);
  }
  const light = sp.short === 'PIKE'; c.fillStyle = light ? 'rgba(246,232,190,.85)' : 'rgba(28,30,18,.72)';
  for(let i = 0; i < 30; i++){ const sx = -len*.42 + (((i*47)%97)/97)*len*.82;
   const sy = -h*.4 + (((i*31)%89)/89)*h*.76; bp(c); if(light)c.ellipse(sx, sy, len*.032, len*.018, .5, 0, TAU);
   else c.arc(sx, sy, len*.026, 0, TAU); fl(c);
  }
 } else if(sp.pattern === 'stripe'){
  c.fillStyle = sp.short === 'EEL' ? 'rgba(230,205,255,.55)' : 'rgba(22,44,22,.6)';
  ell(c, 0, -h*.02, len*.48, h*.13); if(sp.short === 'BASS'){ c.fillStyle = 'rgba(22,44,22,.35)';
   for(let i = 0; i < 6; i++)c.fillRect(-len*.32 + i*len*.13, -h*.5, len*.045, h*.34);
  }
 } else if(sp.pattern === 'patches'){ const patches = [
   [-.34, -.16, .13, '#e4572e'], [-.08, .14, .16, '#fff6e0'],
   [.1, -.2, .15, '#e4572e'], [.3, .08, .11, '#fff6e0'], [.26, -.26, .08, '#e4572e'],
  ]; for(const [px, py, r, color] of patches){ c.fillStyle = color;
   ell(c, px*len, py*h, r*len, r*len*.62, .35);
   ell(c, px*len + r*len*.5, py*h + r*len*.3, r*len*.55, r*len*.4, -.3);
  }
 } else if(sp.pattern === 'plain'){ c.fillStyle = 'rgba(255,255,255,.14)';
  for(let i = 0; i < 14; i++){ const sx = -len*.4 + (((i*53)%91)/91)*len*.8;
   const sy = -h*.36 + (((i*29)%83)/83)*h*.7; disc(c, sx, sy, len*.02);
  }
 }
 c.strokeStyle = 'rgba(15,35,55,.4)'; c.lineWidth = Math.max(1.4, len*.007); c.setLineDash([len*.03, len*.022]);
 bp(c); c.moveTo(-len*.34, h*.02); c.quadraticCurveTo(0, h*.1, len*.4, 0); sk(c); c.setLineDash([]);
 c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = Math.max(2, len*.014); c.lineCap = 'round'; bp(c);
 c.moveTo(-len*.36, -h*.34); c.quadraticCurveTo(-len*.05, -h*.52, len*.26, -h*.36); sk(c); c.restore();
 if(sp.short === 'PERCH'){
  finShape(c, [[-len*.2, -h*.44], [-len*.12, -h*.98], [len*.05, -h*.9], [len*.18, -h*.42]], sp.fin);
  finRays(c, -len*.05, -h*.44, -len*.05, -h*.92, 7, len*.3);
 } else if(sp.short === 'PIKE'){
  finShape(c, [[len*.16, -h*.36], [len*.34, -h*.4], [len*.38, -h*.78], [len*.24, -h*.66]], sp.fin);
 } else if(sp.short === 'EEL'){ c.strokeStyle = sp.fin;
  c.lineWidth = Math.max(3, len*.03); bp(c); c.moveTo(-len*.3, -h*.42);
  c.quadraticCurveTo(len*.05, -h*.72, len*.4, -h*.2); sk(c);
 } else if(sp.short !== 'CATFISH'){
  finShape(c, [[-len*.14, -h*.46], [len*.02, -h*.8], [len*.26, -h*.68], [len*.3, -h*.38]], sp.fin, .9);
  finRays(c, len*.06, -h*.44, len*.08, -h*.74, 6, len*.34);
 }
 c.strokeStyle = 'rgba(10,25,40,.45)'; c.lineWidth = Math.max(2, len*.012); bp(c);
 c.arc(-len*.27, h*.02, h*.4, -1.15, 1.15); sk(c); c.strokeStyle = 'rgba(255,255,255,.35)'; bp(c);
 c.arc(-len*.3, h*.02, h*.4, -1, 1); sk(c);
 finShape(c, [[-len*.2, h*.12], [-len*.02, h*.3], [-len*.04, h*.58], [-len*.22, h*.42]], sp.fin, .88);
 finRays(c, -len*.19, h*.16, -len*.05, h*.5, 4, len*.12); c.strokeStyle = 'rgba(10,20,30,.65)';
 c.lineWidth = Math.max(2, len*.011); c.lineCap = 'round'; if(sp.short === 'PIKE'){ bp(c);
  c.moveTo(noseX + len*.01, h*.1); c.quadraticCurveTo(-len*.36, h*.2, -len*.28, h*.14); sk(c);
  c.fillStyle = 'rgba(255,255,255,.9)'; for(let i = 0; i < 5; i++){ const toothX = noseX + len*(.03 + i*.035);
   bp(c); c.moveTo(toothX, h*.13); c.lineTo(toothX + len*.012, h*.13); c.lineTo(toothX + len*.006, h*.2);
   c.closePath(); fl(c);
  }
 } else { bp(c);
  c.arc(noseX + len*.035, h*.12, len*.04, .5, 2.3); sk(c);
 }
 if(sp.short === 'CATFISH'||sp.short === 'KOI'||sp.short === 'CARP'){ c.strokeStyle = 'rgba(30,35,45,.75)';
  c.lineWidth = Math.max(1.8, len*.009); const reach = sp.short === 'CATFISH' ? .24 : .065;
  for(const s of [1, -.6]){ bp(c);
   c.moveTo(noseX + len*.03, h*.16); c.quadraticCurveTo( noseX - len*reach*.5, h*(.16 + .22*s),
    noseX - len*reach, h*(.1 + .34*s),
   ); sk(c);
  }
 }
 c.fillStyle = 'rgba(10,20,30,.55)'; disc(c, -len*.43, -h*.1, Math.max(1.6, len*.011));
 const eyeR = Math.max(3.5, len*.042); c.fillStyle = '#fff'; disc(c, -len*.375, -h*.16, eyeR);
 c.fillStyle = '#101c28'; disc(c, -len*.385, -h*.16, eyeR*.58); c.fillStyle = '#fff';
 disc(c, -len*.4, -h*.2, eyeR*.22); c.restore();
}
