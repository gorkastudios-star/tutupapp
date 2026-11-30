// EL PÚBLICO — gritos y aplausos sintetizados (ruido filtrado), para los bolos.
import { getCtx, out } from './engine.js';

let ruidoBuf = null;
function ruido(c) {
  if (!ruidoBuf) {
    ruidoBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource(); s.buffer = ruidoBuf; s.loop = true;
  return s;
}

// Ovación: un «¡eeeh!» de público que sube y baja. fuerza 0..1
export function ovacion(t = getCtx().currentTime, dur = 2.5, fuerza = 1) {
  const c = getCtx();
  const g = c.createGain(); g.gain.value = 0; g.connect(out());
  const v = 0.16 * fuerza;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.35);
  g.gain.setTargetAtTime(v * 0.7, t + 0.6, dur * 0.3); g.gain.setTargetAtTime(0.0001, t + dur, 0.35);
  // Varias «voces»: ruido filtrado en bandas distintas, con un vaivén lento
  for (const [f, q] of [[700, 1.2], [1300, 1.5], [2400, 2]]) {
    const n = ruido(c), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 3 + Math.random() * 4; lg.gain.value = f * 0.12;
    lfo.connect(lg); lg.connect(bp.frequency);
    n.connect(bp); bp.connect(g);
    n.start(t, Math.random()); n.stop(t + dur + 1.5); lfo.start(t); lfo.stop(t + dur + 1.5);
  }
  // Aplausos: chasquidos cortos al azar
  const pal = c.createGain(); pal.gain.value = 0.5 * fuerza; pal.connect(g);
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500; hp.connect(pal);
  for (let k = 0; k < dur * 26; k++) {
    const tt = t + Math.random() * dur, n = ruido(c), e = c.createGain();
    e.gain.setValueAtTime(0.0001, tt); e.gain.linearRampToValueAtTime(0.5 + Math.random() * 0.5, tt + 0.002); e.gain.exponentialRampToValueAtTime(0.001, tt + 0.05);
    n.connect(e); e.connect(hp); n.start(tt, Math.random()); n.stop(tt + 0.07);
  }
}

// Fallo gordo: un «oooh» grave y corto
export function abucheo(t = getCtx().currentTime) {
  const c = getCtx();
  const g = c.createGain(); g.connect(out());
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.12, t + 0.2); g.gain.setTargetAtTime(0.0001, t + 0.9, 0.25);
  const n = ruido(c), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3;
  bp.frequency.setValueAtTime(520, t); bp.frequency.linearRampToValueAtTime(300, t + 1.2);
  n.connect(bp); bp.connect(g); n.start(t); n.stop(t + 2);
}
