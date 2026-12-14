let c = null;

function ensure() { if (!c) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; c = new AC();
  }
  if (c.state === 'suspended')c.resume(); return c;
}

function tone(freq,dur,type,gain,slideTo) { const ac = ensure();
  if (!ac) return; const osc = ac.createOscillator(); const amp = ac.createGain(); const t = ac.currentTime;
  osc.type = type; osc.frequency.setValueAtTime(freq,t);
  if (slideTo)osc.frequency.exponentialRampToValueAtTime(slideTo,t + dur); amp.gain.setValueAtTime(gain,t);
  amp.gain.exponentialRampToValueAtTime(.0001,t + dur); osc.connect(amp).connect(ac.destination); osc.start(t);
  osc.stop(t + dur + .02);
}

export function playEvent(name) { try {
    if (name === 'cast')tone(520,.18,'sine',.05,240); else if (name === 'nibble')tone(880,.07,'sine',.035);
    else if (name === 'bite') {tone(1180,.1,'square',.04); tone(1560,.14,'square',.035); }
    else if (name === 'hook')tone(300,.16,'triangle',.07,620);
    else if (name === 'catch') {tone(660,.14,'triangle',.06); setTimeout(() => tone(880,.18,'triangle',.06),110); setTimeout(() => tone(1320,.24,'triangle',.05),230); }
    else if (name === 'escape')tone(420,.28,'sine',.05,160);
    else if (name === 'buy')tone(990,.12,'triangle',.05,1480);
  } catch {}
}
