// Patrones de varias voces (bombo, caja, charles o mano izquierda/derecha) y su evaluación por voz.
// Lo usan Coordinación y Cascada.
import { playKick, playSnare, playHat, playTom, playCrash, getCtx } from './engine.js';
import { hitScore } from './rhythm.js';

export const VOCES = {
  bd: { nombre: 'Bombo', corto: 'BD', color: '#ef4444', tecla: 'Espacio', keys: [' ', 'b', 'v'], sonar: t => playKick(t) },
  sd: { nombre: 'Caja', corto: 'SD', color: '#fafafa', tecla: 'F', keys: ['f', 'd'], sonar: t => playSnare(t) },
  hh: { nombre: 'Charles', corto: 'HH', color: '#7dd3fc', tecla: 'J', keys: ['j', 'k'], sonar: t => playHat(t) },
  tom: { nombre: 'Tom', corto: 'TOM', color: '#facc15', tecla: 'L', keys: ['l'], sonar: t => playTom(t) },
  cr: { nombre: 'Crash', corto: 'CR', color: '#fde047', tecla: 'A', keys: ['a', 's'], sonar: t => playCrash(t) },
  L: { nombre: 'Izquierda', corto: 'L', color: '#fda4af', tecla: 'F', keys: ['f', 'd', 's'], sonar: t => playSnare(t, 1, 0.8) },
  R: { nombre: 'Derecha', corto: 'R', color: '#7dd3fc', tecla: 'J', keys: ['j', 'k', 'l'], sonar: t => playSnare(t, 2, 0.8) },
};
export const sonarAhora = voz => VOCES[voz]?.sonar(getCtx().currentTime + 0.005);

// Grooves en 16 semicorcheas por voz ('x' = golpe)
const G = (nombre, hh, sd, bd) => ({ nombre, voces: ['hh', 'sd', 'bd'], lineas: { hh, sd, bd } });
export const GROOVES = {
  rock: G('Rock básico', 'x.x.x.x.x.x.x.x.', '....x.......x...', 'x.......x.......'),
  rock2: G('Rock con bombo extra', 'x.x.x.x.x.x.x.x.', '....x.......x...', 'x.......x.x.....'),
  medio: G('Medio tiempo', 'x.x.x.x.x.x.x.x.', '........x.......', 'x.........x.....'),
  disco: G('Disco', '..x...x...x...x.', '....x.......x...', 'x...x...x...x...'),
  funk: G('Funk sencillo', 'x.x.x.x.x.x.x.x.', '....x.......x...', 'x.....x...x.....'),
  pop: G('Pop con semicorcheas', 'xxxxxxxxxxxxxxxx', '....x.......x...', 'x.......x.......'),
  hiphop: G('Hip hop', 'x.x.x.x.x.x.x.x.', '....x.......x...', 'x......x..x.....'),
  punk: G('Punk (skank)', 'x.x.x.x.x.x.x.x.', '..x...x...x...x.', 'x...x...x...x...'),
  reggae: G('Reggae one drop', 'x.x.x.x.x.x.x.x.', '........x.......', '........x.......'),
  bossa: G('Bossa nova', 'x.x.x.x.x.x.x.x.', 'x..x..x...x..x..', 'x..xx..xx..xx..x'),
  metal: G('Metal (doble bombo)', 'x...x...x...x...', '....x.......x...', 'xxxxxxxxxxxxxxxx'),
};
// Polirritmos: en cada pulso, la derecha hace n notas y la izquierda m
export const POLIS = {
  '3:2': { nombre: '3 contra 2', R: 3, L: 2 },
  '2:3': { nombre: '2 contra 3', R: 2, L: 3 },
  '4:3': { nombre: '4 contra 3', R: 4, L: 3 },
  '3:4': { nombre: '3 contra 4', R: 3, L: 4 },
};

// Notas de un compás de 4 pulsos: [{ pos (en pulsos), voz }]
export function notasGroove(g) {
  const out = [];
  for (const v of g.voces) [...g.lineas[v]].forEach((c, i) => { if (c === 'x') out.push({ pos: i / 4, voz: v }); });
  return out.sort((a, b) => a.pos - b.pos);
}
export function notasPoli(p) {
  const out = [];
  for (let b = 0; b < 4; b++) {
    for (let i = 0; i < p.R; i++) out.push({ pos: b + i / p.R, voz: 'R' });
    for (let i = 0; i < p.L; i++) out.push({ pos: b + i / p.L, voz: 'L' });
  }
  return out.sort((a, b) => a.pos - b.pos);
}

// Evalúa un compás. exp: [{ t, voz }]; hits: [{ t, voz|null }] (voz null = micro, no distingue).
// Empareja cada golpe con la nota más cercana DE SU VOZ; si no hay, con cualquiera (y cuenta como voz equivocada).
export function evaluarVoces(exp, hits, maxWin) {
  const best = exp.map(() => null);
  let extras = 0;
  for (const hh of hits) {
    const cand = (pred) => {
      let idx = -1, md = Infinity;
      exp.forEach((e, i) => { if (!pred(e)) return; const d = Math.abs(hh.t - e.t); if (d < md) { md = d; idx = i; } });
      return md <= maxWin ? idx : -1;
    };
    let idx = hh.voz ? cand(e => e.voz === hh.voz) : cand(() => true);
    let vozMal = false;
    if (idx < 0 && hh.voz) { idx = cand(() => true); vozMal = idx >= 0; }
    if (idx < 0) { extras++; continue; }
    const err = hh.t - exp[idx].t;
    const b = best[idx];
    if (!b) best[idx] = { err, vozMal };
    else { extras++; if (!vozMal && (b.vozMal || Math.abs(err) < Math.abs(b.err))) best[idx] = { err, vozMal }; }
  }
  let s = 0, vozMal = 0;
  const errs = [];
  const grades = best.map(b => {
    if (!b) return 'ko';
    if (b.vozMal) { vozMal++; return 'ko'; }
    errs.push(Math.abs(b.err));
    s += hitScore(b.err);
    return Math.abs(b.err) <= 0.02 ? 'ok' : Math.abs(b.err) <= 0.045 ? 'meh' : 'ko';
  });
  const score = exp.length ? Math.round(Math.max(0, Math.min(100, (s - extras * 0.5) / exp.length * 100))) : 0;
  return { grades, score, errs, vozMal, extras, fallos: best.filter(b => !b).length };
}

// Con micro no se distinguen voces: notas a la vez cuentan como una
export function fundirSimultaneas(exp) {
  const out = [];
  for (const e of exp) { const last = out[out.length - 1]; if (last && Math.abs(last.t - e.t) < 0.005) continue; out.push({ ...e, voz: null }); }
  return out;
}
