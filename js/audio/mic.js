// Micro: pide permiso (con un toque), conecta el detector de golpes y reparte los eventos.
import { getCtx, unlock, outputLatency, eventToCtxTime } from './engine.js';

const listeners = { onset: new Set(), level: new Set() };
let stream = null, src = null, node = null, sink = null;
let starting = null;

// Modo simulación para desarrollo: ?sim=8 (8 ms de desviación típica). Sustituye el micro por golpes sintéticos.
const SIM = new URLSearchParams(location.search).get('sim');
const SIM_JITTER = SIM != null ? (Number(SIM) || 8) / 1000 : 0;
const SIM_LAT = 0.035;
let simGain = null;

// ---------- Calibración (se guarda por dispositivo) ----------
const CAL_KEY = 'tutupa.calib.v1';
export function getCalib() {
  let c = null;
  try { c = JSON.parse(localStorage.getItem(CAL_KEY)); } catch { c = null; }
  return {
    latMic: 0.045, latTap: 0.01, latTecla: 0, latMidi: 0, thr: 0.04, noise: 0, bleed: 0, hitPeak: 0, fecha: null, metodo: null,
    ...(c || {}),
  };
}
export function setCalib(patch) {
  const c = { ...getCalib(), ...patch };
  localStorage.setItem(CAL_KEY, JSON.stringify(c));
  if (node && patch.thr != null) node.port.postMessage({ thr: c.thr });
  return c;
}
export const isCalibrated = () => !!getCalib().fecha;

// Cuánto retraso se descuenta según con qué toques: pantalla, teclado o batería MIDI.
// Antes se restaban 30 ms a todo (también al teclado) y un golpe tarde salía «¡PERFECTO!».
export const latDe = tipo => { const c = getCalib(); return tipo === 'tecla' ? c.latTecla : tipo === 'midi' ? c.latMidi : tipo === 'mic' ? c.latMic : c.latTap; };
export const campoLat = tipo => ({ tecla: 'latTecla', midi: 'latMidi', mic: 'latMic' })[tipo] || 'latTap';
// El momento de un golpe (evento de pantalla o de teclado), ya sin el retraso del aparato
export const tiempoDe = e => eventToCtxTime(e.timeStamp) - latDe(e.type && e.type.startsWith('key') ? 'tecla' : 'tap');

export function micSupported() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.AudioWorkletNode) && (window.isSecureContext || SIM != null);
}

export const mic = {
  get active() { return !!node; },
  get simulated() { return SIM != null; },

  // Llamar desde un toque del usuario
  async start() {
    if (node) return true;
    if (starting) return starting;
    starting = (async () => {
      const c = await unlock({ record: true });
      if (!window.AudioWorkletNode || !c.audioWorklet) throw new Error('Este navegador no permite analizar el micro (AudioWorklet).');
      await c.audioWorklet.addModule(new URL('./onset-worklet.js', import.meta.url));
      node = new AudioWorkletNode(c, 'onset-processor', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
      if (SIM != null) {
        simGain = c.createGain(); simGain.connect(node);
      } else {
        if (!window.isSecureContext) throw new Error('El micro solo funciona con https (o en localhost).');
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
        });
        src = c.createMediaStreamSource(stream);
        src.connect(node);
      }
      // El nodo debe llegar al destino para que el navegador lo procese; va en silencio.
      sink = c.createGain(); sink.gain.value = 0; node.connect(sink); sink.connect(c.destination);
      node.port.postMessage({ thr: getCalib().thr });
      node.port.onmessage = e => {
        const m = e.data;
        if (m.type === 'on') listeners.onset.forEach(f => f(m));
        else if (m.type === 'lv') listeners.level.forEach(f => f(m));
      };
      // Si iOS corta el audio (llamada, otra app), lo retomamos al volver
      document.addEventListener('visibilitychange', () => { if (!document.hidden) c.resume(); });
      return true;
    })();
    try { return await starting; }
    catch (e) { node = null; throw e; }
    finally { starting = null; }
  },

  stop() {
    try { stream && stream.getTracks().forEach(t => t.stop()); } catch { /* ya parado */ }
    try { src && src.disconnect(); node && node.disconnect(); sink && sink.disconnect(); } catch { /* ya desconectado */ }
    stream = src = node = sink = simGain = null;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* no soportado */ }
  },

  on(type, fn) { listeners[type].add(fn); return () => listeners[type].delete(fn); },
  setThreshold(thr) { node && node.port.postMessage({ thr }); },

  // Latencia total (salida + entrada) a restar a cada golpe detectado
  latency() { return SIM != null ? SIM_LAT : getCalib().latMic; },

  // Simulación: programa golpes sintéticos en los tiempos esperados (+ latencia y desviación)
  simulateHits(times, { missRate = 0.02 } = {}) {
    if (SIM == null || !simGain) return;
    const c = getCtx();
    for (const t of times) {
      if (Math.random() < missRate) continue;
      const j = gauss() * SIM_JITTER;
      const when = t + SIM_LAT + j;
      if (when < c.currentTime) continue;
      const len = Math.floor(c.sampleRate * 0.03);
      const b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.004)) * 0.6;
      const s = c.createBufferSource(); s.buffer = b; s.connect(simGain); s.start(when);
    }
  },
};

function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const defaultLatency = () => outputLatency() + 0.02;
