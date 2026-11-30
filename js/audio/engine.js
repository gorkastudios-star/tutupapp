// Motor de audio: contexto Web Audio, desbloqueo con un toque (iOS/Android), sonidos y metrónomo preciso.
let ctx = null;
let master = null;

export function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.gain.value = 1;
    // Compresor suave al final: junta los sonidos y da pegada sin que nada sature
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 3; comp.attack.value = 0.003; comp.release.value = 0.15;
    master.connect(comp); comp.connect(ctx.destination);
    cargarSonidos();
  }
  return ctx;
}
// `hacia(nodo, fn)`: lo que `fn` programe sale por `nodo` en vez de por la salida general. Sirve para poder cortar de golpe
// todo lo programado por adelantado (el click y la demostración de una toma) si el alumno se va antes de que suene.
let desvio = null;
export const out = () => (getCtx(), desvio || master);
export function hacia(nodo, fn) { const antes = desvio; desvio = nodo; try { return fn(); } finally { desvio = antes; } }

// ---------- Samples de batería real (sonidos/, Virtuosity Drums, CC0) ----------
// Si no cargan (sin red, navegador viejo), suenan los sintéticos de siempre.
const SAMPLES = { kick: 'bombo', snare: 'caja', rim: 'aro', hat: 'charles', hatOpen: 'charles-abierto', tom: 'tom', floor: 'goliat', crash: 'crash', ride: 'ride' };
const VOL = { kick: 1, snare: 0.8, rim: 0.7, hat: 0.4, hatOpen: 0.4, tom: 0.75, floor: 0.8, crash: 0.5, ride: 0.45 };
const bufs = {};
let cargando = null;
export function cargarSonidos() {
  if (cargando) return cargando;
  const c = ctx;
  cargando = Promise.all(Object.entries(SAMPLES).map(async ([k, f]) => {
    try {
      const r = await fetch(`sonidos/${f}.mp3`);
      if (!r.ok) return;
      const ab = await r.arrayBuffer();
      const b = await new Promise((ok, ko) => c.decodeAudioData(ab, ok, ko));
      bufs[k] = sinSilencioInicial(b);
    } catch { /* se queda el sintético */ }
  }));
  return cargando;
}
// El MP3 mete unos milisegundos de silencio al principio: se quitan para que el golpe caiga a tiempo
function sinSilencioInicial(b) {
  const d = b.getChannelData(0);
  let pico = 0; for (let i = 0; i < d.length; i++) pico = Math.max(pico, Math.abs(d[i]));
  let i0 = 0; while (i0 < d.length && Math.abs(d[i0]) < pico * 0.02) i0++;
  i0 = Math.max(0, i0 - 16);
  if (i0 < 8) return b;
  const n = ctx.createBuffer(b.numberOfChannels, b.length - i0, b.sampleRate);
  for (let ch = 0; ch < b.numberOfChannels; ch++) n.getChannelData(ch).set(b.getChannelData(ch).subarray(i0));
  return n;
}
function sample(k, t, vol = 1) {
  const b = bufs[k];
  if (!b) return false;
  const c = getCtx();
  const s = c.createBufferSource(); s.buffer = b;
  const g = c.createGain(); g.gain.value = VOL[k] * vol;
  s.connect(g); g.connect(out()); s.start(Math.max(t, c.currentTime));
  return true;
}

// Llamar SIEMPRE desde un toque del usuario (iOS no deja sonar audio sin gesto)
export async function unlock({ record = false } = {}) {
  // Safari 16.4+: sesión de audio. 'playback' ignora el interruptor de silencio; 'play-and-record' para usar el micro.
  try { if (navigator.audioSession) navigator.audioSession.type = record ? 'play-and-record' : 'playback'; } catch { /* no soportado */ }
  const c = getCtx();
  if (c.state !== 'running') { try { await c.resume(); } catch { /* lo reintentamos en el siguiente toque */ } }
  const b = c.createBuffer(1, 1, 22050);
  const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
  return c;
}

// Latencia de salida estimada (para valores por defecto)
export function outputLatency() {
  const c = getCtx();
  return (c.outputLatency || 0) + (c.baseLatency || 0);
}

// El instante que el usuario está OYENDO ahora mismo, en tiempo del contexto.
// Se usa el mismo reloj para dibujar las notas y para juzgar los golpes: si cada uno usara el suyo, se desfasan.
export const oidoAhora = () => eventToCtxTime(performance.now());

// Convierte un timeStamp de evento (performance.now) a tiempo del contexto, tal y como lo OYE el usuario
export function eventToCtxTime(evTimeStamp) {
  const c = getCtx();
  if (c.getOutputTimestamp) {
    const ts = c.getOutputTimestamp();
    if (ts && ts.performanceTime) return ts.contextTime + (evTimeStamp - ts.performanceTime) / 1000;
  }
  return c.currentTime - (performance.now() - evTimeStamp) / 1000 - outputLatency();
}

// ---------- Sonidos ----------
let clickVol = Number(localStorage.getItem('tutupa.clickVol') || 0.8);
export const getClickVol = () => clickVol;
export const setClickVol = v => { clickVol = v; localStorage.setItem('tutupa.clickVol', v); };

// Click de metrónomo: seno de tono medio con ataque suave (poca energía en agudos → el micro lo filtra mejor)
export function playClick(time, accent = false, vol = 1) {
  const c = getCtx();
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(accent ? 1000 : 750, time);
  const peak = Math.max(0.0001, clickVol * vol * (accent ? 0.9 : 0.6));
  g.gain.setValueAtTime(0.0001, time);
  g.gain.exponentialRampToValueAtTime(peak, time + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
  o.connect(g); g.connect(out());
  o.start(time); o.stop(time + 0.07);
}

let noiseBuf = null;
function noise() {
  const c = getCtx();
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.5), c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

// "Tic" de banda ancha y seco: solo para medir la latencia (el móvil se escucha a sí mismo)
export function playTick(time, vol = 1) {
  const c = getCtx();
  const s = c.createBufferSource(); s.buffer = noise();
  const g = c.createGain();
  g.gain.setValueAtTime(vol, time);
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.012);
  s.connect(g); g.connect(out());
  s.start(time, 0, 0.02);
}

function osc(time, freq, decay, type, vol) {
  const c = getCtx();
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, time);
  g.gain.setValueAtTime(Math.max(0.0001, vol), time);
  g.gain.exponentialRampToValueAtTime(0.0001, time + decay);
  o.connect(g); g.connect(out());
  o.start(time); o.stop(time + decay + 0.01);
}
function noiseHit(time, hp, decay, vol) {
  const c = getCtx();
  const s = c.createBufferSource(); s.buffer = noise();
  const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = c.createGain();
  g.gain.setValueAtTime(Math.max(0.0001, vol), time);
  g.gain.exponentialRampToValueAtTime(0.0001, time + decay);
  s.connect(f); f.connect(g); g.connect(out());
  s.start(time, Math.random() * 0.3, decay + 0.02);
}
// ---------- Sonido de tu batería (se elige en el Camerino) ----------
export const OPCIONES_SONIDO = {
  bd: [
    { id: 'potente', nombre: 'Potente', desc: 'Rock: pegada y mucho cuerpo' },
    { id: 'natural', nombre: 'Natural', desc: 'Bombo de madera de verdad, ecualizado' },
    { id: 'electro', nombre: 'Electrónico', desc: 'Tipo 808: grave largo (mejor con cascos o altavoz)' },
  ],
  sd: [
    { id: 'natural', nombre: 'Natural', desc: 'Caja acústica de verdad' },
    { id: 'gorda', nombre: 'Gorda', desc: 'Rock de estadio: más cuerpo y más bordón' },
    { id: 'electro', nombre: 'Electrónica', desc: 'Tipo 909: seca y brillante' },
    { id: 'palmas', nombre: 'Palmas', desc: 'Una palmada en vez de caja' },
  ],
  hh: [
    { id: 'natural', nombre: 'Natural', desc: 'Charles acústico' },
    { id: 'electro', nombre: 'Electrónico', desc: 'Metálico y corto, tipo 808' },
  ],
};
const SONIDO_KEY = 'tutupa.sonido';
const SONIDO_DEF = { bd: 'potente', sd: 'natural', hh: 'natural' };
let sonido = (() => { try { return { ...SONIDO_DEF, ...JSON.parse(localStorage.getItem(SONIDO_KEY) || '{}') }; } catch { return { ...SONIDO_DEF }; } })();
export const getSonido = () => ({ ...sonido });
export function setSonido(voz, id) { sonido = { ...sonido, [voz]: id }; localStorage.setItem(SONIDO_KEY, JSON.stringify(sonido)); }

// Saturación suave (curva tanh) para dar calor a los sintéticos
const curvas = {};
function saturador(c, drive) {
  const k = drive.toFixed(1);
  if (!curvas[k]) {
    const n = 1024, cv = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; cv[i] = Math.tanh(x * drive) / Math.tanh(drive); }
    curvas[k] = cv;
  }
  const w = c.createWaveShaper(); w.curve = curvas[k]; w.oversample = '2x';
  return w;
}
// Golpe corto de ruido filtrado (el «clic» del mazo, el bordón, las palmas)
function ruido(t, { tipo = 'bandpass', f = 1000, q = 0.8, dur = 0.05, vol = 0.3, destino } = {}) {
  const c = getCtx();
  const s = c.createBufferSource(); s.buffer = noise();
  const fl = c.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.001);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(destino || out());
  s.start(t, Math.random() * 0.3, dur + 0.03);
}
// Oscilador con caída de tono (cuerpo de bombo y de caja)
function cuerpo(t, { f0, f1, caida, dur, vol, tipo = 'sine', drive = 0, destino }) {
  const c = getCtx();
  const o = c.createOscillator(), g = c.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + caida);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  if (drive) { const w = saturador(c, drive); g.connect(w); w.connect(destino || out()); } else g.connect(destino || out());
  o.start(t); o.stop(t + dur + 0.02);
}
// Sample pasado por un ecualizador (para el bombo natural)
function sampleEq(k, t, vol, eqs) {
  const b = bufs[k]; if (!b) return false;
  const c = getCtx();
  const s = c.createBufferSource(); s.buffer = b;
  let nodo = s;
  for (const [tipo, f, gain, q = 1] of eqs) { const e = c.createBiquadFilter(); e.type = tipo; e.frequency.value = f; e.gain.value = gain; e.Q.value = q; nodo.connect(e); nodo = e; }
  const g = c.createGain(); g.gain.value = VOL[k] * vol; nodo.connect(g); g.connect(out());
  s.start(Math.max(t, c.currentTime));
  return true;
}

function bomboPotente(t, v) {
  cuerpo(t, { f0: 170, f1: 50, caida: 0.06, dur: 0.42, vol: 0.65 * v, drive: 1.8 });
  cuerpo(t, { f0: 60, f1: 44, caida: 0.3, dur: 0.32, vol: 0.35 * v });           // sub
  ruido(t, { f: 3800, q: 0.7, dur: 0.014, vol: 0.4 * v });                        // clic del mazo
  cuerpo(t, { f0: 1100, f1: 300, caida: 0.012, dur: 0.016, vol: 0.18 * v, tipo: 'triangle' });
}
function bomboElectro(t, v) {
  cuerpo(t, { f0: 95, f1: 42, caida: 0.09, dur: 0.95, vol: 0.9 * v, drive: 1.4 });
  ruido(t, { f: 2500, q: 1, dur: 0.008, vol: 0.2 * v });
}
function bomboNatural(t, v) {
  if (!sampleEq('kick', t, v, [['lowshelf', 90, 7], ['peaking', 420, -9, 1.3], ['peaking', 3200, 4, 1], ['lowpass', 9000, 0]])) { bomboPotente(t, v); return; }
  cuerpo(t, { f0: 75, f1: 48, caida: 0.12, dur: 0.28, vol: 0.45 * v });
}
function cajaGorda(t, v) {
  sample('snare', t, v * 0.85);
  cuerpo(t, { f0: 220, f1: 170, caida: 0.05, dur: 0.11, vol: 0.35 * v, tipo: 'triangle', drive: 1.5 });
  ruido(t, { tipo: 'bandpass', f: 2400, q: 0.6, dur: 0.2, vol: 0.32 * v });
}
function cajaElectro(t, v) {
  cuerpo(t, { f0: 240, f1: 180, caida: 0.04, dur: 0.1, vol: 0.4 * v, tipo: 'triangle' });
  cuerpo(t, { f0: 340, f1: 300, caida: 0.03, dur: 0.07, vol: 0.22 * v, tipo: 'triangle' });
  ruido(t, { tipo: 'highpass', f: 1600, q: 0.5, dur: 0.19, vol: 0.45 * v });
}
function palmas(t, v) {
  [0, 0.011, 0.022].forEach(d => ruido(t + d, { f: 1300, q: 1.2, dur: 0.012, vol: 1.3 * v }));
  ruido(t + 0.03, { f: 1200, q: 0.9, dur: 0.16, vol: 1 * v });
}
const RAZONES_808 = [2, 3, 4.16, 5.43, 6.79, 8.21];
function charlesElectro(t, v, abierto) {
  const c = getCtx(), dur = abierto ? 0.3 : 0.05;
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5 * v, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  hp.connect(g); g.connect(out());
  RAZONES_808.forEach(r => { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 40 * r; o.connect(hp); o.start(t); o.stop(t + dur + 0.02); });
}

// Sonidos de batería (mismos timbres que Groove). val: 1 normal, 2 abierto/aro, 3 fantasma, 4 fantasma abierto/aro
export function playKick(t, val = 1, vol = 1, tipo = sonido.bd) {
  if (!val) return;
  const f = val >= 3 ? 0.35 : 1;
  t = Math.max(t, getCtx().currentTime);
  if (tipo === 'potente') return bomboPotente(t, vol * f);
  if (tipo === 'electro') return bomboElectro(t, vol * f);
  if (tipo === 'natural') return bomboNatural(t, vol * f);
  if (sample('kick', t, vol * f)) return;
  const c = getCtx();
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.12);
  g.gain.setValueAtTime(0.9 * vol * f, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g); g.connect(out()); o.start(t); o.stop(t + 0.17);
}
export function playSnare(t, val = 1, vol = 1, tipo = sonido.sd) {
  if (!val) return;
  const ghost = val === 3 || val === 4, rim = val === 2 || val === 4;
  const f = vol * (ghost ? 0.35 : 1) * (rim ? 1.2 : 1);
  t = Math.max(t, getCtx().currentTime);
  if (!rim && tipo === 'gorda') return cajaGorda(t, vol * (ghost ? 0.3 : 1));
  if (!rim && tipo === 'electro') return cajaElectro(t, vol * (ghost ? 0.3 : 1));
  if (!rim && tipo === 'palmas') return palmas(t, vol * (ghost ? 0.3 : 1));
  if (sample(rim ? 'rim' : 'snare', t, vol * (ghost ? 0.3 : 1))) return;
  noiseHit(t, rim ? 2500 : 1000, 0.09, 0.55 * f);
  osc(t, rim ? 320 : 180, 0.06, 'triangle', 0.35 * f);
}
export function playHat(t, val = 1, vol = 1, tipo = sonido.hh) {
  if (!val) return;
  const open = val === 2 || val === 4, ghost = val === 3 || val === 4;
  t = Math.max(t, getCtx().currentTime);
  if (tipo === 'electro') return charlesElectro(t, vol * (ghost ? 0.35 : 1), open);
  if (sample(open ? 'hatOpen' : 'hat', t, vol * (ghost ? 0.4 : 1))) return;
  noiseHit(t, open ? 3000 : 7000, open ? 0.18 : 0.04, 0.4 * vol * (ghost ? 0.35 : 1));
}

export function playTom(t, vol = 1, grave = false) {
  if (sample(grave ? 'floor' : 'tom', t, vol)) return;
  const c = getCtx();
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(105, t + 0.25);
  g.gain.setValueAtTime(0.7 * vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g); g.connect(out()); o.start(t); o.stop(t + 0.32);
  noiseHit(t, 2000, 0.03, 0.12 * vol);
}

// Crash: ruido agudo largo (el búfer de ruido se repite en bucle para que dure)
export function playCrash(t, vol = 1) {
  if (sample('crash', t, vol)) return;
  const c = getCtx();
  const s = c.createBufferSource(); s.buffer = noise(); s.loop = true;
  const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 5000;
  const g = c.createGain();
  g.gain.setValueAtTime(0.42 * vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
  s.connect(f); f.connect(g); g.connect(out());
  s.start(t); s.stop(t + 1.15);
}

export function playRide(t, vol = 1) {
  if (sample('ride', t, vol)) return;
  playHat(t, 1, vol * 0.8);
}

// Sonidos de acierto y fallo (lecciones y juegos de oído)
export function playDing(ok) {
  const t = getCtx().currentTime + 0.01;
  if (ok) { osc(t, 880, 0.12, 'sine', 0.25); osc(t + 0.09, 1320, 0.22, 'sine', 0.25); }
  else { osc(t, 220, 0.18, 'square', 0.08); osc(t + 0.12, 175, 0.25, 'square', 0.08); }
}

// ---------- Metrónomo con programación anticipada ----------
// Programa los clicks ~120 ms por delante con el reloj del audio (no con setTimeout) → tempo exacto.
// onBar({ index, time, bpm, beats, spb }) se llama al PROGRAMAR cada compás, con su hora exacta de inicio.
// onBeat({ bar, beat, time }) para animaciones (se llama al programar; usa `time` para sincronizar).
export class Metronome {
  constructor({ bpm = 80, beats = 4, onBar, onBeat, clickOn = () => true, accent = true, subClick = 0, sound } = {}) {
    Object.assign(this, { bpm, beats, onBar, onBeat, clickOn, accent, subClick, sound });
    this.running = false; this.timer = null; this.pendingBpm = null;
  }
  start(delay = 0.15, atTime = null) {
    const c = getCtx();
    this.running = true;
    this.bar = 0; this.beat = 0;
    this.nextTime = atTime ?? c.currentTime + delay;
    this._tick();
  }
  setBpm(b) { this.pendingBpm = b; } // se aplica al empezar el siguiente compás
  stop() { this.running = false; clearTimeout(this.timer); }
  _tick() {
    if (!this.running) return;
    const c = getCtx();
    while (this.nextTime < c.currentTime + 0.12) {
      if (this.beat === 0) {
        if (this.pendingBpm) { this.bpm = this.pendingBpm; this.pendingBpm = null; }
        this.spb = 60 / this.bpm;
        this.onBar && this.onBar({ index: this.bar, time: this.nextTime, bpm: this.bpm, beats: this.beats, spb: this.spb });
      }
      const audible = this.clickOn(this.bar);
      if (audible) {
        if (this.sound) this.sound(this.nextTime, this.beat, this.bar);
        else playClick(this.nextTime, this.accent && this.beat === 0);
        if (this.subClick > 1) for (let k = 1; k < this.subClick; k++) playClick(this.nextTime + k * this.spb / this.subClick, false, 0.35);
      }
      this.onBeat && this.onBeat({ bar: this.bar, beat: this.beat, time: this.nextTime, audible });
      this.nextTime += this.spb;
      this.beat++;
      if (this.beat >= this.beats) { this.beat = 0; this.bar++; }
    }
    this.timer = setTimeout(() => this._tick(), 25);
  }
}

// Ejecuta fn cuando el contexto llegue a `time` (para pintar en sincronía con lo que suena)
export function at(time, fn) {
  const c = getCtx();
  const ms = Math.max(0, (time - c.currentTime - outputLatency()) * 1000);
  return setTimeout(fn, ms);
}

// Mantener la pantalla encendida mientras se toca
let wakeLock = null;
export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { /* no soportado o denegado */ }
}
