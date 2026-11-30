// CASCADA — las notas caen por carriles (bombo, caja, charles) y las tocas justo al llegar a la línea.
// Perfecto / Bien / Regular según los ms, combos y puntos. Las canciones salen de los grooves con algún redoble.
import { api } from '../data/store.js';
import { h, icon, flash, toast, stepper, seg } from '../ui.js';
import { Metronome, unlock, keepAwake, getCtx, eventToCtxTime, outputLatency, oidoAhora } from '../audio/engine.js';
import { getCalib, tiempoDe } from '../audio/mic.js';
import { VOCES, GROOVES, notasGroove, sonarAhora } from '../audio/voces.js';

const CFG_KEY = 'tutupa.cascada.cfg';
const MODOS = {
  facil: { nombre: 'Fácil', carriles: ['bd', 'sd'], grooves: ['rock', 'punk', 'medio', 'rock2'] },
  normal: { nombre: 'Normal', carriles: ['bd', 'sd', 'hh'], grooves: ['rock', 'hiphop', 'rock2', 'reggae', 'medio', 'disco'] },
  pro: { nombre: 'Pro', carriles: ['bd', 'sd', 'hh'], grooves: ['rock2', 'funk', 'bossa', 'disco', 'pop', 'metal'] },
};
const JUICIO = [
  { max: 0.035, txt: '¡PERFECTO!', pts: 300, col: '#4ade80', peso: 1 },
  { max: 0.075, txt: 'BIEN', pts: 100, col: '#fb923c', peso: 0.7 },
  { max: 0.12, txt: 'REGULAR', pts: 50, col: '#fda4af', peso: 0.4 },
];
const VENTANA = 0.12, ANTICIPO = 1.8;

export async function render(root, _p, app) {
  const cfg = { modo: 'normal', bpm: 80, compases: 16, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') };
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  const wrap = h('div', { class: 'wrap' }, app.header({ title: 'cascada', back: '/' }));
  root.append(wrap);

  const hud = h('div', { class: 'row between mono' });
  const canvas = h('canvas', { class: 'cascada' });
  const juicioEl = h('div', { class: 'juicio' });
  const stage = h('div', { style: { position: 'relative' } }, canvas, juicioEl);
  wrap.append(h('div', { class: 'panel col', style: { gap: '10px', padding: '12px' } }, hud, stage));
  const ctrl = h('div', {});
  wrap.append(ctrl);
  const ajustes = h('div', { class: 'panel soft col', style: { gap: '12px' } },
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Dificultad'), seg(Object.entries(MODOS).map(([k, m]) => ({ value: k, label: `${m.nombre} · ${m.carriles.length} carriles` })), cfg.modo, v => { cfg.modo = v; saveCfg(); dibujar(); })),
    h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Tempo'), stepper(cfg.bpm, { min: 50, max: 150, step: 5, onChange: v => { cfg.bpm = v; saveCfg(); } })),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Duración'), seg([8, 16, 32].map(n => ({ value: n, label: `${n} comp.` })), cfg.compases, v => { cfg.compases = v; saveCfg(); })));
  wrap.append(ajustes);
  wrap.append(h('p', { class: 'note', style: { margin: 0 } }, 'Toca cada carril cuando la nota llegue a la línea. Teclado: Espacio = bombo, F = caja, J = charles. Si los golpes te salen siempre tarde o pronto, calibra la pantalla en «Micro».'));

  let notas = [], running = false, metro = null, raf = 0, offs = [], startedAt = 0;
  let puntos = 0, combo = 0, comboMax = 0, cuenta = { p: 0, b: 0, r: 0, f: 0 }, fin = 0, pulsos = {};
  const carriles = () => MODOS[cfg.modo].carriles;

  // Canción: un groove por cada 4 compases y un redoble de caja en el último pulso de cada frase
  function cancion(t0, spb) {
    const m = MODOS[cfg.modo], out = [];
    for (let b = 0; b < cfg.compases; b++) {
      const g = GROOVES[m.grooves[Math.floor(b / 4) % m.grooves.length]];
      let ns = notasGroove(g).filter(n => m.carriles.includes(n.voz));
      if (b % 4 === 3) ns = ns.filter(n => n.pos < 3).concat([3, 3.25, 3.5, 3.75].map(pos => ({ pos, voz: 'sd' })));
      for (const n of ns) out.push({ t: t0 + (b + 1) * 4 * spb + n.pos * spb, voz: n.voz, estado: null });
    }
    return out;
  }

  // ---------- Dibujo ----------
  const ctx2 = canvas.getContext('2d');
  function medidas() {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 320, hh = canvas.clientHeight || 420;
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(hh * dpr); }
    ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h: hh, linea: hh - 64 };
  }
  function dibujar(now = null) {
    const { w, h: H, linea } = medidas();
    const cs = carriles(), lw = w / cs.length;
    const vel = (linea - 10) / ANTICIPO;
    ctx2.clearRect(0, 0, w, H);
    cs.forEach((v, i) => {
      const x = i * lw, col = VOCES[v].color;
      ctx2.fillStyle = i % 2 ? 'rgba(24,24,27,.55)' : 'rgba(9,9,11,.55)';
      ctx2.fillRect(x, 0, lw, H);
      const brillo = Math.max(0, 1 - ((performance.now() - (pulsos[v] || 0)) / 180));
      if (brillo > 0) { ctx2.fillStyle = col + Math.round(brillo * 60).toString(16).padStart(2, '0'); ctx2.fillRect(x, linea - 40, lw, H - linea + 40); }
      ctx2.fillStyle = col; ctx2.globalAlpha = 0.9;
      ctx2.font = '800 11px -apple-system, system-ui, sans-serif'; ctx2.textAlign = 'center';
      ctx2.fillText(VOCES[v].nombre.toUpperCase(), x + lw / 2, H - 26);
      ctx2.globalAlpha = 0.45; ctx2.fillText(VOCES[v].tecla, x + lw / 2, H - 10); ctx2.globalAlpha = 1;
    });
    // Línea de golpe
    ctx2.fillStyle = 'rgba(250,250,250,.85)'; ctx2.fillRect(0, linea - 1.5, w, 3);
    ctx2.shadowColor = '#fff'; ctx2.shadowBlur = 10; ctx2.fillRect(0, linea - 0.5, w, 1); ctx2.shadowBlur = 0;
    if (now == null) return;
    for (const n of notas) {
      const dt = n.t - now;
      if (dt > ANTICIPO || dt < -0.35) continue;
      if (n.estado && n.estado !== 'f') continue;
      const i = cs.indexOf(n.voz), x = i * lw + lw * 0.14, ww = lw * 0.72;
      const y = linea - dt * vel;
      ctx2.globalAlpha = n.estado === 'f' ? 0.25 : 1;
      ctx2.fillStyle = n.estado === 'f' ? '#ef4444' : VOCES[n.voz].color;
      ctx2.shadowColor = VOCES[n.voz].color; ctx2.shadowBlur = n.estado ? 0 : 12;
      redondo(x, y - 9, ww, 18, 9); ctx2.fill();
      ctx2.shadowBlur = 0; ctx2.globalAlpha = 1;
    }
  }
  function redondo(x, y, w, hh, r) {
    ctx2.beginPath(); ctx2.moveTo(x + r, y); ctx2.arcTo(x + w, y, x + w, y + hh, r); ctx2.arcTo(x + w, y + hh, x, y + hh, r);
    ctx2.arcTo(x, y + hh, x, y, r); ctx2.arcTo(x, y, x + w, y, r); ctx2.closePath();
  }
  function pintarHud() {
    const total = notas.length || 1, hechas = cuenta.p + cuenta.b + cuenta.r + cuenta.f;
    hud.innerHTML = '';
    hud.append(h('b', { style: { color: '#facc15', fontSize: '18px' } }, puntos.toLocaleString('es-ES')),
      h('span', { class: combo >= 10 ? 'c-green' : 'dim' }, `combo ${combo}${mult() > 1 ? ` · x${mult()}` : ''}`),
      h('span', { class: 'dim small' }, `${Math.round(hechas / total * 100)}%`));
  }
  const mult = () => Math.min(4, 1 + Math.floor(combo / 10));
  let juicioT = 0;
  function juicio(txt, col) {
    juicioEl.textContent = txt; juicioEl.style.color = col; juicioEl.style.opacity = '1';
    clearTimeout(juicioT); juicioT = setTimeout(() => { juicioEl.style.opacity = '0'; }, 380);
  }

  // ---------- Golpes ----------
  function golpe(voz, t) {
    sonarAhora(voz); pulsos[voz] = performance.now();
    if (!running) return;
    let best = null;
    for (const n of notas) {
      if (n.voz !== voz || n.estado) continue;
      const d = t - n.t;
      if (Math.abs(d) <= VENTANA && (!best || Math.abs(d) < Math.abs(best.d))) best = { n, d };
      if (n.t > t + VENTANA) break;
    }
    if (!best) return;
    const j = JUICIO.find(x => Math.abs(best.d) <= x.max);
    best.n.estado = j === JUICIO[0] ? 'p' : j === JUICIO[1] ? 'b' : 'r';
    cuenta[best.n.estado]++;
    combo++; comboMax = Math.max(comboMax, combo);
    puntos += j.pts * mult();
    juicio(j.txt + (j !== JUICIO[0] ? (best.d < 0 ? ' · pronto' : ' · tarde') : ''), j.col);
    pintarHud();
  }

  function draw() {
    ctrl.innerHTML = '';
    ctrl.append(running
      ? h('button', { class: 'btn danger block big', onclick: () => terminar(false) }, icon('stop'), 'Parar')
      : h('button', { class: 'btn primary block big', onclick: start }, icon('play'), 'Empezar'));
  }

  async function start() {
    await unlock();
    running = true; keepAwake(true); startedAt = Date.now();
    puntos = 0; combo = 0; comboMax = 0; cuenta = { p: 0, b: 0, r: 0, f: 0 };
    ajustes.classList.add('hidden');
    const spb = 60 / cfg.bpm, t0 = getCtx().currentTime + 0.3;
    notas = cancion(t0, spb);
    fin = notas[notas.length - 1].t + 0.6;
    metro = new Metronome({ bpm: cfg.bpm, beats: 4, onBar: b => { if (b.index > cfg.compases) metro.stop(); } });
    metro.start(0, t0);
    const down = e => {
      e.preventDefault();
      const r = canvas.getBoundingClientRect(), cs = carriles();
      const i = Math.max(0, Math.min(cs.length - 1, Math.floor((e.clientX - r.left) / r.width * cs.length)));
      golpe(cs[i], tiempoDe(e));
    };
    const key = e => {
      if (e.repeat || e.metaKey || e.ctrlKey) return;
      const voz = carriles().find(v => VOCES[v].keys.includes(e.key.toLowerCase()));
      if (voz) { e.preventDefault(); golpe(voz, tiempoDe(e)); }
    };
    canvas.addEventListener('pointerdown', down);
    window.addEventListener('keydown', key);
    offs.push(() => canvas.removeEventListener('pointerdown', down), () => window.removeEventListener('keydown', key));
    pintarHud(); draw();
    const frame = () => {
      if (!running) return;
      const now = oidoAhora();
      for (const n of notas) {
        if (n.t > now) break;
        if (!n.estado && now - n.t > VENTANA) { n.estado = 'f'; cuenta.f++; combo = 0; juicio('FALLO', '#f87171'); pintarHud(); }
      }
      dibujar(now);
      if (now > fin) { terminar(true); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }

  async function terminar(completa) {
    if (!running) return;
    running = false; keepAwake(false);
    metro && metro.stop(); metro = null; cancelAnimationFrame(raf);
    offs.forEach(f => f()); offs = [];
    ajustes.classList.remove('hidden');
    const jugadas = notas.filter(n => n.estado);
    const total = jugadas.length;
    draw(); dibujar();
    if (!total) return;
    const pct = Math.round((cuenta.p + cuenta.b * 0.7 + cuenta.r * 0.4) / total * 100);
    hud.innerHTML = '';
    hud.append(h('b', { style: { color: '#facc15', fontSize: '18px' } }, puntos.toLocaleString('es-ES') + ' pts'), h('span', { class: 'c-green' }, `${pct}%`), h('span', { class: 'dim small' }, `combo máx. ${comboMax}`));
    juicio(completa ? (pct >= 90 ? '¡INCREÍBLE!' : pct >= 70 ? '¡MUY BIEN!' : 'FIN') : 'PARADO', pct >= 70 ? '#4ade80' : '#fb923c');
    juicioEl.style.opacity = '1'; clearTimeout(juicioT);
    flash(pct >= 70 ? 'green' : 'orange', 2);
    ctrl.prepend(h('div', { class: 'grid3', style: { marginBottom: '10px' } },
      h('div', { class: 'panel soft stat' }, h('b', { class: 'c-green' }, cuenta.p), h('span', {}, 'perfectos')),
      h('div', { class: 'panel soft stat' }, h('b', { class: 'c-orange' }, cuenta.b + cuenta.r), h('span', {}, 'bien / regular')),
      h('div', { class: 'panel soft stat' }, h('b', { class: 'c-red' }, cuenta.f), h('span', {}, 'fallos'))));
    const r = await api.guardarSesion({ juego: 'cascada', bpm: cfg.bpm, puntuacion: pct, minutos: (Date.now() - startedAt) / 60000, detalles: { modo: cfg.modo, puntos, comboMax, ...cuenta, completa } });
    if (r) toast('Partida guardada');
  }

  draw();
  requestAnimationFrame(() => dibujar());
  const onResize = () => { if (!running) dibujar(); };
  window.addEventListener('resize', onResize);
  return () => { if (running) terminar(false); window.removeEventListener('resize', onResize); };
}
