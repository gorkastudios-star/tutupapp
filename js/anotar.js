// ANOTAR: un botón flotante en las pantallas de la app para que el alumno deje una nota sobre lo que ve
// (algo que no se entiende, un fallo, una idea). La nota se guarda con la pantalla donde estaba y le llega a su profe
// en el panel, igual que las opiniones de las escenas. En las escenas de la historia sale pequeño abajo a la
// derecha (encima del «sigue»; arriba tapaba «Saltar») (es donde más tiempo pasan); en los bolos y ejercicios no sale, para no tapar el marcador.
import { h, toast } from './ui.js';
import { opinar } from './game/estado.js';
import { TITULOS } from './content/cine.js';

const ID = 'anotar-btn';
const NOMBRES = {
  '/': 'Escenario', '/escenario': 'Escenario (antiguo)', '/gira': 'Gira', '/bolos': 'Bolos', '/practicar': 'Practicar',
  '/yo': 'Mi perfil', '/progreso': 'Progreso', '/pro': 'Pro', '/liga': 'Liga', '/camerino': 'Camerino', '/aprende': 'Aprende',
};
// Nombre legible de la pantalla que se guarda con la nota (lo usa también el panel del profe)
export const nombrePantalla = path => NOMBRES[path] || (path.startsWith('/cine/') && TITULOS[path.slice(6)] ? 'Escena «' + TITULOS[path.slice(6)] + '»' : null) || ('Pantalla ' + path.replace(/^\//, '').replace(/[/_]/g, ' · '));

function cerrar() { document.getElementById('anotar-hoja')?.remove(); }

function abrir(path, app) {
  cerrar();
  let gusto = 0;
  const txt = h('textarea', { class: 'anotar-txt', rows: 4, maxlength: 600, placeholder: '¿Qué has visto? ¿Algo que no se entiende, algo que falla, algo que cambiarías?' });
  const pulgar = (v, cara, nombre) => h('button', { type: 'button', class: 'anotar-pulgar', 'aria-label': nombre, 'aria-pressed': 'false',
    onclick: e => { gusto = gusto === v ? 0 : v; e.currentTarget.parentNode.querySelectorAll('.anotar-pulgar').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v == gusto))); } }, cara);
  const si = pulgar(1, '👍', 'Me gusta esta pantalla'), no = pulgar(-1, '👎', 'No me gusta esta pantalla');
  si.dataset.v = '1'; no.dataset.v = '-1';
  const msg = h('p', { class: 'anotar-msg', role: 'status' });
  const enviar = h('button', { type: 'button', class: 'btn primary block big' }, 'Enviar nota');
  enviar.addEventListener('click', async () => {
    if (!gusto && !txt.value.trim()) { msg.textContent = 'Escribe algo o pulsa 👍 o 👎.'; return; }
    enviar.disabled = true; enviar.textContent = 'Enviando…';
    const s = app.session;
    const r = await opinar({ escena: 'app:' + path, gusto, texto: txt.value });
    cerrar();
    toast(r === 'enviada' ? '¡Anotado! Tu profe lo verá.' : (s?.invitado ? 'Guardado en este móvil. Entra con tu cuenta y le llegará a tu profe.' : 'Guardado. Se envía en cuanto haya conexión.'));
  });
  const hoja = h('div', { id: 'anotar-hoja', class: 'anotar-fondo', onclick: e => { if (e.target.classList.contains('anotar-fondo')) cerrar(); },
    // Que escribir aquí no toque la batería ni pase la escena (las escenas escuchan el teclado en window)
    onkeydown: e => e.stopPropagation(), onkeyup: e => e.stopPropagation(), onpointerdown: e => e.stopPropagation() },
    h('div', { class: 'anotar-hoja', role: 'dialog', 'aria-label': 'Anotar', onkeydown: e => { if (e.key === 'Escape') cerrar(); } },
      h('div', { class: 'anotar-cab' }, h('b', {}, 'Anotar · ' + nombrePantalla(path)), h('button', { type: 'button', class: 'anotar-x', 'aria-label': 'Cerrar', onclick: cerrar }, '✕')),
      h('div', { class: 'anotar-pulgares' }, si, no),
      txt, msg, enviar,
      h('p', { class: 'anotar-ayuda' }, app.session?.invitado ? 'Como estás sin cuenta, se queda en este móvil hasta que entres con la tuya.' : 'Solo lo ve tu profe.')));
  document.body.append(hoja);
  setTimeout(() => txt.focus(), 60);
}

// Se llama en cada cambio de pantalla. Muestra el botón solo a los alumnos y solo en pantallas que no son juego.
export function montarAnotar(path, s, esJuego, app) {
  document.getElementById(ID)?.remove(); cerrar();
  const enEscena = path.startsWith('/cine/');
  if (!s || s.rol !== 'alumno' || (esJuego && !enEscena) || path === '/login' || path === '/entrar' || path === '/crear-cuenta' || path === '/nueva-clave') return;
  const b = h('button', { id: ID, type: 'button', class: 'anotar-btn' + (enEscena ? ' en-escena' : ''), 'aria-label': 'Anotar algo para tu profe', title: 'Anotar algo para tu profe',
    onpointerdown: e => e.stopPropagation(), onkeydown: e => e.stopPropagation(),
    onclick: e => { e.stopPropagation(); abrir(path, app); } }, '✏️', h('span', {}, 'Anotar'));
  document.body.append(b);
}
