// GIRA — pantalla principal del alumno: el mapa de Ritmópolis con las salas por conquistar,
// el marcador (fans, Tutus, racha), el cofre diario y las misiones del día.
import { api } from '../data/store.js';
import { h, icon, toast, modal } from '../ui.js';
import { racha } from '../data/stats.js';
import { SALAS } from '../content/historia.js';
import { estado, fansDe, bloqueo, salaCompleta, salaEstado, estrellasSala, salaActual, cofreDisponible, abrirCofre, misionesDelDia, cobrarMision, esPro, cancelarMision } from '../game/estado.js';
import { avatarSVG } from '../game/avatar.js';
import { edificio, FONDOS } from '../game/escenario.js';
import { estrellasHTML, tutus } from '../game/mision-ui.js';

// Mapa ilustrado en cómic (img/comic/mapa.webp, 800 × 1432). Dónde está cada sala en el dibujo, en %:
// son los números 1–8 que lleva la ilustración, en el orden de la gira.
const MAPA = { img: 'img/comic/mapa.webp', ancho: 800, alto: 1432 };
const POS = { garaje: [39.8, 93], txoko: [65, 79.3], fiestas: [43.4, 70.5], caverna: [29, 56.1], concurso: [64.6, 56.3], festival: [52.3, 46.2], teatro: [67.5, 34.9], estadio: [47.6, 26.4] };

export async function render(root, _p, app) {
  let e = estado();
  if (!e.prologo) { app.go('/cine/ep1-bar'); return; }
  if (e.mision) { cancelarMision(); e = estado(); }
  const ses = await api.misSesiones();
  const fans = fansDe(e, ses), r = racha(ses);
  const actual = salaActual(e);

  const wrap = h('div', { class: 'wrap gira' });
  root.append(wrap);
  const s = app.session;
  if (s.comoProfe) wrap.append(h('div', { class: 'warn' }, `Estás dentro como «${s.alias}» (modo profe). Lo que juegues se guarda en su progreso. Sal desde «Yo».`));

  // Marcador
  const hudMon = tutus(e.monedas);
  wrap.append(h('div', { class: 'hud' },
    h('a', { class: 'hud-av', href: '#/yo', html: avatarSVG(e.avatar, { size: 46, fondo: '#4338ca' }) }),
    h('div', { class: 'grow col', style: { gap: '1px', minWidth: 0 } },
      h('b', { class: 'hud-banda' }, e.banda),
      h('span', { class: 'tiny dim' }, 'Temporada 1 · Ritmópolis')),
    h('div', { class: 'hud-chips' },
      h('span', { class: 'hchip fire' }, icon('flame'), r),
      h('span', { class: 'hchip fans' }, icon('users'), fmtK(fans)),
      hudMon)));

  // Diario: cofre + misiones
  const mis = misionesDelDia(ses), listas = mis.filter(m => m.lista && !m.cobrada).length, hechas = mis.filter(m => m.cobrada).length;
  const cofre = cofreDisponible(e);
  wrap.append(h('div', { class: 'diario' },
    h('button', { class: 'cofre' + (cofre ? ' listo' : ''), onclick: () => {
      if (!cofreDisponible()) { toast('Vuelve mañana: cada día hay un cofre nuevo'); return; }
      const n = abrirCofre(r);
      premioModal('¡Cofre diario!', [tutus(n)], `Con tu racha de ${r} ${r === 1 ? 'día' : 'días'} ganas más. Vuelve mañana.`, () => app.rerender());
    } }, h('span', { class: 'cofre-ico', html: cofreSVG(cofre) }), h('span', {}, h('b', {}, cofre ? 'Cofre' : 'Mañana'), h('small', {}, cofre ? '¡ábrelo!' : 'otro cofre'))),
    h('button', { class: 'misiones-btn', onclick: () => misionesModal(mis, app) },
      h('div', { class: 'row between' }, h('b', {}, 'Misiones del día'), listas ? h('span', { class: 'badge' }, listas) : h('span', { class: 'tiny dim mono' }, `${hechas}/3`)),
      h('div', { class: 'mini-bars' }, mis.map(m => h('i', { class: m.cobrada ? 'done' : m.lista ? 'ready' : '' }, h('u', { style: { width: (m.valor / m.meta * 100) + '%' } })))))));

  // Mapa
  const mapa = h('div', { class: 'mapa comic', style: { aspectRatio: `${MAPA.ancho} / ${MAPA.alto}`, backgroundImage: `url(${MAPA.img})` } });
  SALAS.forEach((sl, i) => {
    const [x, y] = POS[sl.id] || [sl.x, sl.y];
    const b = bloqueo(e, sl, fans), comp = salaCompleta(e, sl) && salaEstado(e, sl.id).outro, est = estrellasSala(e, sl.id);
    const esActual = sl === actual && !b;
    const nodo = h('button', { class: 'mnode' + (b ? ' locked' : '') + (comp ? ' done' : '') + (esActual ? ' now' : ''), style: { left: x + '%', top: y + '%', '--c': sl.color }, onclick: () => salaSheet(sl, e, fans, app) },
      esActual ? h('span', { class: 'yo-aqui', html: avatarSVG(e.avatar, { size: 46, fondo: '#fff' }) }) : null,
      b ? h('span', { class: 'mbub', html: lockSVG() }) : h('span', { class: 'mbub' }, comp ? '★' : i + 1),
      h('span', { class: 'mname' }, sl.nombre),
      b ? h('span', { class: 'mreq' }, b.tipo === 'fans' ? `${fmtK(sl.fans)} fans` : b.tipo === 'pro' ? 'PRO' : '') : estrellasHTML(Math.round(est / 3), 3),
      sl.pro ? h('span', { class: 'mpro' }, 'PRO') : null);
    mapa.append(nodo);
  });
  wrap.append(mapa);
  wrap.append(h('p', { class: 'note center', style: { margin: '0' } }, 'Cada partida que juegas te da fans. Con fans, las salas grandes te llaman.'));

  // Botón grande y siempre a mano: lo siguiente que toca hacer
  const bA = bloqueo(e, actual, fans);
  const idx = actual.canciones.findIndex((_, i) => !(salaEstado(e, actual.id).canciones[i] >= 1));
  const sigTxt = bA ? 'Gana fans en un bolo' : idx >= 0 ? actual.canciones[idx].titulo : 'Cierra el concierto';
  wrap.append(h('div', { class: 'gira-sigue' },
    h('button', { class: 'gira-sigue-btn', style: { '--c': actual.color }, onclick: () => app.go(bA ? '/bolos' : '/sala/' + actual.id) },
      h('span', { class: 'gira-sigue-play' }, icon('play')),
      h('span', { class: 'col', style: { gap: '1px', minWidth: 0, alignItems: 'flex-start' } },
        h('small', {}, bA ? 'Para abrir ' + actual.nombre : 'Sigue la gira · ' + actual.nombre),
        h('b', {}, sigTxt)))));

  // Centrar el mapa en la sala actual
  requestAnimationFrame(() => { const n = mapa.querySelector('.mnode.now') || mapa.querySelector('.mnode:not(.locked):last-of-type'); if (n) n.scrollIntoView({ block: 'center' }); });
}

const fmtK = n => n >= 10000 ? (n / 1000).toFixed(0) + 'k' : n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n);

function salaSheet(sl, e, fans, app) {
  const b = bloqueo(e, sl, fans), st = salaEstado(e, sl.id);
  const m = modal([
    FONDOS[sl.id] ? h('div', { class: 'sheet-foto', style: { backgroundImage: `url(${FONDOS[sl.id]})` } }) : null,
    h('div', { class: 'sheet-head', style: { '--c': sl.color } }, h('span', { html: edificio(sl.tipo, sl.color) }), h('div', { class: 'col', style: { gap: '2px' } }, h('span', { class: 'label', style: { color: sl.color } }, sl.zona), h('b', { style: { fontSize: '20px' } }, sl.nombre))),
    h('p', { class: 'muted', style: { margin: 0, lineHeight: 1.5 } }, sl.desc),
    h('div', { class: 'col', style: { gap: '6px' } }, sl.canciones.map((c, i) => h('div', { class: 'row between setmini' }, h('span', {}, `${i + 1}. ${c.titulo}`), estrellasHTML(st.canciones[i] || 0)))),
    sl.pro ? h('div', { class: 'tiny', style: { color: '#facc15' } }, esPro(e) ? '★ Sala PRO · incluida con tu academia' : '★ Sala PRO') : null,
    b ? h('div', { class: 'warn' }, icon('lock'), ' ', b.texto, b.faltan ? ` (te faltan ${b.faltan.toLocaleString('es-ES')}). Juega en Practicar o haz lecciones para ganar fans.` : '.') : null,
    b?.tipo === 'pro' ? h('button', { class: 'btn primary block', onclick: () => { m.close(); app.go('/pro'); } }, 'Ver Tutupapp PRO')
      : h('button', { class: 'btn primary block big', disabled: !!b, onclick: () => { m.close(); app.go('/sala/' + sl.id); } }, icon('play'), salaCompleta(e, sl) ? 'Volver a tocar' : st.intro ? 'Seguir el concierto' : 'Ir al ensayo'),
  ]);
  m.box.classList.add('sheet');
}

export function misionesModal(mis, app) {
  const m = modal([
    h('h3', { style: { color: '#facc15' } }, 'Misiones del día'),
    ...mis.map(x => h('div', { class: 'mision' + (x.cobrada ? ' done' : '') },
      h('div', { class: 'grow col', style: { gap: '6px' } }, h('b', {}, x.texto), h('div', { class: 'progress' }, h('div', { style: { width: (x.valor / x.meta * 100) + '%' } }))),
      x.cobrada ? h('span', { class: 'chip green' }, icon('check'), 'Hecha')
        : h('button', { class: 'btn sm ' + (x.lista ? 'primary' : ''), disabled: !x.lista, onclick: () => { cobrarMision(x.id, x.premio); m.close(); toast(`+${x.premio} Tutus`); app.rerender(); } }, tutus(x.premio)))),
    h('p', { class: 'tiny dim', style: { margin: 0 } }, 'Se renuevan cada día a medianoche.'),
  ]);
  m.box.classList.add('sheet');
}

export function premioModal(titulo, cosas, texto, onClose) {
  const m = modal([
    h('div', { class: 'premio-burst' }, '★'),
    h('h3', { style: { color: '#facc15', textAlign: 'center' } }, titulo),
    h('div', { class: 'row', style: { justifyContent: 'center', gap: '10px', fontSize: '22px' } }, cosas),
    texto ? h('p', { class: 'muted center', style: { margin: 0 } }, texto) : null,
    h('button', { class: 'btn primary block', onclick: () => m.close() }, '¡Genial!'),
  ], { onClose });
  m.box.classList.add('sheet', 'center');
  return m;
}

const lockSVG = () => '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#a5b4fc" stroke-width="2.4" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const cofreSVG = abierto => `<svg viewBox="0 0 48 48" width="38" height="38"><rect x="6" y="20" width="36" height="22" rx="4" fill="#b45309"/><path d="M6 22 C6 12 42 12 42 22 Z" fill="${abierto ? '#f59e0b' : '#78350f'}"/><rect x="6" y="24" width="36" height="4" fill="#facc15"/><rect x="21" y="22" width="6" height="9" rx="1.5" fill="#fde68a"/>${abierto ? '<circle cx="24" cy="12" r="3" fill="#fde68a"/><path d="M14 8 L17 12 M34 8 L31 12 M24 2 V6" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/>' : ''}</svg>`;
