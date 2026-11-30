// Tutupapp — arranque, rutas (#/...) y estructura común (cabecera y barra inferior).
import { api } from './data/store.js';
import { h, icon, toast } from './ui.js';
import { keepAwake } from './audio/engine.js';
import { estado, alGuardar, sincronizar } from './game/estado.js';
import { avatarSVG } from './game/avatar.js';
import { franjaMision, hojaResultado, tutus } from './game/mision-ui.js';
import { iniciarJuice, entrar } from './juice.js';
import { montarAnotar } from './anotar.js';

const routes = [
  { re: /^\/login$/, view: () => import('./views/login.js'), public: true },
  { re: /^\/entrar$/, view: () => import('./views/login.js'), public: true, params: { modo: 'entrar' } },
  { re: /^\/crear-cuenta$/, view: () => import('./views/login.js'), public: true, params: { modo: 'crear' } },
  { re: /^\/nueva-clave$/, view: () => import('./views/login.js'), public: true, libre: true, params: { nuevaClave: true } }, // vuelta del email de la contraseña
  { re: /^\/$/, view: () => import('./views/escenario.js') },
  { re: /^\/escenario$/, view: () => import('./views/escenario.js'), rol: 'alumno', params: { viejo: true } }, // la pantalla de inicio antigua
  { re: /^\/gira$/, view: () => import('./views/gira.js'), rol: 'alumno' },
  { re: /^\/practicar$/, view: () => import('./views/home.js'), rol: 'alumno' },
  { re: /^\/sala\/([^/]+)$/, view: () => import('./views/sala.js'), rol: 'alumno', keys: ['id'] },
  { re: /^\/escena\/([^/]+)$/, view: () => import('./views/escena.js'), rol: 'alumno', game: true, keys: ['id'] },
  { re: /^\/cine\/([^/]+)$/, view: () => import('./views/cine.js'), rol: 'alumno', game: true, keys: ['id'] },
  { re: /^\/camerino$/, view: () => import('./views/camerino.js'), rol: 'alumno' },
  { re: /^\/camerino\/([^/]+)$/, view: () => import('./views/camerino.js'), rol: 'alumno', game: true, keys: ['next'] },
  { re: /^\/yo$/, view: () => import('./views/yo.js'), rol: 'alumno' },
  { re: /^\/pro$/, view: () => import('./views/pro.js'), rol: 'alumno' },
  { re: /^\/progreso$/, view: () => import('./views/progreso.js'), rol: 'alumno' },
  { re: /^\/speed$/, view: () => import('./views/speed.js'), game: true },
  { re: /^\/pulso$/, view: () => import('./views/pulso.js'), game: true },
  { re: /^\/reto$/, view: () => import('./views/pulso.js'), game: true, params: { reto: true } },
  { re: /^\/groove$/, view: () => import('./views/groove.js'), game: true },
  { re: /^\/lectura$/, view: () => import('./views/lectura.js'), game: true },
  { re: /^\/eco$/, view: () => import('./views/lectura.js'), game: true, params: { eco: true } },
  { re: /^\/oido$/, view: () => import('./views/oido.js'), game: true },
  { re: /^\/tempo$/, view: () => import('./views/tempo.js'), game: true },
  { re: /^\/rudimentos$/, view: () => import('./views/rudimentos.js'), game: true },
  { re: /^\/coordinacion$/, view: () => import('./views/coordinacion.js'), game: true },
  { re: /^\/memoria$/, view: () => import('./views/memoria.js'), game: true },
  { re: /^\/cascada$/, view: () => import('./views/cascada.js'), game: true },
  { re: /^\/bolos$/, view: () => import('./views/bolos.js') },
  { re: /^\/bolo\/([^/]+)$/, view: () => import('./views/bolo.js'), game: true, keys: ['id'] },
  { re: /^\/clase\/([^/]+)$/, view: () => import('./views/clase.js'), rol: 'alumno', game: true, keys: ['id'] },
  { re: /^\/aprende$/, view: () => import('./views/aprende.js') },
  { re: /^\/leccion\/([^/]+)\/([^/]+)$/, view: () => import('./views/leccion.js'), game: true, keys: ['u', 'l'] },
  { re: /^\/liga$/, view: () => import('./views/liga.js') },
  { re: /^\/profe\/contenido$/, view: () => import('./views/contenido.js'), rol: 'profe' },
  { re: /^\/calibrar$/, view: () => import('./views/calibrar.js') },
  { re: /^\/profe$/, view: () => import('./views/profe.js'), rol: 'profe' },
  { re: /^\/profe\/alumno\/([^/]+)$/, view: () => import('./views/alumno-detalle.js'), rol: 'profe', keys: ['id'] },
  { re: /^\/profe\/retos$/, view: () => import('./views/retos.js'), rol: 'profe' },
  { re: /^\/profe\/grupo$/, view: () => import('./views/grupo.js'), rol: 'profe' },
];

// En el visor de artefactos de claude.ai, cambiar el #/ruta recarga la página entera.
// Ahí las rutas van en memoria y los enlaces #/... se capturan al hacer clic.
const EN_MEMORIA = /\.claudeusercontent\.com$/.test(location.hostname);
let rutaMem = '/';
const rutaActual = () => EN_MEMORIA ? rutaMem : (location.hash.replace(/^#/, '') || '/');
if (EN_MEMORIA) document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#/"]');
  if (!a) return;
  e.preventDefault();
  app.go(a.getAttribute('href').slice(1));
}, true);

const root = document.getElementById('app');
let cleanup = null;

export const app = {
  get session() { return api.sesionActual(); },
  go(path) {
    if (EN_MEMORIA) { rutaMem = path; render(); return; }
    if (location.hash === '#' + path) render(); else location.hash = path;
  },
  rerender: () => render(),

  // Cabecera común: marca Tutupapp; al alumno le enseña sus Tutus y su avatar (que lleva a «Yo»)
  header({ title, back, right } = {}) {
    const s = api.sesionActual();
    const e = s?.rol === 'alumno' ? estado() : null;
    return h('header', { class: 'topbar' },
      h('div', { class: 'row', style: { gap: '8px', minWidth: 0 } },
        back ? h('button', { class: 'btn ghost iconbtn', onclick: () => app.go(back), 'aria-label': 'Volver' }, icon('back')) : null,
        h('a', { class: 'brand', href: '#/' },
          h('span', { class: 'logo' }, 'T'),
          h('span', { class: 'col', style: { gap: '0', minWidth: 0 } }, h('b', {}, title || 'tutupapp'), h('small', {}, s?.rol === 'profe' ? 'panel de profe' : 'nikal · galdakao')))),
      right || (s ? h('div', { class: 'row', style: { gap: '6px' } },
        e ? tutus(e.monedas) : null,
        e ? h('a', { class: 'hdr-av', href: '#/yo', 'aria-label': 'Yo', html: avatarSVG(e.avatar, { size: 34, fondo: '#4338ca' }) }) : null,
        !e || s.comoProfe ? h('button', { class: 'btn ghost iconbtn', 'aria-label': 'Salir', title: s.comoProfe ? 'Volver al panel de profe' : 'Salir', onclick: async () => { const r = await api.logout(); app.go(r ? '/profe' : '/login'); } }, icon('logout')) : null) : null));
  },

  tabbar() {
    const s = api.sesionActual();
    if (!s) return null;
    const cur = rutaActual();
    if (s.rol !== 'profe') return null; // el alumno no tiene barra de app: todo pasa por el garaje (la historia)
    const items = s.rol === 'profe'
      ? [['/profe', 'users', 'Alumnos'], ['/profe/contenido', 'video', 'Contenido'], ['/profe/retos', 'trophy', 'Retos'], ['/liga', 'league', 'Liga'], ['/profe/grupo', 'sliders', 'Grupo']]
      : [['/', 'home', 'Escenario'], ['/gira', 'map', 'Gira'], ['/bolos', 'zap', 'Bolos'], ['/practicar', 'drum', 'Entrena'], ['/yo', 'user', 'Yo']];
    return h('div', { class: 'tabbar' }, h('nav', {},
      h('a', { class: 'rail-logo', href: '#/', 'aria-label': 'Tutupapp' }, 'T'),
      items.map(([p, ic, l]) => h('a', { href: '#' + p, class: cur === p ? 'on' : '' }, icon(ic), h('span', {}, l)))));
  },
};

async function render() {
  const path = rutaActual();
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  keepAwake(false);
  const s = api.sesionActual();
  let r = routes.find(x => x.re.test(path));
  if (!r) { app.go('/'); return; }
  if (!r.public && !s) { app.go('/login'); return; }
  if (r.public && s && !r.libre) { app.go(s.rol === 'profe' ? '/profe' : '/'); return; }
  if (r.rol && s.rol !== r.rol) { app.go(s.rol === 'profe' ? '/profe' : '/'); return; }
  if (path === '/' && s.rol === 'profe') { app.go('/profe'); return; }
  if (s?.rol === 'alumno') await sincronizar();
  const m = path.match(r.re);
  const params = { ...(r.params || {}) };
  (r.keys || []).forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });

  root.innerHTML = '';
  document.querySelector('.sheet-res')?.remove();
  window.scrollTo(0, 0);
  try {
    const mod = await r.view();
    const res = await mod.render(root, params, app);
    cleanup = typeof res === 'function' ? res : null;
    if (!r.game && !r.public) { const tb = app.tabbar(); if (tb) root.append(tb); }
    root.classList.toggle('con-barra', !r.game && !r.public && !!s);
    montarAnotar(path, s, !!r.game, app);
    entrar(root);
    // Si es una canción de la gira, franja con el objetivo encima del juego
    const mis = s?.rol === 'alumno' ? estado().mision : null;
    if (r.game && mis && mis.ruta === path) { const hd = root.querySelector('.wrap > .topbar'); if (hd) hd.after(franjaMision(mis, app)); }
  } catch (e) {
    console.error(e);
    root.append(h('div', { class: 'wrap' }, app.header(), h('div', { class: 'panel warn' }, 'Algo ha fallado: ' + (e.userMessage || e.message))));
  }
}

window.addEventListener('hashchange', render);
iniciarJuice({ enJuego: () => { const p = rutaActual(); return !!routes.find(x => x.re.test(p))?.game; } });
window.addEventListener('unhandledrejection', e => { if (e.reason?.userMessage) { toast(e.reason.userMessage); e.preventDefault(); } });
await api.init();

// Cada partida guardada pasa por la gira: Tutus, y si era la canción de un concierto, sus estrellas
const guardarOriginal = api.guardarSesion.bind(api);
api.guardarSesion = async (ses) => {
  const row = await guardarOriginal(ses);
  // La hoja de resultado de la gira (Ritmópolis) no se abre dentro de la historia: ahí el veredicto lo da la escena (Gorka, 9/11)
  try { const r = alGuardar(row); if (r && !location.hash.startsWith('#/cine/')) setTimeout(() => hojaResultado(r, app), 900); } catch (e) { console.error(e); }
  return row;
};
render();
