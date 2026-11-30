// EFECTOS DE LAS ESCENAS DE CINE: el mezclador (módulo junto a la batería), las «voces» de bips de cada personaje
// al escribir, las chispas al golpear y los sellos de «¡BIEN!». Todo sintetizado, nada de archivos.
import { h } from '../ui.js';
import { getCtx, out } from '../audio/engine.js';
import { estado, exportarEstado, importarEstado, opinar } from '../game/estado.js';
import { api } from '../data/store.js';

// Dificultad: cuánto se abre la ventana de «clavado» en las tomas (tranqui = más margen; cañero = menos)
const KEY_DIF = 'tutupa.dificultad';
export const DIFICULTADES = [['tranqui', 'Tranqui', 1.45], ['normal', 'Normal', 1], ['canero', 'Cañero', 0.7]];
export const dificultad = () => { try { return localStorage.getItem(KEY_DIF) || 'normal'; } catch { return 'normal'; } };
export const factorDificultad = () => DIFICULTADES.find(d => d[0] === dificultad())?.[2] ?? 1;

// ---------- Mezcla (se guarda) ----------
const KEY = 'tutupa.cineMezcla2'; // v2: con voces de verdad (antes eran bips y estaban bajas)
const POR_DEFECTO = { banda: 0.7, bateria: 1, voces: 1, ambiente: 0 };
export const CANALES = [
  { k: 'banda', nombre: 'Banda' },
  { k: 'bateria', nombre: 'Batería' },
  { k: 'voces', nombre: 'Voces' },
  { k: 'ambiente', nombre: 'Lluvia' },
];
export function mezcla() {
  try { return { ...POR_DEFECTO, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...POR_DEFECTO }; }
}
function guardar(m) { localStorage.setItem(KEY, JSON.stringify(m)); }

// ---------- Opinión del alumno ----------
// «¿Qué tal?»: pulgar arriba o abajo y, si quiere, unas palabras. Se envía una sola vez (al pulsar Enviar o al seguir).
// alTocar: avisa de que el alumno está opinando (la escena deja de pasar sola). Devuelve el elemento con `.enviar()`.
export function cajaOpinion({ escena, pregunta = '¿Qué tal esta escena?', alTocar } = {}) {
  let gusto = 0, hecho = false;
  const invitado = () => { const s = api.sesionActual(); return !s || s.invitado; };
  const txt = h('textarea', { class: 'cn-opina-txt', rows: 2, maxlength: 600, placeholder: 'Lo que te ha gustado y lo que no (si quieres)' });
  const enviarBtn = h('button', { class: 'cn-mod-chip si', type: 'button' }, 'Enviar');
  const mas = h('div', { class: 'cn-opina-mas' }, txt, enviarBtn);
  const pulgar = (v, cara, nombre) => h('button', { class: 'cn-opina-b', type: 'button', 'aria-label': nombre, onclick: () => { if (hecho) return; gusto = v; alTocar?.(); caja.querySelectorAll('.cn-opina-b').forEach(b => b.classList.remove('si')); (v > 0 ? si : no).classList.add('si'); caja.classList.add('abierta'); } }, cara);
  const si = pulgar(1, '👍', 'Me gusta'), no = pulgar(-1, '👎', 'No me gusta');
  const escribir = h('button', { class: 'cn-opina-b', type: 'button', 'aria-label': 'Escribir', onclick: () => { if (hecho) return; alTocar?.(); caja.classList.add('abierta'); setTimeout(() => txt.focus(), 50); } }, '✏️');
  const lbl = h('b', {}, pregunta);
  const caja = h('div', { class: 'cn-opina' }, h('div', { class: 'cn-opina-fila' }, lbl, si, no, escribir), mas);
  caja.enviar = async () => {
    if (hecho || (!gusto && !txt.value.trim())) return;
    hecho = true;
    const era = invitado();
    caja.classList.remove('abierta'); caja.classList.add('hecha');
    lbl.textContent = era ? '¡Gracias! Entra con tu cuenta y le llegará a tu profe.' : '¡Gracias! Se lo paso a tu profe.';
    await opinar({ escena, gusto, texto: txt.value });
  };
  enviarBtn.addEventListener('click', () => caja.enviar());
  txt.addEventListener('focus', () => alTocar?.());
  // Que escribir o tocar aquí no toque la batería ni avance la escena
  caja.addEventListener('pointerdown', ev => ev.stopPropagation());
  caja.addEventListener('keydown', ev => ev.stopPropagation());
  return caja;
}

// El módulo: una cajita con pantalla y LEDs; al tocarla se abre con un fader por canal
const KEY_MIDI = 'tutupa.cine.midi';
function midiChip(alCambiar) {
  const ok = typeof navigator !== 'undefined' && !!navigator.requestMIDIAccess;
  const on = () => { try { return localStorage.getItem(KEY_MIDI) === '1'; } catch { return false; } };
  const b = h('button', { class: 'cn-mod-chip', type: 'button' }, '');
  const pinta = () => { b.textContent = !ok ? 'MIDI no disponible aquí' : on() ? 'MIDI activada' : 'Activar MIDI'; b.classList.toggle('si', ok && on()); b.disabled = !ok; };
  b.addEventListener('click', () => { const v = !on(); try { localStorage.setItem(KEY_MIDI, v ? '1' : '0'); } catch { /* nada */ } pinta(); alCambiar?.('midi', v); });
  pinta(); return b;
}

export function crearModulo({ alCambiar, alPerfil, salir, escena, cuenta } = {}) {
  const m = mezcla();
  const leds = CANALES.map(c => h('i', { class: 'cn-led', style: { opacity: 0.25 + m[c.k] * 0.75 } }));
  const faders = CANALES.map((c, i) => {
    const r = h('input', { type: 'range', min: 0, max: 100, value: Math.round(m[c.k] * 100), 'aria-label': c.nombre });
    const val = h('small', {}, Math.round(m[c.k] * 100));
    r.addEventListener('input', () => {
      m[c.k] = r.value / 100; val.textContent = r.value; leds[i].style.opacity = 0.25 + m[c.k] * 0.75;
      guardar(m); alCambiar?.(c.k, m[c.k], m);
    });
    return h('label', { class: 'cn-fader' }, r, h('b', {}, c.nombre), val);
  });
  // Juego: dificultad · Perfil: nombre y look · Suscripción y comunidad: pronto
  const pintarDif = () => difBtns.forEach(b => b.classList.toggle('si', b.dataset.k === dificultad()));
  const difBtns = DIFICULTADES.map(([k, nombre]) => h('button', { class: 'cn-mod-chip', type: 'button', 'data-k': k, onclick: () => { try { localStorage.setItem(KEY_DIF, k); } catch { /* nada */ } pintarDif(); alCambiar?.('dificultad', k); } }, nombre));
  pintarDif();
  const e = estado();
  // Salir pide dos toques (que no se cierre la sesión por un dedo suelto)
  let armado = 0;
  const salirBtn = h('button', { class: 'cn-mod-chip', type: 'button', onclick: () => {
    if (!armado) { salirBtn.textContent = '¿Seguro? Toca otra vez'; salirBtn.classList.add('si'); armado = setTimeout(() => { armado = 0; salirBtn.textContent = salir; salirBtn.classList.remove('si'); }, 3000); return; }
    clearTimeout(armado); armado = 0; mod.classList.remove('abierto'); alPerfil('salir');
  } }, salir || '');
  const perfil = h('div', { class: 'cn-mod-fila' },
    h('span', {}, h('b', {}, e.apodo || cuenta || 'Sin nombre'), h('small', {}, e.banda || '')),
    alPerfil ? h('button', { class: 'cn-mod-chip', type: 'button', onclick: () => { mod.classList.remove('abierto'); alPerfil('nombre'); } }, 'Nombre') : null,
    alPerfil ? h('button', { class: 'cn-mod-chip', type: 'button', onclick: () => { mod.classList.remove('abierto'); alPerfil('look'); } }, 'Look') : null,
  );
  // Tu cuenta: con qué usuario has entrado y cerrar sesión (lo primero del panel, para encontrarlo)
  const cuentaFila = salir ? h('div', { class: 'cn-mod-fila' },
    h('span', {}, cuenta ? ['Has entrado como ', h('b', {}, cuenta)] : h('b', {}, 'Sin cuenta')), alPerfil ? salirBtn : null) : null;
  // Copia del progreso: guardar un archivo con tu partida y volver a cargarlo (cargar pide dos toques: cambia tu partida por la copia)
  const aviso = h('small', {}, 'Tu partida vive en este navegador. Guarda una copia de vez en cuando.');
  const guardarCopia = () => { try {
    const c = exportarEstado(), a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(c)], { type: 'application/json' })), download: `tutupapp-${(c.alias || 'partida').replace(/[^\p{L}\p{N}_-]+/gu, '-')}-${c.fecha.slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); aviso.textContent = 'Copia guardada en tus descargas.';
  } catch { aviso.textContent = 'No he podido guardar la copia.'; } };
  const archivo = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } });
  let copiaLeida = null;
  const cargarBtn = h('button', { class: 'cn-mod-chip', type: 'button', onclick: () => {
    if (!copiaLeida) { archivo.click(); return; }
    try { importarEstado(copiaLeida); location.reload(); } catch (err) { aviso.textContent = err.userMessage || 'No he podido cargar la copia.'; copiaLeida = null; cargarBtn.textContent = 'Cargar copia'; cargarBtn.classList.remove('si'); }
  } }, 'Cargar copia');
  archivo.addEventListener('change', async () => {
    try { const c = JSON.parse(await archivo.files[0].text()); if (c?.app !== 'tutupapp' || !c.estado) throw 0; copiaLeida = c;
      aviso.textContent = `Copia de ${c.alias || 'alguien'} del ${String(c.fecha || '').slice(0, 10)}: ${Object.keys(c.estado.escenas || {}).length} escenas. Cambia tu partida de ahora por esta.`;
      cargarBtn.textContent = '¿Seguro? Toca para cargarla'; cargarBtn.classList.add('si');
    } catch { aviso.textContent = 'Ese archivo no es una copia de Tutupapp.'; }
    archivo.value = '';
  });
  const copia = h('div', { class: 'cn-mod-fila' }, h('span', {}, aviso), h('button', { class: 'cn-mod-chip', type: 'button', onclick: guardarCopia }, 'Guardar copia'), cargarBtn, archivo);
  const seccion = (titulo, ...hijos) => h('div', { class: 'cn-mod-sec' }, h('small', {}, titulo), ...hijos);
  const panel = h('div', { class: 'cn-mod-panel' },
    cuentaFila ? h('div', { class: 'cn-mod-sec cn-mod-cuenta' }, h('small', {}, 'Tu cuenta'), cuentaFila) : null,
    seccion('Mezcla', h('div', { class: 'cn-mod-faders' }, ...faders)),
    seccion('Juego', h('div', { class: 'cn-mod-fila' }, ...difBtns),
      // El retraso del aparato (pantalla, teclado o batería MIDI) se ajusta también desde aquí, no solo en los bolos
      alPerfil ? h('div', { class: 'cn-mod-fila' }, h('span', {}, h('small', {}, '¿Te sale «te atrasas» aunque vayas bien? Mide el retraso de tu aparato.')), h('button', { class: 'cn-mod-chip', type: 'button', onclick: () => { mod.classList.remove('abierto'); alPerfil('retraso'); } }, '⏱ Ajustar retraso')) : null),
    seccion('Batería electrónica', h('div', { class: 'cn-mod-fila' }, midiChip(alCambiar)), h('div', { class: 'cn-mod-fila' }, h('span', {}, h('small', {}, 'Con ella manejas la app: charles sube, caja baja, bombo + crash elige, tom-tom-bombo sale.')))),
    seccion('Perfil', perfil),
    seccion('Tu opinión', cajaOpinion({ escena: escena || 'general', pregunta: '¿Qué te parece la app?' })),
    seccion('Copia', copia),
    seccion('Suscripción', h('div', { class: 'cn-mod-fila' }, h('span', {}, h('b', {}, e.pro ? 'Pro' : 'Gratis'), h('small', {}, 'Pronto: la academia y las canciones extra')))),
    seccion('Comunidad', h('div', { class: 'cn-mod-fila' }, h('span', {}, h('b', {}, 'La banda del barrio'), h('small', {}, 'Pronto: liga, retos y la gente de Tutupa')))));
  const caja = h('button', { class: 'cn-mod-caja', type: 'button', 'aria-label': 'Mezclador' },
    h('span', { class: 'cn-lcd' }, 'MIX'), h('span', { class: 'cn-leds' }, ...leds));
  const mod = h('div', { class: 'cn-modulo' }, panel, caja);
  caja.addEventListener('click', () => { mod.classList.toggle('abierto'); panel.scrollTop = 0; }); // siempre se abre por arriba (ahí está «Tu cuenta»)
  // Que tocar el módulo no avance la escena ni toque la batería
  mod.addEventListener('pointerdown', ev => ev.stopPropagation());
  mod.addEventListener('keydown', ev => ev.stopPropagation());
  return mod;
}

// ---------- Voces de bips (cada personaje la suya) ----------
// Como en muchos juegos: no son palabras, son bips con el tono de cada uno. La letra decide la nota.
const VOZ = {
  ane: { base: 57, tipo: 'triangle', dur: 0.05, vol: 0.22, escala: [0, 2, 4, 7, 9] },        // tranquila, media
  iker: { base: 47, tipo: 'square', dur: 0.04, vol: 0.09, escala: [0, 3, 5, 7, 10], lp: 1400 }, // grave y a lo bruto
  leire: { base: 69, tipo: 'sine', dur: 0.06, vol: 0.26, escala: [0, 2, 4, 7, 9, 12], vib: 1 }, // aguda y cantarina
};
let busVoces = null;
function bus(vol) {
  const c = getCtx();
  if (!busVoces) { busVoces = c.createGain(); busVoces.connect(out()); }
  busVoces.gain.value = vol;
  return busVoces;
}
export function bip(quien, letra, vol) {
  const V = VOZ[quien];
  if (!V || !vol || !/[a-záéíóúñü]/i.test(letra)) return;
  const c = getCtx();
  if (c.state !== 'running') return;
  const t = c.currentTime + 0.005;
  const code = letra.toLowerCase().charCodeAt(0);
  const semi = V.escala[code % V.escala.length] + (/[aeiouáéíóú]/i.test(letra) ? 0 : -2);
  const f = 440 * 2 ** ((V.base + semi - 69) / 12);
  const o = c.createOscillator(); o.type = V.tipo; o.frequency.setValueAtTime(f * 1.04, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.02);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(V.vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + V.dur);
  let n = o;
  if (V.lp) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = V.lp; o.connect(lp); n = lp; }
  if (V.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 22; lg.gain.value = f * 0.03; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + V.dur + 0.02); }
  n.connect(g); g.connect(bus(vol));
  o.start(t); o.stop(t + V.dur + 0.02);
}

// ---------- Chispas y sellos ----------
const COLORES = ['#fde047', '#facc15', '#fff', '#f472b6', '#60a5fa'];
export function chispas(cont, x, y, n = 12, fuerza = 1) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, d = (40 + Math.random() * 70) * fuerza;
    const s = h('i', { class: 'cn-chispa', style: {
      left: x + 'px', top: y + 'px', background: COLORES[i % COLORES.length],
      '--dx': Math.cos(a) * d + 'px', '--dy': Math.sin(a) * d - 20 * fuerza + 'px',
      width: (4 + Math.random() * 6) + 'px', animationDuration: (0.45 + Math.random() * 0.35) + 's',
    } });
    cont.append(s);
    setTimeout(() => s.remove(), 900);
  }
}
export function sello(cont, texto, { x = '50%', y = '40%', color = '#fde047', grande = false } = {}) {
  const s = h('b', { class: 'cn-sello' + (grande ? ' grande' : ''), style: { left: x, top: y, color, '--rot': (Math.random() * 14 - 7) + 'deg' } }, texto);
  cont.append(s);
  setTimeout(() => s.remove(), 1100);
}
// Motas de polvo flotando en la luz del local
export function polvo(n = 24) {
  const capa = h('div', { class: 'cn-polvo' });
  for (let i = 0; i < n; i++) capa.append(h('i', { style: {
    left: Math.random() * 100 + '%', top: 10 + Math.random() * 70 + '%',
    width: (2 + Math.random() * 3) + 'px', animationDuration: (9 + Math.random() * 12) + 's', animationDelay: (-Math.random() * 20) + 's',
    opacity: 0.25 + Math.random() * 0.5,
  } }));
  return capa;
}
