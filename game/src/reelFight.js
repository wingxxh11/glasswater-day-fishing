import { FIGHT_TIERS,PROGRESS_START,FILL_PER_SEC,DRAIN_PER_SEC,ZONE_SPEED_CAP,
} from './config.js'; import {recordCatch} from './catchLog.js';

export function fightTier(st) {
  return FIGHT_TIERS[st.phaseIndex];
}

export function zoneHeight(st) { return fightTier(st).zone + Math.min(.06,st.gear.rod*.02);
}

export function startFight(st) { st.mode = 'fight';
  st.modeT = 0; st.fight = { fishY: .55,fishTarget: .55,fishVel: 0,zoneY: .45,zoneVel: 0,
    progress: PROGRESS_START,retargetIn: .4,leftZone: false,perfect: true,
  };
}

export function updateFight(st,dt,holding,events) { const f = st.fight;
  const tier = fightTier(st); const zoneH = zoneHeight(st); st.modeT += dt; f.retargetIn -= dt;
  if (f.retargetIn <= 0) { f.fishTarget = .08 + st.rng()*.84;
    f.retargetIn = .55 + st.rng()*.9;
  }
  const pull = (f.fishTarget - f.fishY)*tier.dart; f.fishVel += pull*dt*tier.speed;
  f.fishVel *= Math.pow(.12,dt); f.fishY += f.fishVel*dt;
  if (f.fishY < .03) {f.fishY = .03; f.fishVel = Math.abs(f.fishVel)*.5; }
  if (f.fishY > .97) {f.fishY = .97; f.fishVel = -Math.abs(f.fishVel)*.5; }
  const want = holding ? ZONE_SPEED_CAP : -ZONE_SPEED_CAP; f.zoneVel += (want - f.zoneVel)*Math.min(1,dt*4);
  f.zoneY += f.zoneVel*dt; f.zoneY = Math.max(zoneH/2,Math.min(1 - zoneH/2,f.zoneY));
  const inZone = Math.abs(f.fishY - f.zoneY) <= zoneH/2; if (!inZone)f.perfect = false;
  const drain = DRAIN_PER_SEC*(1 - Math.min(.3,st.gear.line*.1));
  f.progress += (inZone ? FILL_PER_SEC : -drain)*dt; f.inZone = inZone; if (f.progress >= 1) {
    recordCatch(st,f.perfect); st.mode = 'card'; st.modeT = 0; events.push('catch');
  } else if (f.progress <= 0) { st.mode = 'escaped';
    st.modeT = 0; st.message = 'IT BROKE FREE!'; events.push('escape');
  }
}
