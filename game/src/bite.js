import {PHASES} from './config.js'; import {pickSpecies,rollSize} from './cast.js';
import {startFight} from './reelFight.js';

export function updateWaiting(st,dt,events) { st.modeT += dt;
  if (st.modeT >= st.nextNibble && st.nibbles < 2 && st.modeT < st.biteAt - .5) { st.nibbles += 1;
    st.nibbleT = .35; st.nextNibble = st.modeT + .8 + st.rng()*.9; events.push('nibble');
  }
  if (st.nibbleT > 0)st.nibbleT -= dt; if (st.modeT >= st.biteAt) { st.mode = 'bite';
    st.modeT = 0; st.hookedSpecies = pickSpecies(st); st.hookedSize = rollSize(st,st.hookedSpecies);
    st.splash = {x: st.bobber.x,y: st.bobber.y,t: 0}; events.push('bite');
  }
}

export function updateBite(st,dt,events) { st.modeT += dt;
  const window = PHASES[st.phaseIndex].biteWindow; if (st.modeT > window) { st.mode = 'escaped';
    st.modeT = 0; st.message = 'TOO SLOW!'; events.push('escape');
  }
}

export function pressHook(st,events) { if (st.mode === 'waiting') {
    st.mode = 'escaped'; st.modeT = 0; st.message = 'JUST A NIBBLE!'; events.push('escape'); return false;
  }
  if (st.mode === 'bite') { startFight(st);
    events.push('hook'); return true;
  }
  return false;
}
