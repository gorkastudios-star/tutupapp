// SALA — el concierto de una sala: escenario con la banda y el público, ambiente y setlist de 3 canciones.
// Cada canción abre un juego ya configurado. Al pasar las tres, se cierra el concierto (escena final y premio).
import { api } from '../data/store.js';
import { h, icon, JUEGOS } from '../ui.js';
import { sala, OBJETIVO } from '../content/historia.js';
import { estado, salaEstado, cancionPasada, salaCompleta, estrellasSala, empezarCancion, cancelarMision, bloqueo, fansDe } from '../game/estado.js';
import { escenarioSVG, FONDOS } from '../game/escenario.js';
import { PERSONAJES } from '../content/historia.js';
import { cuerpoAvatar } from '../game/avatar.js';
import { estrellasHTML, retrato, nombreDe, texto, tutus } from '../game/mision-ui.js';
import { CANCIONES } from '../content/canciones.js';
import { record, getCfg } from './bolo.js';

const NOMBRE_JUEGO = { teoria: 'Aprende', eco: 'Eco', lectura: 'Lectura rítmica', clase: 'Clase jugable' };

export async function render(root, { id }, app) {
  const s = sala(id);
  if (!s) { app.go('/'); return; }
  let e = estado();
  const ses = await api.misSesiones();
  if (bloqueo(e, s, fansDe(e, ses))) { app.go('/gira'); return; }
  if (!salaEstado(e, id).intro) { app.go(`/escena/${id}-intro`); return; }
  if (e.mision) { cancelarMision(); e = estado(); }
  const st = salaEstado(e, id), est = estrellasSala(e, id), pasadas = s.canciones.filter((_, i) => cancionPasada(e, id, i)).length;

  const wrap = h('div', { class: 'wrap sala' }, app.header({ title: s.nombre.toLowerCase(), back: '/gira' }));
  root.append(wrap);

  const hype = 0.15 + (est / 9) * 0.85;
  // Escenario: la ilustración de la sala con la banda de pie, de cuerpo entero; si la sala aún no tiene dibujo, el escenario SVG
  const foto = FONDOS[id];
  const banda = [['ane', PERSONAJES.ane.cuerpo], ['yo', cuerpoAvatar(e.avatar)], ['leire', PERSONAJES.leire.cuerpo], ['iker', PERSONAJES.iker.cuerpo]].filter(([, src]) => src);
  wrap.append(h('div', { class: 'stage-box' + (foto ? ' comic' : ''), style: { '--c': s.color } },
    foto ? h('div', { class: 'stage-foto', style: { backgroundImage: `url(${foto})` } },
      h('div', { class: 'stage-banda' }, banda.map(([k, src], i) => h('img', { src, alt: k, class: k === 'yo' ? 'yo' : '', style: { '--d': i * 0.15 + 's' }, onerror: ev => ev.target.remove() }))),
      h('div', { class: 'stage-luz', style: { opacity: hype } }))
      : h('div', { html: escenarioSVG({ avatar: e.avatar, kit: e.avatar.kit, banda: e.banda, color: s.color, hype }) }),
    h('div', { class: 'stage-over' },
      h('span', { class: 'chip', style: { color: s.color, borderColor: s.color + '66' } }, s.zona),
      h('div', { class: 'ambiente' }, h('span', { class: 'tiny' }, 'AMBIENTE'), h('div', { class: 'amb-bar' }, h('i', { style: { width: Math.round(hype * 100) + '%' } }))))));

  // Expediente de la operación: el plan del bolo pirata y lo peligroso que es
  if (s.operacion) wrap.append(h('div', { class: 'dossier', style: { '--c': s.color } },
    h('div', { class: 'dos-top' },
      h('span', { class: 'dos-sello' }, 'Bolo pirata'),
      h('span', { class: 'dos-peligro', title: 'Peligro' }, 'PELIGRO ', ...Array.from({ length: 5 }, (_, i) => h('i', { class: i < s.peligro ? 'on' : '' }, '☠')))),
    h('b', { class: 'dos-tit' }, s.operacion),
    h('ol', { class: 'dos-plan' }, s.plan.map((t, i) => h('li', { class: cancionPasada(e, id, i) ? 'hecho' : '' }, t)))));

  wrap.append(h('div', { class: 'row between' },
    h('div', { class: 'col', style: { gap: '2px' } }, h('span', { class: 'label' }, 'Las fases'), h('b', { style: { fontSize: '20px' } }, `${pasadas}/3 superadas`)),
    h('div', { class: 'row', style: { gap: '6px' } }, estrellasHTML(est ? 1 : 0, 1, 'big'), h('b', { style: { fontSize: '18px' } }, `${est}/9`))));

  s.canciones.forEach((c, i) => {
    const abierta = i === 0 || cancionPasada(e, id, i - 1), stars = st.canciones[i] || 0;
    const nombreJ = NOMBRE_JUEGO[c.juego] || JUEGOS[c.juego]?.nombre || c.juego;
    wrap.append(h('div', { class: 'cancion' + (abierta ? '' : ' locked') + (stars ? ' hecha' : ''), style: { '--c': s.color } },
      h('div', { class: 'row', style: { gap: '12px', alignItems: 'flex-start' } },
        h('div', { class: 'num' }, stars ? icon('check') : i + 1),
        h('div', { class: 'grow col', style: { gap: '4px' } },
          h('span', { class: 'fase', style: { color: s.color } }, `Fase ${i + 1}`),
          h('b', { style: { fontSize: '16px' } }, c.titulo),
          c.mision ? h('span', { class: 'mis-obj' }, '🎯 ', texto(c.mision)) : null,
          c.riesgo && abierta && !stars ? h('span', { class: 'mis-riesgo' }, '💀 Si fallas: ', texto(c.riesgo)) : null,
          c.aprendes ? h('span', { class: 'small', style: { color: '#facc15', fontWeight: 800 } }, '📘 Aprendes: ' + c.aprendes) : null,
          h('span', { class: 'tiny dim' }, `${nombreJ}${c.cfg?.bpm ? ` · ${c.cfg.bpm} BPM` : ''} · ${OBJETIVO}% para pasar`)),
        estrellasHTML(stars)),
      abierta ? h('div', { class: 'bocadillo-mini' }, retrato(c.quien, c.n, 34), h('div', {}, h('b', {}, nombreDe(c.quien, c.n)), ' ', texto(c.pre))) : null,
      abierta ? h('button', { class: 'btn block ' + (stars ? '' : 'primary'), onclick: () => app.go(empezarCancion(id, i)) }, icon('play'), stars ? (stars < 3 ? 'Mejorar estrellas' : 'Tocar otra vez') : '¡A por ello!')
        : h('div', { class: 'tiny dim center' }, icon('lock'), ' Supera la fase anterior')));
  });

  if (salaCompleta(e, s) && !st.outro) {
    wrap.append(h('button', { class: 'btn primary block big glow', onclick: () => app.go(`/escena/${id}-outro`) }, icon('star'), '¡Cerrar la operación!'));
  } else if (st.outro) {
    wrap.append(h('div', { class: 'panel soft center col', style: { gap: '6px' } }, h('b', {}, '¡Concierto completado!'), h('span', { class: 'small muted' }, est < 9 ? 'Puedes volver a tocar para sacar las 9 estrellas.' : 'Las 9 estrellas. Leyenda.'),
      h('button', { class: 'btn ghost sm', onclick: () => app.go(`/escena/${id}-outro`) }, 'Ver el final otra vez')));
  }
  // El bolo de la sala: su canción entera con la banda (abierto siempre, para tocar por gusto)
  for (const C of CANCIONES.filter(x => x.sala === id)) {
    const r = record(C.id, getCfg().dif);
    wrap.append(h('a', { class: 'sala-bolo', href: '#/bolo/' + C.id, style: { '--c': C.color } },
      h('span', { class: 'sala-bolo-ico' }, '🎸'),
      h('span', { class: 'grow col', style: { gap: '2px', minWidth: 0 } },
        h('small', {}, 'El bolo de ' + s.nombre), h('b', { class: 'comic-tit' }, C.titulo), h('small', {}, `${C.grupo} · ${C.bpm} BPM`)),
      h('span', { class: 'sala-bolo-est' }, r ? '★'.repeat(r.estrellas) || '—' : '¡Tócala!')));
  }
  wrap.append(h('p', { class: 'note', style: { margin: 0 } }, '60 % = 1 estrella · 75 % = 2 · 90 % = 3. Cada estrella nueva da ', tutus(10), '.'));
}
