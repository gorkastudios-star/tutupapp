// Almacén local (v0): guarda todo en localStorage de este navegador.
// Implementa la misma interfaz que supabase-store.js, para cambiar de uno a otro sin tocar las vistas.
// Sin datos personales: los alumnos solo tienen alias y PIN (guardado como hash).

import { xpDe, inicioSemana } from './xp.js';

const KEY = 'tutupa.db.v1';
const SESSION_KEY = 'tutupa.session.v1';

function load() {
  try {
    const db = JSON.parse(localStorage.getItem(KEY));
    if (db && db.v === 1) { db.lecciones = db.lecciones || []; db.opiniones = db.opiniones || []; return db; }
  } catch { /* datos corruptos: empezamos de cero */ }
  return { v: 1, profes: [], alumnos: [], sesiones: [], retos: [], intentos: [], lecciones: [], opiniones: [] };
}
let db = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(db));

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));
const now = () => new Date().toISOString();

async function hash(text) {
  if (crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Sin contexto seguro (http en la red local) no hay crypto.subtle: hash simple, solo para v0 local.
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) { h1 = Math.imul(h1 ^ text.charCodeAt(i), 16777619); h2 = Math.imul(h2 + text.charCodeAt(i), 2246822507); }
  return 'f' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
}

function codigoGrupo() {
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c;
  do { c = Array.from({ length: 5 }, () => L[Math.floor(Math.random() * L.length)]).join(''); }
  while (db.profes.some(p => p.codigo === c));
  return c;
}

const norm = s => String(s || '').trim().toLowerCase();
function err(msg) { const e = new Error(msg); e.userMessage = msg; return e; }

let session = null;
try { session = JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { session = null; }
const setSession = s => { session = s; s ? localStorage.setItem(SESSION_KEY, JSON.stringify(s)) : localStorage.removeItem(SESSION_KEY); };

function requireProfe() {
  if (!session || session.rol !== 'profe') throw err('Solo el profe puede hacer esto.');
  return session.profeId;
}
function alumnoDelProfe(alumnoId) {
  const pid = requireProfe();
  const a = db.alumnos.find(x => x.id === alumnoId && x.profeId === pid);
  if (!a) throw err('Alumno no encontrado.');
  return a;
}
const publicAlumno = a => ({ id: a.id, alias: a.alias, profeId: a.profeId, creado: a.creado, color: a.color, demo: !!a.demo, cuenta: !!a.email });
const COLORES = ['#22c55e', '#f97316', '#38bdf8', '#ef4444', '#a78bfa', '#facc15', '#f472b6', '#2dd4bf'];

export const localStore = {
  nombre: 'local',

  async init() { db = load(); },

  // ---------- Sesión ----------
  sesionActual() { return session; },
  async logout() {
    // Si el profe estaba "dentro" como un alumno, vuelve a su sesión de profe
    if (session && session.rol === 'alumno' && session.comoProfe) { setSession(session.comoProfe); return session; }
    setSession(null); return null;
  },

  // ---------- Profes ----------
  async hayProfes() { return db.profes.length > 0; },
  async grupos() { return db.profes.map(p => ({ codigo: p.codigo, nombre: p.nombre })); },

  async registrarProfe({ usuario, nombre, password }) {
    usuario = norm(usuario);
    if (!/^[a-z0-9._-]{3,24}$/.test(usuario)) throw err('Usuario: 3–24 letras, números, punto o guion.');
    if (!password || password.length < 6) throw err('La contraseña necesita 6 caracteres o más.');
    if (db.profes.some(p => p.usuario === usuario)) throw err('Ese usuario ya existe.');
    const salt = uid();
    const p = { id: uid(), usuario, nombre: String(nombre || usuario).trim().slice(0, 40), salt, passHash: await hash(salt + password), codigo: codigoGrupo(), creado: now() };
    db.profes.push(p); save();
    setSession({ rol: 'profe', profeId: p.id, nombre: p.nombre, usuario: p.usuario, codigo: p.codigo });
    return session;
  },

  async loginProfe(usuario, password) {
    const p = db.profes.find(x => x.usuario === norm(usuario));
    if (!p || p.passHash !== await hash(p.salt + password)) throw err('Usuario o contraseña incorrectos.');
    setSession({ rol: 'profe', profeId: p.id, nombre: p.nombre, usuario: p.usuario, codigo: p.codigo });
    return session;
  },

  // ---------- Alumnos ----------
  async loginAlumno(codigo, alias, pin) {
    const p = db.profes.find(x => x.codigo === String(codigo || '').trim().toUpperCase());
    if (!p) throw err('No existe ese código de grupo.');
    const a = db.alumnos.find(x => x.profeId === p.id && norm(x.alias) === norm(alias));
    if (!a) throw err('Alias o PIN incorrectos.');
    if (a.bloqueadoHasta && Date.now() < a.bloqueadoHasta) throw err('Demasiados intentos. Espera unos minutos.');
    if (a.pinHash !== await hash(a.id + String(pin))) {
      a.fallos = (a.fallos || 0) + 1;
      if (a.fallos >= 5) { a.bloqueadoHasta = Date.now() + 5 * 60e3; a.fallos = 0; }
      save();
      throw err('Alias o PIN incorrectos.');
    }
    a.fallos = 0; save();
    setSession({ rol: 'alumno', alumnoId: a.id, alias: a.alias, profeId: p.id, codigo: p.codigo, color: a.color });
    return session;
  },

  // ---------- Alumnos con cuenta propia (email + contraseña) ----------
  // Se apuntan solos desde la portada. Sin código de grupo van al grupo del primer profe (en local, si no hay ninguno,
  // a un grupo «Tutupa» que se crea solo). Después juegan igual que los alumnos con PIN y su profe los ve en el panel.
  async registrarAlumno({ alias, email, password, codigo = '' }) {
    alias = String(alias || '').trim(); email = norm(email);
    if (!/^[\p{L}\p{N} ._-]{2,20}$/u.test(alias)) throw err('Tu nombre de batería: de 2 a 20 letras o números.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw err('Ese email no parece bien escrito.');
    if (!password || password.length < 6) throw err('La contraseña necesita 6 caracteres o más.');
    if (db.alumnos.some(a => a.email === email)) throw err('Ya hay una cuenta con ese email. Entra con ella.');
    let p;
    if (String(codigo).trim()) {
      p = db.profes.find(x => x.codigo === String(codigo).trim().toUpperCase());
      if (!p) throw err('No existe ese código de grupo.');
    } else {
      p = db.profes.filter(x => !x.prueba).sort((a, b) => a.creado.localeCompare(b.creado))[0] || db.profes.find(x => x.usuario === 'tutupa-online');
      if (!p) {
        const salt = uid();
        p = { id: uid(), usuario: 'tutupa-online', nombre: 'Tutupa', salt, passHash: await hash(salt + uid()), codigo: codigoGrupo(), creado: now(), prueba: true };
        db.profes.push(p);
      }
    }
    if (db.alumnos.some(a => a.profeId === p.id && norm(a.alias) === norm(alias))) throw err('Ese nombre ya lo usa alguien del grupo. Prueba con otro.');
    const n = db.alumnos.filter(a => a.profeId === p.id).length;
    const a = { id: uid(), profeId: p.id, alias, email, salt: uid(), creado: now(), color: COLORES[n % COLORES.length] };
    a.passHash = await hash(a.salt + password);
    db.alumnos.push(a); save();
    setSession({ rol: 'alumno', cuenta: true, email, alumnoId: a.id, alias: a.alias, profeId: p.id, codigo: p.codigo, color: a.color });
    return session;
  },

  // Entrar con email (alumno con cuenta) o con usuario/email de profe y contraseña
  async loginCuenta(email, password) {
    const id = norm(email);
    const a = db.alumnos.find(x => x.email && x.email === id);
    if (a) {
      if (a.bloqueadoHasta && Date.now() < a.bloqueadoHasta) throw err('Demasiados intentos. Espera unos minutos.');
      if (a.passHash !== await hash(a.salt + password)) {
        a.fallos = (a.fallos || 0) + 1;
        if (a.fallos >= 5) { a.bloqueadoHasta = Date.now() + 5 * 60e3; a.fallos = 0; }
        save(); throw err('Email o contraseña incorrectos.');
      }
      a.fallos = 0; save();
      const p = db.profes.find(x => x.id === a.profeId);
      setSession({ rol: 'alumno', cuenta: true, email: a.email, alumnoId: a.id, alias: a.alias, profeId: a.profeId, codigo: p?.codigo || '', color: a.color });
      return session;
    }
    if (db.profes.some(x => x.usuario === id && !x.prueba)) return this.loginProfe(id, password);
    throw err('Email o contraseña incorrectos.');
  },
  async recuperarClave() { throw err('En esta versión de prueba no se mandan emails. Pide ayuda a tu profe.'); },

  // «Probar ya»: entra a jugar sin cuentas. Crea en este navegador un grupo de prueba y un alumno «Invitado».
  // Solo existe en la versión local (con Supabase, cada academia tiene sus cuentas de verdad).
  async probarDemo() {
    let p = db.profes.find(x => x.usuario === 'prueba-tutupa');
    if (!p) {
      const salt = uid();
      p = { id: uid(), usuario: 'prueba-tutupa', nombre: 'Tutupa', salt, passHash: await hash(salt + uid()), codigo: codigoGrupo(), creado: now(), prueba: true };
      db.profes.push(p);
    }
    let a = db.alumnos.find(x => x.profeId === p.id && x.alias === 'Invitado');
    if (!a) {
      a = { id: uid(), profeId: p.id, alias: 'Invitado', creado: now(), color: COLORES[0], demo: true };
      a.pinHash = await hash(a.id + uid());
      db.alumnos.push(a);
    }
    save();
    setSession({ rol: 'alumno', alumnoId: a.id, alias: a.alias, profeId: p.id, codigo: p.codigo, color: a.color, invitado: true });
    return session;
  },

  async entrarComoAlumno(alumnoId) {
    const a = alumnoDelProfe(alumnoId);
    const p = db.profes.find(x => x.id === a.profeId);
    setSession({ rol: 'alumno', alumnoId: a.id, alias: a.alias, profeId: a.profeId, codigo: p.codigo, color: a.color, comoProfe: session });
    return session;
  },

  async listarAlumnos() {
    const pid = requireProfe();
    return db.alumnos.filter(a => a.profeId === pid).map(publicAlumno).sort((a, b) => a.alias.localeCompare(b.alias));
  },

  async crearAlumno({ alias, pin, demo = false }) {
    const pid = requireProfe();
    alias = String(alias || '').trim();
    if (!/^[\p{L}\p{N} ._-]{2,20}$/u.test(alias)) throw err('Alias: 2–20 caracteres (letras, números, espacio, punto o guion).');
    if (!/^\d{4}$/.test(String(pin))) throw err('El PIN son 4 cifras.');
    if (db.alumnos.some(a => a.profeId === pid && norm(a.alias) === norm(alias))) throw err('Ya tienes un alumno con ese alias.');
    const n = db.alumnos.filter(a => a.profeId === pid).length;
    const a = { id: uid(), profeId: pid, alias, creado: now(), color: COLORES[n % COLORES.length], demo };
    a.pinHash = await hash(a.id + String(pin));
    db.alumnos.push(a); save();
    return publicAlumno(a);
  },

  async cambiarPin(alumnoId, pin) {
    const a = alumnoDelProfe(alumnoId);
    if (!/^\d{4}$/.test(String(pin))) throw err('El PIN son 4 cifras.');
    a.pinHash = await hash(a.id + String(pin)); a.fallos = 0; a.bloqueadoHasta = 0; save();
  },

  async borrarAlumno(alumnoId) {
    alumnoDelProfe(alumnoId);
    db.alumnos = db.alumnos.filter(a => a.id !== alumnoId);
    db.sesiones = db.sesiones.filter(s => s.alumnoId !== alumnoId);
    db.intentos = db.intentos.filter(s => s.alumnoId !== alumnoId);
    db.opiniones = db.opiniones.filter(s => s.alumnoId !== alumnoId);
    save();
  },

  // ---------- Sesiones de práctica ----------
  async guardarSesion(s) {
    if (!session || session.rol !== 'alumno') return null; // el profe solo guarda cuando entra como alumno
    const row = {
      id: uid(), alumnoId: session.alumnoId, profeId: session.profeId, fecha: s.fecha || now(),
      juego: s.juego, bpm: s.bpm ?? null, bpmInicio: s.bpmInicio ?? null, precisionMs: s.precisionMs ?? null,
      puntuacion: s.puntuacion ?? null, minutos: Math.max(0, +(s.minutos || 0).toFixed(2)), detalles: s.detalles || {},
    };
    db.sesiones.push(row); save();
    return row;
  },

  async misSesiones() {
    if (!session || session.rol !== 'alumno') return [];
    return db.sesiones.filter(s => s.alumnoId === session.alumnoId).sort((a, b) => a.fecha.localeCompare(b.fecha));
  },

  async sesionesDeAlumno(alumnoId) {
    alumnoDelProfe(alumnoId);
    return db.sesiones.filter(s => s.alumnoId === alumnoId).sort((a, b) => a.fecha.localeCompare(b.fecha));
  },

  async sesionesDelGrupo() {
    const pid = requireProfe();
    return db.sesiones.filter(s => s.profeId === pid).sort((a, b) => a.fecha.localeCompare(b.fecha));
  },

  // ---------- Retos semanales ----------
  // juego 'pulso' (tempo, figura y compases) o 'bolo' (una canción en una dificultad).
  async crearReto({ titulo, juego = 'pulso', bpm, figura, compases, cancion = null, dificultad = null, dias = 7 }) {
    const pid = requireProfe();
    const inicio = new Date(); inicio.setHours(0, 0, 0, 0);
    const fin = new Date(inicio.getTime() + dias * 864e5);
    const bolo = juego === 'bolo';
    const r = { id: uid(), profeId: pid, titulo: String(titulo || 'Reto de la semana').slice(0, 60), juego: bolo ? 'bolo' : 'pulso', bpm: +bpm, figura: bolo ? null : figura, compases: +compases,
      cancion: bolo ? cancion : null, dificultad: bolo ? dificultad : null, inicio: inicio.toISOString(), fin: fin.toISOString(), creado: now() };
    db.retos.push(r); save();
    return r;
  },

  async listarRetos() {
    const pid = session?.profeId;
    if (!pid) return [];
    return db.retos.filter(r => r.profeId === pid).sort((a, b) => b.creado.localeCompare(a.creado));
  },

  async retoActivo() {
    const pid = session?.profeId;
    if (!pid) return null;
    const t = now();
    return db.retos.filter(r => r.profeId === pid && r.inicio <= t && r.fin > t).sort((a, b) => b.creado.localeCompare(a.creado))[0] || null;
  },

  async cerrarReto(retoId) {
    const pid = requireProfe();
    const r = db.retos.find(x => x.id === retoId && x.profeId === pid);
    if (r) { r.fin = now(); save(); }
  },

  async borrarReto(retoId) {
    const pid = requireProfe();
    db.retos = db.retos.filter(x => !(x.id === retoId && x.profeId === pid));
    db.intentos = db.intentos.filter(i => i.retoId !== retoId);
    save();
  },

  async guardarIntentoReto({ retoId, puntuacion, precisionMs }) {
    if (!session || session.rol !== 'alumno') return null;
    const r = db.retos.find(x => x.id === retoId && x.profeId === session.profeId);
    if (!r) throw err('Reto no encontrado.');
    const it = { id: uid(), retoId, alumnoId: session.alumnoId, puntuacion: Math.round(puntuacion), precisionMs: Math.round(precisionMs ?? 0), fecha: now() };
    db.intentos.push(it); save();
    return it;
  },

  // Mejor intento de cada alumno, ordenado. Solo alias: nada personal.
  async rankingReto(retoId) {
    const pid = session?.profeId;
    const r = db.retos.find(x => x.id === retoId && x.profeId === pid);
    if (!r) return [];
    const best = new Map();
    for (const i of db.intentos.filter(x => x.retoId === retoId)) {
      const b = best.get(i.alumnoId);
      if (!b || i.puntuacion > b.puntuacion || (i.puntuacion === b.puntuacion && i.precisionMs < b.precisionMs)) best.set(i.alumnoId, { ...i, intentos: (b?.intentos || 0) + 1 });
      else b.intentos++;
    }
    return [...best.values()].map(i => {
      const a = db.alumnos.find(x => x.id === i.alumnoId);
      return { alumnoId: i.alumnoId, alias: a ? a.alias : '—', color: a?.color, puntuacion: i.puntuacion, precisionMs: i.precisionMs, intentos: i.intentos, fecha: i.fecha };
    }).sort((a, b) => b.puntuacion - a.puntuacion || a.precisionMs - b.precisionMs);
  },

  // ---------- Ranking de una canción de los bolos (el mejor bolo completo de cada alumno del grupo) ----------
  async rankingCancion(cancion, dif) {
    const pid = session?.profeId;
    if (!pid) return [];
    const best = new Map();
    for (const s of db.sesiones) {
      const d = s.detalles || {};
      if (s.profeId !== pid || s.juego !== 'bolo' || d.cancion !== cancion || d.dificultad !== dif || !d.completa || (d.velocidad || 1) < 1) continue;
      const b = best.get(s.alumnoId);
      if (!b || d.puntos > b.puntos) best.set(s.alumnoId, { puntos: d.puntos, estrellas: d.estrellas, fecha: s.fecha });
    }
    return [...best.entries()].map(([id, b]) => {
      const a = db.alumnos.find(x => x.id === id);
      return { alumnoId: id, alias: a ? a.alias : '—', color: a?.color, ...b };
    }).sort((a, b) => b.puntos - a.puntos);
  },

  // ---------- Liga semanal (XP de lunes a domingo, solo alias) ----------
  async liga() {
    const pid = session?.profeId;
    if (!pid) return [];
    const desde = inicioSemana().toISOString();
    const xp = new Map();
    for (const s of db.sesiones) if (s.profeId === pid && s.fecha >= desde) xp.set(s.alumnoId, (xp.get(s.alumnoId) || 0) + xpDe(s));
    return db.alumnos.filter(a => a.profeId === pid)
      .map(a => ({ alumnoId: a.id, alias: a.alias, color: a.color, xp: xp.get(a.id) || 0 }))
      .sort((a, b) => b.xp - a.xp || a.alias.localeCompare(b.alias));
  },

  // ---------- Lecciones del profe (vídeos y preguntas propias) ----------
  // para: id de una lección de la app ('unidad/leccion') a la que se añade el vídeo; vacío = lección propia
  async listarLecciones() {
    const pid = session?.profeId;
    if (!pid) return [];
    return db.lecciones.filter(l => l.profeId === pid).sort((a, b) => a.creado.localeCompare(b.creado));
  },
  async crearLeccion({ titulo, para = '', video = '', texto = '', preguntas = [] }) {
    const pid = requireProfe();
    titulo = String(titulo || '').trim().slice(0, 60);
    if (!titulo && !para) throw err('Ponle un título a la lección.');
    if (!video && !texto && !preguntas.length) throw err('Añade un vídeo, un texto o alguna pregunta.');
    const l = { id: uid(), profeId: pid, titulo, para, video: String(video).trim(), texto: String(texto).slice(0, 2000), preguntas: preguntas.slice(0, 20), creado: now() };
    db.lecciones.push(l); save();
    return l;
  },
  async borrarLeccion(id) {
    const pid = requireProfe();
    db.lecciones = db.lecciones.filter(l => !(l.id === id && l.profeId === pid));
    save();
  },

  // ---------- Opiniones de los alumnos y su partida, para el profe ----------
  // Una opinión: la escena, si ha gustado (1), no (-1) o sin marcar (0), y lo que escriba el alumno.
  async opinar({ escena, gusto = 0, texto = '', fecha }) {
    if (!session || session.rol !== 'alumno' || session.invitado) return null;
    const o = { id: uid(), alumnoId: session.alumnoId, profeId: session.profeId, escena: String(escena || '').slice(0, 40), gusto: Math.sign(+gusto || 0), texto: String(texto || '').trim().slice(0, 600), fecha: fecha || now() };
    db.opiniones.push(o); save();
    return o;
  },
  async opinionesDelGrupo() {
    const pid = requireProfe();
    return db.opiniones.filter(o => o.profeId === pid).map(o => ({ ...o, alias: db.alumnos.find(a => a.id === o.alumnoId)?.alias || '—' })).sort((a, b) => b.fecha.localeCompare(a.fecha));
  },
  // La partida de un alumno (por dónde va en la historia). En local solo se ve si jugó en este mismo navegador.
  async estadoDeAlumno(alumnoId) {
    alumnoDelProfe(alumnoId);
    try { return JSON.parse(localStorage.getItem('tutupa.gira.' + alumnoId) || 'null'); } catch { return null; }
  },

  // ---------- Utilidades ----------
  async exportarTodo() { return JSON.parse(JSON.stringify(db)); },
  async borrarTodo() { localStorage.removeItem(KEY); db = load(); setSession(null); },

  // Inserta sesiones ya fechadas (solo para los datos de demo)
  async _insertarSesionDemo(alumnoId, s) {
    const a = alumnoDelProfe(alumnoId);
    db.sesiones.push({ id: uid(), alumnoId, profeId: a.profeId, minutos: 0, detalles: {}, ...s });
    save();
  },
  async _insertarIntentoDemo(retoId, alumnoId, puntuacion, precisionMs, fecha) {
    requireProfe();
    db.intentos.push({ id: uid(), retoId, alumnoId, puntuacion, precisionMs, fecha });
    save();
  },
};
