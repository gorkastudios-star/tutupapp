// VOCES DE LAS ESCENAS: cada frase tiene su audio en sonidos/voz/<quién>-<huella>.mp3, donde la huella sale del texto
// final (con el chica/chico ya puesto). Si cambias una frase, su audio deja de coincidir y se oyen los bips de siempre
// hasta que se vuelva a grabar. Mientras suena, `nivel()` dice cuánto se abre la boca (para el lipsync).
import { getCtx, out } from '../audio/engine.js';
import { GRABADAS } from '../content/voces-grabadas.js';

export function huella(t) {
  let x = 0x811c9dc5;
  for (const ch of t.normalize('NFC')) { x ^= ch.codePointAt(0); x = Math.imul(x, 0x01000193) >>> 0; }
  return x.toString(36);
}
export const archivoVoz = (p, t) => `sonidos/voz/${p}-${huella(t)}.mp3`;
// ¿Está grabada? Se mira en la lista (js/content/voces-grabadas.js, la escribe herramientas/voz/grabadas.mjs) para no pedir
// al servidor los mp3 que no existen. Si la lista estuviera vacía, se pide todo como antes.
export const grabada = (p, t) => !GRABADAS.size || GRABADAS.has(`${p}-${huella(t)}`);

const buffers = new Map(); // url -> Promise<AudioBuffer|null>
const SIN_VOZ = Promise.resolve(null);
export function cargarVoz(p, t) {
  const url = archivoVoz(p, t);
  if (!grabada(p, t)) return SIN_VOZ;
  if (!buffers.has(url)) {
    // Si el servidor va apurado (un 503 al pedir muchas voces a la vez), se intenta otra vez un poco después
    const pedir = (quedan = 2) => fetch(url).then(r => r.ok ? r.arrayBuffer() : r.status >= 500 && quedan ? new Promise(res => setTimeout(res, 1200)).then(() => pedir(quedan - 1)) : null);
    buffers.set(url, pedir()
      .then(ab => ab && new Promise(res => getCtx().decodeAudioData(ab, res, () => res(null))))
      .catch(() => null));
  }
  return buffers.get(url);
}
export const vozLista = (p, t) => grabada(p, t) ? buffers.get(archivoVoz(p, t)) : null;

let bus = null, an = null, datos = null, fuente = null;
function salida(vol) {
  const c = getCtx();
  if (!bus) {
    bus = c.createGain(); an = c.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = 0.35;
    datos = new Float32Array(an.fftSize);
    bus.connect(an); bus.connect(out());
  }
  bus.gain.value = vol;
  return bus;
}

// Suena la frase. Devuelve { dur, fin: Promise } o null si no hay audio (o el audio aún no ha llegado)
export async function hablar(p, t, vol = 1) {
  const buf = await cargarVoz(p, t);
  if (!buf) return null;
  callar();
  const c = getCtx();
  if (c.state !== 'running') return null;
  const s = c.createBufferSource(); s.buffer = buf;
  s.connect(salida(vol)); s.start(c.currentTime + 0.02);
  fuente = s;
  const fin = new Promise(res => { s.onended = () => { if (fuente === s) fuente = null; res(); }; });
  return { dur: buf.duration, fin };
}
// Dónde empieza de verdad la voz dentro del archivo (el mp3 lleva un silencio al principio)
const inicios = new Map();
export function inicioDe(buf) {
  if (inicios.has(buf)) return inicios.get(buf);
  const d = buf.getChannelData(0);
  let i = 0;
  while (i < d.length && Math.abs(d[i]) < 0.02) i++;
  const s = Math.max(0, i / buf.sampleRate - 0.012);
  inicios.set(buf, s);
  return s;
}
// Suena la frase justo en `cuando` (tiempo del reloj de audio): para la cuenta «un, dos, tres, cuatro» con el click
export async function hablarEn(p, t, cuando, vol = 1) {
  const buf = await cargarVoz(p, t);
  if (!buf) return false;
  const c = getCtx();
  if (c.state !== 'running') return false;
  const s = c.createBufferSource(); s.buffer = buf;
  s.connect(salida(vol));
  programadas.add(s); s.onended = () => programadas.delete(s);
  const ini = inicioDe(buf), st = cuando - ini;
  if (st >= c.currentTime + 0.003) s.start(st); else s.start(c.currentTime + 0.003, Math.min(buf.duration, c.currentTime + 0.003 - st));
  return true;
}
// La cuenta («un, dos, tres, cua») va programada por adelantado: al salir de la escena hay que cortarla aparte
const programadas = new Set();
export function callarCuenta() { programadas.forEach(s => { try { s.stop(); } catch { /* ya paró */ } }); programadas.clear(); }
export function callar() { try { fuente?.stop(); } catch { /* ya paró */ } fuente = null; }
export const hablando = () => !!fuente;

// Cuánto suena ahora mismo (0…1), para abrir la boca
export function nivel() {
  if (!an || !fuente) return 0;
  an.getFloatTimeDomainData(datos);
  let s = 0;
  for (let i = 0; i < datos.length; i++) s += datos[i] * datos[i];
  return Math.min(1, Math.sqrt(s / datos.length) * 6);
}
