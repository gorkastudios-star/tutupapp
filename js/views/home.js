// ENTRENA: el gimnasio del batería. Lección del día, reto del profe y los minijuegos para el pad.
// Las gráficas de minutos están en Yo → Mi progreso: aquí se viene a jugar.
import { api } from '../data/store.js';
import { h, icon, JUEGOS, retoDetalle, retoHref } from '../ui.js';
import { racha, minutosDesde, mejorBpm, xpHoy, xpSemana, leccionesHechas } from '../data/stats.js';
import { XP, LECCIONES } from '../content/teoria.js';
import { isCalibrated } from '../audio/mic.js';

export async function render(root, _p, app) {
  const s = app.session;
  const ses = await api.misSesiones();
  const reto = await api.retoActivo();
  const rank = reto ? await api.rankingReto(reto.id) : [];
  const yo = rank.findIndex(r => r.alumnoId === s.alumnoId);
  const r = racha(ses), min = Math.round(minutosDesde(ses, 7)), bpm = mejorBpm(ses);

  const wrap = h('div', { class: 'wrap practicar' }, app.header({ title: 'entrena' }));
  root.append(wrap);


  wrap.append(h('div', { class: 'hero' },
    h('div', {}, h('div', { class: 'label' }, 'El gimnasio del batería'), h('h1', {}, '¡A entrenar!')),
    h('a', { class: 'col', href: '#/progreso', style: { alignItems: 'flex-end', gap: '2px', textDecoration: 'none' } },
      h('div', { class: 'flame' }, icon('flame', 'ico'), r),
      h('div', { class: 'label' }, r === 1 ? 'día de racha' : 'días de racha'))));

  // Tres números de la semana, sin gráficas (la gráfica, en Mi progreso)
  wrap.append(h('a', { class: 'ent-semana', href: '#/progreso' },
    h('span', {}, h('b', {}, min), ' min esta semana'),
    h('span', {}, h('b', {}, bpm || '—'), ' BPM récord'),
    h('span', {}, h('b', {}, ses.length), ' partidas')));

  // Teoría: meta diaria de XP y siguiente lección
  const hoy = xpHoy(ses), hechas = leccionesHechas(ses);
  const sig = LECCIONES.find(l => !hechas.has(l.key));
  wrap.append(h('a', { class: 'game feat', href: sig ? `#/leccion/${sig.key}` : '#/aprende', style: { borderColor: 'rgba(250,204,21,.3)' } },
    h('div', { class: 'gi yellow' }, icon('book')),
    h('div', { class: 'grow col', style: { gap: '5px' } },
      h('span', { class: 'label', style: { color: '#facc15' } }, sig ? `Aprende · ${sig.unidad.titulo}` : 'Aprende · todo hecho'),
      h('b', {}, sig ? sig.titulo : 'Repasa o haz los mini-exámenes'),
      h('div', { class: 'xpbar' }, h('div', { class: 'progress', style: { height: '7px' } }, h('div', { style: { width: Math.min(100, hoy / XP.metaDiaria * 100) + '%' } })), h('small', { class: 'mono' }, `${Math.min(hoy, XP.metaDiaria)}/${XP.metaDiaria} XP`))),
    h('div', { class: 'col center', style: { gap: '0' } }, h('b', { style: { fontSize: '18px', color: '#facc15' } }, xpSemana(ses)), h('small', {}, 'XP sem.'))));

  if (reto) {
    wrap.append(h('a', { class: 'game feat', href: retoHref(reto), style: { borderColor: 'rgba(249,115,22,.35)' } },
      h('div', { class: 'gi orange' }, icon('trophy')),
      h('div', { class: 'grow col', style: { gap: '3px' } },
        h('span', { class: 'label', style: { color: '#fb923c' } }, 'Reto semanal'),
        h('b', {}, reto.titulo),
        h('small', {}, `${retoDetalle(reto)} · ${rank.length} participantes`)),
      h('div', { class: 'col center', style: { gap: '0' } },
        h('b', { style: { fontSize: '20px' } }, yo >= 0 ? `${yo + 1}º` : '—'),
        h('small', {}, yo >= 0 ? `${rank[yo].puntuacion}%` : 'sin jugar'))));
  }

  if (!isCalibrated()) {
    wrap.append(h('a', { class: 'warn', href: '#/calibrar', style: { textDecoration: 'none', display: 'flex', gap: '10px', alignItems: 'center' } },
      icon('mic'), h('span', {}, h('b', {}, 'Calibra el micro (20 s). '), 'Así la app sabe cuándo golpeas de verdad y mide bien los ms.')));
  }

  const card = (path, j, desc) => h('a', { class: 'game', href: '#' + path },
    h('div', { class: 'gi ' + JUEGOS[j].color }, icon(JUEGOS[j].icono)),
    h('b', {}, JUEGOS[j].nombre), h('small', {}, desc));
  wrap.append(h('p', { class: 'note', style: { margin: '2px 0 -4px' } }, 'Práctica libre: cada partida suma fans para la gira y XP para las Listas.'));
  const seccion = (titulo, ...cards) => { wrap.append(h('div', { class: 'h2', style: { margin: '6px 0 -4px' } }, titulo)); wrap.append(h('div', { class: 'games' }, cards)); };
  seccion('Practica con el pad',
    card('/speed', 'speed', 'El semáforo: la app te escucha y sube o baja el tempo.'),
    card('/pulso', 'pulso', 'Toca con el click. Puntuación en % y ms.'),
    card('/rudimentos', 'rudimentos', 'Paradiddle y compañía: tiempo y mano correcta.'),
    card('/coordinacion', 'coordinacion', 'Bombo, caja y charles a la vez. Y polirritmos.'),
    card('/lectura', 'lectura', 'Lee el ritmo y tócalo a tempo.'),
    card('/eco', 'eco', 'La app toca un ritmo y tú lo repites.'));
  seccion('Oído y reflejos',
    card('/bolos', 'bolo', 'Toca canciones enteras con la banda. Las notas bajan por la carretera.'),
    card('/oido', 'oido', 'Escucha un ritmo y elige cuál es.'),
    card('/tempo', 'tempo', '¿A cuántos BPM va? Entrena tu reloj interno.'),
    card('/memoria', 'memoria', 'Repite la secuencia. Cada ronda, un golpe más.'),
    card('/groove', 'groove', 'Generador de ritmos para practicar.'));
}
