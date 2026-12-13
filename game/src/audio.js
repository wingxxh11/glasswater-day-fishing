// Procedural sound only: plips, a bite chirp, a reel whir, a catch
// chime. No files, no network — a few oscillators with envelopes.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playEvent(name) {
  try {
    if (name === 'cast') tone(520, 0.18, 'sine', 0.05, 240);
    else if (name === 'nibble') tone(880, 0.07, 'sine', 0.035);
    else if (name === 'bite') { tone(1180, 0.1, 'square', 0.04); tone(1560, 0.14, 'square', 0.035); }
    else if (name === 'hook') tone(300, 0.16, 'triangle', 0.07, 620);
    else if (name === 'catch') { tone(660, 0.14, 'triangle', 0.06); setTimeout(() => tone(880, 0.18, 'triangle', 0.06), 110); setTimeout(() => tone(1320, 0.24, 'triangle', 0.05), 230); }
    else if (name === 'escape') tone(420, 0.28, 'sine', 0.05, 160);
    else if (name === 'buy') tone(990, 0.12, 'triangle', 0.05, 1480);
  } catch { /* sound is decoration; never break the game for it */ }
}
