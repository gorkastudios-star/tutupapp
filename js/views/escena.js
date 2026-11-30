// ESCENA — conversaciones de la historia en viñetas de cómic: fondo ilustrado del sitio, el que habla de cuerpo entero
// sobre el fondo (tú a la derecha, el resto a la izquierda), bocadillo con el texto escribiéndose, cartela amarilla para el narrador, elecciones y nombre de la banda. Ids: prologo, prologo2, <sala>-intro, <sala>-outro.
import { setCfg as setCfgBolo } from './bolo.js';
import { h, icon } from '../ui.js';
import { ESCENAS, PERSONAJES, sala, SALAS } from '../content/historia.js';
import { estado, cambiar, cerrarSala } from '../game/estado.js';
import { retrato, nombreDe, texto, tutus } from '../game/mision-ui.js';
import { premioModal } from './gira.js';
import { escenarioSVG, FONDOS } from '../game/escenario.js';
import { imgAvatar, cuerpoAvatar } from '../game/avatar.js';
import { playDing, unlock, getCtx, playCrash, playKick, playSnare } from '../audio/engine.js';

export async function render(root, { id }, app) {
  const [sid, parte] = id.split('-');
  const s = parte ? sala(sid) : null;
  const lineas = parte ? s?.[parte] : ESCENAS[id];
  if (!lineas) { app.go('/'); return; }
  const color = s?.color || '#8b5cf6';
  const e = estado();

  const cola = [...lineas];
  const img = FONDOS[parte ? sid : id];
  const fondo = img ? h('div', { class: 'esc-bg', style: { backgroundImage: `url(${img})` } })
    : h('div', { class: 'esc-fondo', html: escenarioSVG({ avatar: e.avatar, kit: e.avatar.kit, banda: e.banda, color, hype: parte === 'outro' ? 1 : 0.2, vacio: id === 'prologo' }) });
  const titulo = h('div', { class: 'esc-titulo' },
    h('span', { class: 'label', style: { color } }, s ? (parte === 'intro' ? `${s.operacion || 'Ensayo'} · ${s.zona}` : `${s.operacion ? s.operacion + ' · ' : ''}después del bolo`) : 'Tutupapp · Temporada 1'),
    h('b', {}, s ? s.nombre : id === 'prologo' ? 'Ritmópolis' : 'La banda'));
  const quien = h('div', { class: 'esc-quien' });
  const bocadillo = h('div', { class: 'esc-bocadillo' });
  const acciones = h('div', { class: 'esc-acciones' });
  const saltar = h('button', { class: 'btn ghost sm esc-saltar', onclick: () => { while (cola.length) { const l = cola.shift(); if (l.input) { cola.unshift(l); break; } } siguiente(); } }, 'Saltar', icon('next'));
  const el = h('div', { class: 'escena comic' + (img ? ' con-fondo' : ''), style: { '--c': color } }, fondo, h('div', { class: 'esc-top' }, titulo, saltar), h('div', { class: 'esc-abajo' }, quien, bocadillo, acciones));
  root.append(el);

  let escribiendo = null, completo = '', esperaToque = false, terminado = false;
  const tocar = ev => { if (terminado || ev.target.closest('button, input')) return; unlock(); if (escribiendo) { terminarTexto(); return; } if (esperaToque) siguiente(); };
  el.addEventListener('click', tocar);

  // Viñeta con el retrato del que habla: ilustración si la hay; si no, el retrato dibujado
  function vineta(p, n) {
    const P = PERSONAJES[p] || {};
    const src = p === 'yo' ? imgAvatar(estado().avatar) : P.img || (n === 'Sr. Silencio' || n === 'Hombre de gris' ? 'img/pj/silencio.webp' : null);
    return h('div', { class: 'esc-vineta', style: { '--c': P.color || '#64748b' } },
      src ? h('img', { src, alt: '' }) : retrato(p, n, 104),
      h('span', { class: 'esc-nombre' }, p === 'yo' ? 'Tú' : nombreDe(p, n)));
  }

  // El que habla, de cuerpo entero sobre el fondo. Si no tiene dibujo de cuerpo, su viñeta de retrato
  const SILENCIO = ['Sr. Silencio', 'Hombre de gris'];
  function figura(p, n) {
    const src = p === 'yo' ? cuerpoAvatar(estado().avatar) : PERSONAJES[p]?.cuerpo || (SILENCIO.includes(n) ? 'img/cuerpo/silencio.webp' : null);
    if (!src) return vineta(p, n);
    const P = PERSONAJES[p] || {};
    const f = h('div', { class: 'esc-figura' + (p === 'yo' ? ' dcha' : ''), style: { '--c': P.color || (p === 'yo' ? '#facc15' : '#64748b') } },
      h('img', { src, alt: '', onerror: () => f.replaceWith(vineta(p, n)) }),
      h('span', { class: 'esc-nombre' }, p === 'yo' ? 'Tú' : nombreDe(p, n)));
    return f;
  }

  // Viñeta de acción: onomatopeya gigante, la pantalla tiembla, suena un golpe y una cartela cuenta lo que pasa
  function zas(l) {
    quien.innerHTML = ''; ultimo = '';
    el.querySelector('.esc-zas')?.remove();
    const z = h('div', { class: 'esc-zas' }, h('b', {}, l.zas));
    el.append(z); setTimeout(() => z.classList.add('fuera'), 1300); setTimeout(() => z.remove(), 1700);
    el.classList.remove('tiembla'); void el.offsetWidth; el.classList.add('tiembla');
    decir({ p: 'narra', t: l.t || '' }, true);
  }

  let ultimo = '';
  function decir(l, esZas = false) {
    const clave = l.p + '|' + (l.n || '');
    if (l.p === 'narra') { quien.innerHTML = ''; ultimo = ''; }
    else if (clave !== ultimo) { quien.innerHTML = ''; quien.append(figura(l.p, l.n)); ultimo = clave; }
    quien.classList.toggle('dcha', l.p === 'yo');
    bocadillo.className = 'esc-bocadillo' + (l.p === 'narra' ? ' narra' : '') + (esZas ? ' accion' : '') + (l.p === 'klik' ? ' robot' : '') + (l.tv ? ' tv' : '');
    quien.classList.toggle('en-tv', !!l.tv);
    completo = texto(l.t); let i = 0;
    bocadillo.textContent = '';
    clearInterval(escribiendo);
    escribiendo = setInterval(() => { i += 2; bocadillo.textContent = completo.slice(0, i); if (i >= completo.length) terminarTexto(); }, 18);
    acciones.innerHTML = '';
    acciones.append(h('span', { class: 'tiny dim esc-toca' }, 'Toca para seguir ▸'));
    esperaToque = true;
  }
  function terminarTexto() { clearInterval(escribiendo); escribiendo = null; bocadillo.textContent = completo; }

  function siguiente() {
    terminarTexto();
    const l = cola.shift();
    if (!l) { fin(); return; }
    if (l.elige) {
      esperaToque = false; acciones.innerHTML = '';
      acciones.append(h('div', { class: 'col', style: { gap: '8px' } }, l.elige.map(op => h('button', { class: 'btn block eleccion', onclick: () => { cola.unshift(...op.r); siguiente(); } }, op.t))));
      return;
    }
    if (l.input === 'banda') {
      esperaToque = false; acciones.innerHTML = '';
      const inp = h('input', { class: 'input', maxlength: 22, value: estado().banda, placeholder: 'Los Tutupas' });
      const ok = () => { const v = inp.value.trim() || 'Los Tutupas'; cambiar(x => { x.banda = v; }); siguiente(); };
      inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') ok(); });
      quien.innerHTML = ''; quien.append(figura('leire')); ultimo = 'leire|';
      bocadillo.className = 'esc-bocadillo'; bocadillo.textContent = 'Escribe el nombre de vuestra banda:';
      acciones.append(h('div', { class: 'col', style: { gap: '8px' } }, inp, h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap' } },
        ['Los Tutupas', 'Pulso Rebelde', 'Baquetas Locas', 'Ritmo Salvaje'].map(n => h('button', { class: 'btn sm', onclick: () => { inp.value = n; } }, n))),
        h('button', { class: 'btn primary block', onclick: ok }, '¡Ese es!')));
      setTimeout(() => inp.focus(), 50);
      return;
    }
    if (l.zas) { zas(l); return; }
    decir(l);
  }

  function fin() {
    if (terminado) return;
    terminado = true; esperaToque = false;
    clearInterval(escribiendo);
    if (id === 'prologo') { app.go('/camerino/prologo2'); return; }
    // Al acabar el prólogo, a tocar ya: primer bolo con la banda, en Fácil (lo que más engancha es tocar en el primer minuto)
    if (id === 'prologo2') { cambiar(x => { x.prologo = true; }); setCfgBolo({ dif: 'facil', entrada: 'tap' }); app.go('/bolo/garaje-en-llamas'); return; }
    if (parte === 'intro') { cambiar(x => { x.salas[sid] = { ...(x.salas[sid] || { canciones: [] }), intro: true }; }); app.go('/sala/' + sid); return; }
    if (parte === 'outro') {
      const premio = cerrarSala(sid);
      if (!premio) { app.go('/'); return; }
      const sig = SALAS[SALAS.indexOf(s) + 1];
      premioModal('¡Concierto completado!', [tutus(premio.monedas), h('span', { class: 'hchip fans' }, icon('users'), '+' + premio.fans.toLocaleString('es-ES'))],
        sig ? `Nueva sala en el mapa: ${sig.nombre}.` : '¡Has terminado la temporada 1!', () => app.go('/gira'));
    }
  }

  siguiente();
  return () => clearInterval(escribiendo);
}
