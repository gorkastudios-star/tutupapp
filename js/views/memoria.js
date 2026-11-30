// MEMORIA — la app toca una secuencia de golpes en 4 pads y tú la repites. Cada ronda añade uno más y va algo más rápido.
import { api } from '../data/store.js';
import { h, icon, flash, toast } from '../ui.js';
import { unlock, playDing } from '../audio/engine.js';
import { VOCES, sonarAhora } from '../audio/voces.js';

const PADS = ['sd', 'hh', 'tom', 'bd'];
const BEST_KEY = 'tutupa.memoria.best';

export async function render(root, _p, app) {
  const wrap = h('div', { class: 'wrap' }, app.header({ title: 'memoria', back: '/' }));
  root.append(wrap);
  let best = +localStorage.getItem(BEST_KEY) || 0;

  const alertEl = h('div', { class: 'alert' }, 'MIRA, ESCUCHA Y REPITE');
  const nivelEl = h('div', { class: 'bpm-big' }, '0');
  const bestEl = h('div', { class: 'tiny dim mono' }, `récord: ${best}`);
  const pads = {};
  const grid = h('div', { class: 'mpads' }, PADS.map(v => {
    const el = h('button', { class: 'mpad', style: { '--c': VOCES[v].color }, 'aria-label': VOCES[v].nombre }, h('b', {}, VOCES[v].nombre));
    el.style.setProperty('--c', VOCES[v].color);
    el.addEventListener('pointerdown', e => { e.preventDefault(); toque(v); });
    pads[v] = el;
    return el;
  }));
  wrap.append(h('div', { class: 'panel col center', style: { gap: '10px' } }, alertEl, h('div', {}, nivelEl, h('div', { class: 'bpm-unit' }, 'GOLPES')), bestEl));
  wrap.append(grid);
  const ctrl = h('div', {});
  wrap.append(ctrl);
  wrap.append(h('p', { class: 'note', style: { margin: 0 } }, 'Entrena el oído y la memoria: fíjate en el sonido de cada pad, no solo en la luz. Cada ronda suma un golpe.'));

  let seq = [], pos = 0, turno = false, timers = [], t0 = 0, jugando = false;

  const encender = (v, ms = 220) => { pads[v].classList.add('on'); setTimeout(() => pads[v].classList.remove('on'), ms); };
  const boton = () => {
    ctrl.innerHTML = '';
    if (!jugando) ctrl.append(h('button', { class: 'btn primary block big', onclick: empezar }, icon('play'), seq.length ? 'Otra vez' : 'Empezar'));
  };

  function empezar() {
    unlock();
    seq = []; jugando = true; t0 = Date.now();
    nivelEl.textContent = '0';
    boton();
    ronda();
  }

  function ronda() {
    seq.push(PADS[Math.floor(Math.random() * PADS.length)]);
    turno = false; pos = 0;
    alertEl.textContent = 'ESCUCHA…'; alertEl.style.color = '#a1a1aa';
    const paso = Math.max(260, 560 - seq.length * 18);
    seq.forEach((v, i) => timers.push(setTimeout(() => { sonarAhora(v); encender(v, paso * 0.6); }, 600 + i * paso)));
    timers.push(setTimeout(() => { turno = true; alertEl.textContent = '¡TU TURNO!'; alertEl.style.color = 'var(--green)'; }, 600 + seq.length * paso));
  }

  function toque(v) {
    unlock();
    sonarAhora(v); encender(v, 140);
    if (!jugando || !turno) return;
    if (v !== seq[pos]) { fin(); return; }
    pos++;
    if (pos === seq.length) {
      turno = false;
      nivelEl.textContent = seq.length;
      alertEl.textContent = '¡BIEN!'; alertEl.style.color = 'var(--green)';
      flash('green', 1); playDing(true);
      timers.push(setTimeout(ronda, 700));
    }
  }

  async function fin() {
    jugando = false; turno = false;
    timers.forEach(clearTimeout); timers = [];
    const logrado = seq.length - 1;
    playDing(false); flash('red', 1.5);
    alertEl.textContent = `¡FALLO! TOCABA ${VOCES[seq[pos]].nombre.toUpperCase()}`; alertEl.style.color = 'var(--red)';
    encender(seq[pos], 900);
    if (logrado > best) { best = logrado; localStorage.setItem(BEST_KEY, best); bestEl.textContent = `¡nuevo récord: ${best}!`; bestEl.style.color = '#facc15'; }
    else bestEl.textContent = `récord: ${best}`;
    boton();
    if (logrado > 0) {
      const r = await api.guardarSesion({ juego: 'memoria', puntuacion: Math.min(100, logrado * 7), minutos: (Date.now() - t0) / 60000, detalles: { longitud: logrado } });
      if (r) toast(`Partida guardada · ${logrado} golpes`);
    }
  }

  boton();
  return () => timers.forEach(clearTimeout);
}
