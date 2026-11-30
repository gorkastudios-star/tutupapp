// BATERÍA EN PANTALLA — la batería dibujada que se toca con los dedos (o con el teclado) en las clases.
// Cada pieza suena al tocarla y suelta su onomatopeya de cómic (¡PUM!, ¡PA!, ts…), para que se aprenda cómo suena.
import { h } from '../ui.js';
import { VOCES, sonarAhora } from '../audio/voces.js';
import { eventToCtxTime } from '../audio/engine.js';
import { getCalib, tiempoDe } from '../audio/mic.js';

export const PIEZAS = {
  cr: { nombre: 'Crash', ono: '¡CHASS!', color: '#facc15', forma: 'plato' },
  tom: { nombre: 'Tom', ono: '¡TUM!', color: '#f97316', forma: 'tambor' },
  hh: { nombre: 'Charles', ono: 'ts', color: '#22d3ee', forma: 'plato' },
  sd: { nombre: 'Caja', ono: '¡PA!', color: '#a78bfa', forma: 'tambor' },
  bd: { nombre: 'Bombo', ono: '¡PUM!', color: '#ec4899', forma: 'bombo' },
};
const ORDEN = [['cr', 'tom'], ['hh', 'sd'], ['bd']];

// piezas: las que se ven. onGolpe(voz, t) con t en tiempo del audio. banda: lo que va escrito en el bombo.
export function crearKit({ piezas = ['hh', 'sd', 'bd'], onGolpe, banda = '', mini = false, teclado = true } = {}) {
  const pads = {};
  const el = h('div', { class: 'kit2' + (mini ? ' mini' : '') + (piezas.length === 1 ? ' solo' : piezas.length >= 4 ? ' muchas' : '') });
  // Sin tom, el crash cabe en la fila de las manos y la batería entra entera en la pantalla del móvil
  const orden = piezas.length >= 4 && !piezas.includes('tom') ? [['cr', 'hh', 'sd'], ['bd']] : ORDEN;
  for (const fila of orden) {
    const vs = fila.filter(v => piezas.includes(v));
    if (!vs.length) continue;
    const row = h('div', { class: 'kit2-fila' });
    for (const v of vs) {
      const P = PIEZAS[v];
      const pad = h('button', { class: `pad ${P.forma} pad-${v}`, style: { '--c': P.color }, 'aria-label': P.nombre, type: 'button' },
        h('span', { class: 'pad-cara' }, v === 'bd' && banda ? h('i', { class: 'pad-logo' }, banda) : null),
        h('b', { class: 'pad-nombre' }, P.nombre),
        teclado && !mini ? h('kbd', {}, VOCES[v]?.tecla === 'Espacio' ? 'espacio' : VOCES[v]?.tecla) : null);
      if (!mini) pad.addEventListener('pointerdown', e => { e.preventDefault(); golpe(v, tiempoDe(e)); });
      pads[v] = pad; row.append(pad);
    }
    el.append(row);
  }

  function golpe(v, t, sonar = true) {
    if (sonar) sonarAhora(v);
    animar(v);
    onGolpe && onGolpe(v, t);
  }
  function animar(v) {
    const pad = pads[v]; if (!pad) return;
    pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit');
    const o = h('span', { class: 'ono' }, PIEZAS[v].ono);
    pad.append(o); setTimeout(() => o.remove(), 600);
  }

  const key = e => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.target.closest?.('input,textarea')) return;
    const k = e.key.toLowerCase();
    const v = piezas.find(x => VOCES[x]?.keys.includes(k));
    if (v) { e.preventDefault(); golpe(v, tiempoDe(e)); }
  };
  if (teclado && !mini) window.addEventListener('keydown', key);

  return {
    el, pads,
    // Ilumina la pieza en el momento en que la toca la app (en «Escucha»)
    guia(v, ono = true) { const p = pads[v]; if (!p) return; p.classList.remove('guia'); void p.offsetWidth; p.classList.add('guia'); if (ono) animar(v); },
    // La que hay que buscar brilla; el resto se apaga un poco. null = todas normales
    destacar(v) { Object.entries(pads).forEach(([k, p]) => { p.classList.toggle('destaca', k === v); p.classList.toggle('apagada', !!v && k !== v); }); },
    // Cartelito encima de la pieza: «¡JUSTO!», «PRONTO», «Eso es el charles»…
    marcar(v, texto, tipo = '') {
      const p = pads[v] || Object.values(pads)[0]; if (!p) return;
      p.querySelector('.pad-juicio')?.remove();
      const j = h('span', { class: 'pad-juicio ' + tipo }, texto);
      p.append(j); setTimeout(() => j.remove(), 900);
    },
    animar,
    off() { window.removeEventListener('keydown', key); },
  };
}
