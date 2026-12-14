import {PHASES,DAY_GOAL} from './config.js';

export function recordCatch(st,perfect) {
  const sp = st.hookedSpecies; const size = st.hookedSize; const sizeBonus = Math.round((size - sp.size[0])*.4);
  const coins = sp.coins + sizeBonus + (perfect ? 10 : 0); const entry = {
    name: sp.name,short: sp.short,size,coins,perfect,phase: PHASES[st.phaseIndex].name,species: sp,
  }; st.log.push(entry); st.coins += coins; st.lastCatch = entry; st.phaseCaught += 1; return entry;
}

export function caughtCount(st) { return st.log.length;
}

export function dayTotal(st) { return st.log.reduce((sum,e) => sum + e.coins,0);
}

export function logRows(st) { const byShort = new Map();
  for (const e of st.log) {
    const row = byShort.get(e.short) || {short: e.short,count: 0,best: 0,bestSize: 0,species: e.species};
    row.count += 1; row.best = Math.max(row.best,e.coins); row.bestSize = Math.max(row.bestSize,e.size);
    byShort.set(e.short,row);
  }
  return [...byShort.values()].sort((a,b) => b.best - a.best).slice(0,3);
}

export function phaseComplete(st) { return st.phaseCaught >= PHASES[st.phaseIndex].quota;
}

export function dayComplete(st) { return caughtCount(st) >= DAY_GOAL;
}
