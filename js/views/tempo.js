// ADIVINA EL TEMPO — suena el click a un tempo al azar y tienes que decir a cuántos BPM va. Entrena el reloj interno.
import { api } from '../data/store.js';
import { h, icon, flash, toast, seg } from '../ui.js';
import { unlock, playClick, getCtx, playDing } from '../audio/engine.js';

const CFG_KEY = 'tutupa.tempo.cfg';
const RANGOS = { facil: [60, 140], normal: [50, 180], pro: [40, 220] };

export async function render(root, _p, app) {
  const cfg = { rango: 'normal', rondas: 8, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') };
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  const wrap = h('div', { class: 'wrap' }, app.header({ title: 'tempo', back: '/' }));
  root.append(wrap);

  const head = h('div', { class: 'row between' });
  const main = h('div', { class: 'col center', style: { gap: '14px' } });
  wrap.append(h('div', { class: 'panel col', style: { gap: '12px' } }, head, main));
  const ajustes = h('div', { class: 'panel soft col', style: { gap: '12px' } },
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Dificultad'), seg([{ value: 'facil', label: 'Fácil 60–140' }, { value: 'normal', label: 'Normal 50–180' }, { value: 'pro', label: 'Pro 40–220' }], cfg.rango, v => { cfg.rango = v; saveCfg(); })),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Rondas'), seg([5, 8, 12].map(n => ({ value: n, label: String(n) })), cfg.rondas, v => { cfg.rondas = v; saveCfg(); })));
  wrap.append(ajustes);
  wrap.append(h('p', { class: 'note', style: { margin: 0 } }, 'Suenan 8 clicks. Mueve la barra hasta el tempo que creas. Clavado (±2) = 100 puntos; a 20 BPM o más, 0.'));

  let ronda = 0, puntos = [], t0 = 0, bpm = 0, guess = 100, timers = [];
  const beat = h('div', { class: 'beat', style: { width: '22px', height: '22px' } });

  function sonar() {
    const c = getCtx(), spb = 60 / bpm, t = c.currentTime + 0.1;
    timers.forEach(clearTimeout); timers = [];
    for (let i = 0; i < 8; i++) {
      playClick(t + i * spb, i % 4 === 0, 0.9);
      timers.push(setTimeout(() => { beat.classList.add('on'); setTimeout(() => beat.classList.remove('on'), 90); }, (0.1 + i * spb) * 1000));
    }
  }

  function inicio() {
    head.innerHTML = '';
    head.append(h('span', { class: 'label' }, 'Reloj interno'), h('span', { class: 'chip' }, `${cfg.rondas} rondas`));
    main.innerHTML = '';
    main.append(
      h('div', { class: 'gi cyan', style: { width: '64px', height: '64px', borderRadius: '18px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, icon('clock')),
      h('b', { style: { fontSize: '18px' } }, '¿A cuántos BPM va?'),
      h('button', { class: 'btn primary block big', onclick: empezar }, icon('play'), 'Empezar'));
  }

  function empezar() {
    unlock();
    ronda = 0; puntos = []; t0 = Date.now();
    ajustes.classList.add('hidden');
    nueva();
  }

  function nueva() {
    if (ronda >= cfg.rondas) { fin(); return; }
    const [lo, hi] = RANGOS[cfg.rango];
    bpm = lo + Math.floor(Math.random() * (hi - lo + 1));
    guess = Math.round((lo + hi) / 2);
    head.innerHTML = '';
    head.append(h('span', { class: 'label' }, `Ronda ${ronda + 1}/${cfg.rondas}`), h('span', { class: 'chip green' }, `${puntos.reduce((a, b) => a + b, 0)} pts`));
    main.innerHTML = '';
    const val = h('div', { class: 'bpm-big' }, guess);
    const slider = h('input', { type: 'range', min: lo, max: hi, value: guess, oninput: e => { guess = +e.target.value; val.textContent = guess; } });
    const fino = d => () => { guess = Math.max(lo, Math.min(hi, guess + d)); slider.value = guess; val.textContent = guess; };
    const btnOk = h('button', { class: 'btn primary block big', onclick: comprobar }, icon('check'), 'Comprobar');
    main.append(
      h('div', { class: 'row', style: { justifyContent: 'center', gap: '16px' } }, h('button', { class: 'playbtn', style: { background: '#2dd4bf', boxShadow: '0 5px 0 #0f766e', color: '#042f2e' }, 'aria-label': 'Escuchar', onclick: sonar }, icon('volume')), beat),
      h('div', {}, val, h('div', { class: 'bpm-unit' }, 'BPM')),
      h('div', { class: 'row', style: { gap: '8px' } }, h('button', { class: 'btn sm', onclick: fino(-1) }, '−1'), slider, h('button', { class: 'btn sm', onclick: fino(1) }, '+1')),
      btnOk);
    setTimeout(sonar, 250);

    function comprobar() {
      timers.forEach(clearTimeout);
      const diff = guess - bpm, ad = Math.abs(diff);
      const p = ad <= 2 ? 100 : Math.max(0, Math.round(100 - (ad - 2) * (100 / 18)));
      puntos.push(p); ronda++;
      playDing(p >= 60); flash(p >= 80 ? 'green' : p >= 40 ? 'orange' : 'red', 1.4);
      btnOk.remove(); slider.disabled = true;
      main.append(
        h('div', { class: 'col center', style: { gap: '4px' } },
          h('div', { style: { fontSize: '28px', fontWeight: 900, color: p >= 80 ? '#4ade80' : p >= 40 ? '#fb923c' : '#f87171' } }, `Era ${bpm} BPM`),
          h('div', { class: 'muted' }, ad === 0 ? '¡Clavado!' : `Te has ido ${ad} ${diff > 0 ? 'por arriba' : 'por abajo'} · +${p} pts`)),
        h('button', { class: 'btn primary block', onclick: nueva }, ronda >= cfg.rondas ? 'Ver resultado' : 'Siguiente'));
    }
  }

  async function fin() {
    const media = Math.round(puntos.reduce((a, b) => a + b, 0) / puntos.length);
    head.innerHTML = '';
    head.append(h('span', { class: 'label' }, 'Resultado'), h('span', { class: 'chip' }, cfg.rango));
    main.innerHTML = '';
    main.append(
      h('div', { class: 'bpm-big', style: { color: media >= 75 ? '#4ade80' : media >= 45 ? '#fb923c' : '#f87171' } }, media + '%'),
      h('div', { class: 'muted' }, 'de precisión de tempo'),
      h('button', { class: 'btn primary block', onclick: empezar }, icon('reset'), 'Otra vez'),
      h('button', { class: 'btn ghost block', onclick: () => { ajustes.classList.remove('hidden'); inicio(); } }, 'Cambiar ajustes'));
    flash(media >= 75 ? 'green' : 'orange', 2);
    const r = await api.guardarSesion({ juego: 'tempo', puntuacion: media, minutos: (Date.now() - t0) / 60000, detalles: { rango: cfg.rango, rondas: cfg.rondas } });
    if (r) toast('Partida guardada');
  }

  inicio();
  return () => timers.forEach(clearTimeout);
}
