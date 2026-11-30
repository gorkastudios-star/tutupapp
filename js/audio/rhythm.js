// Evaluación rítmica: empareja golpes con las posiciones esperadas y mide la precisión en ms.

// expected: tiempos esperados (s), ordenados. hits: tiempos de golpes (s), ya corregidos por latencia.
// maxWin: distancia máxima (s) para considerar que un golpe corresponde a una nota.
export function matchHits(expected, hits, maxWin) {
  const best = new Array(expected.length).fill(null); // error (s) del mejor golpe por nota
  let extras = 0;
  for (const t of hits) {
    let lo = 0, hi = expected.length - 1, idx = 0;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (expected[m] < t) lo = m + 1; else hi = m - 1; }
    idx = lo;
    if (idx > 0 && (idx >= expected.length || Math.abs(expected[idx - 1] - t) < Math.abs(expected[idx] - t))) idx--;
    const e = t - expected[idx];
    if (Math.abs(e) > maxWin) { extras++; continue; }
    if (best[idx] == null) best[idx] = e;
    else { extras++; if (Math.abs(e) < Math.abs(best[idx])) best[idx] = e; }
  }
  const errs = best.filter(e => e != null);
  const abs = errs.map(Math.abs);
  return {
    perNote: best,
    slots: expected.length,
    hits: errs.length,
    misses: expected.length - errs.length,
    extras,
    meanAbs: abs.length ? abs.reduce((a, b) => a + b, 0) / abs.length : null,
    meanSigned: errs.length ? errs.reduce((a, b) => a + b, 0) / errs.length : null,
    std: errs.length > 1 ? Math.sqrt(errs.reduce((a, e, _, arr) => a + (e - arr.reduce((x, y) => x + y, 0) / arr.length) ** 2, 0) / errs.length) : null,
    errs,
  };
}

// Niveles de exigencia (ms de error medio)
export const NIVELES = {
  facil: { nombre: 'Fácil', good: 0.030, bad: 0.060 },
  normal: { nombre: 'Normal', good: 0.020, bad: 0.040 },
  pro: { nombre: 'Pro', good: 0.012, bad: 0.025 },
};

// Clasifica un compás/ejercicio como en groove_trainer: BUENA, AMBIGUA o MALA. null = no ha tocado.
export function gradeBlock(m, nivel = 'normal') {
  const L = NIVELES[nivel] || NIVELES.normal;
  if (m.hits === 0 && m.extras === 0) return null;
  const errRate = (m.misses + m.extras) / m.slots;
  if (errRate > 0.25 || m.meanAbs == null || m.meanAbs > L.bad) return 'MALA';
  if (errRate <= 0.07 && m.meanAbs <= L.good) return 'BUENA';
  return 'AMBIGUA';
}

// Puntuación 0–100 de un golpe según su error: ≤10 ms = 100, ≥75 ms = 0
export const hitScore = e => Math.max(0, Math.min(1, 1 - (Math.abs(e) - 0.010) / 0.065));

// Puntuación global (%) de un conjunto de notas: cuenta fallos y golpes de más
export function scoreOf(m) {
  if (!m.slots) return 0;
  const s = m.perNote.reduce((a, e) => a + (e == null ? 0 : hitScore(e)), 0) - m.extras * 0.5;
  return Math.max(0, Math.min(100, (s / m.slots) * 100));
}

export function mergeMatches(list) {
  const perNote = list.flatMap(m => m.perNote);
  const errs = perNote.filter(e => e != null);
  const abs = errs.map(Math.abs);
  const mean = errs.length ? errs.reduce((a, b) => a + b, 0) / errs.length : null;
  return {
    perNote, errs,
    slots: perNote.length,
    hits: errs.length,
    misses: perNote.length - errs.length,
    extras: list.reduce((a, m) => a + m.extras, 0),
    meanAbs: abs.length ? abs.reduce((a, b) => a + b, 0) / abs.length : null,
    meanSigned: mean,
    std: errs.length > 1 ? Math.sqrt(errs.reduce((a, e) => a + (e - mean) ** 2, 0) / errs.length) : null,
  };
}

export const ms = s => s == null ? '—' : `${Math.round(s * 1000)}`;
export const msSigned = s => s == null ? '—' : `${s >= 0 ? '+' : '−'}${Math.abs(Math.round(s * 1000))}`;

// Reloj de compases: lleva la lista de compases programados y evalúa cada uno cuando ya han llegado sus golpes.
export class BarTracker {
  constructor({ sub = 1, latencyMargin = 0.06 } = {}) {
    this.sub = sub; this.bars = []; this.hits = []; this.margin = latencyMargin;
  }
  addBar({ index, time, spb, beats, phase, pattern }) {
    // pattern: posiciones (en semicorcheas 0..15) para lectura; si no, cuadrícula regular de `sub` por pulso
    const slot = spb / this.sub;
    const expected = pattern ? pattern.map(p => time + p * spb / 4) : Array.from({ length: beats * this.sub }, (_, k) => time + k * slot);
    const step = pattern ? spb / 4 : slot;
    const bar = { index, time, spb, beats, phase, expected, slot: step, end: time + beats * spb, done: false };
    this.bars.push(bar);
    return bar;
  }
  addHit(h) { this.hits.push(h.t); }
  // Ventana de golpes que pertenecen a un compás
  window(bar) {
    const half = Math.min(bar.slot / 2, 0.12);
    const first = bar.expected[0] ?? bar.time;
    return [Math.min(first, bar.time) - half, bar.end - half];
  }
  // Devuelve los compases listos para evaluar (ya pasados + margen)
  ready(now) {
    const out = [];
    for (const b of this.bars) {
      if (b.done) continue;
      if (now > b.end + this.margin + 0.15) { b.done = true; out.push(b); }
    }
    return out;
  }
  evaluate(bar) {
    const [a, z] = this.window(bar);
    const hits = this.hits.filter(t => t >= a && t < z);
    const maxWin = Math.min(bar.slot * 0.5, 0.12);
    return matchHits(bar.expected, hits, maxWin);
  }
  // Nota esperada más cercana a un golpe (para feedback inmediato)
  nearest(t) {
    let best = null;
    for (let i = this.bars.length - 1; i >= 0 && i >= this.bars.length - 4; i--) {
      for (const e of this.bars[i].expected) {
        const d = t - e;
        if (!best || Math.abs(d) < Math.abs(best.err)) best = { err: d, bar: this.bars[i] };
      }
    }
    if (best && Math.abs(best.err) > Math.min(best.bar.slot * 0.5, 0.12)) return { ...best, extra: true };
    return best;
  }
  prune(now) {
    this.bars = this.bars.filter(b => !b.done || b.end > now - 4);
    this.hits = this.hits.filter(t => t > now - 6);
  }
}
