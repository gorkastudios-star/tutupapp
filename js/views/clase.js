// CLASE JUGABLE — una canción de la gira convertida en mini clase por pasos (ver content/clases.js):
// explicación con dibujo → escuchar → tocar en la batería de la pantalla (con feedback que enseña) → prueba final.
// La nota de la prueba se guarda como partida («clase») y da las estrellas de la canción.
import { api } from '../data/store.js';
import { h, icon, toast, seg } from '../ui.js';
import { Metronome, unlock, at, keepAwake, getCtx, outputLatency, playDing, playKick, playSnare, playCrash, playClick, oidoAhora } from '../audio/engine.js';
import { staff } from '../audio/notation.js';
import { crearBanda, bandaActiva, botonBanda } from '../audio/banda.js';
import { VOCES } from '../audio/voces.js';
import { createInput } from '../audio/input.js';
import { mic, micSupported } from '../audio/mic.js';
import { CLASES } from '../content/clases.js';
import { CINE } from '../content/cine.js';
import { OBJETIVO, sala as salaDe } from '../content/historia.js';
import { FONDOS } from '../game/escenario.js';
import { estado } from '../game/estado.js';
import { crearKit, PIEZAS } from '../game/kit.js';
import { retrato, nombreDe, texto, estrellasHTML } from '../game/mision-ui.js';

const ENTRADA_KEY = 'tutupa.clase.entrada';
const CUENTA = { 1: ['1', '2', '3', '4'], 2: ['1', 'y', '2', 'y', '3', 'y', '4', 'y'] };

export async function render(root, { id }, app) {
  if (CINE[id]) { app.go('/cine/' + id); return; } // esa clase se da como ensayo en el local
  const C = CLASES[id];
  if (!C) { app.go('/'); return; }
  const e = estado();
  const vuelta = C.sala ? '/sala/' + C.sala : '/';
  const S = salaDe(C.sala);
  // Fondo: el dibujo del sitio donde pasa la clase, oscurecido, para que se sienta que estás en el bar
  const fondo = FONDOS[C.sala] ? h('div', { class: 'clase-bg', style: { backgroundImage: `url(${FONDOS[C.sala]})` } }) : null;
  const wrap = h('div', { class: 'wrap clase', style: { '--c': S?.color || '#8b5cf6' } }, app.header({ title: C.titulo, back: vuelta }));
  if (fondo) root.append(fondo);
  root.append(wrap);

  const pasos = C.pasos;
  const prog = h('div', { class: 'clase-prog' }, pasos.map(() => h('i')));
  const caja = h('div', { class: 'clase-paso' });
  wrap.append(prog, caja);

  const nota = { aciertos: 0, intentos: 0, examen: null, inicio: Date.now() };
  let i = 0, parar = null;

  function ir(n) {
    if (parar) { try { parar(); } catch (err) { console.error(err); } }
    parar = null; i = n;
    [...prog.children].forEach((x, k) => { x.className = k < i ? 'hecho' : k === i ? 'ahora' : ''; });
    caja.innerHTML = '';
    window.scrollTo(0, 0);
    const p = pasos[i];
    parar = (PASOS[p.tipo] || PASOS.explica)(p) || null;
  }
  const siguiente = () => ir(Math.min(i + 1, pasos.length - 1));

  // ---------- Piezas comunes ----------
  const bocadillo = (quien, t, n) => h('div', { class: 'clase-boca' },
    quien ? h('div', { class: 'clase-quien' }, retrato(quien, n, 58), h('span', {}, nombreDe(quien, n))) : null,
    h('div', { class: 'clase-texto' }, texto(t)));
  const boton = (txt, fn, cls = 'primary') => h('button', { class: `btn ${cls} block big clase-btn`, onclick: fn }, txt);

  // ---------- Pasos ----------
  const PASOS = {
    explica(p) {
      caja.append(...[bocadillo(p.quien, p.t, p.n), dibujo(p), h('div', { class: 'clase-pie' }, boton(p.ok || '¡Entendido!', siguiente))].filter(Boolean));
    },

    // Viñeta de acción: onomatopeya gorda, golpe de batería y lo que pasa
    zas(p) {
      const z = h('div', { class: 'clase-zas' }, h('b', {}, p.zas));
      caja.append(z, h('div', { class: 'clase-narra' }, texto(p.t)), h('div', { class: 'clase-pie' }, boton(p.ok || '¡Vamos!', siguiente)));
      unlock().then(() => { const t = getCtx().currentTime + 0.02; playKick(t); playSnare(t); playCrash(t, 0.6); }).catch(() => {});
      wrap.classList.remove('tiembla'); void wrap.offsetWidth; wrap.classList.add('tiembla');
    },

    pieza(p) {
      let primera = true, hecho = false;
      const pie = h('div', { class: 'clase-pie' });
      const info = h('div', { class: 'clase-dato hidden' });
      const kit = crearKit({ piezas: p.kit || C.kit, banda: e.banda, onGolpe: v => {
        if (hecho) return;
        if (v === p.voz) {
          hecho = true; kit.destacar(null); kit.marcar(v, '¡ESO ES!', 'ok');
          nota.intentos++; if (primera) nota.aciertos++;
          info.textContent = p.dato; info.classList.remove('hidden');
          pie.append(boton('Siguiente', siguiente));
        } else {
          primera = false;
          kit.marcar(v, `Eso es ${articulo(v)}`, 'ko');
          if (p.sinAyuda && p.pista) { info.textContent = 'Pista: ' + p.pista; info.classList.remove('hidden'); }
        }
      } });
      if (!p.sinAyuda) kit.destacar(p.voz);
      unlock().catch(() => {});
      caja.append(bocadillo(p.quien, p.t, p.n), kit.el, info, pie);
      return () => kit.off();
    },

    pregunta(p) {
      let respondida = false;
      const pie = h('div', { class: 'clase-pie' });
      const exp = h('div', { class: 'clase-dato hidden' });
      const oir = () => unlock().then(() => p.ritmo ? sonarRitmo(p.ritmo, p.sub || 2, p.bpm || 80) : VOCES[p.oir].sonar(getCtx().currentTime + 0.05));
      const ops = h('div', { class: 'clase-ops' }, p.ops.map((o, k) => h('button', { class: 'clase-op', onclick: ev => {
        if (respondida) return;
        respondida = true; nota.intentos++;
        const ok = k === p.ok; if (ok) nota.aciertos++;
        playDing(ok);
        ev.currentTarget.classList.add(ok ? 'ok' : 'ko');
        if (!ok) ops.children[p.ok].classList.add('ok');
        exp.textContent = (ok ? '¡Bien! ' : 'Casi. ') + (p.exp || ''); exp.classList.remove('hidden');
        pie.append(boton('Siguiente', siguiente));
      } }, h('b', {}, 'ABC'[k]), Array.isArray(o) ? h('span', { class: 'clase-op-partitura', html: staff(o) }) : o)));
      if (p.ops.some(Array.isArray)) ops.classList.add('partituras');
      caja.append(...[bocadillo(p.quien, p.t, p.n), dibujo(p),
        p.oir || p.ritmo ? h('button', { class: 'btn block clase-oir', onclick: oir }, icon('play'), p.ritmo ? 'Escuchar el ritmo' : 'Escuchar el sonido') : null,
        ops, exp, pie].filter(Boolean));
      if (p.oir || p.ritmo) setTimeout(oir, 400);
    },

    // Tarjetas para descubrir: hay que abrirlas todas para seguir
    tarjetas(p) {
      const vistas = new Set();
      const pie = h('div', { class: 'clase-pie' });
      const info = h('div', { class: 'clase-dato hidden' });
      const grid = h('div', { class: 'clase-cartas' + (p.cartas.some(c => c.baqueta || c.figura) ? ' baquetas' : '') }, p.cartas.map((c, k) => h('button', { class: 'clase-carta', onclick: ev => {
        [...grid.children].forEach(x => x.classList.remove('abierta'));
        ev.currentTarget.classList.add('abierta', 'vista');
        vistas.add(k);
        info.innerHTML = ''; info.append(h('b', {}, c.titulo + ': '), c.x); info.classList.remove('hidden');
        if (c.baqueta) unlock().then(() => VOCES[c.baqueta === 'escobilla' ? 'hh' : 'sd'].sonar(getCtx().currentTime + 0.02));
        if (vistas.size === p.cartas.length && !pie.children.length) pie.append(boton('Siguiente', siguiente));
      } },
        c.baqueta ? h('span', { class: 'carta-dib', html: baquetaSVG(c.baqueta) }) : c.figura ? h('span', { class: 'carta-fig', html: staff(c.figura) }) : h('span', { class: 'carta-num' }, k + 1),
        h('b', {}, c.titulo), h('i', { class: 'carta-ok' }, '✓'))));
      caja.append(bocadillo(p.quien, p.t, p.n), grid, info, h('div', { class: 'tiny dim center' }, `Toca las ${p.cartas.length} para seguir`), pie);
    },

    // Toca en la baqueta el punto por donde se coge (el fulcro, a un tercio del final)
    fulcro(p) {
      let hecho = false, primera = true;
      const pie = h('div', { class: 'clase-pie' });
      const info = h('div', { class: 'clase-dato hidden' });
      const marca = h('i', { class: 'fulcro-marca hidden' });
      const zona = h('i', { class: 'fulcro-zona hidden' });
      const palo = h('div', { class: 'fulcro', onpointerdown: ev => {
        if (hecho) return;
        const r = palo.getBoundingClientRect();
        const f = (ev.clientX - r.left) / r.width; // 0 = punta, 1 = final de la baqueta
        marca.style.left = (f * 100) + '%'; marca.classList.remove('hidden');
        if (f >= 0.58 && f <= 0.8) {
          hecho = true; nota.intentos++; if (primera) nota.aciertos++;
          playDing(true); zona.classList.remove('hidden'); marca.classList.add('ok');
          info.textContent = p.dato; info.classList.remove('hidden'); pie.append(boton('Siguiente', siguiente));
        } else {
          primera = false; playDing(false); marca.classList.remove('ok');
          info.textContent = f < 0.58 ? 'Demasiado cerca de la punta: así no rebota y no tiene fuerza.' : 'Demasiado al final: perderías el control. Sube un poco.';
          info.classList.remove('hidden');
        }
      } }, h('span', { html: baquetaSVG(1.3, true) }), zona, marca);
      caja.append(bocadillo(p.quien, p.t, p.n), h('div', { class: 'clase-dibujo' }, palo, h('small', {}, '← punta · · · · · · · · · · final →')), info, pie);
    },

    escucha(p) { return ritmo(p, 'escucha'); },
    toca(p) { return ritmo(p, 'toca'); },

    logro(p) {
      const examen = pasos.some(x => x.examen);
      const score = examen ? (nota.examen ?? 0) : nota.intentos ? Math.round(nota.aciertos / nota.intentos * 100) : 100;
      const est = score >= 90 ? 3 : score >= 75 ? 2 : score >= OBJETIVO ? 1 : 0;
      caja.append(
        h('div', { class: 'clase-logro' + (est ? '' : ' ko') },
          h('span', { class: 'clase-ono' }, est ? '¡CLASE SUPERADA!' : '¡CASI!'),
          estrellasHTML(est, 3, 'big'),
          h('b', { class: 'mono' }, `${score}%`),
          h('span', { class: 'small' }, examen ? 'en la prueba final' : 'de respuestas a la primera')),
        h('div', { class: 'clase-aprendido' }, h('span', { class: 'label' }, 'Has aprendido'),
          p.aprendido.map(a => h('div', { class: 'row', style: { gap: '8px' } }, h('span', { class: 'clase-check' }, '✓'), h('span', {}, a)))),
        est ? '' : h('p', { class: 'note center', style: { margin: 0 } }, `Para pasar la canción necesitas ${OBJETIVO}% en la prueba. Repítela cuando quieras: lo aprendido ya es tuyo.`),
        h('div', { class: 'clase-pie' },
          est ? '' : boton('Repetir la prueba', () => ir(pasos.findLastIndex(x => x.examen) >= 0 ? pasos.findLastIndex(x => x.examen) : 0)),
          boton('Volver al concierto', () => app.go(vuelta), est ? 'primary' : '')));
      api.guardarSesion({ juego: 'clase', puntuacion: score, minutos: (Date.now() - nota.inicio) / 60000, detalles: { leccion: id, xp: 12 + est * 4 } }).catch(err => console.error(err));
    },
  };

  // ---------- Escuchar y tocar ----------
  function ritmo(p, modo) {
    const sub = p.sub || 2, voces = Object.keys(p.patron), piezas = p.kit || C.kit.filter(v => voces.includes(v) || C.kit.length <= 3);
    const notas = [];
    for (const v of voces) [...p.patron[v]].forEach((c, k) => { if (c === 'x') notas.push({ voz: v, pos: k / sub, k }); });
    notas.sort((a, b) => a.pos - b.pos);
    const toca = modo === 'toca';
    let entrada = toca ? (localStorage.getItem(ENTRADA_KEY) || 'tap') : 'tap';
    let bpm = p.bpm; // en las prácticas se puede bajar si cuesta; la prueba final va siempre a su tempo

    const estadoEl = h('div', { class: 'clase-estado' }, toca ? (p.examen ? 'PRUEBA FINAL' : 'TU TURNO') : 'ESCUCHA');
    const tempoEl = h('span', { class: 'clase-tempo' }, p.bpm + ' BPM');
    // La banda (bajo y guitarra) acompaña, salvo en los pasos de solo click
    const conBanda = !p.soloClick;
    const bandaBtn = conBanda ? botonBanda() : null;
    const cuenta = h('div', { class: 'clase-cuenta' }, CUENTA[sub].map(x => h('span', { class: x === 'y' ? 'y' : '' }, x)));
    const pista = crearPista(notas, voces, sub, p.patron[voces[0]].length);
    // partitura: se lee en el pentagrama (la primera pieza); ciego: la pista no enseña los puntos hasta el final
    const masks = p.partitura ? mascaras(p.patron[voces[0]], sub) : null;
    const partiCur = h('i', { class: 'parti-cur hidden' });
    const partiSvg = h('div', { html: masks ? staff(masks) : '' });
    const parti = masks ? h('div', { class: 'clase-partitura' }, partiSvg, partiCur) : null;
    const cursor = f => {
      pista.cursor(f);
      if (!parti) return;
      if (f == null) { partiCur.classList.add('hidden'); return; }
      // el pentagrama va de x = 22 a 332 de 340 (ver notation.staff)
      partiCur.classList.remove('hidden'); partiCur.style.left = `calc(8px + (100% - 16px) * ${((22 + f * 310) / 340).toFixed(4)})`;
    };
    if (p.ciego) pista.el.classList.add('ciega');
    const res = h('div', { class: 'clase-res hidden' });
    const pie = h('div', { class: 'clase-pie' });
    const hits = [];
    const kit = crearKit({ piezas, banda: e.banda, onGolpe: (v, t) => { if (corriendo && toca) golpe(v, t); } });
    if (!toca) kit.el.classList.add('escuchando');
    const cabeza = [bocadillo(p.quien, p.t, p.n), p.examen ? h('div', { class: 'clase-examen' }, `Necesitas ${OBJETIVO}% para pasar · sin luces de ayuda`) : null].filter(Boolean);
    const selEntrada = toca && micSupported() ? seg([{ value: 'tap', label: 'Toco en la pantalla' }, { value: 'mic', label: '🎙 En mi batería' }], entrada, v => { entrada = v; localStorage.setItem(ENTRADA_KEY, v); }) : null;
    const teclas = toca && piezas.length > 1 ? h('div', { class: 'clase-teclado' }, 'En el ordenador, mejor con el teclado (con el ratón no se pueden tocar dos a la vez): ',
      piezas.map(v => h('span', {}, h('kbd', {}, VOCES[v].tecla), ' ', PIEZAS[v].nombre.toLowerCase()))) : null;
    caja.append(...cabeza, h('div', { class: 'clase-tablero' + (p.examen ? ' examen' : '') }, h('div', { class: 'clase-tablero-top' }, estadoEl, h('div', { class: 'row', style: { gap: '6px' } }, bandaBtn, tempoEl)), ...(parti ? [parti] : []), cuenta, pista.el), res, pie, kit.el, ...(teclas ? [teclas] : []), ...(selEntrada ? [selEntrada] : []));

    let corriendo = false, metro = null, bars = [], raf = 0, input = null, offMic = null, banda = null;
    const repes = { n: 0 };

    function botones(final) {
      pie.innerHTML = '';
      if (!final) { pie.append(boton(h('span', {}, icon('play'), toca ? ' ¡Empezar!' : ' Escuchar'), empezar)); return; }
      if (toca) {
        const s = final.score, bien = s >= (p.examen ? OBJETIVO : 60);
        pie.append(h('div', { class: 'row', style: { gap: '8px' } },
          boton('Otra vez', empezar, bien ? '' : 'primary'),
          boton(bien ? 'Siguiente' : (p.examen ? 'Terminar así' : 'Seguir igual'), siguiente, bien ? 'primary' : 'ghost')));
        if (!bien && !p.examen && bpm > 50) pie.append(boton(`🐢 Más despacio (${bpm - 10} BPM)`, () => { bpm -= 10; tempoEl.textContent = bpm + ' BPM'; empezar(); }, 'ghost'));
      } else pie.append(h('div', { class: 'row', style: { gap: '8px' } }, boton('Otra vez', empezar, ''), boton('Ahora tú', siguiente)));
    }

    function golpe(v, t) {
      hits.push({ t, voz: v });
      // Juicio al momento, sobre la nota más cercana
      let mejor = null, otra = null;
      for (const b of bars) for (const n of b.exp) {
        const d = t - n.t;
        if (Math.abs(d) > 0.2) continue;
        if (!v || n.voz === v) { if (!mejor || Math.abs(d) < Math.abs(mejor)) mejor = d; } else otra = n.voz;
      }
      if (mejor == null) { kit.marcar(v, otra ? `¡Era ${PIEZAS[otra].nombre.toLowerCase()}!` : 'No tocaba', 'ko'); return; }
      const a = Math.abs(mejor);
      kit.marcar(v, a <= 0.06 ? '¡JUSTO!' : mejor < 0 ? 'PRONTO' : 'TARDE', a <= 0.06 ? 'ok' : a <= 0.11 ? 'meh' : 'ko');
    }

    async function empezar() {
      try {
        if (toca && entrada === 'mic') {
          await unlock({ record: true });
          input = createInput('mic'); await input.start();
          offMic = input.onHit(x => { if (corriendo) { kit.animar(piezas[0]); golpe(null, x.t); } });
        } else await unlock();
      } catch (err) { toast(err.name === 'NotAllowedError' ? 'Sin permiso para el micro. Toca en la pantalla.' : (err.message || 'No se pudo empezar')); return; }
      corriendo = true; keepAwake(true);
      // que se vean la pista y la batería a la vez mientras tocas
      if (toca) kit.el.scrollIntoView({ block: 'end', behavior: 'smooth' });
      bars = []; hits.length = 0; res.classList.add('hidden'); pista.limpiar();
      if (p.ciego) pista.el.classList.add('ciega');
      if (parti) partiSvg.innerHTML = staff(masks);
      pie.innerHTML = ''; pie.append(boton('Parar', () => terminar(true), 'danger'));
      estadoEl.textContent = 'PREPÁRATE…'; estadoEl.className = 'clase-estado';
      const total = p.compases;
      // Con el micro, la música de los altavoces se colaría como golpes: ahí la banda no toca
      banda = conBanda && bandaActiva() && !(toca && entrada === 'mic') ? crearBanda({ estilo: p.estilo || C.estilo || 'rock' }) : null;
      metro = new Metronome({
        bpm, beats: 4,
        onBar: b => {
          if (b.index > total) { banda?.final(b.time); metro.stop(); setTimeout(() => terminar(false), (b.time - getCtx().currentTime + 0.35) * 1000); return; }
          const exp = notas.map(n => ({ voz: n.voz, t: b.time + n.pos * b.spb, n }));
          if (b.index === 0) { at(b.time, () => { if (corriendo) estadoEl.textContent = toca ? 'CUENTA… Y ENTRA EN EL 1' : 'CUENTA CONMIGO…'; }); return; }
          bars.push({ index: b.index, time: b.time, end: b.time + 4 * b.spb, exp });
          banda?.compas(b.time, b.spb, b.index);
          if (!toca && !p.soloClick) exp.forEach(x => VOCES[x.voz].sonar(x.t));
          if (toca ? !p.examen && !p.ciego : !p.soloClick) exp.forEach(x => at(x.t, () => { if (corriendo) kit.guia(x.voz, !toca); }));
          if (toca && entrada === 'mic') mic.simulateHits(exp.map(x => x.t).filter((t, k, a) => k === 0 || t - a[k - 1] > 0.005));
          at(b.time, () => { if (corriendo) { estadoEl.textContent = `${toca ? (p.examen ? 'PRUEBA' : 'TÚ') : 'ESCUCHA'} · COMPÁS ${b.index} DE ${total}`; estadoEl.className = 'clase-estado vivo'; } });
        },
        onBeat: ({ bar, beat, time }) => at(time, () => {
          if (!corriendo) return;
          const spans = [...cuenta.children];
          spans.forEach(s => s.classList.remove('on', 'pre'));
          const idx = sub === 2 ? beat * 2 : beat;
          spans[idx]?.classList.add(bar === 0 ? 'pre' : 'on');
          if (sub === 2 && bar > 0) setTimeout(() => { if (corriendo) { spans[idx]?.classList.remove('on'); spans[idx + 1]?.classList.add('on'); } }, 30000 / bpm);
        }),
      });
      metro.start(0.25);
      const mover = () => {
        if (!corriendo) return;
        const now = oidoAhora();
        const b = bars.find(x => now >= x.time && now < x.end);
        cursor(b ? (now - b.time) / (b.end - b.time) : null);
        raf = requestAnimationFrame(mover);
      };
      raf = requestAnimationFrame(mover);
    }

    function parar_(suave = false) {
      corriendo = false; keepAwake(false);
      banda?.parar(suave); banda = null;
      metro && metro.stop(); metro = null;
      cancelAnimationFrame(raf); cursor(null);
      offMic && offMic(); offMic = null; input && input.stop(); input = null;
      [...cuenta.children].forEach(s => s.classList.remove('on', 'pre'));
    }

    function terminar(abortado) {
      if (!corriendo) return;
      parar_(!abortado);
      if (abortado || !bars.length) { estadoEl.textContent = 'PARADO'; botones(null); return; }
      if (!toca) { estadoEl.textContent = '¿LO HAS OÍDO?'; botones({}); return; }
      const porCompas = bars.map(b => evaluar(b.exp, hits.filter(x => x.t >= b.time - 0.2 && x.t < b.end - 0.2), entrada === 'mic'));
      const score = Math.round(porCompas.reduce((a, r) => a + r.score, 0) / porCompas.length);
      const ultimo = porCompas[porCompas.length - 1];
      pista.notas(ultimo.grades); pista.el.classList.remove('ciega');
      if (parti && voces.length === 1) partiSvg.innerHTML = staff(masks, ultimo.grades);
      const d = diagnostico(porCompas, notas.length * bars.length);
      estadoEl.textContent = score >= 90 ? '¡CLAVADO!' : score >= 75 ? '¡MUY BIEN!' : score >= 60 ? '¡BIEN!' : 'CASI…';
      estadoEl.className = 'clase-estado ' + (score >= 60 ? 'ok' : 'ko');
      res.innerHTML = '';
      res.append(h('div', { class: 'row', style: { gap: '12px', alignItems: 'center' } },
        h('div', { class: 'clase-pct ' + (score >= 60 ? 'ok' : 'ko') }, score, h('small', {}, '%')),
        h('div', { class: 'col grow', style: { gap: '4px' } },
          h('b', {}, nombreDe('tupa') + ':'), h('span', {}, d))),
        h('div', { class: 'tiny dim' }, 'Los puntos de la pista: verde = justo, naranja = casi, rojo = fuera o sin tocar (último compás).'));
      res.classList.remove('hidden');
      repes.n++;
      if (p.examen) nota.examen = Math.max(nota.examen ?? 0, score);
      playDing(score >= 60);
      botones({ score });
    }

    botones(null);
    return () => { if (corriendo) parar_(); kit.off(); };
  }

  // Dibujos que acompañan las explicaciones
  function dibujo(p) {
    if (p.pieza) { const k = crearKit({ piezas: ['hh', 'sd', 'bd'], banda: e.banda, mini: true }); k.destacar(p.pieza); return h('div', { class: 'clase-dibujo' }, k.el); }
    switch (p.dibujo) {
      case 'pulso': return h('div', { class: 'clase-dibujo pulso' }, [1, 2, 3, 4].map(n => h('span', { style: { animationDelay: (n - 1) * 0.857 + 's' } }, '♥')), h('small', {}, 'pum… pum… pum… pum…'));
      case 'compas': return h('div', { class: 'clase-dibujo compas' }, [1, 2].map(c => h('div', {}, h('div', { class: 'row' }, [1, 2, 3, 4].map(n => h('b', { class: n === 1 ? 'uno' : '' }, n))), h('small', {}, `compás ${c}`))));
      case 'ventana': return h('div', { class: 'clase-dibujo ventana' }, h('div', { class: 'vt' }, h('span', { class: 'pronto' }, 'PRONTO'), h('span', { class: 'justo' }, '¡JUSTO!'), h('span', { class: 'tarde' }, 'TARDE')), h('small', {}, '← antes del click · encima · después →'));
      case 'partitura': return h('div', { class: 'clase-dibujo servilleta' }, h('div', { html: staff(p.masks) }), p.pie ? h('small', {}, p.pie) : null);
      case 'kit': { const k = crearKit({ piezas: ['cr', 'tom', 'hh', 'sd', 'bd'], banda: e.banda, mini: true }); return h('div', { class: 'clase-dibujo' }, k.el); }
      case 'agarre': return h('div', { class: 'clase-dibujo agarre' }, h('div', { class: 'agarre-palo' }, h('span', { html: baquetaSVG(1.3, true) }), h('i', { class: 'fulcro-zona' }), h('em', {}, 'FULCRO')), h('small', {}, 'Pulgar e índice aquí, a un tercio del final'));
      case 'rebote': return h('div', { class: 'clase-dibujo rebote' }, h('div', { class: 'rebote-palo', html: baquetaSVG(1, true) }), h('div', { class: 'rebote-caja' }), h('small', {}, 'golpe… y arriba solita'));
      case 'tutupa': return h('div', { class: 'clase-dibujo tutupa' }, h('span', { style: { '--c': PIEZAS.bd.color } }, 'TU'), h('span', { style: { '--c': PIEZAS.bd.color } }, 'TU'), h('span', { class: 'gr', style: { '--c': PIEZAS.sd.color } }, 'PA'));
      case 'capas': {
        const pat = { hh: 'xxxxxxxx', sd: '..x...x.', bd: 'x...x...' };
        const ns = []; Object.entries(pat).forEach(([v, s]) => [...s].forEach((c, k) => { if (c === 'x') ns.push({ voz: v, pos: k / 2, k }); }));
        return h('div', { class: 'clase-dibujo' }, crearPista(ns, ['hh', 'sd', 'bd'], 2, 8).el);
      }
      default: return '';
    }
  }

  // ?paso=N en la dirección empieza en ese paso (para probar)
  ir(Math.min(pasos.length - 1, Number(new URLSearchParams(location.search).get('paso')) || 0));
  return () => { if (parar) parar(); };
}

// Pista: una fila por pieza y un punto por golpe, con la cuenta debajo y una línea que avanza
function crearPista(notas, voces, sub, celdas) {
  const filas = {};
  const cur = h('i', { class: 'pista-cur hidden' });
  const el = h('div', { class: 'pista' },
    voces.map(v => {
      const f = h('div', { class: 'pista-linea' }, Array.from({ length: celdas }, (_, k) => h('i', { class: 'pista-celda' + (k % sub === 0 ? ' pulso' : '') })));
      filas[v] = f;
      return h('div', { class: 'pista-fila' }, h('span', { class: 'pista-nom', style: { color: PIEZAS[v].color } }, PIEZAS[v].nombre), f);
    }),
    h('div', { class: 'pista-fila' }, h('span', { class: 'pista-nom' }), h('div', { class: 'pista-linea cuenta' }, CUENTA[sub].map(x => h('i', { class: 'pista-celda' }, x))), cur));
  const puntos = notas.map(n => { const d = h('span', { class: 'pista-nota', style: { '--c': PIEZAS[n.voz].color } }); filas[n.voz].children[n.k].append(d); return d; });
  return {
    el,
    cursor(f) { if (f == null) { cur.classList.add('hidden'); return; } cur.classList.remove('hidden'); cur.style.left = `calc(64px + (100% - 64px) * ${f.toFixed(4)})`; },
    notas(grades) { puntos.forEach((d, k) => { d.className = 'pista-nota ' + (grades[k] || ''); }); },
    limpiar() { puntos.forEach(d => { d.className = 'pista-nota'; }); },
  };
}

// Evalúa un compás con margen de principiante (tocar en una pantalla tiene su retraso): hasta 50 ms es perfecto,
// luego baja poco a poco y a partir de 170 ms ya no puntúa. Los golpes de más restan poco.
// grades va en el orden de las notas del patrón.
function evaluar(exp, hits, micro) {
  const usados = new Set();
  const errs = exp.map(x => {
    let bi = -1, bd = Infinity;
    hits.forEach((y, j) => { if (usados.has(j) || (!micro && y.voz && y.voz !== x.voz)) return; const d = Math.abs(y.t - x.t); if (d < bd) { bd = d; bi = j; } });
    if (bi < 0 || bd > 0.18) return null;
    usados.add(bi); return hits[bi].t - x.t;
  });
  // En el micro, notas a la vez son un solo golpe: la segunda copia el error de la primera
  if (micro) exp.forEach((x, k) => { if (errs[k] == null && k > 0 && Math.abs(x.t - exp[k - 1].t) < 0.005) errs[k] = errs[k - 1]; });
  const libres = hits.filter((_, j) => !usados.has(j));
  const vozMal = micro ? 0 : libres.filter(y => exp.some(x => x.voz !== y.voz && Math.abs(y.t - x.t) < 0.18)).length;
  const extras = libres.length - vozMal;
  const valor = er => er == null ? 0 : Math.max(0, Math.min(1, 1 - (Math.abs(er) - 0.05) / 0.12));
  const score = exp.length ? Math.max(0, Math.min(100, Math.round((errs.reduce((a, er) => a + valor(er), 0) - extras * 0.12) / exp.length * 100))) : 0;
  const grades = errs.map(er => er == null ? 'ko' : Math.abs(er) <= 0.06 ? 'ok' : Math.abs(er) <= 0.11 ? 'meh' : 'ko');
  return { score, errs, grades, vozMal, extras, fallos: errs.filter(x => x == null).length };
}

// Lo que te dice Tupa después de tocar: qué ha pasado y qué hacer
function diagnostico(rs, totalNotas) {
  const errs = rs.flatMap(r => r.errs).filter(x => x != null);
  const media = errs.length ? errs.reduce((a, b) => a + b, 0) / errs.length : 0;
  const fallos = rs.reduce((a, r) => a + r.fallos, 0), vozMal = rs.reduce((a, r) => a + r.vozMal, 0), extras = rs.reduce((a, r) => a + r.extras, 0);
  const score = rs.reduce((a, r) => a + r.score, 0) / rs.length;
  const ms = Math.round(Math.abs(media) * 1000);
  if (score >= 90) return '¡Clavado! Así suena un batería de verdad.';
  if (fallos > totalNotas * 0.3) return `Se te han escapado ${fallos} de ${totalNotas} notas. Mira la línea que avanza por la pista y toca cuando pase por cada punto.`;
  if (vozMal >= 2) return `${vozMal} veces has tocado la pieza que no era. Fíjate en el color de cada fila de la pista: cada color es una pieza.`;
  if (extras > totalNotas * 0.3) return 'Sobran golpes. Toca solo donde hay punto: el silencio también es música.';
  if (media < -0.035) return `Vas con prisa: tocas antes del click (${ms} ms de media). Respira y espera al «clic».`;
  if (media > 0.035) return `Vas un pelín tarde (${ms} ms de media). Piensa el número justo antes de tocarlo.`;
  if (score >= 60) return '¡Bien! Ya casi está. Otra vez y lo clavas.';
  return 'Poco a poco. Cuenta en voz alta, 1, 2, 3, 4, y toca solo en los números.';
}

// Baqueta vista de lado: grosor 1 = 5A; 'escobilla' = varillas en abanico. punta a la izquierda
function baquetaSVG(g, grande = false) {
  const w = grande ? 300 : 120, hgt = grande ? 40 : 30, y = hgt / 2;
  if (g === 'escobilla') {
    const lines = Array.from({ length: 9 }, (_, i) => `<line x1="${w * 0.45}" y1="${y}" x2="4" y2="${4 + i * (hgt - 8) / 8}" stroke="#cbd5e1" stroke-width="1.4"/>`).join('');
    return `<svg viewBox="0 0 ${w} ${hgt}" width="100%">${lines}<rect x="${w * 0.42}" y="${y - 4}" width="${w * 0.56}" height="8" rx="4" fill="#1f2937" stroke="#07051a" stroke-width="2"/></svg>`;
  }
  const r = (grande ? 6 : 3.2) * g;
  return `<svg viewBox="0 0 ${w} ${hgt}" width="100%"><path d="M ${w * 0.16} ${y - r * 0.55} L ${w - 4} ${y - r} L ${w - 4} ${y + r} L ${w * 0.16} ${y + r * 0.55} Z" fill="#e7b778" stroke="#07051a" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="${w * 0.09}" cy="${y}" rx="${w * 0.06}" ry="${r * 0.75}" fill="#f1cf9b" stroke="#07051a" stroke-width="2.2"/><line x1="${w * 0.2}" y1="${y - r * 0.2}" x2="${w - 10}" y2="${y - r * 0.4}" stroke="#fff6" stroke-width="1.5"/></svg>`;
}

function articulo(v) { return { bd: 'el bombo', sd: 'la caja', hh: 'el charles', tom: 'el tom', cr: 'el crash' }[v]; }

// Patrón de una pieza ('x.xx…', corcheas o negras) → máscaras de semicorcheas por pulso para el pentagrama
function mascaras(linea, sub) {
  const m = [];
  for (let b = 0; b < 4; b++) {
    const a = linea[b * sub] === 'x', y = sub === 2 && linea[b * sub + 1] === 'x';
    m.push((a ? 8 : 0) | (y ? 2 : 0));
  }
  return m;
}

// Toca un compás de un patrón (para preguntas de oído), con un click suave de cuenta antes
function sonarRitmo(patron, sub, bpm) {
  const spb = 60 / bpm, t0 = getCtx().currentTime + 0.1;
  for (let k = 0; k < 4; k++) playClick(t0 + k * spb, k === 0, 0.5);
  const ini = t0 + 4 * spb;
  for (const [v, linea] of Object.entries(patron)) [...linea].forEach((c, k) => { if (c === 'x') VOCES[v].sonar(ini + k / sub * spb); });
}
