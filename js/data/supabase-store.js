// Almacén en Supabase (v1). Misma interfaz que local-store.js.
// Profes: Supabase Auth (email + contraseña). Alumnos: RPC con código de grupo + alias + PIN → token.
// Alumnos con cuenta propia: Supabase Auth (email + contraseña) y luego `cuenta_alumno()` les da un token igual que el del PIN.
// Requiere haber ejecutado supabase/schema.sql y rellenado js/data/config.js.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

// Enlaces de los emails de Supabase (activar la cuenta, cambiar la contraseña): llegan con #access_token=… y el cliente los lee solo.
const VUELTA = /[#&](access_token|error_description)=/.test(location.hash) ? location.hash : '';
const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true } });

const SESSION_KEY = 'tutupa.session.sb.v1';
let session = null;
try { session = JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { session = null; }
const setSession = s => { session = s; s ? localStorage.setItem(SESSION_KEY, JSON.stringify(s)) : localStorage.removeItem(SESSION_KEY); };

function err(msg) { const e = new Error(msg); e.userMessage = msg; return e; }
// El esquema se pegó en Supabase con los acentos estropeados (UTF-8 leído como Mac Roman: «aún» llega como «a√∫n»).
// Aquí se deshace: cada carácter vuelve a su byte de Mac Roman y el resultado se lee como UTF-8.
const MAC = 'ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›ﬁﬂ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ';
export function sinMojibake(m) {
  if (!/[√¬]/.test(m)) return m;
  const b = [];
  for (const c of m) { const i = MAC.indexOf(c); if (i >= 0) b.push(0x80 + i); else if (c.charCodeAt(0) < 0x80) b.push(c.charCodeAt(0)); else return m; }
  try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(b)); } catch { return m; }
}
async function q(promise) {
  const { data, error } = await promise;
  if (error) throw err(sinMojibake(error.message.replace(/^.*?: /, '')));
  return data;
}
const rpc = (fn, args) => q(sb.rpc(fn, args));
const tok = () => { if (!session || session.rol !== 'alumno' || session.invitado) throw err('Entra con tu cuenta.'); return session.token; };
// Invitado: juega sin cuenta. Todo se queda en su móvil y nada llega al servidor hasta que entra con su cuenta.
const real = () => session?.rol === 'alumno' && !session.invitado;

// Filas de la base de datos (snake_case) → objetos de la app (camelCase)
const ses = r => ({ id: r.id, alumnoId: r.alumno_id, profeId: r.profe_id, fecha: r.fecha, juego: r.juego, bpm: r.bpm, bpmInicio: r.bpm_inicio, precisionMs: r.precision_ms, puntuacion: r.puntuacion, minutos: +r.minutos, detalles: r.detalles });
const reto = r => r && ({ id: r.id, profeId: r.profe_id, titulo: r.titulo, juego: r.juego, bpm: r.bpm, figura: r.figura, compases: r.compases, cancion: r.cancion, dificultad: r.dificultad, inicio: r.inicio, fin: r.fin, creado: r.creado });
const rank = r => ({ alumnoId: r.alumno_id, alias: r.alias, color: r.color, puntuacion: r.puntuacion, precisionMs: r.precision_ms, intentos: Number(r.intentos), fecha: r.fecha });
const leccion = r => ({ id: r.id, profeId: r.profe_id, titulo: r.titulo, para: r.para, video: r.video, texto: r.texto, preguntas: r.preguntas || [], creado: r.creado });
const alumno = r => ({ id: r.id, alias: r.alias, profeId: r.profe_id, creado: r.creado, color: r.color, demo: r.demo });

const MSG_AUTH = m => /already registered|already exists/i.test(m) ? 'Ya hay una cuenta con ese email. Entra con ella.'
  : /not confirmed/i.test(m) ? 'Aún no has activado la cuenta: abre el email que te mandamos.'
  : /invalid login|invalid credentials/i.test(m) ? 'Email o contraseña incorrectos.'
  : /password.*(at least|short)/i.test(m) ? 'La contraseña necesita 6 caracteres o más.'
  : /not.?authorized/i.test(m) ? 'Ahora mismo no podemos mandar emails a esa dirección. Avisa a tu profe.'
  : /rate limit|too many/i.test(m) ? 'Demasiados intentos. Espera unos minutos.'
  : /valid email|invalid email/i.test(m) ? 'Ese email no parece bien escrito.' : m;
const urlApp = () => location.origin + location.pathname;

// Ya dentro de Supabase Auth: ¿profe o alumno con cuenta? El alumno recibe su ficha y un token (se crea la primera vez).
async function trasEntrar(extra = {}) {
  const p = await q(sb.from('profes').select('id').maybeSingle());
  if (p) { setSession(await perfilProfe()); return session; }
  const r = await rpc('cuenta_alumno', { p_alias: extra.alias || null, p_codigo: extra.codigo || null });
  const { data: { user } } = await sb.auth.getUser();
  setSession({ rol: 'alumno', cuenta: true, email: user?.email, token: r.token, desde: Date.now(), alumnoId: r.alumno_id, alias: r.alias, profeId: r.profe_id, codigo: r.codigo, color: r.color });
  return session;
}

async function perfilProfe() {
  const p = await q(sb.from('profes').select('*').maybeSingle());
  const { data: { user } } = await sb.auth.getUser();
  return { rol: 'profe', profeId: p.id, nombre: p.nombre, usuario: user?.email, codigo: p.codigo };
}

export const supabaseStore = {
  nombre: 'supabase',
  async init() {
    const { data } = await sb.auth.getSession();
    const auth = data.session;
    if (VUELTA) {
      // Vuelve de un email: activar la cuenta → entra; cambiar la contraseña → pantalla para ponerla
      if (/type=recovery/.test(VUELTA) && auth) { this.recuperando = true; history.replaceState(null, '', urlApp() + '#/nueva-clave'); return; }
      if (/error_description=/.test(VUELTA)) this.avisoVuelta = 'El enlace ha caducado o ya se usó. Entra o pide otro.';
      history.replaceState(null, '', urlApp() + '#/');
    }
    if (session?.rol === 'profe' && !auth) setSession(null);
    if ((!session || session.invitado) && auth) { try { await trasEntrar(); } catch (e) { console.warn('Cuenta sin entrar', e); } }
    // El token del alumno con cuenta dura 90 días; mientras su cuenta siga abierta se renueva solo cada mes
    if (session?.cuenta && auth && Date.now() - (session.desde || 0) > 30 * 864e5) { try { await trasEntrar(); } catch { /* sigue el de antes */ } }
  },
  sesionActual() { return session; },
  async logout() {
    if (session?.invitado) { setSession(null); return null; }
    if (session?.rol === 'alumno') {
      try { await rpc('alumno_logout', { p_token: session.token }); } catch { /* token ya caducado */ }
      if (session.comoProfe) { setSession(session.comoProfe); return session; }
      if (session.cuenta) await sb.auth.signOut();
    } else await sb.auth.signOut();
    setSession(null); return null;
  },

  async hayProfes() { return true; },
  // «¡A tocar!» sin cuenta: una sesión de invitado que solo existe en este navegador
  async probarDemo() { setSession({ rol: 'alumno', invitado: true, alumnoId: 'invitado', alias: 'Invitado', profeId: null, codigo: '', color: '#22c55e' }); return session; },
  async grupos() { return []; },

  // En Supabase el "usuario" del profe es su email
  async registrarProfe({ usuario, nombre, password }) {
    await q(sb.auth.signUp({ email: usuario.trim(), password }));
    const { data } = await sb.auth.getSession();
    if (!data.session) throw err('Revisa tu email para confirmar la cuenta y luego entra.');
    await rpc('crear_perfil_profe', { p_nombre: nombre || usuario });
    setSession(await perfilProfe()); return session;
  },
  async loginProfe(usuario, password) {
    const { error } = await sb.auth.signInWithPassword({ email: usuario.trim(), password });
    if (error) throw err('Email o contraseña incorrectos.');
    const p = await q(sb.from('profes').select('id').maybeSingle());
    if (!p) {
      try { await rpc('crear_perfil_profe', { p_nombre: usuario.split('@')[0] }); }
      catch (e) { await sb.auth.signOut(); throw /alumno/i.test(e.message) ? err('Esta cuenta es de alumno: entra arriba, con «Entrar».') : e; }
    }
    setSession(await perfilProfe()); return session;
  },

  // ---------- Alumnos con cuenta propia ----------
  async registrarAlumno({ alias, email, password, codigo = '' }) {
    alias = String(alias || '').trim(); email = String(email || '').trim().toLowerCase(); codigo = String(codigo || '').trim().toUpperCase();
    if (!/^[\p{L}\p{N} ._-]{2,20}$/u.test(alias)) throw err('Tu nombre de batería: de 2 a 20 letras o números.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw err('Ese email no parece bien escrito.');
    if (!password || password.length < 6) throw err('La contraseña necesita 6 caracteres o más.');
    if (!await rpc('alias_libre', { p_alias: alias, p_codigo: codigo || null })) throw err('Ese nombre ya lo usa alguien del grupo. Prueba con otro.');
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { alias, codigo }, emailRedirectTo: urlApp() } });
    if (error) {
      // Ya existe ese acceso: puede ser un intento anterior que se quedó a medias (sin ficha de alumno). Con la misma contraseña, se completa.
      if (/already registered|already exists/i.test(error.message)) {
        const { error: e2 } = await sb.auth.signInWithPassword({ email, password });
        if (e2) throw err(MSG_AUTH(error.message));
        try { return await trasEntrar({ alias, codigo }); } catch (e) { await sb.auth.signOut(); throw e; }
      }
      throw err(MSG_AUTH(error.message));
    }
    if (!data.session) { const e = err('Te hemos mandado un email. Ábrelo para activar tu cuenta y vuelves aquí ya dentro.'); e.confirmar = true; throw e; }
    try { return await trasEntrar({ alias, codigo }); } catch (e) { await sb.auth.signOut(); throw e; }
  },
  async loginCuenta(email, password) {
    const { error } = await sb.auth.signInWithPassword({ email: String(email || '').trim(), password });
    if (error) throw err(MSG_AUTH(error.message));
    try { return await trasEntrar(); } catch (e) { await sb.auth.signOut(); throw e; }
  },
  async recuperarClave(email) {
    email = String(email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw err('Escribe el email de tu cuenta.');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: urlApp() });
    if (error) throw err(MSG_AUTH(error.message));
  },
  async nuevaClave(password) {
    if (!password || password.length < 6) throw err('La contraseña necesita 6 caracteres o más.');
    const { error } = await sb.auth.updateUser({ password });
    if (error) throw err(MSG_AUTH(error.message));
    this.recuperando = false;
    return trasEntrar();
  },

  async loginAlumno(codigo, alias, pin) {
    const r = await rpc('alumno_login', { p_codigo: codigo, p_alias: alias, p_pin: String(pin) });
    if (r.error) throw err(r.error);
    setSession({ rol: 'alumno', token: r.token, alumnoId: r.alumno_id, alias: r.alias, profeId: r.profe_id, codigo: r.codigo, color: r.color });
    return session;
  },
  async entrarComoAlumno(alumnoId) {
    const t = await rpc('profe_token_alumno', { p_alumno: alumnoId });
    const a = await q(sb.from('alumnos').select('id, alias, color, profe_id').eq('id', alumnoId).single());
    setSession({ rol: 'alumno', token: t, alumnoId: a.id, alias: a.alias, profeId: a.profe_id, codigo: session.codigo, color: a.color, comoProfe: session });
    return session;
  },

  async listarAlumnos() {
    return (await q(sb.from('alumnos').select('id, alias, profe_id, creado, color, demo').order('alias'))).map(alumno);
  },
  async crearAlumno({ alias, pin, demo = false }) {
    const id = await rpc('crear_alumno', { p_alias: alias, p_pin: String(pin), p_demo: demo });
    return alumno(await q(sb.from('alumnos').select('id, alias, profe_id, creado, color, demo').eq('id', id).single()));
  },
  async cambiarPin(alumnoId, pin) { await rpc('cambiar_pin_alumno', { p_alumno: alumnoId, p_pin: String(pin) }); },
  async borrarAlumno(alumnoId) { await q(sb.from('alumnos').delete().eq('id', alumnoId)); },

  async guardarSesion(s) {
    if (!real()) return null;
    const id = await rpc('alumno_guardar_sesion', {
      p_token: tok(), p_juego: s.juego, p_bpm: s.bpm ?? null, p_bpm_inicio: s.bpmInicio ?? null,
      p_precision_ms: s.precisionMs ?? null, p_puntuacion: s.puntuacion ?? null, p_minutos: +(s.minutos || 0).toFixed(2), p_detalles: s.detalles || {},
    });
    return { id, ...s };
  },
  // Gira del alumno (JSON). Local no lo necesita: ya vive en localStorage.
  async cargarEstadoJuego() { return real() ? await rpc('alumno_estado_juego', { p_token: tok() }) : null; },
  async guardarEstadoJuego(e) { if (real()) await rpc('alumno_guardar_estado_juego', { p_token: tok(), p_estado: e }); },
  async misSesiones() { return real() ? (await rpc('alumno_mis_sesiones', { p_token: tok() })).map(ses) : []; },
  async sesionesDeAlumno(alumnoId) { return (await q(sb.from('sesiones').select('*').eq('alumno_id', alumnoId).order('fecha'))).map(ses); },
  async sesionesDelGrupo() { return (await q(sb.from('sesiones').select('*').order('fecha'))).map(ses); },

  async crearReto({ titulo, juego = 'pulso', bpm, figura, compases, cancion = null, dificultad = null, dias = 7 }) {
    const inicio = new Date(); inicio.setHours(0, 0, 0, 0);
    const fin = new Date(inicio.getTime() + dias * 864e5);
    const bolo = juego === 'bolo';
    return reto(await q(sb.from('retos').insert({ profe_id: session.profeId, titulo, juego: bolo ? 'bolo' : 'pulso', bpm, figura: bolo ? null : figura, compases,
      cancion: bolo ? cancion : null, dificultad: bolo ? dificultad : null, inicio: inicio.toISOString(), fin: fin.toISOString() }).select().single()));
  },
  async listarRetos() {
    if (session?.invitado) return [];
    if (session?.rol !== 'profe') { const r = await this.retoActivo(); return r ? [r] : []; }
    return (await q(sb.from('retos').select('*').order('creado', { ascending: false }))).map(reto);
  },
  async retoActivo() {
    if (session?.invitado) return null;
    if (session?.rol === 'alumno') return reto((await rpc('alumno_reto_activo', { p_token: tok() }))[0]) || null;
    const now = new Date().toISOString();
    return reto((await q(sb.from('retos').select('*').lte('inicio', now).gt('fin', now).order('creado', { ascending: false }).limit(1)))[0]) || null;
  },
  async cerrarReto(id) { await q(sb.from('retos').update({ fin: new Date().toISOString() }).eq('id', id)); },
  async borrarReto(id) { await q(sb.from('retos').delete().eq('id', id)); },
  async guardarIntentoReto({ retoId, puntuacion, precisionMs }) {
    if (!real()) return null;
    return rpc('alumno_guardar_intento', { p_token: tok(), p_reto: retoId, p_puntuacion: Math.round(puntuacion), p_precision_ms: Math.round(precisionMs ?? 999) });
  },
  async rankingReto(retoId) {
    if (session?.invitado) return [];
    const rows = session?.rol === 'alumno'
      ? await rpc('alumno_ranking', { p_token: tok(), p_reto: retoId })
      : await rpc('ranking_reto', { p_reto: retoId });
    return rows.map(rank);
  },

  async liga() {
    if (session?.invitado) return [];
    const rows = session?.rol === 'alumno' ? await rpc('alumno_liga', { p_token: tok() }) : await rpc('liga_semanal');
    return rows.map(r => ({ alumnoId: r.alumno_id, alias: r.alias, color: r.color, xp: Number(r.xp) }));
  },

  async rankingCancion(cancion, dif) {
    if (!session || session.invitado) return [];
    const rows = session.rol === 'alumno'
      ? await rpc('alumno_ranking_cancion', { p_token: tok(), p_cancion: cancion, p_dif: dif })
      : await rpc('ranking_cancion', { p_cancion: cancion, p_dif: dif });
    return rows.map(r => ({ alumnoId: r.alumno_id, alias: r.alias, color: r.color, puntos: Number(r.puntos), estrellas: r.estrellas, fecha: r.fecha }));
  },

  async listarLecciones() {
    if (!session || session.invitado) return [];
    const rows = session.rol === 'alumno' ? await rpc('alumno_lecciones', { p_token: tok() }) : await q(sb.from('lecciones').select('*').order('creado'));
    return rows.map(leccion);
  },
  async crearLeccion({ titulo = '', para = '', video = '', texto = '', preguntas = [] }) {
    return leccion(await q(sb.from('lecciones').insert({ profe_id: session.profeId, titulo: titulo.trim(), para, video: video.trim(), texto, preguntas }).select().single()));
  },
  async borrarLeccion(id) { await q(sb.from('lecciones').delete().eq('id', id)); },

  // Opiniones de los alumnos y su partida, para el profe
  async opinar({ escena, gusto = 0, texto = '', fecha }) {
    if (!real()) return null;
    return rpc('alumno_opinar', { p_token: tok(), p_escena: String(escena || '').slice(0, 40), p_gusto: Math.sign(+gusto || 0), p_texto: String(texto || '').trim().slice(0, 600), p_fecha: fecha || new Date().toISOString() });
  },
  async opinionesDelGrupo() {
    const [ops, als] = await Promise.all([q(sb.from('opiniones').select('*').order('fecha', { ascending: false }).limit(500)), q(sb.from('alumnos').select('id, alias'))]);
    const alias = new Map(als.map(a => [a.id, a.alias]));
    return ops.map(o => ({ id: o.id, alumnoId: o.alumno_id, alias: alias.get(o.alumno_id) || '—', escena: o.escena, gusto: o.gusto, texto: o.texto, fecha: o.fecha }));
  },
  async estadoDeAlumno(alumnoId) {
    const r = await q(sb.from('alumnos').select('juego').eq('id', alumnoId).maybeSingle());
    return r?.juego && Object.keys(r.juego).length ? r.juego : null;
  },

  async exportarTodo() { return { sesiones: await this.sesionesDelGrupo(), alumnos: await this.listarAlumnos(), retos: await this.listarRetos() }; },
  async borrarTodo() { throw err('En Supabase no se borra todo desde la app. Hazlo desde el panel de Supabase.'); },
  async _insertarSesionDemo() { throw err('Los datos de demo solo existen en la versión local.'); },
  async _insertarIntentoDemo() { throw err('Los datos de demo solo existen en la versión local.'); },
};
