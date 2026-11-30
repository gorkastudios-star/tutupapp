// Progreso del alumno: evolución del BPM y la precisión, minutos y últimas sesiones.
import { api } from '../data/store.js';
import { h, icon, JUEGOS, lineChart, barsChart, fmtFechaHora } from '../ui.js';
import { resumenAlumno, serieDiaria, minutosPorDia, xpTotal, leccionesHechas } from '../data/stats.js';
import { UNIDADES, LECCIONES } from '../content/teoria.js';

export function bloqueProgreso(ses, { titulo = true } = {}) {
  const r = resumenAlumno(ses);
  const box = h('div', { class: 'col', style: { gap: '14px' } });
  box.append(h('div', { class: 'grid3' },
    h('div', { class: 'panel soft stat' }, h('b', { class: 'c-orange' }, r.racha), h('span', {}, 'días de racha')),
    h('div', { class: 'panel soft stat' }, h('b', {}, r.min7), h('span', {}, 'min · 7 días')),
    h('div', { class: 'panel soft stat' }, h('b', {}, r.min30), h('span', {}, 'min · 30 días'))));
  box.append(h('div', { class: 'grid3' },
    h('div', { class: 'panel soft stat' }, h('b', { class: 'c-red' }, r.bpm || '—'), h('span', {}, 'mejor BPM speed')),
    h('div', { class: 'panel soft stat' }, h('b', { class: r.evolBpm > 0 ? 'c-green' : '' }, r.evolBpm == null ? '—' : (r.evolBpm > 0 ? '+' : '') + r.evolBpm), h('span', {}, 'BPM ganados')),
    h('div', { class: 'panel soft stat' }, h('b', { class: 'c-green' }, r.precision != null ? r.precision : '—'), h('span', {}, 'ms de error medio'))));

  // Teoría: XP y lecciones por unidad
  const hechas = leccionesHechas(ses);
  box.append(h('div', { class: 'panel col', style: { gap: '10px' } },
    h('div', { class: 'row between' }, h('h2', { style: { margin: 0 } }, 'Teoría'),
      h('span', { class: 'small' }, h('b', { style: { color: '#facc15' } }, `${r.xpSem} XP`), h('span', { class: 'dim' }, ` esta semana · ${xpTotal(ses)} en total`))),
    h('div', { class: 'tiny dim' }, `${hechas.size} de ${LECCIONES.length} lecciones · ${UNIDADES.filter(u => hechas.has(u.id + '/examen')).length} mini-exámenes`),
    UNIDADES.map(u => {
      const n = u.lecciones.filter(l => hechas.has(`${u.id}/${l.id}`)).length;
      return h('div', { class: 'row', style: { gap: '10px' } },
        h('span', { class: 'small', style: { width: '120px', flexShrink: 0 } }, u.titulo),
        h('div', { class: 'progress', style: { height: '6px' } }, h('div', { style: { width: (n / u.lecciones.length * 100) + '%', background: `var(--u-${u.color})` } })),
        h('span', { class: 'tiny mono dim' }, hechas.has(u.id + '/examen') ? '✓' : `${n}/${u.lecciones.length}`));
    })));

  box.append(h('div', { class: 'panel' }, h('h2', {}, 'Speed · BPM alcanzado por día'), lineChart(serieDiaria(ses, 'speed', 'bpm', 'max'), { color: '#ef4444', yLabel: 'BPM' })));
  const prec = serieDiaria(ses.filter(s => ['pulso', 'reto', 'speed', 'lectura', 'eco', 'rudimentos', 'coordinacion'].includes(s.juego)), null, 'precisionMs', 'avg');
  box.append(h('div', { class: 'panel' }, h('h2', {}, 'Precisión · ms de error (más bajo = mejor)'), lineChart(prec, { color: '#22c55e', yLabel: 'ms' })));
  const pd = minutosPorDia(ses, 14);
  box.append(h('div', { class: 'panel' }, h('h2', {}, 'Minutos practicados · 14 días'), barsChart(pd.vals, pd.labels)));

  const ult = ses.slice(-15).reverse();
  box.append(h('div', { class: 'panel' }, h('h2', {}, 'Últimas sesiones'),
    ult.length ? h('div', { class: 'list' }, ult.map(s => {
      const j = JUEGOS[s.juego] || { nombre: s.juego, color: '', icono: 'music' };
      const datos = [s.juego === 'teoria' && s.detalles?.titulo ? s.detalles.titulo : null, s.bpm ? `${s.bpm} BPM` : null, s.puntuacion != null ? `${s.puntuacion}%` : null, s.precisionMs != null ? `±${s.precisionMs} ms` : null].filter(Boolean).join(' · ');
      return h('div', { class: 'it' },
        h('div', { class: 'row' }, h('div', { class: 'gi ' + j.color, style: { width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, icon(j.icono)),
          h('div', { class: 'col', style: { gap: '1px' } }, h('b', {}, j.nombre), h('span', { class: 'tiny dim' }, fmtFechaHora(s.fecha)))),
        h('div', { class: 'col', style: { alignItems: 'flex-end', gap: '1px' } }, h('span', { class: 'small mono' }, datos || '—'), h('span', { class: 'tiny dim' }, `${Math.max(1, Math.round(s.minutos))} min`)));
    })) : h('div', { class: 'empty' }, 'Aún no hay sesiones. ¡Juega a Speed o Pulso perfecto!')));
  return box;
}

export async function render(root, _p, app) {
  const ses = await api.misSesiones();
  const wrap = h('div', { class: 'wrap' }, app.header());
  root.append(wrap);
  wrap.append(h('div', { class: 'hero' }, h('div', {}, h('div', { class: 'label' }, 'Tu avance'), h('h1', {}, 'Progreso'))));
  wrap.append(bloqueProgreso(ses));
}
