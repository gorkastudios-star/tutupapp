// ESCENARIO — la pantalla de inicio del alumno: su banda tocando en la sala donde va la gira.
// Una sola acción grande («¡A TOCAR!») y, alrededor, lo que da ganas de volver: cofre, misiones, reto y liga.
// En el móvil los extras flotan a los lados del escenario; en el ordenador van en dos columnas.
import { api } from '../data/store.js';
import { h, icon, toast, retoDetalle, retoHref } from '../ui.js';
import { racha } from '../data/stats.js';
import { PERSONAJES } from '../content/historia.js';
import { estado, fansDe, bloqueo, salaEstado, salaActual, cofreDisponible, abrirCofre, misionesDelDia, cancelarMision } from '../game/estado.js';
import { avatarSVG, cuerpoAvatar } from '../game/avatar.js';
import { FONDOS } from '../game/escenario.js';
import { tutus } from '../game/mision-ui.js';
import { premioModal, misionesModal } from './gira.js';
import { unlock } from '../audio/engine.js';
import { sonarAhora } from '../audio/voces.js';

export async function render(root, _p, app) {
  let e = estado();
  if (!e.prologo) { app.go('/cine/marco'); return; } // la historia empieza por el prólogo (París, la víspera), que lleva al bar del episodio 1. Antes saltaba directa al bar y el garaje ofrecía el prólogo después
  // La pantalla de inicio es el local con la banda (escena «sofa»); esta vista antigua queda en #/escenario
  if (!_p?.viejo) return (await import('./cine.js')).render(root, { id: 'sofa' }, app);
  if (e.mision) { cancelarMision(); e = estado(); }
  const s = app.session;
  const ses = await api.misSesiones();
  const fans = fansDe(e, ses), r = racha(ses);
  const sala = salaActual(e);
  const [reto, liga] = await Promise.all([api.retoActivo().catch(() => null), api.liga().catch(() => [])]);
  const rk = reto ? await api.rankingReto(reto.id).catch(() => []) : [];
  const yoReto = rk.findIndex(x => x.alumnoId === s.alumnoId), yoLiga = liga.findIndex(x => x.alumnoId === s.alumnoId);

  // Lo siguiente que toca: la próxima canción de la gira o, si la sala está cerrada, un bolo para ganar fans
  const b = bloqueo(e, sala, fans);
  const idx = sala.canciones.findIndex((_, i) => !(salaEstado(e, sala.id).canciones[i] >= 1));
  const sig = b ? { txt: 'Un bolo para ganar fans', sub: `Así abres ${sala.nombre}`, ir: '/bolos' }
    : { txt: idx >= 0 ? sala.canciones[idx].titulo : 'Cierra el concierto', sub: `Gira · ${sala.nombre}`, ir: '/sala/' + sala.id };

  const wrap = h('div', { class: 'wrap lobby', style: { '--c': sala.color } });
  root.append(wrap);
  if (s.comoProfe) wrap.append(h('div', { class: 'warn' }, `Estás dentro como «${s.alias}» (modo profe). Sal desde «Yo».`));

  // Marcador de arriba
  wrap.append(h('div', { class: 'hud lb-hud' },
    h('a', { class: 'hud-av', href: '#/yo', html: avatarSVG(e.avatar, { size: 46, fondo: '#4338ca' }) }),
    h('div', { class: 'grow col', style: { gap: '1px', minWidth: 0 } },
      h('b', { class: 'hud-banda' }, e.banda),
      h('span', { class: 'tiny dim' }, s.alias + ' · batería')),
    h('div', { class: 'hud-chips' },
      h('span', { class: 'hchip fire', title: 'Días de racha' }, icon('flame'), r),
      h('span', { class: 'hchip fans', title: 'Fans' }, icon('users'), fmtK(fans)),
      tutus(e.monedas))));

  // ---- Widgets (los mismos datos en el móvil y en el ordenador) ----
  const mis = misionesDelDia(ses), listas = mis.filter(m => m.lista && !m.cobrada).length, hechas = mis.filter(m => m.cobrada).length;
  const cofre = cofreDisponible(e);
  const abrir = () => {
    if (!cofreDisponible()) { toast('Vuelve mañana: cada día hay un cofre nuevo'); return; }
    const n = abrirCofre(r);
    premioModal('¡Cofre diario!', [tutus(n)], `Con tu racha de ${r} ${r === 1 ? 'día' : 'días'} ganas más. Vuelve mañana.`, () => app.rerender());
  };
  const wCofre = h('button', { class: 'lb-w cofre-w' + (cofre ? ' listo' : ''), type: 'button', onclick: abrir },
    h('span', { class: 'lb-w-ico', html: cofreSVG(cofre) }), h('b', {}, cofre ? '¡Cofre!' : 'Mañana'), cofre ? h('i', { class: 'lb-badge' }, '1') : null);
  const wMis = h('button', { class: 'lb-w' + (listas ? ' listo' : ''), type: 'button', onclick: () => misionesModal(mis, app) },
    h('span', { class: 'lb-w-ico' }, '🎯'), h('b', {}, `${hechas}/3`), listas ? h('i', { class: 'lb-badge' }, listas) : null);
  const wReto = reto ? h('a', { class: 'lb-w', href: retoHref(reto) },
    h('span', { class: 'lb-w-ico' }, '🏆'), h('b', {}, yoReto >= 0 ? `${yoReto + 1}º` : '¡Reto!'), yoReto < 0 ? h('i', { class: 'lb-badge' }, '!') : null) : null;
  const wLiga = h('a', { class: 'lb-w', href: '#/liga' }, h('span', { class: 'lb-w-ico' }, '👑'), h('b', {}, yoLiga >= 0 ? `${yoLiga + 1}º` : 'Liga'));

  // ---- El escenario ----
  const cuerpo = cuerpoAvatar(e.avatar);
  const yo = cuerpo ? h('img', { class: 'lb-pj yo', src: cuerpo, alt: s.alias, draggable: 'false' })
    : h('div', { class: 'lb-pj yo svg', html: avatarSVG(e.avatar, { size: 220 }) });
  const golpe = (el, voz) => async () => {
    try { await unlock(); sonarAhora(voz); } catch { /* sin audio */ }
    el.classList.remove('salta'); void el.offsetWidth; el.classList.add('salta');
  };
  yo.addEventListener('pointerdown', golpe(yo, 'cr'));
  const ane = h('img', { class: 'lb-pj izq', src: PERSONAJES.ane.cuerpo, alt: 'Ane', draggable: 'false' });
  const iker = h('img', { class: 'lb-pj dcha', src: PERSONAJES.iker.cuerpo, alt: 'Iker', draggable: 'false' });
  ane.addEventListener('pointerdown', golpe(ane, 'bd'));
  iker.addEventListener('pointerdown', golpe(iker, 'sd'));

  const play = h('button', { class: 'lb-play', type: 'button', onclick: () => app.go(sig.ir) },
    h('span', { class: 'lb-play-txt' }, '¡A TOCAR!'),
    h('span', { class: 'lb-play-sub' }, icon('play'), sig.txt));

  const escenario = h('div', { class: 'lb-stage' },
    h('div', { class: 'lb-fondo', style: { backgroundImage: `url(${FONDOS[sala.id] || FONDOS.garaje})` } }),
    h('div', { class: 'lb-foco a' }), h('div', { class: 'lb-foco b' }),
    h('div', { class: 'lb-chispas' }, Array.from({ length: 10 }, (_, i) => h('i', { style: { left: (6 + i * 9.3) + '%', animationDelay: (i * 0.73 % 4) + 's', animationDuration: (4 + i % 3) + 's' } }))),
    h('div', { class: 'lb-cartel' },
      h('small', {}, 'En directo · ' + sala.nombre),
      h('h1', { class: 'comic-tit' }, e.banda)),
    h('div', { class: 'lb-banda' }, ane, yo, iker),
    h('div', { class: 'lb-suelo' }),
    // En el móvil, los extras flotan sobre el escenario
    h('div', { class: 'lb-lado izq solo-movil' }, wCofre, wMis),
    h('div', { class: 'lb-lado dcha solo-movil' }, wReto, wLiga));

  const centro = h('div', { class: 'lb-centro' }, escenario,
    h('div', { class: 'lb-acciones' }, play,
      h('div', { class: 'lb-sub' }, sig.sub),
      h('div', { class: 'lb-atajos' },
        atajo('#/bolos', 'zap', 'Bolos', '#ec4899'),
        atajo('#/gira', 'map', 'Mapa', '#22d3ee'),
        atajo('#/practicar', 'drum', 'Entrena', '#22c55e'))));

  // En el ordenador: columnas a los lados con más detalle
  const colIzq = h('aside', { class: 'lb-col solo-pc' },
    h('div', { class: 'lb-panel' },
      h('div', { class: 'lb-panel-tit' }, '🔥 Racha', h('b', {}, `${r} ${r === 1 ? 'día' : 'días'}`)),
      h('button', { class: 'lb-cofre-grande' + (cofre ? ' listo' : ''), type: 'button', onclick: abrir },
        h('span', { html: cofreSVG(cofre, 64) }), h('span', { class: 'col', style: { gap: '2px', alignItems: 'flex-start' } }, h('b', {}, cofre ? 'Cofre diario' : 'Cofre abierto'), h('small', {}, cofre ? '¡Ábrelo!' : 'Vuelve mañana')))),
    h('div', { class: 'lb-panel' },
      h('div', { class: 'lb-panel-tit' }, '🎯 Misiones del día', h('b', {}, `${hechas}/3`)),
      mis.map(m => h('button', { class: 'lb-mision' + (m.cobrada ? ' done' : m.lista ? ' lista' : ''), type: 'button', onclick: () => misionesModal(mis, app) },
        h('span', {}, m.texto), h('i', { class: 'lb-mbar' }, h('u', { style: { width: Math.min(100, m.valor / m.meta * 100) + '%' } }))))));
  const colDcha = h('aside', { class: 'lb-col solo-pc' },
    reto ? h('a', { class: 'lb-panel lb-reto', href: retoHref(reto) },
      h('div', { class: 'lb-panel-tit' }, '🏆 Reto de tu profe', h('b', {}, yoReto >= 0 ? `vas ${yoReto + 1}º` : 'sin jugar')),
      h('strong', {}, reto.titulo), h('small', {}, retoDetalle(reto))) : null,
    h('a', { class: 'lb-panel', href: '#/liga' },
      h('div', { class: 'lb-panel-tit' }, '👑 Liga de la semana', h('b', {}, yoLiga >= 0 ? `${yoLiga + 1}º` : '')),
      h('ol', { class: 'lb-top' }, liga.slice(0, 5).map((x, i) => h('li', { class: x.alumnoId === s.alumnoId ? 'yo' : '' },
        h('span', { class: 'lb-top-n' }, i + 1), h('span', { class: 'grow', style: { color: x.color } }, x.alias), h('span', { class: 'mono' }, x.xp + ' XP'))))));

  wrap.append(h('div', { class: 'lb-grid' }, colIzq, centro, colDcha));
}

const atajo = (href, ic, txt, c) => h('a', { class: 'lb-atajo', href, style: { '--a': c } }, h('span', {}, icon(ic)), txt);
const fmtK = n => n >= 10000 ? (n / 1000).toFixed(0) + 'k' : n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n);
const cofreSVG = (abierto, s = 34) => `<svg viewBox="0 0 48 48" width="${s}" height="${s}"><rect x="6" y="20" width="36" height="22" rx="4" fill="#b45309" stroke="#07051a" stroke-width="2.5"/><path d="M6 22 C6 12 42 12 42 22 Z" fill="${abierto ? '#f59e0b' : '#78350f'}" stroke="#07051a" stroke-width="2.5"/><rect x="6" y="24" width="36" height="4" fill="#facc15"/><rect x="21" y="22" width="6" height="9" rx="1.5" fill="#fde68a" stroke="#07051a" stroke-width="1.5"/>${abierto ? '<path d="M14 7 L17 12 M34 7 L31 12 M24 1 V6" stroke="#fde68a" stroke-width="2.5" stroke-linecap="round"/>' : ''}</svg>`;
