// CINE — la historia como una película corta, en primera persona desde tu batería (guiones en content/cine.js).
// El local es un «mundo» 16:9 con la banda dentro; la cámara se mueve y hace zoom hacia quien habla
// (en el móvil se ve un trozo y la cámara viaja; en el ordenador cabe casi todo). Tu batería está delante, en primer plano:
// se puede tocar en cualquier momento y a veces el guion te pide una pieza concreta.
import { h, icon } from '../ui.js';
import { api } from '../data/store.js';
import { CINE, GENTE, FRASES, SECUENCIA, TITULOS, TALLER_MENU, MEMORIAS, grupoDe } from '../content/cine.js';
import { texto } from '../game/mision-ui.js';
import { estado, cambiar, empezarCancion, salaActual } from '../game/estado.js';
import { LOOKS, cuerpoAvatar } from '../game/avatar.js';
import { unlock, getCtx, out, hacia, keepAwake, playCrash, playTom, playKick, playSnare, playHat, playClick, playDing, oidoAhora } from '../audio/engine.js';
import { tiempoDe } from '../audio/mic.js';
import { crearBanda } from '../audio/banda.js';
import { midiDisponible, escucharMidi } from '../audio/midi.js';
import { cancion as cancionDe } from '../content/canciones.js';
import { mezcla, crearModulo, cajaOpinion, bip, chispas, sello, polvo, factorDificultad } from './cine-fx.js';
import { pentagrama } from '../audio/pentagrama.js';
import { ajustarTiempo } from '../game/ajuste-tiempo.js';
import { REELS } from './reels.js';
import { cargarVoz, vozLista, hablar, hablarEn, callar, callarCuenta, nivel } from './cine-voz.js';

const ASPECTO = 1376 / 768;
// Zonas de la batería (en % de la imagen kit.webp, 1395×707: el ride tiene la punta redibujada): x, y del centro y radio en % del ancho
const PIEZAS = {
  hh: { x: 11.6, y: 44, r: 9.7, nombre: 'Charles' },
  cr: { x: 24.2, y: 9, r: 9.7, nombre: 'Crash' },
  sd: { x: 33.8, y: 70, r: 10.6, nombre: 'Caja' },
  bd: { x: 53.2, y: 70, r: 6.8, nombre: 'Bombo' },
  t1: { x: 40.6, y: 33, r: 6.8, nombre: 'Tom' },
  t2: { x: 63.8, y: 33, r: 6.8, nombre: 'Tom' },
  ft: { x: 80.3, y: 76, r: 9.7, nombre: 'Tom base' },
  rd: { x: 84.1, y: 13, r: 9.7, nombre: 'Ride' },
};
PIEZAS.mesa = { nombre: 'La mesa' }; // solo nombre: la zona se crea aparte en las escenas sin batería
// Cada pieza con su sonido real (samples) y el volumen del mezclador
const SONIDO = {
  mesa: (t, v) => playTom(t, v * 0.5, true), // tamborilear en la mesa del bar
  vaso: (t, v) => playHat(t, 2, v * 0.5), // el vaso: hace de charles (tsss)
  hh: (t, v) => playHat(t, 1, v), sd: (t, v) => playSnare(t, 1, v), bd: (t, v) => playKick(t, 1, v),
  cr: (t, v) => playCrash(t, 0.55 * v), t1: (t, v) => playTom(t, v), t2: (t, v) => playTom(t, v * 0.9),
  ft: (t, v) => playTom(t, v, true), rd: (t, v) => playCrash(t, 0.3 * v),
};
const BIEN = ['¡ESO!', '¡TOMA!', '¡BIEN!', '¡SÍ!'];
const TECLAS = { f: 'sd', d: 'sd', ' ': 'bd', b: 'bd', j: 'hh', k: 'hh', a: 'cr', l: 't1', 'ñ': 't2', ';': 't2', o: 't2', g: 'ft', h: 'rd' }; // (antes no había tecla para el segundo tom, el goliat ni el ride)
// `?auto` en la URL (como en los bolos): la escena se juega sola para probarla (toca cada nota, elige la opción por defecto,
// lee rápido y en el aguante deja de tocar al sexto compás para que corte). Solo para pruebas; no guarda nada distinto.
const AUTO = /[?&]auto(=|&|$)/.test(location.search);
let autoOtra = /[?&]auto=otra/.test(location.search); // `?auto=otra`: la primera vez que salga «¿Otra?», repite la toma (para probar ese camino)
// En auto, los tiempos van con el reloj de audio (una pestaña oculta ni pinta ni deja correr los temporizadores)
const autoTareas = [];
const programarT = (fn, ms) => { if (!AUTO) return setTimeout(fn, ms); const id = { fn, t: getCtx().currentTime + ms / 1000 }; autoTareas.push(id); return id; };
const cancelarT = id => { if (id && typeof id === 'object') { const i = autoTareas.indexOf(id); if (i >= 0) autoTareas.splice(i, 1); } else clearTimeout(id); };

export async function render(root, { id }, app) {
  const E = CINE[id];
  if (!E) { app.go('/'); return; }
  // Los temporizadores de la escena no hacen nada si la escena ya se ha cerrado. Antes, al salir justo al acabar una toma,
  // el temporizador pendiente seguía el guion por su cuenta y arrancaba la toma siguiente (cuenta, click y banda) en el menú.
  let terminado = false;
  const setTimeout = (fn, ms) => window.setTimeout(() => { if (!terminado) fn(); }, ms);

  // ---------- Montaje ----------
  const mundo = h('div', { class: 'cn-mundo' });
  const fondo = h('img', { class: 'cn-fondo', src: E.fondo, alt: '', draggable: 'false', onerror: () => { fondo.src = E.fondoMal; } });
  mundo.append(fondo);
  const pj = {};
  for (const [k, s] of Object.entries(E.sitio)) {
    const img = h('img', { alt: GENTE[k].nombre, draggable: 'false' });
    const el = h('div', { class: 'cn-pj', style: { left: s.x + '%', bottom: (100 - s.pies) + '%', height: s.alto + '%', '--c': GENTE[k].color, animationDelay: (-Math.random() * 3) + 's' } }, img);
    el.addEventListener('pointerdown', ev => { ev.stopPropagation(); tocarPj(k); });
    mundo.append(el);
    pj[k] = { el, img, pose: null };
    ponerPose(k, 'base');
    if ((E.ausentes || []).includes(k)) el.classList.add('ausente'); // todavía no ha llegado: aparece con { entra: 'ane' }
  }
  const desenfoque = h('div', { class: 'cn-relleno', style: { backgroundImage: `url(${E.fondo})` } });
  const kitImg = h('img', { src: E.kit || '', alt: '', draggable: 'false' });
  // mesaAncha: la mesa del bar más grande (en vw) cuando se sienta el grupo entero
  const kit = h('div', { class: 'cn-kit' + (E.kit ? (E.piezas ? ' mesa' : '') : ' mesa'), style: E.mesaAncha ? { width: `min(1500px, ${E.mesaAncha}vw)` } : null }, E.kit ? kitImg : null);
  const zonas = {};
  const PZ = E.piezas || PIEZAS; // la escena puede traer sus propias zonas (el bar: la mesa y el vaso)
  if (!E.kit) {
    // Sin batería (el bar): la mesa es el instrumento; se tamborilea con las pajitas
    const b = h('button', { class: 'cn-zona cn-mesa', type: 'button', 'aria-label': 'Mesa' });
    b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); golpe('mesa', ev); });
    kit.append(b); zonas.mesa = b;
  }
  for (const [k, z] of Object.entries(PZ)) {
    if (!z.x) continue;
    const b = h('button', { class: 'cn-zona' + (z.w ? ' ancha' : ''), type: 'button', 'aria-label': z.nombre, style: z.w ? { left: z.x + '%', top: z.y + '%', width: z.w + '%', height: z.h + '%' } : { left: z.x + '%', top: z.y + '%', width: z.r * 2 + '%' } });
    b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); golpe(k, ev); });
    kit.append(b); zonas[k] = b;
  }
  const bocadillo = h('div', { class: 'cn-boc' }, h('b', { class: 'cn-boc-nom' }), h('p', {}), h('i', { class: 'cn-boc-cola' }));
  const cartela = h('div', { class: 'cn-cartela' });
  const pizarra = h('div', { class: 'cn-pizarra' }); // el pentagrama que explica Ane (o el del ejercicio)
  const pista = h('div', { class: 'cn-pista' });
  const sigue = h('div', { class: 'cn-sigue' }, 'Toca para adelantar ▸▸');
  // La escena va sola, como un vídeo: una barrita en el bocadillo marca cuánto queda para la siguiente frase
  const reloj = h('i', { class: 'cn-reloj' });
  const titulo = h('div', { class: 'cn-titulo' });
  const saltar = h('button', { class: 'cn-saltar', type: 'button', onclick: ev => { ev.stopPropagation(); acabar(); } }, 'Saltar', icon('next'));
  const finBox = h('div', { class: 'cn-fin' });
  // El local cobra vida: luz de la lámpara que parpadea y polvo flotando
  mundo.append(h('i', { class: 'cn-luz' }), polvo());
  const fx = h('div', { class: 'cn-fx' });
  const plano = h('div', { class: 'cn-plano' }, h('div', { class: 'cn-camara' }, mundo), kit);
  const jamHud = h('div', { class: 'cn-jam' });
  const modulo = crearModulo({ escena: E.menu ? 'general' : id, salir: app.session?.comoProfe ? 'Panel de profe' : app.session?.invitado ? 'Entrar con mi cuenta' : 'Cerrar sesión',
    cuenta: app.session?.invitado ? null : app.session?.alias, alPerfil: que => {
    // Cerrar sesión vale en cualquier momento (también a mitad de escena); lo demás, solo en el garaje
    // (sin «acabar»: a mitad de escena no debe contar como hecha)
    if (que === 'salir') { if (terminado) return; terminado = true; limpiar(); api.logout().then(r => app.go(r ? '/profe' : '/login')); return; }
    if (modo !== 'libre') return;
    // Salir de la sesión (o volver al panel de profe): antes solo estaba en «Yo», y el garaje no lleva ahí
    // Ajustar el retraso del aparato: mientras se mide, la batería y las teclas de la escena no hacen nada
    if (que === 'retraso') { ajustando = true; ajustarTiempo({ entrada: midiIn ? 'midi' : 'tap', alAcabar: () => { ajustando = false; } }); return; }
    menu?.classList.remove('ver'); volverLibre = true; if (que === 'look') pedirLook(); else pedirNombre(); }, alCambiar: (k, v) => {
    if (k === 'banda') banda?.vol(volBanda * v);
    if (k === 'ambiente') { if (v > 0 && !lluvia && modo !== 'titulo') ambiente(); lluvia?.vol(v); }
    if (k === 'midi') { if (v) iniciarMidi(); else pararMidi(); }
  } });
  const cine = h('div', { class: 'cine' },
    desenfoque, plano, fx, jamHud, modulo,
    h('div', { class: 'cn-barra arr' }), h('div', { class: 'cn-barra abj' }),
    pizarra, cartela, bocadillo, pista, sigue, finBox, saltar, titulo);
  // En el móvil se juega en horizontal: aviso en vertical y, si el navegador deja, bloqueo de orientación
  cine.append(h('div', { class: 'cn-gira' }, h('div', { class: 'cn-gira-icono' }, '📱'), h('b', {}, 'Gira el móvil'), h('span', {}, 'La historia se ve en horizontal')));
  cine.addEventListener('pointerdown', () => { try { screen.orientation?.lock?.('landscape')?.catch(() => {}); } catch {} }, { once: true });
  root.append(cine);

  // ---------- Cámara ----------
  let cam = { x: 50, zoom: 1, quien: 'todos' };
  let W = 0, H = 0, MW = 0, MH = 0;
  function medir() {
    W = cine.clientWidth; H = cine.clientHeight;
    MH = H; MW = H * ASPECTO;
    if (MW < W) { MW = W; MH = W / ASPECTO; }
    mundo.style.width = MW + 'px'; mundo.style.height = MH + 'px';
    // En vertical la banda se junta un poco para caber entera en el plano general
    for (const [k, p] of Object.entries(pj)) p.el.style.left = xDe(k) + '%';
    if (cam.quien !== 'todos') cam.x = xDe(cam.quien);
    encuadre(true);
  }
  function xDe(k) {
    const x = E.sitio[k].x;
    const f = Math.max(0.58, Math.min(1, 0.58 + (W / H - 0.75) * 0.44)); // 0.58 en el móvil, 1 en pantalla panorámica
    return 50 + (x - 50) * f;
  }
  function encuadre(sinAnim = false) {
    const estrecho = W / H < 1.2;
    let x = cam.x, z = cam.zoom;
    // Plano general: en el móvil nos alejamos un poco para ver a la banda (sale el fondo desenfocado alrededor)
    if (cam.quien === 'todos') { x = 50; z = estrecho ? Math.max(0.45, W / (MW * 0.86)) : 1; }
    const ancho = MW * z, alto = MH * z;
    let tx = W / 2 - (x / 100) * ancho;
    tx = ancho >= W ? Math.min(0, Math.max(W - ancho, tx)) : (W - ancho) / 2;
    // En vertical, el suelo del local queda detrás de la batería: centramos la altura de las cabezas
    let ty = alto >= H ? Math.min(0, Math.max(H - alto, H * 0.42 - alto * 0.45)) : H * 0.36 - alto * 0.42;
    const cv = cine.querySelector('.cn-camara');
    cv.style.transition = sinAnim ? 'none' : '';
    cv.style.transform = `translate(${tx}px, ${ty}px) scale(${z})`;
    // La batería se mueve un poco al revés (paralaje: es lo que está más cerca)
    kit.style.transform = `translateX(calc(-50% + ${((50 - x) / 50) * W * 0.04}px))`;
    cine.classList.toggle('general', cam.quien === 'todos');
    for (const [k, p] of Object.entries(pj)) p.el.classList.toggle('desenfocado', cam.quien !== 'todos' && k !== cam.quien);
  }
  function mirar(quien, zoom) {
    if (!quien || (quien !== 'todos' && !pj[quien])) return;
    cam = quien === 'todos' ? { x: 50, zoom: 1, quien } : { x: xDe(quien), zoom: zoom || (W / H < 1.2 ? 1 : 1.15), quien };
    encuadre();
  }
  const ro = new ResizeObserver(medir); ro.observe(cine);

  // ---------- Personajes ----------
  function ponerPose(k, pose) {
    const P = pj[k], poses = GENTE[k]?.poses;
    if (!P || !poses) return; // ese personaje no está en esta escena
    const ps = typeof E.sentados === 'string' ? E.sentados : 'sentada';
    if (E.sentados && poses[ps]) pose = ps; // en el bar nadie se levanta de la mesa
    const src = poses[pose] || poses.base;
    if (P.pose === pose) return;
    P.pose = pose;
    const pre = new Image();
    pre.onload = () => { P.img.src = src; P.el.classList.remove('cambia'); void P.el.offsetWidth; P.el.classList.add('cambia'); };
    pre.onerror = () => { if (P.img.src.indexOf(poses._) < 0) P.img.src = poses._; }; // sin esa postura dibujada: la de siempre
    pre.src = src;
  }
  // Tocar a alguien en una escena es lo mismo que tocar para seguir (Gorka, 8/11: que Ane no suelte frases sueltas
  // al tocarla). Las frases de TOQUES se quedan para el menú del garaje, si algún día se quieren.
  function tocarPj(k) {
    if (modo === 'libre') { charlar(k); return; }
    if (modo !== 'leer') return;
    avanzar();
  }

  // ---------- Bocadillos ----------
  let escribiendo = null, completo = '', breveT = 0, actual = null; // actual: la línea del guion que está en pantalla
  // Habla un personaje: suena su voz (si está grabada) y el texto se escribe al ritmo del audio; si no, bips.
  // La escena sigue sola cuando acaba de hablar (o, sin voz, cuando da tiempo a leerlo).
  let vozFin = 0, hablaK = null;
  function decir(l, { deGolpe = false, voz = false, mudo = false } = {}) {
    if (terminado) return;
    clearTimeout(breveT);
    const G = GENTE[l.p];
    if (pj[l.p]?.el.classList.contains('ausente') && l.p !== 'narra' && !mudo) pj[l.p].el.classList.remove('ausente'); // quien habla, está (por si la entrada se saltó)
    bocadillo.className = 'cn-boc b-' + l.p + ' ver';
    bocadillo.style.setProperty('--c', G.color);
    bocadillo.querySelector('.cn-boc-nom').textContent = G.nombre;
    completo = texto(l.t);
    const p = bocadillo.querySelector('p');
    p.textContent = '';
    for (const [k, P] of Object.entries(pj)) P.el.classList.toggle('habla', k === l.p);
    colocarBocadillo(l.p);
    clearInterval(escribiendo);
    callar(); vozFin = 0; hablaK = null;
    const vv = mezcla().voces;
    const grabada = !mudo && vv > 0 && vozLista(l.p, completo);
    const este = completo;
    if (grabada) {
      hablaK = l.p;
      hablar(l.p, completo, vv).then(v => {
        if (completo !== este) return;
        if (!v) { if (!deGolpe && !voz) escribir(l, 1); return; }
        vozFin = performance.now() + v.dur * 1000;
        if (deGolpe || voz) { terminarTexto(); colocarBocadillo(l.p); return; }
        escribir(l, Math.max(1, Math.round(completo.length / (v.dur * 1000 / 20) * 1.15)), true);
      });
      if (deGolpe || voz) { p.textContent = completo; colocarBocadillo(l.p); }
      return;
    }
    if (deGolpe) { terminarTexto(); colocarBocadillo(l.p); return; }
    escribir(l, 2);
  }
  function escribir(l, paso, conVoz = false) {
    if (AUTO) { terminarTexto(); return; }
    const p = bocadillo.querySelector('p');
    let i = 0, tic = 0;
    const vv = mezcla().voces;
    clearInterval(escribiendo);
    escribiendo = setInterval(() => {
      i += paso; p.textContent = completo.slice(0, i); colocarBocadillo(l.p);
      if (!conVoz && tic++ % 3 === 0) bip(l.p, completo[i - 1] || '', vv * 0.5);
      if (i >= completo.length) terminarTexto();
    }, 20);
  }
  function terminarTexto() {
    clearInterval(escribiendo); escribiendo = null;
    bocadillo.querySelector('p').textContent = completo;
    if (!hablaK) Object.values(pj).forEach(P => P.el.classList.remove('habla'));
    // Si es la frase del guion (no una suelta al tocar a alguien), pasa sola a la siguiente
    if (actual?.t && modo === 'leer' && completo === texto(actual.t)) programarSiguiente(completo, bocadillo);
  }
  // ---------- Avance automático ----------
  let autoT = 0;
  function programarSiguiente(txt, dentro) {
    cancelarT(autoT);
    // Con voz: lo que le quede por hablar y un respiro corto (así parece una conversación). Sin voz: tiempo de lectura
    const ms = AUTO ? 500 : vozFin ? Math.max(450, vozFin - performance.now() + 380) : Math.max(1900, 1100 + txt.length * 58);
    dentro.append(reloj);
    reloj.style.transition = 'none'; reloj.style.width = '0'; void reloj.offsetWidth;
    reloj.style.transition = `width ${ms}ms linear`; reloj.style.width = '100%';
    const linea = actual;
    autoT = programarT(() => { if (!terminado && modo === 'leer' && !escribiendo && actual === linea) siguiente(); }, ms);
  }
  const pararAuto = () => { cancelarT(autoT); reloj.style.transition = 'none'; reloj.style.width = '0'; };
  // El bocadillo va encima de la cabeza del que habla (sin salirse de la pantalla) y la cola le apunta
  // El bocadillo siempre arriba a la derecha y de ancho fijo: no se mueve mientras se escribe (y no tapa a quien habla en el centro)
  function colocarBocadillo(k) { // (también para el narrador o alguien sin dibujo en la escena: el sitio es fijo)
    bocadillo.style.left = 'auto'; bocadillo.style.right = '14px'; bocadillo.style.top = 'max(58px, 8%)';
    bocadillo.style.setProperty('--cola', '36px');
  }
  // Mientras la cámara se mueve, el bocadillo sigue a su dueño
  let rafB = 0;
  const seguir = () => {
    // Lipsync: la boca del que habla se abre con el volumen de su voz
    if (hablaK && pj[hablaK]) {
      const n = nivel(), P = pj[hablaK];
      P.el.style.setProperty('--boca', n.toFixed(2));
      P.el.classList.toggle('boca', n > 0.16);
      if (!n && vozFin && performance.now() > vozFin) { P.el.classList.remove('boca', 'habla'); hablaK = null; }
    }
    if (bocadillo.classList.contains('ver')) { const k = [...bocadillo.classList].find(x => x.startsWith('b-'))?.slice(2); if (k && pj[k]) colocarBocadillo(k); } rafB = requestAnimationFrame(seguir); };
  rafB = requestAnimationFrame(seguir);

  // ---------- Música y ambiente ----------
  let banda = null, prog = 0, n = 0, lluvia = null, volBanda = 1;
  // Lo que una toma programa por adelantado (el click de todos los compases, la demostración) sale por un bus propio:
  // así se corta de golpe al salir de la escena. Antes seguía sonando en el menú hasta el final de la toma.
  let tomaBus = null;
  function cortarToma() {
    const b = tomaBus; tomaBus = null; if (!b) return;
    try { b.gain.setTargetAtTime(0.0001, getCtx().currentTime, 0.015); window.setTimeout(() => { try { b.disconnect(); } catch { /* ya */ } }, 250); } catch { /* sin audio */ }
  }
  function musica(m) {
    const c = getCtx();
    clearInterval(prog);
    if (banda) { banda.parar(true); banda = null; }
    if (m === 'para') { playTom(c.currentTime + 0.02, 0.15, true); return; }
    const spb = 60 / (m === 'suave' ? 76 : 100);
    volBanda = m === 'suave' ? 0.55 : 1;
    banda = crearBanda({ estilo: m === 'suave' ? 'balada' : 'rock', vol: volBanda * mezcla().banda });
    let t = c.currentTime + 0.1; n = 0;
    const b = banda;
    const paso = () => { while (t < c.currentTime + 0.4) { b.compas(t, spb, ++n); t += 4 * spb; } };
    paso(); prog = setInterval(paso, 60);
  }
  function ambiente() {
    // Lluvia fina en la ventana (solo si la subes en el mezclador): ruido claro, sin graves, para que no suene a avión
    const c = getCtx(), v = mezcla().ambiente;
    if (!v || lluvia) return;
    const buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.002 ? 2.5 : 0.5);
    const s = c.createBufferSource(); s.buffer = buf; s.loop = true;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    const g = c.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime(0.09 * v, c.currentTime, 0.8);
    s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out()); s.start();
    lluvia = {
      vol: x => g.gain.setTargetAtTime(Math.max(0.0001, 0.09 * x), c.currentTime, 0.1),
      parar: () => { try { g.gain.setTargetAtTime(0.0001, c.currentTime, 0.3); s.stop(c.currentTime + 1.2); } catch { /* ya */ } },
    };
  }

  // ---------- Tu batería ----------
  let espera = null; // { pieza, alAcertar }
  let jam = null;    // el jam con la banda: { pieza, pulsos: [{ t, hecho }], ... }
  let ultimoJam = null; // la última toma empezada, para repetirla con «¿Otra?»
  let reelGolpe = null; // el reel abierto quiere enterarse de los golpes (p. ej. para iluminar la pieza en el pentagrama)
  // Quién cuenta y quién corrige: Ane, salvo que se haya ido de la escena (entonces, el narrador)
  const quienCuenta = () => !pj.ane || pj.ane.el.classList.contains('ausente') ? 'narra' : 'ane'; // (en las escenas a solas Ane ni siquiera está dibujada)
  let ajustando = false; // se está midiendo el retraso (hoja de ajuste encima)
  function golpe(k, ev) {
    if (ajustando) return;
    try { const c = getCtx(); if (c.state !== 'running') unlock(); } catch { /* sin audio */ }
    const t = typeof ev === 'number' ? ev : ev ? tiempoDe(ev) : oidoAhora();
    if (modo !== 'jam' && modo !== 'espera') gestos(k);
    SONIDO[k]?.(getCtx().currentTime + 0.003, mezcla().bateria);
    if (reelGolpe) { try { reelGolpe(k); } catch { /* el reel ya no está */ } }
    const z = zonas[k]; if (!z) return; // esa pieza no está en esta escena (p. ej. una tecla de bombo en el bar)
    z.classList.remove('golpe'); void z.offsetWidth; z.classList.add('golpe');
    kit.classList.remove('vibra'); void kit.offsetWidth; kit.classList.add('vibra');
    const r = z.getBoundingClientRect(), c0 = cine.getBoundingClientRect();
    const zx = r.left - c0.left + r.width / 2, zy = r.top - c0.top + r.height / 2;
    chispas(fx, zx, zy, 5, 0.6);
    if (jam) { jamGolpe(k, t, zx, zy); return; }
    if (modo === 'elige' && eligeConPieza) { const i = PIEZA_OPCION[k]; if (i !== undefined && opciones.children[i]?.classList.contains('cn-op')) { opciones.children[i].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return; } }
    if (espera && (espera.pieza === k || (espera.pieza === 'tom' && (k === 't1' || k === 't2')))) {
      // ¡Acierto! Golpe de cámara, destello, chispas y sello
      chispas(fx, zx, zy, 22, 1.4);
      sello(fx, BIEN[Math.floor(Math.random() * BIEN.length)], { x: zx + 'px', y: (zy - 90) + 'px', grande: true });
      sacudir();
      const f = espera.alAcertar; espera = null; f();
    }
  }
  function sacudir(fuerte = false) {
    plano.classList.remove('sacude', 'fuerte'); void plano.offsetWidth; plano.classList.add('sacude');
    if (fuerte) plano.classList.add('fuerte');
    cine.classList.remove('destello'); void cine.offsetWidth; cine.classList.add('destello');
  }

  // ---------- Jam: tocas con la banda ----------
  // La banda arranca, Ane cuenta «un, dos, tres, cuatro» y tú das un golpe de la pieza en cada pulso.
  // Tocar con la banda (o con el click): `jam: { bpm, compases, patron: { sd: 'xxxx' }, sub, click, banda, escucha, cuenta, examen }`
  //   patron: una línea por pieza, un carácter por pulso (o por corchea si sub = 2); 'x' = golpe. `pieza` = esa pieza en cada pulso.
  //   escucha: lo toca la app y tú miras y cuentas. cuenta: Ane cuenta en voz alta todos los pulsos. click: suena el metrónomo.
  //   banda: false → sin banda (solo click). examen: la nota se guarda como la clase (estrellas de la gira).
  function eventosDe(J, tA, spb) {
    const sub = J.sub || 1, PB = J.pulsos || 4, patron = J.patron || { [J.pieza]: 'xxxx' }, paso = spb / sub;
    const ev = [];
    // 'x' golpe · 'o' charles abierto · 'g' nota fantasma. Con swing, la corchea de contratiempo cae en el tercio final del pulso.
    // ultimo: el último compás es otro (el fill que cierra), y también puntúa
    for (let m = 0; m < J.compases; m++) for (const [k, linea] of Object.entries(J.ultimo && m === J.compases - 1 ? J.ultimo : patron)) {
      for (let i = 0; i < linea.length; i++) {
        const c = linea[i]; if (c !== 'x' && c !== 'o' && c !== 'g') continue;
        const sw = J.swing && sub === 2 && i % 2 === 1 ? paso / 3 : 0;
        ev.push({ t: tA + m * PB * spb + i * paso + sw, k, i, m, hecho: null, pulso: Math.floor(i / sub), abierto: c === 'o', suave: c === 'g' });
      }
    }
    return ev.sort((x, y) => x.t - y.t);
  }
  function empezarJam(l) {
    if (terminado) return;
    // Con escalera de tempo, el primer escalón manda: si el guion dice bpm 70 y escalera [60, 65, 70], se empieza a 60
    const J = l.jam.escalera && l.jam.paso === undefined && l.jam.escalera[0] !== l.jam.bpm ? { ...l.jam, bpm: l.jam.escalera[0] } : l.jam;
    const c = getCtx(), spb = 60 / J.bpm, PB = J.pulsos || 4;
    ultimoJam = l;
    clearInterval(prog); if (banda) { banda.parar(true); banda = null; }
    volBanda = 1;
    const conBanda = J.banda !== false, escucha = !!J.escucha;
    // cancion: la banda toca esa canción de verdad (bajo y guitarra compás a compás) desde el compás `desde`
    const b = conBanda ? crearBanda({ estilo: J.estilo || 'rock', vol: mezcla().banda, cancion: J.cancion ? cancionDe(J.cancion) : null }) : null;
    banda = b;
    modo = 'jam'; sigue.classList.remove('ver'); cine.classList.add('en-jam');
    mirar('todos');
    const t0 = c.currentTime + 0.6;           // primer pulso de la cuenta
    const tA = t0 + 4 * spb;                   // primer pulso de los compases
    const total = (J.compases || 0) * PB; // el aguante no tiene compases fijos
    const vb = mezcla().bateria;
    const sinCuenta = !!J.sinCuenta; // la música ya está sonando: sin «un, dos, tres, cua» ni clicks de entrada
    const bus = tomaBus = c.createGain(); bus.connect(out());
    if (!sinCuenta) hacia(bus, () => { for (let k = 0; k < 4; k++) playClick(t0 + k * spb, k === 0, 0.9); });
    if (sinCuenta && b) b.compas(t0, spb, 0);
    // Reto de aguante (`aguante: true`): el ritmo acelera `subida` BPM cada `cada` compases y la banda sube medio tono por escalón.
    // Acaba al fallar dos compases seguidos (o al llegar al máximo). Sus compases se programan sobre la marcha, en el bucle.
    let barras = null, eventos;
    if (J.aguante) {
      barras = []; eventos = [];
      let t = tA, bpmB = J.bpm;
      for (let m = 0; m < (J.maximo || 40); m++) {
        if (m && m % (J.cada || 2) === 0) bpmB += J.subida || 4;
        const spbB = 60 / bpmB;
        barras.push({ t, spb: spbB, bpm: bpmB, m, listo: false, juzgado: false });
        eventos.push(...eventosDe({ ...J, compases: 1, ultimo: undefined }, t, spbB).map(e => ({ ...e, m })));
        t += PB * spbB;
      }
    } else {
      if (J.click) hacia(bus, () => { for (let k = 0; k < total; k++) if (!(J.mudo || []).includes(Math.floor(k / PB))) playClick(tA + k * spb, k % PB === 0, 0.7); });
      // La banda toca desde la cuenta hasta el final (un compás más de cola)
      if (b) for (let m = 0; m < J.compases; m++) b.compas(tA + m * PB * spb, spb, m + (J.desde || 1), PB); // la banda acaba con el ejercicio
      eventos = eventosDe(J, tA, spb);
    }
    const piezas = [...new Set(eventos.map(e => e.k))];
    // Guía: la pieza se ilumina justo cuando toca (si escuchas, además suena)
    const clave = id + ':' + (l.indice ?? E.guion.indexOf(l)); // las copias de la escalera llevan el índice de la línea original
    const yaSale = !!(estado().ejercicios || {})[clave];
    const guia = barras ? false : (escucha || (J.guia ?? (!J.examen && !yaSale))); // la guía solo hasta que te sale: luego, tú y el click
    const timers = [];
    for (const e of eventos) {
      if (escucha) hacia(bus, () => { if (e.abierto) playHat(e.t, 2, vb * 0.9); else SONIDO[e.k]?.(e.t, vb * (e.suave ? 0.35 : 0.9)); });
      if (guia) timers.push(setTimeout(() => { if (!jam) return; const z = zonas[e.k]; z.classList.remove('guia'); void z.offsetWidth; z.classList.add('guia'); }, Math.max(0, (e.t - c.currentTime - 0.04) * 1000)));
    }
    // Pruebas (`?auto`): la app toca cada nota en su sitio; en el aguante deja de tocar al sexto compás, para que corte
    // Sucesos de guion dentro de la toma (p. ej. «se rompe la cuerda de Iker en el compás 5»): J.sucesos = [{ compas, poses, dice, sello }]
    for (const su of (J.sucesos || [])) timers.push(setTimeout(() => {
      if (!jam || terminado) return;
      if (su.poses) for (const [k, p] of Object.entries(su.poses)) { ponerPose(k, p); const P = pj[k]; if (P) { P.el.classList.remove('salta'); void P.el.offsetWidth; P.el.classList.add('salta'); } }
      if (su.dice) { actual = null; decir(su.dice, { deGolpe: true, mudo: true }); }
      if (su.sello) sello(fx, su.sello, { y: '30%', color: su.color || '#fde047', grande: true });
    }, Math.max(0, (tA + (su.compas - 1) * PB * spb - c.currentTime) * 1000)));
    jamHud.innerHTML = '';
    const vis = barras ? eventos.filter(e => e.m < 2) : eventos; // en el aguante, el semáforo son dos compases que se van rellenando
    const puntos = vis.map(e => h('i', { class: 'cn-jam-p' + (e.pulso === 0 && e.t === vis.find(x => x.pulso === 0 && Math.abs(x.t - e.t) < 0.001).t ? ' uno' : '') }));
    // Un punto por evento; el primero de cada compás es el «uno»
    vis.forEach((e, i) => { if (Math.abs((e.t - tA) % (PB * (barras ? barras[0].spb : spb))) < 0.001) puntos[i].classList.add('uno'); else puntos[i].classList.remove('uno'); });
    // El tempo siempre a la vista (Gorka, 8/11): late con el pulso
    const bpmEl = h('div', { class: 'cn-jam-bpm' }, '♩ ' + J.bpm + ' BPM');
    // Con partitura: el pentagrama del ejercicio, y la nota que suena se ilumina
    const parti = J.partitura || l.pizarra;
    const opts = { sub: J.sub || 1, pulsos: PB, compasTxt: J.compasTxt || '', swing: !!J.swing, compases: Math.min(J.compases || 2, PB > 4 || (J.sub || 1) > 2 ? 1 : (J.sub || 1) === 2 ? 2 : 4), etiquetas: !!(l.pizarra && l.pizarra !== true && l.pizarra.etiquetas) };
    const pizarraEl = parti ? h('div', { class: 'cn-jam-penta', html: pentagrama(J.patron || { [J.pieza]: 'xxxx' }, opts) }) : null;
    // Las notas dibujadas (en el orden en que las pinta el pentagrama) y la nota de cada una: la última vez que ha sonado esa posición.
    // Se casan por compás, posición y pieza, no por índice: así el último compás distinto (`ultimo`) no desplaza los colores.
    const slots = eventosDe({ ...J, patron: J.patron || { [J.pieza]: 'xxxx' }, compases: opts.compases, ultimo: undefined }, 0, 1);
    const slotDe = e => slots.findIndex(z => z.k === e.k && z.i === e.i && z.m === e.m % opts.compases);
    const gradesDe = (evs, hasta) => slots.map(z => { let g = ''; for (const e of evs) { if (e.t > hasta) break; if (e.hecho && e.k === z.k && e.i === z.i && e.m % opts.compases === z.m) g = e.hecho; } return g; });
    // Arriba del todo y compacto, para que se vea a la banda (Gorka, 9/11). Con pentagrama no hace falta el semáforo: se colorea la partitura.
    const libreEl = J.abierto ? h('div', { class: 'cn-jam-libre' }, 'LIBRE · mete lo que quieras') : null;
    jamHud.append(h('div', { class: 'cn-jam-cab' }, h('div', { class: 'cn-jam-pista' }, l.pista || (escucha ? 'Escucha y cuenta' : 'Un golpe en cada pulso')), bpmEl, libreEl), ...[pizarraEl || h('div', { class: 'cn-jam-puntos' }, ...puntos)]); // (append(null) pintaba un «null»)
    pizarra.classList.remove('ver');
    jamHud.classList.add('ver');
    if (!escucha) piezas.forEach(k => zonas[k].classList.add('pide'));
    jam = { l, J, spb, eventos, puntos, tA, total, cuenta: -1, racha: 0, extras: 0, piezas, timers, escucha, inicio: Date.now(), pizarraEl, opts, clave,
      barras, bpmEl, bpmActual: J.bpm, nVis: barras ? vis.length : undefined, fallos: 0, compasesOk: 0, aguantado: 0, cortado: false, golpes: [], gradesDe, slotDe,
      tFin: barras ? barras[barras.length - 1].t + PB * barras[barras.length - 1].spb : tA + total * spb };
    const CUENTA = FRASES.cuenta;
    // La cuenta de Ane va programada en el reloj de audio, clavada con el click (si no hay voz, un bip)
    const nCuenta = sinCuenta ? 0 : J.cuenta ? 4 + total : 4, vv = mezcla().voces;
    const cuentaP = quienCuenta(); // si Ane se ha ido de la escena, cuenta el narrador
    if (vv > 0) for (let k = 0; k < nCuenta; k++) hablarEn(cuentaP, CUENTA[k % 4], t0 + k * spb, vv).then(ok => { if (!ok) timers.push(setTimeout(() => bip('ane', 'a', vv), Math.max(0, (t0 + k * spb - c.currentTime) * 1000))); });
    const bucle = () => {
      if (!jam || terminado) return;
      const now = c.currentTime;
      // La cuenta de Ane, pulso a pulso (solo la entrada o, si `cuenta`, toda la tirada)
      const kc = Math.floor((now - t0) / spb);
      const fin = sinCuenta ? 0 : J.cuenta ? 4 + total : 4;
      if (kc >= 0 && kc < fin && kc !== jam.cuenta) { jam.cuenta = kc; actual = null; decir({ p: cuentaP, t: CUENTA[kc % 4] }, { deGolpe: true, mudo: true }); }
      if (kc === fin && jam.cuenta === fin - 1) { jam.cuenta = fin; bocadillo.classList.remove('ver'); }
      // Aguante: programar los compases que vienen (click y banda, con el tono ya subido), juzgar cada compás al acabar y actualizar el tempo
      let spbAhora = spb, tPulso = tA;
      if (jam.barras) for (const B of jam.barras) {
        if (!B.listo && B.t < now + 1.2) {
          B.listo = true;
          if (J.click) hacia(bus, () => { for (let k = 0; k < PB; k++) playClick(B.t + k * B.spb, k === 0, 0.7); });
          if (banda) { banda.transponer?.(Math.floor(B.m / (J.cada || 2))); banda.compas(B.t, B.spb, B.m + 1, PB); }
        }
        if (B.t <= now && now < B.t + PB * B.spb) {
          spbAhora = B.spb; tPulso = B.t;
          if (jam.bpmActual !== B.bpm) { jam.bpmActual = B.bpm; jam.bpmEl.textContent = '♩ ' + B.bpm + ' BPM'; jam.bpmEl.classList.remove('sube'); void jam.bpmEl.offsetWidth; jam.bpmEl.classList.add('sube'); }
          if (jam.limpio !== B.m && B.m % 2 === 0) { jam.limpio = B.m; puntos.forEach(p => p.classList.remove('p', 'b', 'r', 'f')); }
        }
        if (!B.juzgado && now > B.t + PB * B.spb + 0.25) {
          B.juzgado = true;
          const evs = eventos.filter(e => e.m === B.m), ok = evs.filter(e => e.hecho && e.hecho !== 'f').length;
          const bien = ok >= evs.length * 0.5;
          jam.fallos = bien ? 0 : jam.fallos + 1;
          if (bien) { jam.compasesOk++; jam.aguantado = B.bpm; }
          if (jam.fallos >= 2 && !jam.cortado) { jam.cortado = true; jam.tFin = now - 0.3; }
        }
      }
      jam.bpmEl.classList.toggle('tic', ((now - tPulso) / spbAhora + 1) % 1 < 0.18);
      // El punto del evento que suena late; los que pasan sin golpe, en rojo (si tocas tú)
      let kb = -1, d = 1;
      eventos.forEach((e, i) => { const dd = Math.abs(now - e.t); if (dd < d) { d = dd; kb = i; } });
      const pv = i => jam.nVis ? i % jam.nVis : i; // en el aguante, el punto por posición
      puntos.forEach((p, i) => p.classList.toggle('ahora', i === pv(kb) && d < spbAhora / 2));
      if (jam.pizarraEl) {
        // El pentagrama enseña hasta cuatro compases de negras (dos de corcheas): en los siguientes se repite (se colorea por posición).
        // Se colorea golpe a golpe, también cuando tocas tú (Gorka, 8/11: quiere ver si va bien o mal mientras toca)
        const grades = gradesDe(eventos, now + 0.3);
        const ah = kb >= 0 && d < spb / 2 ? slotDe(eventos[kb]) : -1;
        // Tus golpes de los últimos compases visibles, en su sitio exacto (en subdivisiones): se ve si te adelantas o te atrasas
        const subN = J.sub || 1, ventana = PB * subN * jam.opts.compases;
        const posDe = t => {
          if (jam.barras) { const B = jam.barras.find(b => t >= b.t && t < b.t + PB * b.spb); return B ? (B.m % jam.opts.compases) * PB * subN + (t - B.t) / (B.spb / subN) : -1; }
          const q = (t - tA) / (spb / subN); return q < 0 ? -1 : q % ventana;
        };
        const desde = now - (jam.barras ? jam.barras.find(b => now >= b.t && now < b.t + PB * b.spb)?.spb ?? spb : spb) * PB * jam.opts.compases;
        const golpes = jam.golpes.filter(g => g.t > desde && g.t <= now).map(g => ({ pos: posDe(g.t), k: g.k === 'hhOpen' ? 'hh' : g.k, extra: g.extra })).filter(g => g.pos >= 0);
        // (ojo: `jam.clave` es la clave del ejercicio; la caché del dibujo va en `jam.pintado`. Antes la pisaba y los ejercicios se guardaban con claves basura)
        const pintado = grades.join(',') + '|' + ah + '|' + jam.golpes.length + '|' + Math.floor((now - tA) / (spb * PB * jam.opts.compases));
        if (jam.pintado !== pintado) { jam.pintado = pintado; jam.pizarraEl.innerHTML = pentagrama(J.patron || { [J.pieza]: 'xxxx' }, { ...jam.opts, grades, ahora: ah, golpes }); }
      }
      if (escucha) eventos.forEach((e, i) => { if (!e.hecho && now > e.t) { e.hecho = 'p'; puntos[i].classList.add('p'); } });
      else eventos.forEach((e, i) => { if (!e.hecho && now > e.t + 0.22) { e.hecho = 'f'; jam.racha = 0; } const q = puntos[pv(i)]; if (e.hecho && q && !q.classList.contains(e.hecho) && e.t <= now + 0.3) { q.classList.remove('p', 'b', 'r', 'f'); q.classList.add(e.hecho); } }); // el semáforo se va coloreando
      if (now > jam.tFin + 0.3) { acabarJam(); return; }
      if (!AUTO) requestAnimationFrame(bucle);
    };
    // En auto, el bucle lo mueve el reloj de audio (y la app toca cada nota en su sitio; en el aguante, solo seis compases)
    jam.tick = () => { if (!jam) return; if (!escucha) for (const e of eventos) { if (e.auto || e.hecho || e.t > c.currentTime + 0.03 || (barras && e.m >= 6)) continue; e.auto = true; golpe(e.k, e.t + 0.012); } bucle(); };
    if (!AUTO) requestAnimationFrame(bucle);
  }
  function jamGolpe(k, t, zx, zy) {
    if (jam.escucha || (!jam.piezas.includes(k) && !jam.J.libre)) return;
    let mejor = null, d = 1;
    for (const e of jam.eventos) if (e.k === k && !e.hecho && Math.abs(t - e.t) < d) { d = Math.abs(t - e.t); mejor = e; }
    if (!mejor || d > 0.22) {
      chispas(fx, zx, zy, 10, 0.9);
      if (t > jam.tA - 0.2) { jam.golpes.push({ t, k, extra: true }); if (!jam.J.libre && !jam.J.abierto) jam.extras++; } // abierto: puedes meter golpes de más
      return;
    }
    const err = t - mejor.t;
    jam.golpes.push({ t, k, extra: false });
    const fd = factorDificultad(); // tranqui abre la ventana; cañero la cierra
    const j = d < 0.055 * fd ? 'p' : d < 0.11 * fd ? 'b' : 'r';
    mejor.hecho = j; mejor.err = err;
    // Chispas al golpe; el punto y la nota del pentagrama se colorean en el bucle. El veredicto con la nota llega al final.
    chispas(fx, zx, zy, 10, 0.9);
    jam.racha = j === 'r' ? 0 : jam.racha + 1;
    // La banda se anima cuando vas encadenando (es compañía, no corrección)
    if (jam.racha === 4) { ponerPose('leire', 'animo'); saltar_('leire'); }
    if (jam.racha === 8) { ponerPose('iker', 'rie'); saltar_('iker'); }
    if (jam.racha === 12) { ponerPose('ane', 'rie'); saltar_('ane'); }
  }
  function saltar_(k) { const P = pj[k]; if (!P) return; P.el.classList.remove('salta'); void P.el.offsetWidth; P.el.classList.add('salta'); }
  let intentos = 0;
  function acabarJam() {
    const { l, J, eventos, tA, total, spb, piezas, escucha, extras, timers, inicio, puntos: jpuntos, pizarraEl: jpiz, opts: jopts, clave: jam_clave, barras, aguantado, compasesOk, cortado } = jam;
    const jam_puntos = (i, g) => { jpuntos[i]?.classList.add(g); };
    if (jpiz && !escucha && !barras) jpiz.innerHTML = pentagrama(J.patron || { [J.pieza]: 'xxxx' }, { ...jopts, grades: jam.gradesDe(eventos, Infinity) });
    jam = null;
    timers.forEach(clearTimeout);
    piezas.forEach(k => zonas[k].classList.remove('pide', 'guia'));
    cine.classList.remove('en-jam');
    const c = getCtx(), tf = Math.max(c.currentTime + 0.05, tA + total * spb);
    setTimeout(() => jamHud.classList.remove('ver'), 900);
    const sigueCon = () => { modo = 'leer'; if (l.ok?.entra) { const P = pj[l.ok.entra]; if (P) { P.el.classList.remove('ausente'); P.el.classList.add('salta'); } } if (l.ok && l.ok.p) { if (l.ok.pose) ponerPose(l.ok.p, l.ok.pose); mirar(l.ok.p); actual = l.ok; decir(l.ok); sigue.classList.add('ver'); } else if (l.ok) { cola.unshift(l.ok); siguiente(); } else siguiente(); };
    if (escucha) {
      const b = banda; banda = null; if (b) { b.final(tf); setTimeout(() => b.parar(true), 1800); }
      modo = 'espera'; setTimeout(sigueCon, 900); return;
    }
    if (barras) {
      // El aguante no se aprueba ni se suspende: se apunta hasta dónde has llegado (y el récord)
      const tfa = c.currentTime + 0.05, b = banda; banda = null; if (b) { b.final(tfa); setTimeout(() => b.parar(true), 1800); }
      if (cortado) cortarToma(); // los clicks del compás que ya estaba programado
      // Sin ningún compás limpio no hay marca (antes apuntaba el tempo de salida: «70 BPM · ¡Récord!» sin tocar una nota)
      let record = 0; try { record = estado().aguante || 0; if (!AUTO && aguantado) cambiar(x => { x.aguante = Math.max(x.aguante || 0, aguantado); }); } catch { /* sin estado */ } // (en auto no se apunta nada)
      const el = h('div', { class: 'cn-veredicto ' + (aguantado ? 'bien' : 'casi') }, h('b', {}, aguantado ? aguantado + ' BPM' : 'Ni un compás'), h('span', {}, aguantado > record ? '¡Récord!' : record ? 'Tu récord: ' + record : 'Sigue el click y aguanta'), h('small', {}, compasesOk === 1 ? '1 compás bien' : `${compasesOk} compases bien`));
      fx.append(el); setTimeout(() => el.remove(), 3800);
      sello(fx, cortado ? '¡HASTA AQUÍ!' : '¡ENTERO!', { y: '34%', grande: true }); chispas(fx, W / 2, H * 0.4, 40, 2.2); sacudir(true);
      modo = 'espera'; setTimeout(sigueCon, 3200); return;
    }
    if (J.libre) { const b = banda; banda = null; if (b) { b.final(tf); setTimeout(() => b.parar(true), 1800); } sello(fx, '¡ESO!', { y: '34%', grande: true }); chispas(fx, W / 2, H * 0.4, 30, 1.8); modo = 'espera'; setTimeout(sigueCon, 1500); return; }
    const buenos = eventos.filter(e => e.hecho && e.hecho !== 'f').length;
    const perfectos = eventos.filter(e => e.hecho === 'p').length;
    const score = Math.max(0, Math.round((buenos - extras / 2) / eventos.length * 100));
    const bien = score >= Math.round((J.minimo ?? 0.6) * 100);
    intentos++;
    // Toma en bucle (p. ej. el arranque del bar): se repite sola, sin avisos, hasta que sale; entonces sigue la historia
    if (J.bucle) {
      intentos = 0;
      if (!bien) { banda?.parar(true); banda = null; modo = 'espera'; setTimeout(() => { modo = 'leer'; cola.unshift(l); siguiente(); }, 1100); return; }
      try { cambiar(x => { x.ejercicios = x.ejercicios || {}; x.ejercicios[jam_clave] = true; }); } catch { /* sin estado */ }
      const b = banda; banda = null; b?.final(tf); setTimeout(() => b?.parar(true), 1800);
      sello(fx, '¡ESO!', { y: '34%', grande: true }); chispas(fx, W / 2, H * 0.4, 30, 1.8);
      modo = 'espera'; setTimeout(sigueCon, 1500); return;
    }
    // Ahora sí: los puntos y el pentagrama se colorean, y el veredicto (desviación media y regularidad)
    eventos.forEach((e, i) => { if (e.hecho) jam_puntos(i, e.hecho); });
    const errs = eventos.filter(e => e.err !== undefined).map(e => e.err);
    const desv = errs.length ? Math.round(errs.reduce((a, x) => a + Math.abs(x), 0) / errs.length * 1000) : null;
    const media = errs.length ? errs.reduce((a, x) => a + x, 0) / errs.length : 0;
    const ts = eventos.filter(e => e.err !== undefined).map(e => e.t + e.err);
    const ioi = ts.slice(1).map((t, i) => t - ts[i]).filter(x => x > 0.1);
    const mIoi = ioi.length ? ioi.reduce((a, x) => a + x, 0) / ioi.length : 0;
    const cv = ioi.length > 2 ? Math.sqrt(ioi.reduce((a, x) => a + (x - mIoi) ** 2, 0) / ioi.length) / mIoi : null;
    const regular = cv === null ? '' : cv < 0.05 ? 'muy regular' : cv < 0.1 ? 'regular' : 'a bandazos';
    const tendencia = desv === null ? '' : media < -0.03 ? 'te adelantas' : media > 0.03 ? 'te atrasas' : 'encima del click';
    veredicto({ score, desv, regular, tendencia, bien, examen: !!J.examen });
    if (bien && !AUTO) try { cambiar(x => { x.ejercicios = x.ejercicios || {}; x.ejercicios[jam_clave] = true; }); } catch { /* sin estado */ }
    if (J.examen && (bien || intentos >= 3) && !AUTO) {
      // La prueba se guarda como la clase: da las estrellas de la canción en la gira
      const est = score >= 90 ? 3 : score >= 75 ? 2 : score >= 60 ? 1 : 0;
      api.guardarSesion({ juego: 'clase', puntuacion: score, minutos: (Date.now() - inicio) / 60000, detalles: { leccion: E.leccion || id, xp: 12 + est * 4 } }).catch(err => console.error(err));
    }
    // Escalera de tempo: si ha salido limpio y quedan escalones, se repite un poco más rápido (regla de la pedagogía)
    const esc = J.escalera;
    if (bien && esc && (J.paso ?? 0) < esc.length - 1 && !J.examen) {
      banda?.final(tf); const b0 = banda; banda = null; setTimeout(() => b0?.parar(true), 1800);
      sello(fx, '¡BIEN! UN POCO MÁS RÁPIDO', { y: '34%', grande: true }); chispas(fx, W / 2, H * 0.4, 30, 1.8);
      const paso = (J.paso ?? 0) + 1;
      intentos = 0; // cada escalón tiene sus tres intentos (antes se arrastraban y al tercer escalón un fallo ya era «SEGUIMOS»)
      modo = 'espera';
      setTimeout(() => {
        // Si Ane se ha ido de la escena (rato a solas), lo dice el narrador: antes la frase la traía de vuelta
        modo = 'leer'; if (quienCuenta() === 'ane') { mirar('ane'); ponerPose('ane', E.sentados ? 'sentada' : 'rie'); }
        actual = { p: quienCuenta(), t: l.sube || FRASES.sube };
        decir(actual); sigue.classList.add('ver');
        cola.unshift({ ...l, indice: l.indice ?? E.guion.indexOf(l), jam: { ...J, bpm: esc[paso], paso } });
      }, 1200);
      return;
    }
    if (bien || intentos >= 3) {
      intentos = 0;
      banda?.final(tf);
      const b = banda; banda = null; setTimeout(() => b?.parar(true), 1800);
      if (bien) { sello(fx, perfectos >= eventos.length * 0.75 ? '¡BRUTAL!' : score >= 75 ? '¡MUY BIEN!' : '¡SUENA A BANDA!', { y: '34%', grande: true }); chispas(fx, W / 2, H * 0.4, 40, 2.2); sacudir(true); }
      else sello(fx, 'SEGUIMOS', { y: '34%', color: '#fb923c', grande: true });
      if (bien) for (const [k, p] of Object.entries(l.reac || {})) { ponerPose(k, p); saltar_(k); }
      modo = 'espera';
      setTimeout(sigueCon, 2600);
    } else {
      // Otra vez: Ane te anima y se repite
      banda?.parar(true); banda = null;
      modo = 'espera';
      setTimeout(() => {
        modo = 'leer'; if (quienCuenta() === 'ane') { mirar('ane'); ponerPose('ane', E.sentados ? 'sentada' : 'explica'); } // (en el bar, ponerPose ya la deja sentada)
        actual = { p: quienCuenta(), t: l.otraVez || FRASES.otraVez };
        decir(actual); sigue.classList.add('ver');
        cola.unshift(l);
      }, 700);
    }
  }
  const tecla = ev => {
    if (ev.repeat || ev.metaKey || ev.ctrlKey || ajustando) return;
    // En la cartela de título, Enter o espacio empiezan (antes solo valía tocar la pantalla)
    if (modo === 'titulo') { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); empezar(); } return; }
    const k = TECLAS[ev.key.toLowerCase()];
    if (k) { ev.preventDefault(); golpe(k, ev); return; }
    if (ev.key === 'Escape') { accionBateria('salir'); return; }
    if (ev.key === 'Enter' || ev.key === 'ArrowRight') { ev.preventDefault(); avanzar(); }
  };
  window.addEventListener('keydown', tecla);

  // ---------- Controlar la app con la batería ----------
  // Fuera de las tomas, la batería también maneja los menús: tom-tom-bombo («tu-ku-tum») = salir; bombo + crash a la vez = decidir;
  // charles = subir; caja = bajar. (Con batería electrónica por MIDI, con el micro, con el teclado o tocando la pantalla.)
  const gesto = { hits: [], foco: 0 };
  const esTom = x => x === 't1' || x === 't2' || x === 'ft';
  function gestos(k) {
    const t = performance.now();
    gesto.hits = gesto.hits.filter(x => t - x.t < 1100).concat({ k, t });
    const n = gesto.hits.length, u = gesto.hits[n - 1], p = gesto.hits[n - 2], q = gesto.hits[n - 3];
    if (p && ((u.k === 'bd' && p.k === 'cr') || (u.k === 'cr' && p.k === 'bd')) && u.t - p.t < 170) { gesto.hits = []; accionBateria('ok'); return; }
    if (q && esTom(q.k) && esTom(p.k) && u.k === 'bd' && u.t - q.t < 1000) { gesto.hits = []; accionBateria('salir'); return; }
    if (u.k === 'hh') accionBateria('arriba'); else if (u.k === 'sd') accionBateria('abajo');
  }
  function opcionesFoco() {
    if (panel.classList.contains('ver')) return [...panel.querySelectorAll('.cn-panel-item:not(.bloqueado), .cn-panel-cerrar')];
    if (modo === 'libre' && menu?.classList.contains('ver')) return [...menu.querySelectorAll('.cn-fin-btn, .cn-atajo')];
    return [];
  }
  function pintarFoco() {
    const os = opcionesFoco(); document.querySelectorAll('.cn-foco').forEach(x => x.classList.remove('cn-foco'));
    if (!os.length) return;
    gesto.foco = (gesto.foco + os.length) % os.length; os[gesto.foco].classList.add('cn-foco'); os[gesto.foco].scrollIntoView?.({ block: 'nearest' });
  }
  function accionBateria(a) {
    if (panel.classList.contains('ver')) {
      if (a === 'salir') { cerrarPanel(); return; }
      if (a === 'arriba') { gesto.foco--; pintarFoco(); return; }
      if (a === 'abajo') { gesto.foco++; pintarFoco(); return; }
      if (a === 'ok') { (opcionesFoco()[gesto.foco] || panel.querySelector('.cn-panel-cerrar'))?.click(); return; }
    }
    if (reel.classList.contains('ver')) { if (a === 'ok' || a === 'salir') reel.querySelector('.cn-reel-sigue')?.click(); return; }
    if (modo === 'libre' && menu?.classList.contains('ver')) {
      if (a === 'arriba') { gesto.foco--; pintarFoco(); } else if (a === 'abajo') { gesto.foco++; pintarFoco(); }
      else if (a === 'ok') { (opcionesFoco()[gesto.foco] || menu.querySelector('.cn-fin-btn'))?.click(); }
      return;
    }
    if (modo === 'leer' && a === 'ok') avanzar();
  }
  // Batería electrónica (MIDI): se activa desde el Módulo
  let midiIn = null, tomAlt = false;
  async function iniciarMidi() {
    if (midiIn || !midiDisponible()) return;
    try {
      midiIn = await escucharMidi((voz, t, _fuerza, fina) => {
        const hayKit = !E.piezas; // en el bar, la mesa y el vaso hacen de bombo/caja y charles/crash
        // La pieza exacta: el ride es el ride y cada tom, el suyo (antes el ride contaba como charles, los toms se alternaban y el goliat no existía)
        let k = fina || voz;
        if (k === 'tom') k = (tomAlt = !tomAlt) ? 't1' : 't2'; // un tom que no conocemos
        // Si la toma no pide esa pieza pero sí su hermana, vale: el ride por el charles, un tom por otro
        if (jam && !jam.piezas.includes(k)) { if (k === 'rd' && jam.piezas.includes('hh')) k = 'hh'; else if (esTom(k)) k = ['t1', 't2', 'ft'].find(x => jam.piezas.includes(x)) || k; }
        if (!hayKit) k = (voz === 'hh' || voz === 'cr') ? 'vaso' : 'mesa';
        if (zonas[k]) golpe(k, t);
        if (!hayKit) gestosMesa(voz);
      });
    } catch { midiIn = null; }
  }
  // En el bar no hay kit entero: los gestos se miran con las piezas reales que mandó la batería
  function gestosMesa(voz) { gestos(voz === 'tom' ? 't1' : voz); }
  function pararMidi() { try { midiIn?.parar(); } catch { /* nada */ } midiIn = null; }
  try { if (localStorage.getItem('tutupa.cine.midi') === '1') iniciarMidi(); } catch { /* nada */ }

  // ---------- Guion ----------
  const cola = [...E.guion];
  let modo = 'titulo';
  function avanzar() {
    if (terminado || modo === 'libre') return;
    if (escribiendo) { terminarTexto(); return; }
    pararAuto();
    if (modo === 'toca' || modo === 'fin' || modo === 'jam' || modo === 'espera' || modo === 'elige') return;
    siguiente();
  }
  cine.addEventListener('pointerdown', ev => { if (ev.target.closest('button')) return; if (modo === 'titulo') { empezar(); return; } avanzar(); });

  function siguiente() {
    if (terminado) return;
    pararAuto();
    const l = cola.shift();
    if (!l) { if (enLibre) { aLibre(); return; } acabar(); return; }
    // si: la línea solo sale si lo que elegiste antes coincide (p. ej. { si: { unai: 'se queda' } })
    if (l.si && !Object.entries(l.si).every(([k, v]) => (estado()[k] ?? null) === v)) { siguiente(); return; }
    if (l.saludo) { siguiente(); return; } // el menú ya no saluda: nadie habla fuera de las escenas
    if (l.libre) { enLibre = true; aLibre(); return; }
    if (l.poses) for (const [k, p] of Object.entries(l.poses)) ponerPose(k, p);
    if (l.pizarra && l.pizarra !== true) { pizarra.innerHTML = pentagrama(l.pizarra.patron, l.pizarra); pizarra.classList.add('ver'); }
    else if (!l.pizarra && !l.jam) pizarra.classList.remove('ver');
    if (l.entra) { const P = pj[l.entra]; if (P) { P.el.classList.remove('ausente'); P.el.classList.add('salta'); } }
    if (l.sale) { const P = pj[l.sale]; if (P) P.el.classList.add('ausente'); } // se va de la escena: ni se ve ni cuenta (cuenta el narrador)
    if (l.musica) musica(l.musica);
    if (l.cam) mirar(l.cam, l.zoom);
    if (l.titulo) { siguiente(); return; } // la cartela de título ya se ha visto al empezar
    if (l.portada) { mostrarPortada(l.portada); return; }
    if (l.reel) { mostrarReel(l); return; }
    if (l.pagina) { mostrarPagina(l.pagina); return; }
    if (l.narra) {
      actual = l; bocadillo.classList.remove('ver'); cartela.textContent = texto(l.narra); cartela.classList.add('ver');
      modo = 'leer'; sigue.classList.add('ver'); callar(); vozFin = 0; hablaK = null;
      const tn = cartela.textContent;
      if (mezcla().voces > 0 && vozLista('narra', tn)) {
        hablar('narra', tn, mezcla().voces).then(v => { if (actual !== l) return; if (v) vozFin = performance.now() + v.dur * 1000; programarSiguiente(tn, cartela); });
      } else programarSiguiente(tn, cartela);
      return;
    }
    cartela.classList.remove('ver');
    if (l.espera) { bocadillo.classList.remove('ver'); modo = 'espera'; sigue.classList.remove('ver'); setTimeout(() => { modo = 'leer'; siguiente(); }, l.espera * 1000); return; }
    if (l.jam) { cartela.classList.remove('ver'); empezarJam(l); return; }
    if (l.toca) {
      modo = 'toca'; sigue.classList.remove('ver');
      cine.classList.add('tocando');
      const z = zonas[l.toca]; z.classList.add('pide');
      pista.textContent = '👇 ' + (l.pista || PZ[l.toca]?.nombre || ''); pista.classList.add('ver');
      espera = { pieza: l.toca, alAcertar: () => {
        z.classList.remove('pide'); pista.classList.remove('ver'); cine.classList.remove('tocando');
        if (l.reac) for (const [k, p] of Object.entries(l.reac)) { ponerPose(k, p); const P = pj[k]; P.el.classList.remove('salta'); void P.el.offsetWidth; P.el.classList.add('salta'); }
        if (l.ok && l.ok.p) {
          // Un momento de espera para que la cámara llegue; mientras, los toques no saltan la reacción
          modo = 'espera';
          if (l.ok.pose) ponerPose(l.ok.p, l.ok.pose); mirar(l.ok.p); actual = l.ok;
          setTimeout(() => { modo = 'leer'; decir(l.ok); sigue.classList.add('ver'); }, 350);
        } else if (l.ok) { modo = 'leer'; cola.unshift(l.ok); siguiente(); } else { modo = 'leer'; siguiente(); }
      } };
      if (AUTO) programarT(() => { if (espera) golpe(l.toca === 'tom' ? 't1' : l.toca); }, 700);
      return;
    }
    // { otra: 'Otra vez entera' }: el alumno repite la última toma las veces que quiera (Gorka, 8/11: sesiones largas)
    if (l.otra) {
      if (!ultimoJam) { siguiente(); return; }
      elegir({ elige: [
        { t: typeof l.otra === 'string' ? l.otra : 'Otra vez', r: { repite: ultimoJam, otra: l } },
        { t: l.sigue || 'Seguimos', r: l.r || null },
      ], defecto: autoOtra ? 0 : 1, tiempo: l.tiempo || 10 });
      autoOtra = false;
      return;
    }
    if (l.elige) { elegir(l); return; }
    if (l.nombre) { pedirNombre(); return; }
    if (l.look) { pedirLook(); return; }
    if (l.fin) {
      modo = 'fin'; sigue.classList.remove('ver'); bocadillo.classList.remove('ver');
      finBox.innerHTML = '';
      const seguir = h('button', { class: 'lb-play cn-fin-btn auto', type: 'button', onclick: ev => { ev.stopPropagation(); acabar(l.fin); } }, h('span', { class: 'lb-play-txt' }, l.boton || 'Seguir'));
      finBox.append(seguir);
      // ¿Qué tal la escena? Si el alumno se pone a opinar, la escena ya no pasa sola a la siguiente
      if (!E.menu && !AUTO) { opinion = cajaOpinion({ escena: id, alTocar: () => { cancelarT(autoT); seguir.classList.remove('auto'); } }); finBox.append(opinion); }
      finBox.classList.add('ver');
      // Y si no tocas, sigue sola a la clase
      autoT = programarT(() => { if (!terminado && modo === 'fin') acabar(l.fin); }, AUTO ? 900 : 7000);
      return;
    }
    if (l.p) {
      if (l.pose) ponerPose(l.p, l.pose);
      if (!l.cam) mirar(l.p, l.zoom);
      modo = 'leer'; sigue.classList.add('ver');
      actual = l; decir(l);
    } else siguiente(); // solo música, cámara o posturas: sigue sola
  }

  // Respondes tú: los botones salen con una barra de tiempo; si no eliges, se queda la de `defecto`
  const opciones = h('div', { class: 'cn-elige' });
  cine.append(opciones);
  // Cada opción tiene su pieza: se puede elegir pulsando el botón o tocando la pieza (en el bar, la mesa y el vaso)
  const PIEZA_OPCION = { bd: 0, sd: 1, hh: 2, t1: 3, t2: 3, mesa: 0, vaso: 1 };
  const NOMBRE_OPCION = E.piezas ? ['Mesa', 'Vaso', 'Pulsa', 'Pulsa'] : ['Bombo', 'Caja', 'Charles', 'Tom'];
  let eligeConPieza = true;
  function elegir(l) {
    modo = 'elige'; sigue.classList.remove('ver');
    const ms = (l.tiempo || 7) * 1000;
    // Una pregunta (con respuesta buena) espera a que contestes: antes, al acabarse el tiempo, se elegía sola la de `defecto`,
    // que en todas las preguntas es la correcta, y no contestar daba «¡BIEN!». Las demás elecciones siguen con su tiempo.
    const espera_ = l.bien !== undefined && !AUTO;
    opciones.innerHTML = '';
    let hecho = false;
    const elegida = (o, b) => {
      if (hecho || terminado) return; hecho = true; cancelarT(autoT);
      b?.classList.add('si');
      opciones.classList.add('elegida');
      // Si era una pregunta: acierto o fallo a la vista
      const i = l.elige.indexOf(o), acierto = l.bien === undefined ? null : i === l.bien;
      if (acierto === true) { sello(fx, '¡BIEN!', { y: '30%', color: '#4ade80', grande: true }); chispas(fx, W / 2, H * 0.35, 24, 1.4); }
      else if (acierto === false) { sello(fx, 'CASI…', { y: '30%', color: '#fb923c', grande: true }); b?.classList.add('mal'); opciones.children[l.bien]?.classList.add('era'); }
      else sello(fx, texto(o.t), { y: '62%', color: '#fff' });
      setTimeout(() => {
        opciones.classList.remove('ver', 'elegida');
        if (o.pon) try { cambiar(x => { for (const [k, v] of Object.entries(o.pon)) { if (k === 'genero' || k === 'look') { x.avatar = x.avatar || {}; x.avatar[k] = v; } else if (k === 'bandaNombre') x.banda = v; else x[k] = v; } }); if (o.pon.papel) cine.style.setProperty('--papel', o.pon.papel); } catch { /* sin estado */ }
        const r = o.r; modo = 'leer';
        if (r && r.repite) { cola.unshift(r.repite, r.otra); siguiente(); return; } // «otra vez»: la toma y, después, la misma pregunta
        if (!r || !r.p) { if (r) cola.unshift(r); siguiente(); return; } // sin respuesta, o una cartela del narrador: sigue el guion
        if (r.pose) ponerPose(r.p, r.pose); mirar(r.p, r.zoom); actual = r; decir(r);
      }, acierto === null ? 650 : 1400);
    };
    l.elige.forEach((o, i) => {
      const b = h('button', { class: 'cn-op', type: 'button', style: { animationDelay: i * 0.08 + 's' } }, h('i', { class: 'cn-op-pieza' }, NOMBRE_OPCION[i] || ['A', 'B', 'C', 'D'][i]), texto(o.t));
      b.addEventListener('pointerdown', ev => { ev.stopPropagation(); elegida(o, b); });
      opciones.append(b);
    });
    const barra = h('i', { class: 'cn-op-tiempo' });
    opciones.append(barra);
    opciones.classList.add('ver');
    barra.style.transition = 'none'; barra.style.width = '100%'; void barra.offsetWidth;
    if (espera_) { barra.style.width = '0'; return; }
    barra.style.transition = `width ${ms}ms linear`; barra.style.width = '0';
    autoT = programarT(() => { const i = l.defecto ?? 0; elegida(l.elige[i], opciones.children[i]); }, AUTO ? 600 : ms);
  }

  // Las voces de toda la escena se cargan desde el principio (si no están grabadas, bips)
  const genero = l => { if (l?.p && l.t) cargarVoz(l.p, texto(l.t)); };
  try {
    E.guion.forEach(l => { genero(l); genero(l.ok); l.elige?.forEach(o => genero(o.r)); if (l.narra) cargarVoz('narra', texto(l.narra)); });
    // Y las de las viñetas de las páginas de cómic (no se cargaban y, aunque estuvieran grabadas, salían mudas)
    E.guion.forEach(l => { if (l.pagina) for (const v of (l.pagina.vinetas || l.pagina)) { if (v.p && v.t) cargarVoz(v.p, texto(v.t)); else if (v.narra) cargarVoz('narra', texto(v.narra)); } });
    FRASES.cuenta.forEach(t => cargarVoz('ane', t)); cargarVoz('ane', FRASES.otraVez);
  } catch { /* sin audio */ }

  // ---------- El local libre (pantalla de inicio) ----------
  let enLibre = false, charlaT = 0, menu = null;
  function aLibre() {
    modo = 'libre'; pararAuto(); sigue.classList.remove('ver'); opciones.classList.remove('ver');
    mirar('todos');
    // El bocadillo se va cuando acaba de hablar
    clearTimeout(breveT);
    const ocultar = () => { if (modo !== 'libre') return; if (vozFin > performance.now()) { breveT = setTimeout(ocultar, vozFin - performance.now() + 500); return; } bocadillo.classList.remove('ver'); Object.values(pj).forEach(P => P.el.classList.remove('habla')); };
    breveT = setTimeout(ocultar, 2600);
    if (!menu) montarMenu();
    menu.classList.add('ver');
  }
  // En el menú nadie habla: tocar a alguien solo le hace saltar (las conversaciones, dentro de las escenas)
  function charlar(k) { saltar_(k); }
  function montarMenu() {
    // Lo siguiente que toca: el próximo ensayo o canción de la gira; si la sala está cerrada, un bolo
    const e = estado();
    let sig = { txt: 'Empezar', sub: '', ir: '/cine/local' };
    // Lo siguiente de la hora 1 (el bar ya se ha visto): la primera escena de la secuencia que no esté hecha
    const hechas = e.escenas || {};
    const pend = SECUENCIA.filter(x => x !== 'bar').find(x => !hechas[x]);
    if (pend) {
      const g = grupoDe(pend), del = SECUENCIA.filter(x => grupoDe(x) === g), mem = MEMORIAS.find(m => m[0] === g);
      sig = { txt: TITULOS[pend] || pend, sub: pend === 'marco' ? 'Empezar la historia' : `${mem?.[2] || ''} · ${del.indexOf(pend) + 1} de ${del.length}`, ir: '/cine/' + pend };
    } else sig = { txt: 'Fin de la gira', sub: 'Vuelve a vivirla en Memorias', ir: '/cine/marco' };
    const ir = ruta => ev => { ev.stopPropagation(); if (estado().mision?.ruta !== ruta) { try { const sala = salaActual(estado()); const i = sala.canciones.findIndex(c => c.ruta === ruta); if (i >= 0) empezarCancion(sala.id, i); } catch { /* nada */ } } acabar(ruta); };
    menu = h('div', { class: 'cn-menu' },
      h('div', { class: 'cn-cartel' }, h('small', {}, sig.sub || 'Siguiente'), h('b', {}, sig.txt)),
      h('button', { class: 'lb-play cn-fin-btn', type: 'button', onclick: ir(sig.ir) }, h('span', { class: 'lb-play-txt' }, '¡A TOCAR!')),
      h('div', { class: 'cn-atajos' },
        // Cuatro grupos, con nombres de lo que se hace. Dentro, cada cosa tiene su texto de una línea.
        pestana('book', 'Aprender', () => abrirPanel('Aprender', 'Lo que Ane te enseña.', [
          { cab: 'Teoría · para verlo otra vez' }, ...teoria(),
          { cab: 'Técnica · con Ane, en tu garaje' }, ...taller('tecnica')])),
        pestana('drum', 'Practicar', () => abrirPanel('Practicar', 'Tú solo, en tu garaje.', [
          ...taller('practica'),
          // El reto de aguante: el ritmo acelera hasta que fallas
          { txt: 'Aguante', sub: e.aguante ? `Tu récord: ${e.aguante}` : 'El ritmo sube hasta que fallas', al: () => acabar('/cine/ep1-aguante') }])),
        // Se desbloquean con la historia: Bolos al acabar las fiestas (ep. 8) y la Gira al empezar la temporada 2
        pestana('users', 'Tocar', () => abrirPanel('Tocar con la banda', 'En el local, y fuera cuando toque.', [
          ...taller('ensayo'),
          ...((e.escenas || {})['ep8-bolo'] ? [{ txt: 'Bolos', sub: 'Tocar en fiestas', al: () => acabar('/bolos') }, { txt: 'Gira', sub: 'Tu mapa de conciertos', al: () => acabar('/gira') }] : [])])),
        pestana('clock', 'Recuerdos', () => abrirPanel('Recuerdos', 'Lo que ya has vivido. Tócalo para volver a verlo.', memorias()))));
    menu.addEventListener('pointerdown', ev => ev.stopPropagation());
    cine.append(menu);
    if (modo === 'libre') menu.classList.add('ver');
  }
  // Las pestañas del garaje: paneles sobre el dibujo (nada de menú de app)
  const pestana = (ic, txt, al) => h('button', { class: 'cn-atajo', type: 'button', onclick: ev => { ev.stopPropagation(); al(); } }, icon(ic), h('span', {}, txt));
  const panel = h('div', { class: 'cn-panel' });
  cine.append(panel);
  panel.addEventListener('pointerdown', ev => { ev.stopPropagation(); if (ev.target === panel) cerrarPanel(); });
  function abrirPanel(titulo, sub, items) {
    panel.innerHTML = '';
    const lista = h('div', { class: 'cn-panel-lista' }, items.length ? items.map(it => it.cab ? h('small', { class: 'cn-panel-cab-sec' }, it.cab) : h('button', { class: 'cn-panel-item' + (it.bloqueado ? ' bloqueado' : ''), type: 'button', disabled: !!it.bloqueado, onclick: ev => { ev.stopPropagation(); cerrarPanel(); it.al(); } },
      h('b', {}, it.txt), h('small', {}, it.bloqueado ? 'Se desbloquea en la historia' : (it.sub || '')))) : h('p', { class: 'cn-panel-vacio' }, 'Todavía nada. Sigue la historia.'));
    panel.append(h('div', { class: 'cn-panel-tarjeta' },
      h('div', { class: 'cn-panel-cab' }, h('span', {}, h('b', {}, titulo), h('small', {}, sub)),
        h('button', { class: 'cn-panel-x', type: 'button', 'aria-label': 'Cerrar', onclick: ev => { ev.stopPropagation(); cerrarPanel(); } }, '✕')),
      lista,
      h('button', { class: 'cn-op cn-panel-cerrar', type: 'button', onclick: ev => { ev.stopPropagation(); cerrarPanel(); } }, h('i', {}, '✕'), 'Cerrar'),
      h('small', { class: 'cn-panel-ayuda' }, 'Con la batería: charles sube · caja baja · bombo + crash elige · tom, tom, bombo sale')));
    panel.classList.add('ver'); menu?.classList.remove('ver'); gesto.foco = 0; pintarFoco();
  }
  function cerrarPanel() { panel.classList.remove('ver'); if (modo === 'libre') menu?.classList.add('ver'); gesto.foco = 0; pintarFoco(); }
  const hechas = () => estado().escenas || {};
  // MEMORIAS: lo ya vivido, por episodios y en orden. «Desde el principio» arranca en el prólogo y sigue por todas las escenas vividas;
  // cada episodio arranca en su primera escena y sigue hasta acabarlo. Se sale con el ✕, o al llegar a algo que aún no has vivido.
  const verMemoria = (modoMem, primera) => { try { sessionStorage.setItem('tutupa.memoria', modoMem); } catch { /* nada */ } terminado = true; limpiar(); app.go('/cine/' + primera); };
  function memorias() {
    const h_ = hechas(), items = [];
    if (h_[SECUENCIA[0]]) items.push({ txt: 'Desde el principio', sub: 'Todo lo vivido, en orden', al: () => verMemoria('todo', SECUENCIA[0]) });
    for (const [g, txt, sub] of MEMORIAS) {
      const escenas = SECUENCIA.filter(x => grupoDe(x) === g);
      const vistas = escenas.filter(x => h_[x]).length;
      if (!vistas) continue;
      items.push({ txt, sub: sub + (vistas === escenas.length ? ' · completo' : ` · ${vistas} de ${escenas.length}`), al: () => verMemoria(g, escenas[0]) });
    }
    return items;
  }
  function teoria() {
    const h_ = hechas(), vistas = new Set();
    for (const k of SECUENCIA) if (h_[k]) for (const l of CINE[k]?.guion || []) if (l.reel) vistas.add(l.reel);
    return Object.entries(REELS).map(([id, R]) => {
      const linea = Object.values(CINE).flatMap(e => e.guion || []).find(l => l.reel === id);
      return { txt: R.titulo, sub: R.pista || '', bloqueado: !vistas.has(id), al: () => { volverLibre = true; mostrarReel({ reel: id, p: linea?.p, t: linea?.t }); } };
    });
  }
  function taller(k) {
    const h_ = hechas();
    return (TALLER_MENU[k] || []).map(it => ({ txt: it.txt, sub: it.sub, bloqueado: !!it.req && !h_[it.req], al: () => acabar('/cine/' + it.id) }));
  }
  let volverLibre = false;

  // Tu nombre y tu look, dentro de la conversación (escena del bar)
  function pedirNombre() {
    modo = 'elige'; sigue.classList.remove('ver');
    const e = estado();
    const inp = h('input', { class: 'cn-input', type: 'text', maxlength: 16, placeholder: 'Tu nombre', value: e.apodo || app.session?.alias || '', autocomplete: 'off' });
    const ok = h('button', { class: 'cn-op si', type: 'button' }, h('i', {}, '✓'), 'Soy yo');
    const panel = h('div', { class: 'cn-elige ver cn-form' }, h('label', { class: 'cn-form-lbl' }, '¿Cómo te llamas?'), inp, ok);
    panel.addEventListener('pointerdown', ev => { ev.stopPropagation(); if (ev.target === panel) cerrarPanel(); });
    panel.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') ok.click(); });
    const listo = () => { const n = inp.value.trim().slice(0, 16); try { cambiar(x => { x.apodo = n || x.apodo || null; }); } catch { /* nada */ } panel.remove(); if (volverLibre) { volverLibre = false; aLibre(); } else { modo = 'leer'; siguiente(); } };
    ok.addEventListener('click', ev => { ev.stopPropagation(); listo(); });
    cine.append(panel); setTimeout(() => inp.focus(), 300);
    if (AUTO) programarT(() => { if (!inp.value) inp.value = 'Prueba'; ok.click(); }, 600);
  }
  function pedirLook() {
    modo = 'elige'; sigue.classList.remove('ver');
    const e = estado(), g = e.avatar?.genero || 'chica';
    const looks = LOOKS.filter(l => l.genero === g);
    const panel = h('div', { class: 'cn-elige ver cn-looks' }, h('label', { class: 'cn-form-lbl' }, 'Así soy yo'),
      h('div', { class: 'cn-looks-fila' }, looks.map(l => h('button', { class: 'cn-look' + (e.avatar?.look === l.id ? ' si' : ''), type: 'button', style: { '--c': l.fondo }, onclick: ev => {
        ev.stopPropagation();
        try { cambiar(x => { x.avatar = x.avatar || {}; x.avatar.genero = g; x.avatar.look = l.id; }); } catch { /* nada */ }
        panel.remove(); sello(fx, l.nombre, { y: '30%', color: '#fff' }); modo = 'leer'; siguiente();
      } }, h('img', { src: cuerpoAvatar({ look: l.id }), alt: l.nombre, draggable: 'false' }), h('b', {}, l.nombre)))));
    panel.addEventListener('pointerdown', ev => { ev.stopPropagation(); if (ev.target === panel) cerrarPanel(); });
    cine.append(panel);
    if (AUTO) programarT(() => panel.querySelector('.cn-look')?.click(), 600);
  }

  // ---------- Novela gráfica: páginas de viñetas y portadas ----------
  const comic = h('div', { class: 'cn-comic' });
  cine.append(comic);
  try { const papel = estado().papel; if (papel) cine.style.setProperty('--papel', papel); } catch { /* sin estado */ }
  comic.addEventListener('pointerdown', ev => { ev.stopPropagation(); comic._adelantar?.(); });
  function mostrarPagina(pg) {
    const vs = pg.vinetas || pg;
    modo = 'pagina'; pararAuto(); callar();
    sigue.classList.remove('ver'); bocadillo.classList.remove('ver'); cartela.classList.remove('ver'); pizarra.classList.remove('ver');
    comic.innerHTML = ''; comic.className = 'cn-comic ver n' + vs.length;
    const els = vs.map(v => {
      const el = h('div', { class: 'cn-vineta' + (v.ancha ? ' ancha' : ''), style: { backgroundImage: `url(${v.fondo || E.fondo})`, backgroundPosition: v.foco || '50% 60%', backgroundSize: v.zoom ? (v.zoom * 100) + '% auto' : 'cover' } });
      for (const [k, pz] of Object.entries(v.pj || {})) {
        const P = typeof pz === 'string' ? { pose: pz } : pz, G = GENTE[k];
        if (G) el.append(h('img', { class: 'cn-v-pj', src: G.poses[P.pose] || G.poses.base, alt: G.nombre, draggable: 'false', style: { left: (P.x ?? 50) + '%', height: Math.min(P.alto ?? 84, v.p === k ? 62 : 94) + '%' } })); // quien habla se queda por debajo del bocadillo: nunca le tapa la cara
      }
      if (v.ono) { const xs = Object.values(v.pj || {}).map(z => (typeof z === 'string' ? 50 : (z.x ?? 50))); const lado = xs.length ? (xs.reduce((a, x) => a + x, 0) / xs.length >= 50 ? 24 : 76) : 50; el.append(h('b', { class: 'cn-ono', style: { left: lado + '%' } }, v.ono)); } // la onomatopeya, al lado de quien está, no encima
      if (v.narra) el.append(h('div', { class: 'cn-v-cartela' }, texto(v.narra)));
      if (v.p && GENTE[v.p]) el.append(h('div', { class: 'cn-v-boc', style: { '--c': GENTE[v.p].color } }, h('b', {}, GENTE[v.p].nombre), h('p', {}, texto(v.t))));
      return el;
    });
    comic.append(...els);
    let i = 0, t = 0, turno = 0; // turno: si tocas para adelantar mientras habla una viñeta, la espera de esa voz ya no cuenta
    const cerrar = () => { turno++; cancelarT(t); comic._adelantar = null; comic.classList.remove('ver'); callar(); modo = 'leer'; siguiente(); };
    const abrir = async () => {
      cancelarT(t);
      if (terminado) return;
      if (i >= vs.length) { cerrar(); return; }
      const mio = ++turno;
      const v = vs[i], el = els[i]; i++;
      el.classList.add('ver');
      let ms = AUTO ? 500 : 1400 + ((v.t || v.narra || '').length) * 55;
      const quien = v.p || (v.narra ? 'narra' : null), txt = v.t ? texto(v.t) : v.narra ? texto(v.narra) : '';
      if (quien && txt && mezcla().voces > 0 && vozLista(quien, txt)) {
        const r = await hablar(quien, txt, mezcla().voces);
        if (mio !== turno || terminado) return;
        if (r) { await r.fin; if (mio !== turno || terminado) return; ms = 700; }
      }
      t = programarT(abrir, ms);
    };
    comic._adelantar = abrir;
    abrir();
  }
  // Reel: una explicación animada e interactiva (vertical, como una story) con lo que dice el personaje
  const reel = h('div', { class: 'cn-reel' });
  cine.append(reel);
  let reelVivo = null;
  function mostrarReel(l) {
    const R = REELS[l.reel];
    if (!R) { if (l.p) { actual = l; decir(l); modo = 'leer'; sigue.classList.add('ver'); } else siguiente(); return; }
    modo = 'pagina'; pararAuto(); callar();
    sigue.classList.remove('ver'); bocadillo.classList.remove('ver'); cartela.classList.remove('ver'); pizarra.classList.remove('ver');
    reel.innerHTML = '';
    const lienzo = h('div', { class: 'cn-reel-lienzo' });
    const G = l.p ? GENTE[l.p] : null;
    const cab = h('div', { class: 'cn-reel-cab' }, h('b', {}, R.titulo), h('small', {}, R.pista || ''));
    const pie = G ? h('div', { class: 'cn-reel-boc', style: { '--c': G.color } }, h('b', {}, G.nombre), h('p', {}, texto(l.t))) : null;
    const btn = h('button', { class: 'cn-op si cn-reel-sigue', type: 'button' }, h('i', {}, '▶'), 'Seguir');
    const tarjeta = h('div', { class: 'cn-reel-tarjeta' }, cab, lienzo, pie, btn);
    reel.append(tarjeta); reel.classList.add('ver'); menu?.classList.remove('ver');
    const api = {
      bpm: l.bpm || 70, getCtx, playClick, ahora: () => oidoAhora(),
      golpe: k => { try { if (getCtx().state !== 'running') unlock(); const t = getCtx().currentTime + 0.003, v = mezcla().bateria; if (k === 'hhOpen') playHat(t, 2, v); else SONIDO[k]?.(t, v); } catch { /* sin audio */ } },
      golpeEn: (k, t) => { try { SONIDO[k]?.(t, mezcla().bateria * 0.8); } catch { /* sin audio */ } },
      alGolpe: cb => { reelGolpe = cb; }, // avisa de cada golpe real (pantalla, teclas, MIDI o micro) mientras el reel está abierto
    };
    try { reelVivo = R.montar(lienzo, api); } catch (e) { console.error(e); reelVivo = null; }
    const cerrar = () => { try { reelVivo?.parar(); } catch { /* nada */ } reelVivo = null; reelGolpe = null; reel.classList.remove('ver'); callar(); if (volverLibre) { volverLibre = false; aLibre(); return; } modo = 'leer'; siguiente(); };
    btn.addEventListener('click', ev => { ev.stopPropagation(); cerrar(); });
    tarjeta.addEventListener('pointerdown', ev => ev.stopPropagation());
    // Habla y, si el reel no es interactivo, sigue solo; si lo es, se queda hasta que pulses «Seguir»
    if (AUTO) programarT(() => { if (reel.classList.contains('ver')) cerrar(); }, 1500);
    else if (G && mezcla().voces > 0 && vozLista(l.p, texto(l.t))) hablar(l.p, texto(l.t), mezcla().voces).then(r => { if (r && !R.pista) r.fin.then(() => setTimeout(() => { if (reel.classList.contains('ver')) cerrar(); }, 1200)); });
    else if (!R.pista) setTimeout(() => { if (reel.classList.contains('ver')) cerrar(); }, 1500 + (l.t || '').length * 55);
  }
  function mostrarPortada(po) {
    modo = 'pagina'; pararAuto(); callar();
    comic.innerHTML = ''; comic.className = 'cn-comic ver portada';
    const el = h('div', { class: 'cn-vineta ancha ver', style: { backgroundImage: `url(${po.fondo || E.fondo})`, backgroundPosition: po.foco || '50% 50%' } });
    for (const [k, pz] of Object.entries(po.pj || {})) { const P = typeof pz === 'string' ? { pose: pz } : pz, G = GENTE[k]; if (G) el.append(h('img', { class: 'cn-v-pj', src: G.poses[P.pose] || G.poses.base, alt: G.nombre, draggable: 'false', style: { left: (P.x ?? 70) + '%', height: (P.alto ?? 80) + '%' } })); }
    el.append(h('div', { class: 'cn-portada-txt' }, h('small', {}, po.num || ''), h('b', {}, po.titulo || E.sub || ''), po.sub ? h('span', {}, po.sub) : null, h('i', {}, 'Toca para abrir')));
    comic.append(el);
    const cerrar = () => { comic._adelantar = null; comic.classList.remove('ver'); modo = 'leer'; siguiente(); };
    comic._adelantar = cerrar;
    const t = programarT(cerrar, AUTO ? 800 : 5000);
    comic._adelantar = () => { cancelarT(t); cerrar(); };
  }
  // El veredicto de una toma: una viñeta de resultado (nota, desviación media y regularidad)
  function veredicto({ score, desv, regular, tendencia, bien, examen }) {
    const el = h('div', { class: 'cn-veredicto' + (bien ? ' bien' : ' casi') },
      h('b', {}, (examen ? 'PRUEBA · ' : '') + score + ' %'),
      h('span', {}, bien ? (score >= 90 ? '¡Clavado!' : score >= 75 ? '¡Muy bien!' : '¡Bien!') : 'Casi…'),
      desv !== null ? h('small', {}, [`±${desv} ms`, regular, tendencia].filter(Boolean).join(' · ')) : null); // (con una sola toma corta no hay «regularidad»: sin separadores vacíos)
    fx.append(el);
    setTimeout(() => el.remove(), 2500);
  }

  function empezar() {
    if (modo !== 'titulo') return;
    modo = 'leer';
    // Ya has visto el principio de la historia; y la clase que viene después cuenta para la gira
    try { if (E.mision && !estado().mision) empezarCancion(...E.mision); cambiar(x => { x.prologo = true; }); } catch { /* sin estado */ }
    try { unlock(); ambiente(); } catch { /* sin audio */ } // sin crash de entrada: nada de sonidos de interfaz
    if (!E.menu) keepAwake(true); // la escena va sola como un vídeo: que no se apague la pantalla del móvil (antes solo en bolos y Practicar)
    titulo.classList.add('fuera');
    setTimeout(() => titulo.remove(), 900);
    siguiente();
  }

  let opinion = null; // la caja de opinión del final de la escena
  function acabar(ruta) {
    if (terminado) return;
    try { opinion?.enviar(); } catch { /* sin opinión */ }
    terminado = true;
    if (!E.menu && !AUTO) try { cambiar(x => { x.escenas = x.escenas || {}; x.escenas[id] = x.escenas[id] || Date.now(); }); } catch { /* sin estado */ } // (en auto, la app ha jugado sola: no cuenta; se guarda la fecha de la primera vez, para que el profe vea el ritmo)
    limpiar();
    // Viendo una memoria: pasa a la siguiente escena ya vivida (del mismo episodio, o de todo si es «Desde el principio»); si no, vuelve al garaje
    let mem = null; try { mem = sessionStorage.getItem('tutupa.memoria'); } catch { /* nada */ }
    if (mem && !E.menu) {
      const sig = SECUENCIA[SECUENCIA.indexOf(id) + 1];
      if (sig && (estado().escenas || {})[sig] && (mem === 'todo' || grupoDe(sig) === mem)) { app.go('/cine/' + sig); return; }
      try { sessionStorage.removeItem('tutupa.memoria'); } catch { /* nada */ }
      app.go('/'); return;
    }
    if (mem && E.menu) { try { sessionStorage.removeItem('tutupa.memoria'); } catch { /* nada */ } }
    app.go(ruta || E.guion.find(l => l.fin)?.fin || (E.menu ? '/cine/local' : '/'));
  }
  // Al volver a la pestaña el navegador ha soltado el bloqueo de pantalla: se pide otra vez
  const despierta = () => { if (document.visibilityState === 'visible' && !terminado && !E.menu && modo !== 'titulo') keepAwake(true); };
  document.addEventListener('visibilitychange', despierta);
  function limpiar() {
    document.removeEventListener('visibilitychange', despierta); keepAwake(false); cortarToma(); callarCuenta();
    clearInterval(escribiendo); clearInterval(prog); cancelarT(autoT); clearTimeout(charlaT); clearTimeout(breveT); try { reelVivo?.parar(); } catch { /* nada */ } cancelAnimationFrame(rafB); ro.disconnect();
    window.removeEventListener('keydown', tecla); pararMidi();
    banda?.parar(true); banda = null; lluvia?.parar(); jam?.timers?.forEach(clearTimeout); jam = null; callar();
  }

  // Cartela del capítulo (y el toque que desbloquea el sonido en el móvil)
  const t0 = E.guion[0]?.titulo ? E.guion[0] : { titulo: E.titulo, sub: E.sub };
  titulo.append(h('small', {}, t0.titulo), h('b', {}, t0.sub), h('span', {}, E.menu ? '▶ Toca para entrar' : '▶ Toca para empezar'));
  if (E.menu) { titulo.classList.add('suave'); cine.classList.add('menu'); }
  if (E.menu) { try { sessionStorage.removeItem('tutupa.memoria'); } catch { /* nada */ } } // en el garaje ya no se está viendo una memoria
  if (E.sentados) cine.classList.add('mesa'); // el bar: las opciones y la pista van sobre la mesa, no sobre la cara
  medir();
  mirar('todos');
  if (AUTO) {
    // Para mirar la escena desde la consola mientras se prueba; y arranca sola si el audio ya está desbloqueado
    window.__cine = { id, get modo() { return modo; }, get jam() { return jam; }, get cola() { return cola; }, get actual() { return actual; }, get terminado() { return terminado; } };
    setTimeout(() => { try { if (modo === 'titulo' && getCtx().state === 'running') empezar(); } catch { /* sin audio */ } }, 400);
    try {
      const c = getCtx(), sp = c.createScriptProcessor(1024, 1, 1), z = c.createGain(); z.gain.value = 0; sp.connect(z); z.connect(c.destination);
      sp.onaudioprocess = () => {
        if (terminado) { try { sp.disconnect(); } catch { /* ya */ } return; }
        const now = c.currentTime;
        for (const d of autoTareas.filter(x => x.t <= now)) { const i = autoTareas.indexOf(d); if (i >= 0) autoTareas.splice(i, 1); try { d.fn(); } catch (e) { console.error(e); } }
        try { jam?.tick?.(); } catch (e) { console.error(e); }
      };
      autoTareas.length = 0;
    } catch (e) { console.error(e); }
  }
  return () => { if (!terminado) { terminado = true; limpiar(); } };
}
