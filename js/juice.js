// «JUICE» DE LA INTERFAZ: que tocar la app se sienta como tocar un instrumento.
// - Un golpecito de baqueta (muy bajito) al pulsar botones y pestañas. Se apaga en Yo → Sonido de los menús.
// - Fuera de los juegos: en los juegos ya suena cada golpe.
import { getCtx } from './audio/engine.js';

const KEY = 'tutupa.uiSonido';
export const sonidoMenus = () => localStorage.getItem(KEY) !== 'off';
export const setSonidoMenus = on => localStorage.setItem(KEY, on ? 'on' : 'off');

const PULSABLE = 'button, a.btn, a.game, .tabbar a, .lb-w, .lb-atajo, .lb-panel, .bolo-card, .rey, .mnode';
let ultimo = 0;

// Un «tok» corto: un poco de ruido filtrado (la madera de la baqueta) y un tono que cae (el aro)
function tok(fuerte = false) {
  const ctx = getCtx(), t = ctx.currentTime + 0.002;
  const g = ctx.createGain();
  g.gain.setValueAtTime(fuerte ? 0.16 : 0.09, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  g.connect(ctx.destination);
  const o = ctx.createOscillator();
  o.type = 'triangle';
  o.frequency.setValueAtTime(fuerte ? 620 : 880, t);
  o.frequency.exponentialRampToValueAtTime(fuerte ? 300 : 420, t + 0.06);
  o.connect(g); o.start(t); o.stop(t + 0.08);
  const n = ctx.createBufferSource();
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 1.2;
  const gn = ctx.createGain(); gn.gain.value = fuerte ? 0.12 : 0.07;
  n.buffer = buf; n.connect(f); f.connect(gn); gn.connect(ctx.destination); n.start(t);
}

export function iniciarJuice({ enJuego }) {
  document.addEventListener('pointerdown', async ev => {
    if (!sonidoMenus() || enJuego()) return;
    const el = ev.target.closest?.(PULSABLE);
    if (!el || el.disabled) return;
    const ahora = performance.now();
    if (ahora - ultimo < 40) return; // dos toques casi a la vez: uno
    ultimo = ahora;
    try {
      const ctx = getCtx();
      // Solo resume (sin cambiar la sesión de audio): así en iPhone respeta el botón de silencio
      if (ctx.state !== 'running') await ctx.resume();
      tok(el.matches('.lb-play, .btn.primary, .btn.orange, .bolo-go'));
    } catch { /* sin audio: no pasa nada */ }
  }, { passive: true });
}

// Entrada de cada pantalla: aparece rápido desde abajo (250 ms)
export function entrar(root) {
  const el = root.firstElementChild;
  if (!el) return;
  el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra');
}
