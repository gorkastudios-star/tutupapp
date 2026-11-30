// BATERÍA ELECTRÓNICA POR MIDI (cable USB o adaptador): casi sin retraso y sabiendo qué pieza tocas.
// Funciona en Chrome y Edge (ordenador y Android). En iPhone Safari no hay Web MIDI.
// Notas del estándar General MIDI de batería → piezas de la app.
import { eventToCtxTime } from './engine.js';
import { getCalib } from './mic.js';

const MAPA = {
  35: 'bd', 36: 'bd',
  37: 'sd', 38: 'sd', 39: 'sd', 40: 'sd',
  42: 'hh', 44: 'hh', 46: 'hh', 51: 'hh', 53: 'hh', 59: 'hh',  // charles y ride van al carril del charles
  49: 'cr', 52: 'cr', 55: 'cr', 57: 'cr',
  41: 'tom', 43: 'tom', 45: 'tom', 47: 'tom', 48: 'tom', 50: 'tom',
};
// La pieza exacta, para quien la quiera (las escenas): el ride no es el charles y cada tom es el suyo.
// Los bolos siguen con los carriles de arriba (charles, caja, tom, crash, bombo).
const FINA = { 51: 'rd', 53: 'rd', 59: 'rd', 48: 't1', 50: 't1', 45: 't2', 47: 't2', 41: 'ft', 43: 'ft' };
export const midiDisponible = () => typeof navigator !== 'undefined' && !!navigator.requestMIDIAccess;

// onGolpe(voz, t, fuerza 0..1, pieza exacta) con t en tiempo del audio (lo que se oye). Devuelve { parar, nombres }.
export async function escucharMidi(onGolpe) {
  if (!midiDisponible()) throw Object.assign(new Error('Este navegador no tiene MIDI'), { userMessage: 'Este navegador no puede usar MIDI. Prueba con Chrome.' });
  const acc = await navigator.requestMIDIAccess();
  const entradas = new Set();
  const msg = e => {
    const [st, nota, vel] = e.data;
    if ((st & 0xf0) !== 0x90 || !vel) return; // solo «nota encendida»
    const voz = MAPA[nota];
    if (voz) onGolpe(voz, eventToCtxTime(e.timeStamp) - getCalib().latMidi, vel / 127, FINA[nota] || voz);
  };
  const enganchar = () => { for (const i of acc.inputs.values()) if (!entradas.has(i)) { i.addEventListener('midimessage', msg); entradas.add(i); } };
  enganchar();
  acc.onstatechange = enganchar;
  return {
    nombres: () => [...acc.inputs.values()].map(i => i.name),
    parar() { acc.onstatechange = null; entradas.forEach(i => i.removeEventListener('midimessage', msg)); entradas.clear(); },
  };
}
