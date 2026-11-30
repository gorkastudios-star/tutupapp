// YO — perfil del alumno: avatar, banda, fans, Tutus y accesos a Camerino, progreso, micro, PRO y la historia.
import { api } from '../data/store.js';
import { h, icon } from '../ui.js';
import { racha, minutosDesde } from '../data/stats.js';
import { SALAS } from '../content/historia.js';
import { estado, fansDe, estrellasTotales, salaCompleta, esPro, PLAN } from '../game/estado.js';
import { avatarSVG } from '../game/avatar.js';
import { tutus } from '../game/mision-ui.js';
import { sonidoMenus, setSonidoMenus } from '../juice.js';

export async function render(root, _p, app) {
  const s = app.session, e = estado(), ses = await api.misSesiones();
  const fans = fansDe(e, ses), salas = SALAS.filter(x => salaCompleta(e, x)).length;
  const wrap = h('div', { class: 'wrap yo' }, app.header({ title: 'yo' }));
  root.append(wrap);

  wrap.append(h('div', { class: 'perfil' },
    h('div', { class: 'perfil-av', html: avatarSVG(e.avatar, { size: 120 }) }),
    h('div', { class: 'col', style: { gap: '4px', alignItems: 'center' } },
      h('b', { style: { fontSize: '24px' } }, s.alias),
      h('span', { class: 'muted' }, 'Batería de ', h('b', { style: { color: '#facc15' } }, e.banda)),
      esPro(e) ? h('span', { class: 'chip pro-chip' }, '★ PRO', PLAN.academia ? ' · academia' : '') : null)));

  const dato = (v, l, cls = '') => h('div', { class: 'dato ' + cls }, h('b', {}, v), h('span', {}, l));
  wrap.append(h('div', { class: 'datos' },
    dato(fans.toLocaleString('es-ES'), 'fans', 'fans'), dato(e.monedas.toLocaleString('es-ES'), 'Tutus', 'coin-d'), dato(racha(ses), 'días de racha', 'fire'),
    dato(`${estrellasTotales(e)}/${SALAS.length * 9}`, 'estrellas', 'star-d'), dato(`${salas}/${SALAS.length}`, 'salas', ''), dato(Math.round(minutosDesde(ses, 7)), 'min esta semana', '')));

  const fila = (href, ic, t, sub, extra) => h('a', { class: 'fila', href: '#' + href }, h('span', { class: 'fila-ico' }, icon(ic)), h('span', { class: 'grow col', style: { gap: '1px' } }, h('b', {}, t), h('small', {}, sub)), extra || icon('chev'));
  wrap.append(h('div', { class: 'filas' },
    fila('/camerino', 'user', 'Camerino', 'Cambia tu look y el color de tu batería', tutus(e.monedas)),
    fila('/progreso', 'chart', 'Mi progreso', 'Minutos, precisión, BPM y teoría'),
    fila('/calibrar', 'mic', 'Calibrar el micro', 'Para que la app oiga bien tu pad'),
    fila('/pro', 'star', 'Tutupapp PRO', esPro(e) ? 'Incluido con tu academia' : 'Gira completa, temporadas nuevas y más'),
    fila('/cine/ep1-bar', 'book', 'Ver la historia desde el principio', 'Episodio 1: Cua, como un pato'),
    h('label', { class: 'fila' }, h('span', { class: 'fila-ico' }, icon('volume')),
      h('span', { class: 'grow col', style: { gap: '1px' } }, h('b', {}, 'Sonido de los menús'), h('small', {}, 'Un golpecito de baqueta al tocar los botones')),
      h('input', { type: 'checkbox', class: 'interruptor', checked: sonidoMenus(), onchange: ev => setSonidoMenus(ev.target.checked) }))));

  wrap.append(h('button', { class: 'btn ghost block', onclick: async () => { const r = await api.logout(); app.go(r ? '/profe' : '/login'); } }, icon('logout'), s.comoProfe ? 'Volver al panel de profe' : 'Cerrar sesión'));
}
