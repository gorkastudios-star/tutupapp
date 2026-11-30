// Puntos de experiencia (XP) de cada sesión y semana de la liga. Sin dependencias: lo usan las vistas y los almacenes.

// XP de una sesión: si se guardó con xp, ese; si no, según minutos y puntuación (máx. 40)
export function xpDe(s) {
  const d = s.detalles || {};
  if (d.xp != null) return d.xp;
  if (s.juego === 'teoria') return 10;
  return Math.max(3, Math.min(40, Math.round(5 + (s.minutos || 0) * 2 + (s.puntuacion || 0) / 20)));
}

// La liga va de lunes a domingo
export function inicioSemana(d = new Date()) {
  const x = new Date(d); x.setHours(0, 0, 0, 0);
  const dia = (x.getDay() + 6) % 7; // lunes = 0
  return new Date(x.getTime() - dia * 864e5);
}
export const finSemana = (d = new Date()) => new Date(inicioSemana(d).getTime() + 7 * 864e5);
