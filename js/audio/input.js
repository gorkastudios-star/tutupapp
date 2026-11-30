// Fuente de golpes para los juegos: micro (pad real) o pantalla/teclado (para probar sin pad).
// Cada golpe llega como { t } en tiempo del AudioContext, ya corregido por la latencia calibrada.
import { mic, getCalib, tiempoDe } from './mic.js';
import { eventToCtxTime, unlock } from './engine.js';

export function createInput(kind) {
  const subs = new Set();
  const emit = hit => subs.forEach(f => f(hit));
  let offs = [];

  return {
    kind,
    onHit(fn) { subs.add(fn); return () => subs.delete(fn); },

    async start() {
      if (kind === 'mic') {
        await mic.start();
        offs.push(mic.on('onset', m => emit({ t: m.t - mic.latency(), peak: m.peak, raw: m.t })));
      } else {
        await unlock();
        const key = e => {
          if (e.repeat || e.metaKey || e.ctrlKey) return;
          if ([' ', 'j', 'k', 'f', 'Enter'].includes(e.key)) { e.preventDefault(); emit({ t: tiempoDe(e), peak: 1 }); }
        };
        window.addEventListener('keydown', key);
        offs.push(() => window.removeEventListener('keydown', key));
      }
    },

    // Zona táctil: cada toque cuenta como golpe
    attachTapZone(el) {
      if (kind !== 'tap' || !el) return;
      const down = e => {
        e.preventDefault();
        emit({ t: tiempoDe(e), peak: 1 });
        el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 70);
      };
      el.addEventListener('pointerdown', down);
      offs.push(() => el.removeEventListener('pointerdown', down));
    },

    stop() { offs.forEach(f => f()); offs = []; subs.clear(); },
  };
}

// Preferencia de entrada guardada
export const getInputKind = () => localStorage.getItem('tutupa.input') || 'mic';
export const setInputKind = k => localStorage.setItem('tutupa.input', k);
