// CAMERINO — tu personaje en cómic: chica o chico, su look y el color de la batería.
// Los looks son ilustraciones de cuerpo entero (img/cuerpo); el retrato redondo (img/avatar) se usa en el resto de la app. Los colores de batería que no son gratis se compran con Tutus (algunos PRO).
// /camerino/prologo2 es la versión del prólogo: al terminar sigue la historia.
import { h, icon, toast, confirmDialog } from '../ui.js';
import { estado, cambiar, tiene, comprar, esPro } from '../game/estado.js';
import { LOOKS, CATALOGO, KITS, kitG } from '../game/avatar.js';
import { tutus } from '../game/mision-ui.js';
import { OPCIONES_SONIDO, getSonido, setSonido, unlock, getCtx, playKick, playSnare, playHat } from '../audio/engine.js';

const NOMBRE_PIEZA = { bd: 'Bombo', sd: 'Caja', hh: 'Charles' };
const PROBAR = { bd: (t, id) => playKick(t, 1, 1, id), sd: (t, id) => playSnare(t, 1, 1, id), hh: (t, id) => playHat(t, 1, 1, id) };
// Dos compases de rock con los sonidos elegidos, para oír cómo suena tu batería
function probarRitmo() {
  unlock().then(() => {
    const spb = 60 / 96, t0 = getCtx().currentTime + 0.08;
    for (let k = 0; k < 16; k++) {
      const t = t0 + k * spb / 2;
      playHat(t, 1, k % 2 ? 0.7 : 1);
      if (k % 4 === 0 || k === 7 || k === 14) playKick(t);
      if (k % 4 === 2) playSnare(t);
    }
  });
}

export async function render(root, { next }, app) {
  const prologo = next === 'prologo2';
  const e = estado();
  const a = { ...e.avatar };
  if (!a.look) { a.genero = null; }
  let tab = 'yo';

  const wrap = h('div', { class: 'wrap camerino' }, prologo ? null : app.header({ title: 'camerino', back: '/yo' }));
  root.append(wrap);
  const cuerpo = h('div', { class: 'col', style: { gap: '14px' } });
  const listo = h('button', { class: 'btn primary block big', onclick: () => {
    if (!a.look) { toast('Elige primero tu personaje'); return; }
    cambiar(x => { x.avatar = a; });
    if (prologo) app.go('/escena/prologo2'); else { toast('¡Look guardado!'); app.go('/yo'); }
  } }, icon('check'), prologo ? '¡Esta soy yo / este soy yo!' : 'Guardar');
  wrap.append(cuerpo, listo);

  const vinetaGrande = () => {
    const l = LOOKS.find(x => x.id === a.look);
    return h('div', { class: 'cam-vineta', style: { '--c': l?.fondo || '#4338ca' } },
      h('div', { class: 'cam-suelo' }),
      l ? h('img', { class: 'cam-cuerpo', src: `img/cuerpo/${l.id}.webp`, alt: l.nombre }) : h('div', { class: 'cam-vacio' }, '?'),
      h('div', { class: 'cam-kit', html: `<svg viewBox="30 0 180 120" width="165">${kitG(KITS[a.kit] || KITS.rojo, e.banda)}</svg>` }),
      h('span', { class: 'cam-nombre' }, e.banda));
  };

  function pintar() {
    cuerpo.innerHTML = '';
    listo.textContent = '';
    listo.style.display = a.genero ? '' : 'none';
    listo.append(icon('check'), prologo ? (a.genero === 'chica' ? '¡Esta soy yo!' : a.genero === 'chico' ? '¡Este soy yo!' : '¡Listo!') : 'Guardar');
    if (prologo) cuerpo.append(h('div', { class: 'col center', style: { gap: '4px', marginTop: '6px' } },
      h('span', { class: 'label', style: { color: '#facc15' } }, 'Maestro Tupa'), h('b', { class: 'comic-tit', style: { fontSize: '26px' } }, '¿Quién eres?')));

    // Paso 1: chica o chico
    if (!a.genero) {
      cuerpo.append(h('div', { class: 'cam-genero' }, ['chica', 'chico'].map(g => {
        const l = LOOKS.find(x => x.genero === g);
        return h('button', { class: 'cam-gen', style: { '--c': l.fondo }, onclick: () => { a.genero = g; a.look = l.id; pintar(); } },
          h('img', { src: `img/cuerpo/${l.id}.webp`, alt: '' }), h('b', {}, g === 'chica' ? 'Chica' : 'Chico'));
      })));
      return;
    }

    cuerpo.append(vinetaGrande());
    cuerpo.append(h('div', { class: 'cam-tabs' },
      h('button', { class: tab === 'yo' ? 'on' : '', onclick: () => { tab = 'yo'; pintar(); } }, 'Personaje'),
      h('button', { class: tab === 'kit' ? 'on' : '', onclick: () => { tab = 'kit'; pintar(); } }, 'Batería'),
      h('button', { class: tab === 'sonido' ? 'on' : '', onclick: () => { tab = 'sonido'; pintar(); } }, 'Sonido'),
      prologo ? null : h('span', { class: 'grow' }), prologo ? null : tutus(estado().monedas)));

    if (tab === 'yo') {
      cuerpo.append(h('div', { class: 'seg' }, ['chica', 'chico'].map(g => h('button', { class: a.genero === g ? 'on' : '', onclick: () => {
        if (a.genero === g) return;
        a.genero = g; a.look = LOOKS.find(x => x.genero === g).id; pintar();
      } }, g === 'chica' ? 'Chica' : 'Chico'))));
      cuerpo.append(h('div', { class: 'cam-looks' }, LOOKS.filter(l => l.genero === a.genero).map(l =>
        h('button', { class: 'cam-look' + (a.look === l.id ? ' sel' : ''), style: { '--c': l.fondo }, onclick: () => { a.look = l.id; pintar(); } },
          h('img', { src: `img/cuerpo/${l.id}.webp`, alt: l.nombre }), h('span', {}, l.nombre)))));
      cuerpo.append(h('p', { class: 'note', style: { margin: 0 } }, 'Pronto: looks nuevos que se desbloquean en la gira.'));
    } else if (tab === 'sonido') {
      const son = getSonido();
      for (const [voz, ops] of Object.entries(OPCIONES_SONIDO)) {
        cuerpo.append(h('div', { class: 'cam-sonido' },
          h('b', { class: 'cam-sonido-tit' }, NOMBRE_PIEZA[voz]),
          h('div', { class: 'cam-sonido-ops' }, ops.map(o => h('button', { class: 'cam-son' + (son[voz] === o.id ? ' sel' : ''), onclick: () => {
            setSonido(voz, o.id);
            unlock().then(() => PROBAR[voz](getCtx().currentTime + 0.03, o.id));
            pintar();
          } }, h('b', {}, '🔊 ' + o.nombre), h('small', {}, o.desc))))));
      }
      cuerpo.append(h('button', { class: 'btn primary block big', onclick: probarRitmo }, icon('play'), ' Prueba cómo suena tu batería'));
      cuerpo.append(h('p', { class: 'note', style: { margin: 0 } }, 'Toca un sonido para oírlo. Se usa en las clases, en los juegos y en la gira.'));
    } else {
      const grid = h('div', { class: 'cam-grid' });
      CATALOGO.kit.forEach(x => {
        const k = `kit:${x.id}`, libre = !x.precio || tiene(estado(), k);
        grid.append(h('button', { class: 'cam-item' + (a.kit === x.id ? ' sel' : '') + (libre ? '' : ' cerrado'), onclick: async () => {
          if (!libre) {
            if (prologo) { toast('Esto se desbloquea jugando. ¡Luego vuelves!'); return; }
            if (x.pro && !esPro()) { app.go('/pro'); return; }
            if (estado().monedas < x.precio) { toast(`Te faltan ${x.precio - estado().monedas} Tutus. ¡A tocar!`); return; }
            if (!await confirmDialog(`¿Comprar la batería «${x.nombre}» por ${x.precio} Tutus?`, 'Comprar')) return;
            comprar(k, x.precio); toast('¡Comprada!');
          }
          a.kit = x.id; pintar();
        } }, h('span', { class: 'cam-sw', style: { background: KITS[x.id] } }), !libre ? h('span', { class: 'cam-precio' + (x.pro ? ' pro' : '') }, x.pro ? 'PRO' : x.precio) : null));
      });
      cuerpo.append(grid);
    }
  }
  pintar();
}
