// Estado de la gira de cada alumno: banda, avatar, Tutus (moneda), fans extra, estrellas por sala, misión en curso,
// cofre diario y misiones del día. Se guarda en este móvil (localStorage), una entrada por alumno, y si hay
// servidor (Supabase) se sube sola y se recupera al entrar desde otro móvil: gana la copia más reciente.
// Los fans salen de toda la práctica (10 por XP) más los premios de los conciertos.
import { api } from '../data/store.js';
import { xpTotal, xpHoy } from '../data/stats.js';
import { startOfDay } from '../ui.js';
import { SALAS, sala, estrellasDe, CFG_KEYS } from '../content/historia.js';
import { AVATAR_INICIAL } from './avatar.js';

// Alumnos de una academia con licencia: PRO incluido. En la versión de tienda esto vendrá de la suscripción.
export const PLAN = { academia: true };

const clave = () => 'tutupa.gira.' + (api.sesionActual()?.alumnoId || 'anon');
const BASE = () => ({ prologo: false, banda: 'Los Tutupas', avatar: { ...AVATAR_INICIAL }, monedas: 50, fansExtra: 0, salas: {}, mision: null, items: [], cofre: null, misiones: {}, pro: false });

export function estado() {
  const e = { ...BASE(), ...JSON.parse(localStorage.getItem(clave()) || '{}') };
  e.avatar = { ...AVATAR_INICIAL, ...e.avatar };
  return e;
}
let pendiente = null, temporizador = null;
const subir = () => { clearTimeout(temporizador); const e = pendiente; pendiente = null; if (e) api.guardarEstadoJuego(e).catch(err => console.warn('Gira sin subir', err)); };
export function guardar(e) {
  e.actualizado = Date.now();
  localStorage.setItem(clave(), JSON.stringify(e));
  if (!api.guardarEstadoJuego) return;
  pendiente = e; clearTimeout(temporizador); temporizador = setTimeout(subir, 1200);
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') subir(); });

// Al entrar un alumno: trae su gira del servidor si es más nueva que la de este móvil (o sube la de aquí)
let sincronizado = null;
export async function sincronizar() {
  const s = api.sesionActual();
  if (s?.rol !== 'alumno' || sincronizado === s.alumnoId) return;
  sincronizado = s.alumnoId;
  enviarPendientes();
  if (!api.cargarEstadoJuego) { adoptar(null); return; }
  try {
    const srv = await api.cargarEstadoJuego();
    adoptar(srv);
    const aqui = JSON.parse(localStorage.getItem(clave()) || 'null');
    if (srv && (srv.actualizado || 0) > (aqui?.actualizado || 0)) localStorage.setItem(clave(), JSON.stringify(srv));
    else if (aqui && (aqui.actualizado || 0) > (srv?.actualizado || 0)) await api.guardarEstadoJuego(aqui);
  } catch (err) { sincronizado = null; console.warn('Gira sin sincronizar', err); }
}
export function cambiar(fn) { const e = estado(); fn(e); guardar(e); return e; }
export const esPro = (e = estado()) => PLAN.academia || !!e.pro;

// ---------- Salas ----------
export const salaEstado = (e, id) => e.salas[id] || { intro: false, outro: false, canciones: [] };
export const estrellasSala = (e, id) => (salaEstado(e, id).canciones || []).reduce((a, b) => a + (b || 0), 0);
export const estrellasTotales = e => SALAS.reduce((a, s) => a + estrellasSala(e, s.id), 0);
export const cancionPasada = (e, id, i) => (salaEstado(e, id).canciones[i] || 0) >= 1;
export const salaCompleta = (e, s) => s.canciones.every((_, i) => cancionPasada(e, s.id, i));
export const fansDe = (e, ses) => xpTotal(ses) * 10 + (e.fansExtra || 0);

// Bloqueo de una sala: null si está abierta; si no, el motivo
export function bloqueo(e, s, fans) {
  const i = SALAS.indexOf(s);
  if (i <= 0) return null;
  if (!salaCompleta(e, SALAS[i - 1])) return { tipo: 'anterior', texto: `Termina ${SALAS[i - 1].nombre}` };
  if (fans < s.fans) return { tipo: 'fans', texto: `Necesitas ${s.fans.toLocaleString('es-ES')} fans`, faltan: s.fans - fans };
  if (s.pro && !esPro(e)) return { tipo: 'pro', texto: 'Sala PRO' };
  return null;
}
// La sala donde está la banda ahora: la primera sin terminar (o la última)
export const salaActual = e => SALAS.find(s => !salaCompleta(e, s) || !salaEstado(e, s.id).outro) || SALAS[SALAS.length - 1];

// ---------- Misión (canción en curso) ----------
export function empezarCancion(salaId, idx) {
  const c = sala(salaId).canciones[idx];
  if (c.cfg) {
    const k = c.cfgKey || CFG_KEYS[c.juego];
    const prev = JSON.parse(localStorage.getItem(k) || '{}');
    localStorage.setItem(k, JSON.stringify({ ...prev, ...c.cfg }));
  }
  cambiar(e => { e.mision = { sala: salaId, idx, ruta: c.ruta, juego: c.juego, leccion: c.leccion || null }; });
  return c.ruta;
}
export const cancelarMision = () => cambiar(e => { e.mision = null; });

// Se llama después de guardar cualquier partida. Devuelve el resultado de la canción si era la de la misión.
export function alGuardar(row) {
  if (!row) return null;
  const e = estado();
  e.monedas += 2; // cada partida suma algo
  let res = null;
  const m = e.mision;
  if (m && row.juego === m.juego && (!m.leccion || row.detalles?.leccion === m.leccion)) {
    const st = e.salas[m.sala] = salaEstado(e, m.sala);
    st.canciones = st.canciones || [];
    const est = estrellasDe(row.puntuacion ?? 0), antes = st.canciones[m.idx] || 0;
    const monedas = Math.max(0, est - antes) * 10;
    if (est > antes) st.canciones[m.idx] = est;
    e.monedas += monedas;
    res = { ...m, estrellas: est, antes, puntuacion: row.puntuacion ?? 0, monedas };
    if (est >= 1) e.mision = null; // si no llega, la misión sigue para el siguiente intento
  }
  guardar(e);
  return res;
}

// Premio al terminar el concierto (solo la primera vez)
export function cerrarSala(id) {
  const s = sala(id);
  let premio = null;
  cambiar(e => {
    const st = e.salas[id] = salaEstado(e, id);
    if (st.outro) return;
    st.outro = true;
    const est = estrellasSala(e, id);
    premio = { monedas: s.premio, fans: 100 * est, estrellas: est };
    e.monedas += premio.monedas; e.fansExtra = (e.fansExtra || 0) + premio.fans;
  });
  return premio;
}

// ---------- Diario: cofre y misiones ----------
const hoyStr = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const cofreDisponible = (e = estado()) => e.cofre !== hoyStr();
export function abrirCofre(rachaDias) {
  let n = 0;
  cambiar(e => { if (e.cofre === hoyStr()) return; n = 20 + Math.min(7, rachaDias) * 5; e.cofre = hoyStr(); e.monedas += n; });
  return n;
}

export function misionesDelDia(ses) {
  const desde = startOfDay(new Date()).getTime();
  const hoy = ses.filter(s => new Date(s.fecha).getTime() >= desde);
  const xp = xpHoy(ses), partidas = hoy.filter(s => s.juego !== 'teoria').length, teoria = hoy.filter(s => s.juego === 'teoria').length;
  const e = estado(), hechas = e.misiones[hoyStr()] || [];
  return [
    { id: 'xp', texto: 'Gana 30 XP', valor: Math.min(xp, 30), meta: 30, premio: 15 },
    { id: 'partidas', texto: 'Juega 3 partidas', valor: Math.min(partidas, 3), meta: 3, premio: 15 },
    { id: 'teoria', texto: 'Haz una lección de Aprende', valor: Math.min(teoria, 1), meta: 1, premio: 15 },
  ].map(m => ({ ...m, lista: m.valor >= m.meta, cobrada: hechas.includes(m.id) }));
}
export function cobrarMision(id, premio) {
  cambiar(e => { const k = hoyStr(); e.misiones = { [k]: [...(e.misiones[k] || []), id] }; e.monedas += premio; });
}

// ---------- Camerino ----------
export const tiene = (e, k) => e.items.includes(k);
export function comprar(k, precio) {
  const e = estado();
  if (tiene(e, k) || e.monedas < precio) return false;
  e.items.push(k); e.monedas -= precio; guardar(e);
  return true;
}

// ---------- Copia del progreso ----------
// Todo vive en este navegador: si se borran sus datos, se pierde el curso. La copia es un archivo con tu partida
// (historia, ejercicios, récords) que se puede guardar y volver a cargar, aquí o en otro aparato.
const claveBolos = () => 'tutupa.bolo.best.' + (api.sesionActual()?.alumnoId || 'anon');
export function exportarEstado() {
  let bolos = {}; try { bolos = JSON.parse(localStorage.getItem(claveBolos()) || '{}'); } catch { /* sin récords */ }
  return { app: 'tutupapp', v: 1, fecha: new Date().toISOString(), alias: api.sesionActual()?.alias || '', estado: estado(), bolos };
}
export function importarEstado(copia) {
  if (!copia || copia.app !== 'tutupapp' || !copia.estado || typeof copia.estado !== 'object' || Array.isArray(copia.estado)) throw Object.assign(new Error('copia no válida'), { userMessage: 'Ese archivo no es una copia de Tutupapp.' });
  guardar({ ...BASE(), ...copia.estado });
  if (copia.bolos && typeof copia.bolos === 'object') localStorage.setItem(claveBolos(), JSON.stringify(copia.bolos));
}

// ---------- De invitado a cuenta ----------
// Quien empezó sin cuenta y luego entra con la suya se lleva su partida de invitado, si la cuenta aún no tiene ninguna
// (ni en el servidor ni en este móvil). `tutupa.invitado` guarda quién era el invitado de este navegador.
function adoptar(enServidor) {
  const s = api.sesionActual(); let g = null;
  try { g = localStorage.getItem('tutupa.invitado'); } catch { return; }
  if (!g || !s || s.invitado || g === s.alumnoId) return;
  try {
    const suya = localStorage.getItem('tutupa.gira.' + g);
    if (suya && !enServidor && !localStorage.getItem(clave())) localStorage.setItem(clave(), JSON.stringify({ ...JSON.parse(suya), actualizado: Date.now() }));
    localStorage.removeItem('tutupa.invitado');
  } catch { /* se queda como estaba */ }
}

// ---------- Opiniones ----------
// Con cuenta, la opinión va al profe. Sin cuenta (o sin red) se guarda en este móvil y se envía sola al entrar con la cuenta.
const PEND = 'tutupa.opiniones.pend';
const pendientes = () => { try { return JSON.parse(localStorage.getItem(PEND) || '[]'); } catch { return []; } };
const conCuenta = () => { const s = api.sesionActual(); return s?.rol === 'alumno' && !s.invitado && !!api.opinar; };
export async function opinar({ escena, gusto = 0, texto = '' }) {
  const o = { escena, gusto, texto: String(texto || '').trim(), fecha: new Date().toISOString() };
  if (!o.gusto && !o.texto) return 'nada';
  if (conCuenta()) { try { await api.opinar(o); return 'enviada'; } catch (err) { console.warn('Opinión sin enviar', err); } }
  try { localStorage.setItem(PEND, JSON.stringify([...pendientes(), o].slice(-200))); } catch { /* sin sitio */ }
  return 'guardada';
}
let enviando = false;
export async function enviarPendientes() {
  if (enviando || !conCuenta()) return;
  enviando = true;
  try {
    const quedan = [];
    for (const o of pendientes()) { try { await api.opinar(o); } catch { quedan.push(o); } }
    if (quedan.length) localStorage.setItem(PEND, JSON.stringify(quedan)); else localStorage.removeItem(PEND);
  } catch { /* otra vez será */ } finally { enviando = false; }
}
