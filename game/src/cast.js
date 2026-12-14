import {SPECIES} from './config.js';

export function chargePower(st,dt) { st.castPower += st.castDir*dt*.85;
  if (st.castPower >= 1) {st.castPower = 1; st.castDir = -1; }
  if (st.castPower <= 0) {st.castPower = 0; st.castDir = 1; }
}

export function launchCast(st) { const power = st.castPower;
  st.bobber = { fromX: 430,fromY: 250,x: 560 + power*520,y: 512 - power*58,t: 0,power,
  }; st.mode = 'casting'; st.modeT = 0; return power;
}

export function updateCast(st,dt) { st.modeT += dt;
  const b = st.bobber; b.t = Math.min(1,st.modeT/.75); if (b.t >= 1) { st.mode = 'waiting';
    st.modeT = 0; st.nibbles = 0; st.nextNibble = .9 + st.rng()*1.1; st.biteAt = 2.6 + st.rng()*1.8;
    st.splash = {x: b.x,y: b.y,t: 0};
  }
}

export function bobberFlightPos(b) { const t = b.t;
  const x = b.fromX + (b.x - b.fromX)*t; const y = b.fromY + (b.y - b.fromY)*t - Math.sin(t*Math.PI)*190;
  return {x,y};
}

export function pickSpecies(st) { const table = SPECIES[st.phaseIndex];
  const power = st.bobber ? st.bobber.power : .5; const deep = Math.max(0,power - .45)*2;
  const shallow = Math.max(0,.45 - power)*2; const weights = table.map((s,i) => {
    const rarity = i/(table.length - 1); let w = s.weight*(1 + deep*rarity*2.2)*(1 + shallow*(1 - rarity)*1.4);
    if (st.gear.bait > 0)w *= 1 + rarity*.35*st.gear.bait; return w;
  }); let roll = st.rng()*weights.reduce((a,b) => a + b,0); for (let i = 0; i < table.length; i++) {
    roll -= weights[i]; if (roll <= 0) return table[i];
  }
  return table[table.length - 1];
}

export function rollSize(st,sp) { const [lo,hi] = sp.size;
  return Math.round(lo + st.rng()*(hi - lo));
}
