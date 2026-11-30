// Notación rítmica: figuras de un compás de 4/4 a partir de máscaras de semicorcheas, y su dibujo en SVG.
import { getCtx, playClick, playSnare } from './engine.js';

// Máscara de 4 bits (semicorcheas de un pulso) → figuras (de Groove.tsx)
export function beatEvents(mask) {
  const N = (d, o, dot) => ({ type: 'note', d, o, dot }), R = (d, o, dot) => ({ type: 'rest', d, o, dot });
  switch (mask) {
    case 8: return [N(4, 0)];
    case 10: return [N(2, 0), N(2, 2)];
    case 15: return [N(1, 0), N(1, 1), N(1, 2), N(1, 3)];
    case 9: return [N(3, 0, true), N(1, 3)];
    case 12: return [N(1, 0), N(1, 1), R(2, 2)];
    case 11: return [N(2, 0), N(1, 2), N(1, 3)];
    case 14: return [N(1, 0), N(1, 1), N(2, 2)];
    case 4: return [R(1, 0), N(3, 1, true)];
    case 2: return [R(2, 0), N(2, 2)];
    case 1: return [R(3, 0, true), N(1, 3)];
    case 6: return [R(1, 0), N(1, 1), N(1, 2), R(1, 3)];
    case 5: return [R(1, 0), N(1, 1), R(1, 2), N(1, 3)];
    case 3: return [R(2, 0), N(1, 2), N(1, 3)];
    case 7: return [R(1, 0), N(1, 1), N(1, 2), N(1, 3)];
    case 13: return [N(1, 0), N(1, 1), R(1, 2), N(1, 3)];
    default: return [R(4, 0)];
  }
}
export const NIVELES = {
  1: { nombre: 'Negras y corcheas', masks: [8, 8, 10, 10, 2, 0] },
  2: { nombre: '+ Semicorcheas', masks: [8, 10, 15, 11, 14, 9, 2] },
  3: { nombre: 'Síncopas', masks: [10, 15, 11, 14, 9, 12, 4, 1, 6, 5, 3, 7, 13, 2] },
};
export function nuevoPatron(nivel) {
  const ms = NIVELES[nivel].masks;
  let p;
  do { p = Array.from({ length: 4 }, () => ms[Math.floor(Math.random() * ms.length)]); }
  while (p.every(m => m === 0) || p.filter(m => m === 0).length > 1);
  if (p[0] === 0 && nivel > 1) p[0] = 8;
  return p;
}
export const posiciones = masks => masks.flatMap((m, b) => beatEvents(m).filter(e => e.type === 'note').map(e => b * 4 + e.o));

// Dibuja el compás en SVG. grades: array por nota ('ok' | 'meh' | 'ko')
export function staff(masks, grades = []) {
  const W = 340, H = 104, L = 22, R = 8, Y = 70, ST = 30;
  const bw = (W - L - R) / 4;
  let s = `<svg class="staff" viewBox="0 0 ${W} ${H}"><line class="ln" x1="6" x2="${W - 4}" y1="${Y}" y2="${Y}"/>`;
  s += `<line class="ln" x1="8" x2="8" y1="${Y - 10}" y2="${Y + 10}" style="stroke-width:3"/><line class="ln" x1="13" x2="13" y1="${Y - 10}" y2="${Y + 10}" style="stroke-width:3"/>`;
  let ni = 0;
  masks.forEach((m, b) => {
    const bx = L + b * bw;
    const xOf = o => bx + 10 + o * (bw - 22) / 4;
    s += `<text class="cnt" x="${bx + 10}" y="${H - 4}">${b + 1}</text>`;
    if (b > 0) s += `<line class="ln" x1="${bx - 2}" x2="${bx - 2}" y1="${Y - 3}" y2="${Y + 3}" style="opacity:.5"/>`;
    const evs = beatEvents(m);
    const notes = evs.filter(e => e.type === 'note');
    const cls = [];
    for (const e of evs) {
      const x = xOf(e.o);
      if (e.type === 'note') {
        const g = grades[ni] || ''; cls.push(g); ni++;
        s += `<ellipse class="nt ${g}" cx="${x}" cy="${Y}" rx="6.2" ry="4.6" transform="rotate(-20 ${x} ${Y})"/>`;
        s += `<line class="nt ${g}" x1="${x + 5.6}" x2="${x + 5.6}" y1="${Y - 2}" y2="${ST}" stroke-width="1.6"/>`;
        if (e.dot) s += `<circle class="nt ${g}" cx="${x + 11}" cy="${Y - 2}" r="1.8"/>`;
      } else {
        const ry = Y - 8;
        if (e.d === 4) s += `<path class="nt" d="M${x - 2},${ry - 12} l6,7 l-5,6 l6,7 q-8,-3 -5,6" fill="none" stroke-width="2"/>`;
        else {
          s += `<path class="nt" d="M${x + 4},${ry - 4} L${x},${ry + 12}" stroke-width="1.6" fill="none"/><circle class="nt" cx="${x}" cy="${ry - 4}" r="2.2"/><path class="nt" d="M${x},${ry - 3} Q${x + 3},${ry - 1} ${x + 4},${ry - 4}" fill="none" stroke-width="1.4"/>`;
          if (e.d === 1) s += `<circle class="nt" cx="${x - 1}" cy="${ry + 2}" r="2.2"/><path class="nt" d="M${x - 1},${ry + 3} Q${x + 2},${ry + 5} ${x + 3},${ry + 1}" fill="none" stroke-width="1.4"/>`;
          if (e.dot) s += `<circle class="nt" cx="${x + 8}" cy="${ry}" r="1.6"/>`;
        }
      }
    }
    // Barras (corcheas/semicorcheas) o corchetes si la nota va sola
    if (notes.length >= 2) {
      const x0 = xOf(notes[0].o) + 5.6, x1 = xOf(notes[notes.length - 1].o) + 5.6;
      s += `<rect class="nt" x="${x0 - 0.8}" y="${ST}" width="${x1 - x0 + 1.6}" height="4.2"/>`;
      notes.forEach((n, i) => {
        if (n.d !== 1) return;
        const x = xOf(n.o) + 5.6, nx = notes[i + 1];
        if (nx && nx.d === 1 && nx.o === n.o + 1) s += `<rect class="nt" x="${x - 0.8}" y="${ST + 7}" width="${xOf(nx.o) - xOf(n.o) + 1.6}" height="4.2"/>`;
        else if (!(i > 0 && notes[i - 1].d === 1 && notes[i - 1].o === n.o - 1)) {
          const left = i === notes.length - 1;
          s += `<rect class="nt" x="${left ? x - 8 : x - 0.8}" y="${ST + 7}" width="8.8" height="4.2"/>`;
        }
      });
    } else if (notes.length === 1 && notes[0].d < 4) {
      const n = notes[0], x = xOf(n.o) + 5.6;
      const flags = n.d === 1 ? 2 : 1;
      for (let f = 0; f < flags; f++) s += `<path class="nt" d="M${x},${ST + f * 7} q7,5 6,15" fill="none" stroke-width="2"/>`;
    }
  });
  s += `<line class="ln" x1="${W - 6}" x2="${W - 6}" y1="${Y - 10}" y2="${Y + 10}" style="stroke-width:2"/></svg>`;
  return s;
}

// Hace sonar un compás: 4 clicks de entrada y luego el ritmo (caja) con el pulso suave. Devuelve la duración (s).
export function tocarPatron(masks, bpm = 80, { entrada = true } = {}) {
  const c = getCtx(), spb = 60 / bpm;
  let t = c.currentTime + 0.1;
  if (entrada) { for (let i = 0; i < 4; i++) playClick(t + i * spb, i === 0, 0.7); t += 4 * spb; }
  for (let b = 0; b < 4; b++) playClick(t + b * spb, b === 0, 0.3);
  for (const p of posiciones(masks)) playSnare(t + p * spb / 4, 1, 0.9);
  return (t - c.currentTime) + 4 * spb;
}

// Variantes parecidas (cambia un pulso) para las opciones incorrectas
export function variantes(masks, n = 2, nivel = 1) {
  const pool = [...new Set([...NIVELES[Math.min(3, nivel + 1)].masks, 8, 10])];
  const out = [], key = m => m.join(',');
  const vistos = new Set([key(masks)]);
  for (let tries = 0; out.length < n && tries < 200; tries++) {
    const v = masks.slice();
    const b = Math.floor(Math.random() * 4);
    v[b] = pool[Math.floor(Math.random() * pool.length)];
    if (tries > 60) { const b2 = (b + 1 + Math.floor(Math.random() * 3)) % 4; v[b2] = pool[Math.floor(Math.random() * pool.length)]; }
    if (v.every(x => x === 0) || vistos.has(key(v))) continue;
    vistos.add(key(v)); out.push(v);
  }
  return out;
}
