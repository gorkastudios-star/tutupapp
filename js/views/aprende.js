// APRENDE — camino de lecciones de teoría estilo Duolingo: unidades, lecciones que se desbloquean, estrellas y XP.
import { api } from '../data/store.js';
import { h, icon, toast } from '../ui.js';
import { UNIDADES, XP } from '../content/teoria.js';
import { racha, xpHoy, xpTotal, leccionesHechas } from '../data/stats.js';

const OFF = [0, 52, 78, 52, 0, -52, -78, -52];

export async function render(root, _p, app) {
  const s = app.session;
  const esProfe = s.rol === 'profe';
  const [ses, propias] = await Promise.all([api.misSesiones(), api.listarLecciones()]);
  const hechas = leccionesHechas(ses);
  const hoy = xpHoy(ses), meta = XP.metaDiaria;

  const wrap = h('div', { class: 'wrap' }, app.header({ title: 'aprende', back: esProfe ? '/profe/contenido' : null }));
  root.append(wrap);

  if (esProfe) wrap.append(h('div', { class: 'warn' }, 'Vista de profe: todo desbloqueado y no se guarda nada. Para probarlo como alumno, entra con «Jugar» desde la ficha de un alumno.'));

  // Meta diaria, racha y XP
  wrap.append(h('div', { class: 'panel soft col', style: { gap: '10px' } },
    h('div', { class: 'row between' },
      h('div', { class: 'row', style: { gap: '6px' } }, icon('flame', 'ico c-orange'), h('b', {}, racha(ses)), h('span', { class: 'tiny dim' }, 'días')),
      h('div', { class: 'row', style: { gap: '6px' } }, icon('zap', 'ico'), h('b', { style: { color: '#facc15' } }, xpTotal(ses)), h('span', { class: 'tiny dim' }, 'XP total'))),
    h('div', { class: 'xpbar' },
      h('span', { class: 'label', style: { whiteSpace: 'nowrap' } }, 'Meta de hoy'),
      h('div', { class: 'progress' }, h('div', { style: { width: Math.min(100, hoy / meta * 100) + '%' } })),
      h('b', { class: 'mono small', style: { whiteSpace: 'nowrap', color: hoy >= meta ? '#4ade80' : '#e4e4e7' } }, `${Math.min(hoy, meta)}/${meta}`))));

  // Lecciones propias del profe (vídeos, explicaciones y preguntas)
  const delProfe = propias.filter(l => !l.para);
  if (delProfe.length) {
    wrap.append(h('div', { class: 'unit', style: { background: '#e4e4e7' } },
      h('div', { class: 'gi' }, icon('video')),
      h('div', { class: 'grow' }, h('b', {}, 'De tu profe'), h('small', {}, `${delProfe.length} ${delProfe.length === 1 ? 'lección' : 'lecciones'} con vídeo`))));
    const path = h('div', { class: 'path' });
    delProfe.forEach((l, i) => {
      const k = 'profe/' + l.id, d = hechas.get(k);
      path.append(nodo({ href: `#/leccion/profe/${l.id}`, nombre: l.titulo, color: '#e4e4e7', ic: d ? 'check' : 'video', off: OFF[i % OFF.length], estrellas: d?.estrellas }));
    });
    wrap.append(path);
  }

  // Camino: se desbloquea en orden. El examen de cada unidad, al acabar sus lecciones.
  let anteriorHecha = true, siguienteMarcada = false;
  UNIDADES.forEach(u => {
    const col = `var(--u-${u.color})`;
    const nHechas = u.lecciones.filter(l => hechas.has(`${u.id}/${l.id}`)).length;
    wrap.append(h('div', { class: 'unit', style: { background: col } },
      h('div', { class: 'gi' }, icon(u.icono)),
      h('div', { class: 'grow' }, h('b', {}, u.titulo), h('small', {}, `${nHechas}/${u.lecciones.length} lecciones`)),
      hechas.has(`${u.id}/examen`) ? h('span', { class: 'chip', style: { background: 'rgba(0,0,0,.2)', color: '#09090b', borderColor: 'transparent' } }, '✓ examen') : null));
    const path = h('div', { class: 'path' });
    u.lecciones.forEach((l, i) => {
      const k = `${u.id}/${l.id}`, d = hechas.get(k);
      const abierta = esProfe || d || anteriorHecha;
      const next = abierta && !d && !siguienteMarcada;
      if (next) siguienteMarcada = true;
      path.append(nodo({ href: abierta ? `#/leccion/${u.id}/${l.id}` : null, nombre: l.titulo, color: col, ic: d ? 'check' : 'star', off: OFF[i % OFF.length], estrellas: d?.estrellas, locked: !abierta, next }));
      anteriorHecha = !!d;
    });
    const exAbierto = esProfe || nHechas === u.lecciones.length;
    const ex = hechas.get(`${u.id}/examen`);
    path.append(nodo({ href: exAbierto ? `#/leccion/${u.id}/examen` : null, nombre: 'Mini-examen', color: '#facc15', ic: 'trophy', off: OFF[u.lecciones.length % OFF.length], estrellas: ex?.estrellas, locked: !exAbierto, next: exAbierto && !ex && !siguienteMarcada }));
    wrap.append(path);
  });

  wrap.append(h('p', { class: 'note center' }, `Cada lección: ${XP.leccion} XP (+${XP.perfecta} si no fallas). Mini-examen: ${XP.examen} XP. Los juegos también suman XP para la liga.`));
}

function nodo({ href, nombre, color, ic, off, estrellas, locked, next }) {
  const el = h(href ? 'a' : 'button', { class: 'node' + (locked ? ' locked' : '') + (next ? ' next' : ''), href: href || null, style: { transform: `translateX(${off}px)`, '--c': color } },
    h('div', { class: 'bub' }, icon(locked ? 'lock' : ic)),
    estrellas ? h('div', { class: 'stars' }, [1, 2, 3].map(n => h('span', { class: n <= estrellas ? '' : 'off' }, icon('star')))) : null,
    h('div', { class: 'nm' }, nombre));
  el.style.setProperty('--c', color);
  if (!href) el.addEventListener('click', () => toast('Completa antes la lección anterior.'));
  return el;
}
