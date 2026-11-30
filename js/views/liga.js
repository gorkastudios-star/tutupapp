// LIGA SEMANAL — ranking del grupo por XP de lunes a domingo (teoría + juegos). Solo alias.
import { api } from '../data/store.js';
import { CANCIONES, DIFICULTADES } from '../content/canciones.js';
import { getCfg } from './bolo.js';
import { h, icon, retoDetalle, retoHref } from '../ui.js';
import { finSemana } from '../data/xp.js';

export async function render(root, _p, app) {
  const s = app.session;
  const [liga, reto] = await Promise.all([api.liga(), api.retoActivo()]);
  const wrap = h('div', { class: 'wrap practicar' }, app.header({ title: 'listas' }));
  root.append(wrap);

  const quedan = Math.max(0, Math.ceil((finSemana() - Date.now()) / 864e5));
  const yo = liga.findIndex(r => r.alumnoId === s.alumnoId);
  wrap.append(h('div', { class: 'hero' },
    h('div', {}, h('div', { class: 'label' }, 'Liga de la semana'), h('h1', {}, yo >= 0 ? `Vas ${yo + 1}º` : `${liga.length} alumnos`)),
    h('div', { class: 'col', style: { alignItems: 'flex-end', gap: '2px' } },
      h('div', { class: 'flame', style: { color: '#facc15', textShadow: '0 0 18px rgba(250,204,21,.45)' } }, icon('zap', 'ico'), yo >= 0 ? liga[yo].xp : '—'),
      h('div', { class: 'label' }, `XP · quedan ${quedan} ${quedan === 1 ? 'día' : 'días'}`))));

  const list = h('div', { class: 'list' });
  if (!liga.length) list.append(h('div', { class: 'empty' }, 'Todavía no hay alumnos en el grupo.'));
  const max = Math.max(1, ...liga.map(r => r.xp));
  liga.forEach((r, i) => {
    const pos = r.xp > 0 ? i + 1 : null;
    list.append(h('div', { class: 'it' + (r.alumnoId === s.alumnoId ? ' me' : ''), style: { borderRadius: '10px' } },
      h('div', { class: 'row grow', style: { gap: '10px' } },
        h('span', { class: 'rank' + (pos && pos <= 3 ? ' r' + pos : '') }, pos || '·'),
        h('div', { class: 'col grow', style: { gap: '4px' } },
          h('b', { style: { color: r.color } }, r.alias),
          h('div', { class: 'progress', style: { height: '4px' } }, h('div', { style: { width: (r.xp / max * 100) + '%', background: '#facc15' } })))),
      h('b', { class: 'mono' }, `${r.xp} XP`)));
  });
  wrap.append(h('div', { class: 'panel' }, h('h2', {}, 'Clasificación'), list));

  wrap.append(h('p', { class: 'note' }, 'Ganas XP con cada lección de teoría y con cada partida. La liga empieza de cero cada lunes.'));

  if (reto && s.rol === 'alumno') {
    wrap.append(h('a', { class: 'game feat', href: retoHref(reto), style: { borderColor: 'rgba(249,115,22,.35)' } },
      h('div', { class: 'gi orange' }, icon('trophy')),
      h('div', { class: 'grow col', style: { gap: '3px' } }, h('span', { class: 'label', style: { color: '#fb923c' } }, 'Reto semanal'), h('b', {}, reto.titulo), h('small', {}, retoDetalle(reto)))));
  }
  // Los reyes de cada canción: quién tiene el récord del grupo en cada bolo
  const dif = getCfg().dif;
  const reyes = h('div', { class: 'reyes' });
  wrap.append(h('div', { class: 'h2', style: { margin: '6px 0 -4px' } }, '👑 Los reyes de los bolos · ' + DIFICULTADES[dif].nombre), reyes);
  Promise.all(CANCIONES.map(async C => [C, (await api.rankingCancion(C.id, dif).catch(() => []))[0]])).then(filas => {
    for (const [C, r] of filas) reyes.append(h('a', { class: 'rey', href: '#/bolo/' + C.id, style: { '--c': C.color } },
      h('b', { class: 'comic-tit' }, C.titulo),
      r ? h('span', { class: 'rey-quien' + (r.alumnoId === s.alumnoId ? ' yo' : '') }, '👑 ', r.alias, h('small', { class: 'mono' }, ' ' + r.puntos.toLocaleString('es-ES')))
        : h('span', { class: 'rey-vacio' }, 'Sin rey. ¡Corónate!')));
  });

  if (s.rol === 'alumno') wrap.append(h('div', { class: 'grid2' },
    h('a', { class: 'btn block', href: '#/aprende' }, icon('book'), 'Aprende'),
    h('a', { class: 'btn block', href: '#/bolos' }, icon('play'), 'Bolos')));
}
