// BANDA DE FONDO — Ane al bajo e Iker a la guitarra te acompañan mientras tocas. Todo sintetizado (sin canciones
// de nadie): una progresión de 4 acordes que se repite, el bajo en corcheas y la guitarra con acordes de quinta.
// Se programa compás a compás con la hora exacta del metrónomo, así que va siempre a tempo con el click.
import { getCtx, out } from './engine.js';
import { h } from '../ui.js';

const hz = m => 440 * 2 ** ((m - 69) / 12);
// Notas MIDI de la raíz de cada acorde (registro del bajo), cómo va el bajo y cómo rasguea la guitarra.
// bajo: [pulso, octava (0/12), duración en pulsos] dentro de un compás de 4. Sin bajo, corcheas.
const CORCHEAS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((p, k) => [p, k === 7 ? 12 : 0, 0.42]);
// Cada estilo tiene varias progresiones (`progs`): la banda elige una al azar en cada toma, para que no suene siempre lo mismo (Gorka, 8/11)
const ESTILOS = {
  rock: { prog: [45, 41, 48, 43], progs: [[45, 41, 48, 43], [40, 43, 45, 47], [43, 38, 40, 36], [45, 48, 43, 38], [40, 36, 43, 38]], guitarra: 'blancas' }, // La–Fa–Do–Sol, Mi–Sol–La–Si, Sol–Re–Mi–Do, La–Do–Sol–Re, Mi–Do–Sol–Re
  punk: { prog: [40, 40, 45, 47], guitarra: 'corcheas' },                      // Mi–Mi–La–Si
  disco: { prog: [45, 48, 43, 50], guitarra: 'contras',                        // La–Do–Sol–Re, bajo en octavas
    bajo: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((p, k) => [p, k % 2 ? 12 : 0, 0.4]) },
  medio: { prog: [40, 43, 45, 38], guitarra: 'redondas',                       // Mi–Sol–La–Re, pesado
    bajo: [[0, 0, 1.8], [2.5, 0, 0.9], [3.5, 0, 0.45]] },
  funk: { prog: [45, 45, 50, 48], guitarra: 'golpes',
    bajo: [[0, 0, 0.4], [0.75, 12, 0.2], [1.5, 0, 0.4], [2.5, 0, 0.3], [2.75, 12, 0.2], [3.5, 0, 0.4]] },
  balada: { prog: [43, 38, 40, 36], progs: [[43, 38, 40, 36], [36, 43, 45, 41], [45, 41, 36, 43], [38, 45, 47, 43]], guitarra: 'redondas', bajo: [[0, 0, 1.9], [2, 0, 1.4], [3.5, 0, 0.45]] }, // Sol–Re–Mi–Do y otras
  metal: { prog: [40, 41, 40, 43], guitarra: 'corcheas', vol: 1.1 },           // Mi–Fa–Mi–Sol
};
const KEY = 'tutupa.banda';
export const bandaActiva = () => localStorage.getItem(KEY) !== '0';
export const setBandaActiva = on => localStorage.setItem(KEY, on ? '1' : '0');

let curva = null;
function distorsion(c) {
  if (!curva) { curva = new Float32Array(2048); for (let i = 0; i < 2048; i++) { const x = i / 1023.5 - 1; curva[i] = Math.tanh(x * 5) / Math.tanh(5); } }
  const w = c.createWaveShaper(); w.curve = curva; w.oversample = '4x';
  return w;
}

// ---------- Bajo y guitarra de verdad (sonidos/bajo-*.mp3 y gtr-*.mp3, Karoryfer Samples, CC0) ----------
// Una nota grabada cada 3 semitonos; las de en medio se afinan acelerando o frenando la grabación.
// Si no cargan, suenan los sintetizados de siempre.
const NOTAS_BAJO = [25, 28, 30, 33, 36, 39, 42, 45, 48];
const NOTAS_GTR = [40, 43, 46, 49, 52, 55, 58, 61, 64];
const reales = { bajo: {}, gtr: {} };
let cargaReal = null;
export function cargarBandaReal() {
  if (cargaReal) return cargaReal;
  const c = getCtx();
  const una = async (tipo, m) => {
    try {
      const r = await fetch(`sonidos/${tipo}-${m}.mp3`);
      if (!r.ok) return;
      const ab = await r.arrayBuffer();
      const b = await new Promise((ok, ko) => c.decodeAudioData(ab, ok, ko));
      reales[tipo][m] = recortar(c, b);
    } catch { /* se queda el sintético */ }
  };
  cargaReal = Promise.all([...NOTAS_BAJO.map(m => una('bajo', m)), ...NOTAS_GTR.map(m => una('gtr', m))]);
  return cargaReal;
}
// Quita el silencio del principio del MP3 para que la nota caiga a tiempo
function recortar(c, b) {
  const d = b.getChannelData(0);
  let pico = 0; for (let i = 0; i < d.length; i++) pico = Math.max(pico, Math.abs(d[i]));
  let i0 = 0; while (i0 < d.length && Math.abs(d[i0]) < pico * 0.02) i0++;
  i0 = Math.max(0, i0 - 16);
  if (i0 < 8) return b;
  const n = c.createBuffer(1, b.length - i0, b.sampleRate);
  n.getChannelData(0).set(d.subarray(i0));
  return n;
}
const listo = tipo => Object.keys(reales[tipo]).length === (tipo === 'bajo' ? NOTAS_BAJO : NOTAS_GTR).length;
// La grabación más cercana a la nota y cuánto hay que afinarla
function cercana(tipo, m) {
  const lista = tipo === 'bajo' ? NOTAS_BAJO : NOTAS_GTR;
  let mejor = lista[0];
  for (const x of lista) if (Math.abs(x - m) < Math.abs(mejor - m)) mejor = x;
  return { buf: reales[tipo][mejor], rate: 2 ** ((m - mejor) / 12) };
}

// cancion: una canción de canciones.js con su propio bajo y guitarra compás a compás (ver canciones/ni-la-miras.js).
// Si la canción no los trae, la banda toca la progresión del estilo.
export function crearBanda({ estilo = 'rock', vol = 1, cancion = null } = {}) {
  const c = getCtx();
  cargarBandaReal();
  const E0 = ESTILOS[estilo] || ESTILOS.rock;
  const E = E0.progs ? { ...E0, prog: E0.progs[Math.floor(Math.random() * E0.progs.length)] } : E0;
  const pistas = i => cancion?.partes?.[Math.max(1, i) - 1]?.[2];
  let trans = 0; // semitonos que sube la progresión del estilo (el reto de aguante sube de tono)
  // Volumen medido: así la banda queda unos 6 dB por debajo de la batería
  const bus = c.createGain(); bus.gain.value = 0.26 * vol; bus.connect(out());
  // Ampli de guitarra: distorsión, quita graves y agudos que molestan
  const amp = c.createGain(); amp.gain.value = 0.5;
  const dist = distorsion(c);
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 140;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.9;
  const gtr = c.createGain(); gtr.gain.value = 0.13;
  amp.connect(dist); dist.connect(hp); hp.connect(lp); lp.connect(gtr); gtr.connect(bus);
  const nodos = new Set();

  function nota(t, f, dur, { tipo, vol: v, destino, detune = 0, filtro }) {
    const o = c.createOscillator(); o.type = tipo; o.frequency.value = f; o.detune.value = detune;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006);
    g.gain.setTargetAtTime(v * 0.6, t + 0.02, dur * 0.4);
    g.gain.setTargetAtTime(0.0001, t + dur, 0.03);
    let n = o;
    if (filtro) { const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.Q.value = 2; f2.frequency.setValueAtTime(filtro * 2.2, t); f2.frequency.exponentialRampToValueAtTime(filtro, t + 0.08); o.connect(f2); n = f2; }
    n.connect(g); g.connect(destino);
    o.start(t); o.stop(t + dur + 0.25);
    nodos.add(o); o.onended = () => nodos.delete(o);
  }
  // Una nota grabada, con su envolvente (se apaga al soltar como una cuerda que se apaga con la mano)
  function grabada(tipo, t, m, dur, v, destino) {
    const { buf, rate } = cercana(tipo, m);
    if (!buf) return;
    const s = c.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
    const g = c.createGain();
    g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0.0001, t + dur, tipo === 'bajo' ? 0.05 : 0.08);
    s.connect(g); g.connect(destino);
    s.start(t); s.stop(t + dur + 0.5);
    nodos.add(s); s.onended = () => nodos.delete(s);
  }
  // Bajo: el de verdad (en su registro: lo que pasa de Mi bemol se toca una octava abajo); si no, diente de sierra + seno
  const bajo = (t, m, dur, v = 1) => {
    if (listo('bajo')) { let r = m; while (r > 51) r -= 12; grabada('bajo', t, r, dur, 0.62 * v, bus); return; }
    nota(t, hz(m), dur, { tipo: 'sawtooth', vol: 0.32 * v, destino: bus, filtro: 520 });
    nota(t, hz(m), dur, { tipo: 'sine', vol: 0.4 * v, destino: bus });
  };
  // Guitarra: acorde de quinta (raíz, quinta y octava) con dos osciladores desafinados por nota
  const acorde = (t, m, dur, v = 0.5) => {
    // Guitarra de verdad por el ampli: quinta en las cuerdas graves (raíz, quinta y octava)
    if (listo('gtr')) { let r = m; while (r < 40) r += 12; while (r > 52) r -= 12; for (const iv of [0, 7, 12]) grabada('gtr', t, r + iv, dur, Math.min(1, v * 3.5), amp); return; }
    for (const iv of [12, 19, 24]) for (const d of [-7, 7]) nota(t, hz(m + iv), dur, { tipo: 'sawtooth', vol: v, destino: amp, detune: d });
  };

  return {
    // Un compás que empieza en t. i = número de compás desde 1; beats = pulsos del compás (3, 4, 5…)
    compas(t, spb, i, beats = 4) {
      const pr = pistas(i);
      if (pr && (pr.bajo || pr.gtr)) {
        for (const [p, m, d, v] of pr.bajo || []) bajo(t + p * spb, m, d * spb, v);
        for (const [p, r, d, v] of pr.gtr || []) acorde(t + p * spb, r, d * spb, v);
        return;
      }
      const m = E.prog[(Math.max(1, i) - 1) % E.prog.length] + trans, n = beats * 2;
      if (beats === 4) for (const [p, o, d] of (E.bajo || CORCHEAS)) bajo(t + p * spb, m + o, d * spb, p % 1 ? 0.8 : 1);
      else for (let k = 0; k < n; k++) bajo(t + k * spb / 2, k === n - 1 ? m + 12 : m, spb / 2 * 0.85, k % 2 ? 0.8 : 1);
      const g = beats === 4 ? E.guitarra : (E.guitarra === 'corcheas' ? 'corcheas' : 'blancas');
      if (g === 'corcheas') for (let k = 0; k < n; k++) acorde(t + k * spb / 2, m, spb / 2 * 0.6, (k % 2 ? 0.05 : 0.07) * (E.vol || 1));
      else if (g === 'contras') for (let k = 0; k < 4; k++) acorde(t + (k + 0.5) * spb, m, spb * 0.22, 0.06);
      else if (g === 'golpes') for (const p of [0, 0.75, 1.5, 2.5, 3.25]) acorde(t + p * spb, m, spb * 0.18, 0.06);
      else if (g === 'redondas') acorde(t, m, spb * beats * 0.97, 0.45);
      else for (let b = 0; b < beats; b += 2) acorde(t + b * spb, m, spb * Math.min(2, beats - b) * 0.95);
    },
    transponer(n) { trans = n; },
    // Cambiar el volumen mientras suena (el mezclador de las escenas)
    vol(v) { bus.gain.setTargetAtTime(0.26 * v, c.currentTime, 0.05); },
    // Golpe final: el primer acorde, largo
    final(t) { const m = cancion?.tonica ?? E.prog[0]; bajo(t, m, 1.6); acorde(t, m, 1.6); },
    parar(suave = false) {
      const now = c.currentTime;
      bus.gain.cancelScheduledValues(now); bus.gain.setValueAtTime(bus.gain.value, now);
      bus.gain.linearRampToValueAtTime(0, now + (suave ? 1.4 : 0.06));
      setTimeout(() => { nodos.forEach(o => { try { o.stop(); } catch { /* ya parado */ } }); bus.disconnect(); }, suave ? 1600 : 150);
    },
  };
}

// Banda que se puede quitar y poner mientras suena: cada compás mira el botón. Para los juegos de Practicar.
export function bandaViva({ estilo = 'rock' } = {}) {
  let b = null, n = 0;
  return {
    compas(t, spb, beats = 4) {
      if (!bandaActiva()) { if (b) { b.parar(); b = null; } return; }
      if (!b) b = crearBanda({ estilo });
      b.compas(t, spb, ++n, beats);
    },
    descanso() { n++; },            // compás en el que la banda no toca (pero la progresión sigue)
    final(t) { b?.final(t); },
    parar(suave = false) { b?.parar(suave); b = null; n = 0; },
  };
}

// Botón «🎸 Banda: sí / no»
export function botonBanda({ alCambiar } = {}) {
  const txt = h('span', {}, '');
  const btn = h('button', { class: 'clase-banda', type: 'button', title: 'Música de fondo: Ane al bajo e Iker a la guitarra', onclick: () => { setBandaActiva(!bandaActiva()); pinta(); alCambiar && alCambiar(bandaActiva()); } }, h('span', {}, '🎸'), txt);
  const pinta = () => { btn.classList.toggle('on', bandaActiva()); txt.textContent = bandaActiva() ? 'Banda: sí' : 'Banda: no'; };
  pinta();
  return btn;
}
