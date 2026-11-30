// Cálculos de progreso a partir de las sesiones guardadas.
import { startOfDay } from '../ui.js';
import { xpDe, inicioSemana } from './xp.js';
export { xpDe };

const dayKey = d => { const x = startOfDay(d); return `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`; };

// Racha: días seguidos con práctica, contando hasta hoy (o hasta ayer si hoy aún no has tocado)
export function racha(sesiones) {
  const dias = new Set(sesiones.map(s => dayKey(s.fecha)));
  let d = startOfDay(new Date());
  if (!dias.has(dayKey(d))) d = new Date(d.getTime() - 864e5);
  let n = 0;
  while (dias.has(dayKey(d))) { n++; d = new Date(d.getTime() - 864e5); }
  return n;
}

export function minutosDesde(sesiones, dias) {
  const desde = startOfDay(new Date()).getTime() - (dias - 1) * 864e5;
  return sesiones.filter(s => new Date(s.fecha).getTime() >= desde).reduce((a, s) => a + (s.minutos || 0), 0);
}

export function minutosPorDia(sesiones, dias = 7) {
  const hoy = startOfDay(new Date()).getTime();
  const vals = Array(dias).fill(0), labels = [];
  const L = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  for (let i = 0; i < dias; i++) labels.push(L[new Date(hoy - (dias - 1 - i) * 864e5).getDay()]);
  for (const s of sesiones) {
    const idx = dias - 1 - Math.round((hoy - startOfDay(s.fecha).getTime()) / 864e5);
    if (idx >= 0 && idx < dias) vals[idx] += s.minutos || 0;
  }
  return { vals: vals.map(v => Math.round(v)), labels };
}

export function mejorBpm(sesiones, juego = 'speed') {
  return sesiones.filter(s => s.juego === juego && s.bpm).reduce((m, s) => Math.max(m, s.bpm), 0) || null;
}

export function precisionMedia(sesiones, n = 10) {
  const xs = sesiones.filter(s => s.precisionMs != null && ['pulso', 'reto', 'speed', 'lectura', 'eco', 'rudimentos', 'coordinacion'].includes(s.juego)).slice(-n);
  if (!xs.length) return null;
  return Math.round(xs.reduce((a, s) => a + s.precisionMs, 0) / xs.length);
}

// Serie para gráfica: un punto por día con el máximo (bpm) o la media (precisión)
export function serieDiaria(sesiones, juego, campo, agg = 'max') {
  const by = new Map();
  for (const s of sesiones) {
    if (juego && s.juego !== juego) continue;
    if (s[campo] == null) continue;
    const k = dayKey(s.fecha);
    if (!by.has(k)) by.set(k, { fecha: startOfDay(s.fecha), vals: [] });
    by.get(k).vals.push(s[campo]);
  }
  return [...by.values()].sort((a, b) => a.fecha - b.fecha).map(d => ({
    y: agg === 'max' ? Math.max(...d.vals) : d.vals.reduce((a, v) => a + v, 0) / d.vals.length,
    label: d.fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
  }));
}

export function resumenAlumno(sesiones) {
  const ult = sesiones[sesiones.length - 1];
  const speed = sesiones.filter(s => s.juego === 'speed' && s.bpm);
  const primeros = speed.slice(0, 3), ultimos = speed.slice(-3);
  const avg = xs => xs.length ? xs.reduce((a, s) => a + s.bpm, 0) / xs.length : null;
  const evol = speed.length >= 2 ? Math.round(avg(ultimos) - avg(primeros)) : null;
  return {
    ultima: ult ? ult.fecha : null,
    racha: racha(sesiones),
    min7: Math.round(minutosDesde(sesiones, 7)),
    min30: Math.round(minutosDesde(sesiones, 30)),
    sesiones: sesiones.length,
    bpm: mejorBpm(sesiones),
    precision: precisionMedia(sesiones),
    evolBpm: evol,
    xpSem: xpSemana(sesiones),
    lecciones: leccionesHechas(sesiones).size,
  };
}

// XP de hoy y de la semana de liga
export function xpHoy(sesiones) {
  const hoy = startOfDay(new Date()).getTime();
  return sesiones.filter(s => new Date(s.fecha).getTime() >= hoy).reduce((a, s) => a + xpDe(s), 0);
}
export function xpSemana(sesiones) {
  const desde = inicioSemana().getTime();
  return sesiones.filter(s => new Date(s.fecha).getTime() >= desde).reduce((a, s) => a + xpDe(s), 0);
}
export const xpTotal = sesiones => sesiones.reduce((a, s) => a + xpDe(s), 0);

// Lecciones de teoría hechas: clave → mejor resultado { estrellas, aciertos }
export function leccionesHechas(sesiones) {
  const m = new Map();
  for (const s of sesiones) {
    if (s.juego !== 'teoria' || !s.detalles?.leccion) continue;
    const k = s.detalles.leccion, e = s.detalles.estrellas || 1;
    const b = m.get(k);
    if (!b || e > b.estrellas) m.set(k, { estrellas: e, puntuacion: s.puntuacion });
  }
  return m;
}
