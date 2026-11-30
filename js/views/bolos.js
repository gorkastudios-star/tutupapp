// BOLOS — elige canción y a tocar con la banda. Una lista grande y sencilla: portada, título, estrellas.
import { h, icon } from '../ui.js';
import { CANCIONES, DIFICULTADES } from '../content/canciones.js';
import { FONDOS } from '../game/escenario.js';
import { getCfg, setCfg, record } from './bolo.js';

export async function render(root, _p, app) {
  const wrap = h('div', { class: 'wrap bolos' }, app.header({ title: 'bolos' }));
  root.append(wrap);
  const lista = h('div', { class: 'bolos-lista' });
  const difs = h('div', { class: 'bolos-difs' });

  function pintar() {
    const c = getCfg();
    difs.innerHTML = '';
    for (const k of Object.keys(DIFICULTADES)) difs.append(h('button', { class: 'bolos-dif' + (c.dif === k ? ' on' : ''), type: 'button', onclick: () => { setCfg({ dif: k }); pintar(); } }, DIFICULTADES[k].nombre));
    lista.innerHTML = '';
    CANCIONES.forEach((C, i) => {
      const r = record(C.id, c.dif);
      lista.append(h('a', { class: 'bolo-card', href: '#/bolo/' + C.id, style: { '--c': C.color, animationDelay: i * 0.04 + 's' } },
        h('div', { class: 'bolo-card-img', style: { backgroundImage: `url(${FONDOS[C.sala]})` } }),
        h('div', { class: 'bolo-card-txt' },
          h('b', { class: 'comic-tit' }, C.titulo),
          h('small', {}, `${C.grupo} · ${C.bpm} BPM`),
          h('span', { class: 'bolo-card-nivel' }, '🥁'.repeat(C.nivel))),
        h('div', { class: 'bolo-card-der' },
          h('span', { class: 'bolo-card-est' }, Array.from({ length: 5 }, (_, k) => h('i', { class: r && k < r.estrellas ? 'on' : '' }, '★'))),
          r ? h('small', { class: 'mono' }, r.puntos.toLocaleString('es-ES')) : h('small', { class: 'bolo-nueva' }, '¡Nueva!'),
          h('span', { class: 'bolo-card-play' }, icon('play')))));
    });
  }

  wrap.append(
    h('div', { class: 'bolos-hero' },
      h('h1', { class: 'comic-tit' }, '¡Sube al escenario!'),
      h('p', {}, 'Elige una canción y toca con la banda. Las notas bajan: tócalas al llegar a la línea.')),
    difs, lista,
    h('p', { class: 'note' }, 'Se juega en la pantalla, con el teclado o con tu batería por el micro. Cada bolo suma fans para la gira.'));
  pintar();
}
