// LECTURA RÍTMICA — aparece un compás escrito; un compás para leerlo con el click y el siguiente para tocarlo.
// ECO (params.eco) — igual, pero sin verlo: la app toca el ritmo y tú lo repites. Al acabar se enseña escrito.
// Cada nota se pinta en verde, naranja o rojo según los ms.
import { api } from '../data/store.js';
import { h, icon, flash, toast, stepper, seg } from '../ui.js';
import { Metronome, unlock, at, keepAwake, getCtx, playSnare } from '../audio/engine.js';
import { createInput, getInputKind, setInputKind } from '../audio/input.js';
import { BarTracker, scoreOf, mergeMatches, msSigned } from '../audio/rhythm.js';
import { mic, micSupported } from '../audio/mic.js';
import { NIVELES, nuevoPatron, posiciones, staff } from '../audio/notation.js';


export async function render(root, params, app) {
  const eco = !!params.eco;
  const CFG_KEY = eco ? 'tutupa.eco.cfg' : 'tutupa.lectura.cfg';
  const cfg = { bpm: 70, nivel: 1, rondas: 8, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') };
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  let kind = getInputKind();
  let running = false, metro = null, input = null, tracker = null, loop = null, offHit = null;
  let ronda = 0, resultados = [], startedAt = 0, patron = nuevoPatron(cfg.nivel);
  const patrones = new Map(); // índice de compás de tocar → máscaras

  const wrap = h('div', { class: 'wrap' }, app.header({ title: eco ? 'eco' : 'lectura rítmica', back: '/' }));
  root.append(wrap);

  const ajustesEl = (h('div', { class: 'panel soft col', style: { gap: '12px' } },
    h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Tempo'), stepper(cfg.bpm, { min: 40, max: 160, onChange: v => { cfg.bpm = v; saveCfg(); } })),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Nivel'), seg(Object.entries(NIVELES).map(([k, n]) => ({ value: +k, label: n.nombre })), cfg.nivel, v => { cfg.nivel = v; saveCfg(); patron = nuevoPatron(v); pintar(patron); })),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Rondas'), seg([4, 8, 12].map(n => ({ value: n, label: String(n) })), cfg.rondas, v => { cfg.rondas = v; saveCfg(); }))));
  wrap.append(seg([{ value: 'mic', label: '🎙 Pad + micro' }, { value: 'tap', label: 'Dedo / espacio' }], kind, v => { kind = v; setInputKind(v); if (running) stop(); draw(); }));

  const alertEl = h('div', { class: 'alert' }, eco ? 'ESCUCHA Y REPITE' : 'LEE EL RITMO Y PULSA EMPEZAR');
  const staffBox = h('div', {});
  const beats = h('div', { class: 'beats' }, [0, 1, 2, 3].map(() => h('div', { class: 'beat' })));
  const lastEl = h('div', { class: 'mono small', style: { minHeight: '18px' } });
  const scoreEl = h('div', { class: 'tiny dim mono' });
  const prevBox = h('div', { style: { opacity: 0.85 } });
  const prevLbl = h('div', { class: 'label', style: { textAlign: 'left' } }, '');
  const prevWrap = h('div', { class: 'col hidden', style: { gap: '4px', borderTop: '1px solid rgba(39,39,42,.5)', paddingTop: '10px' } }, prevLbl, prevBox);
  wrap.append(h('div', { class: 'panel col center', style: { gap: '12px' } }, alertEl, staffBox, beats, lastEl, prevWrap, scoreEl));
  const ctrl = h('div', { class: 'col' });
  wrap.append(ctrl);
  wrap.append(ajustesEl);
  wrap.append(h('p', { class: 'note', style: { margin: 0 } }, eco ? 'Primer compás: la app toca un ritmo en la caja (sin verlo). Segundo: repítelo tú. Después lo ves escrito con tus notas en colores.' : 'Primer compás: escucha el click y lee. Segundo: tócalo. Y así con cada ritmo nuevo.'));

  const oculto = () => `<div class="col center" style="min-height:104px;justify-content:center;gap:6px"><div style="font-size:34px">👂</div><div class="tiny dim">ESCUCHA EL RITMO</div></div>`;
  const pintar = (m, g) => { staffBox.innerHTML = eco && !g ? oculto() : staff(m, g); };
  pintar(patron);

  function draw() {
    ctrl.innerHTML = '';
    if (kind === 'tap') ctrl.append(h('div', { class: 'tapzone' }, running ? 'Toca aquí' : 'Aquí tocarás con el dedo'));
    ctrl.append(running
      ? h('button', { class: 'btn danger block big', onclick: () => finish() }, icon('stop'), 'Parar')
      : h('button', { class: 'btn primary block big', onclick: start }, icon('play'), 'Empezar'));
    if (running && input) input.attachTapZone(ctrl.querySelector('.tapzone'));
  }

  async function start() {
    try {
      if (kind === 'mic' && !micSupported()) { toast('El micro no está disponible aquí. Usa el modo dedo.'); return; }
      await unlock({ record: kind === 'mic' });
      input = createInput(kind); await input.start();
    } catch (e) { toast(e.message || 'No se pudo iniciar'); input && input.stop(); input = null; return; }
    running = true; keepAwake(true); ronda = 0; resultados = []; prevWrap.classList.add('hidden'); startedAt = Date.now(); scoreEl.textContent = ''; lastEl.textContent = '';
    tracker = new BarTracker({ sub: 4 });
    patrones.clear();
    metro = new Metronome({
      bpm: cfg.bpm, beats: 4,
      onBar: b => {
        const lee = b.index % 2 === 0;
        const r = Math.floor(b.index / 2);
        if (r >= cfg.rondas) { metro.stop(); return; }
        if (lee) {
          const p = r === 0 ? patron : nuevoPatron(cfg.nivel);
          patrones.set(b.index + 1, p);
          if (eco) posiciones(p).forEach(pos => playSnare(b.time + pos * b.spb / 4, 1, 0.9));
          at(b.time, () => { if (!running) return; pintar(p); alertEl.textContent = `RONDA ${r + 1}/${cfg.rondas} · ${eco ? 'ESCUCHA…' : 'LEE…'}`; alertEl.style.color = '#a1a1aa'; });
        } else {
          const p = patrones.get(b.index);
          const bar = tracker.addBar({ ...b, phase: 'play', pattern: posiciones(p) });
          bar.masks = p;
          mic.simulateHits(bar.expected);
          at(b.time, () => { if (!running) return; alertEl.textContent = eco ? '¡REPITE!' : '¡TOCA!'; alertEl.style.color = 'var(--green)'; });
        }
      },
      onBeat: ({ beat, time }) => at(time, () => { if (running) [...beats.children].forEach((d, i) => { d.className = 'beat' + (i === beat ? ' on' + (beat === 0 ? ' acc' : '') : ''); }); }),
    });
    offHit = input.onHit(hit => {
      tracker.addHit(hit);
      const n = tracker.nearest(hit.t);
      if (n && !n.extra && n.bar.phase === 'play') { lastEl.textContent = `${msSigned(n.err)} ms`; lastEl.style.color = Math.abs(n.err) < 0.02 ? '#4ade80' : Math.abs(n.err) < 0.045 ? '#fb923c' : '#f87171'; }
    });
    metro.start(0.2);
    draw();
    loop = setInterval(() => {
      for (const bar of tracker.ready(getCtx().currentTime)) {
        const m = tracker.evaluate(bar);
        resultados.push(m); ronda++;
        const grades = m.perNote.map(e => e == null ? 'ko' : Math.abs(e) <= 0.02 ? 'ok' : Math.abs(e) <= 0.045 ? 'meh' : 'ko');
        const sc = Math.round(scoreOf(m));
        prevBox.innerHTML = staff(bar.masks, grades);
        prevLbl.textContent = `Ronda ${ronda} · ${sc}%`;
        prevWrap.classList.remove('hidden');
        flash(sc >= 80 ? 'green' : sc >= 55 ? 'orange' : 'red', 1.6);
        scoreEl.textContent = `Ronda ${ronda}: ${sc}% · media ${Math.round(mergeMatches(resultados).meanAbs * 1000 || 0)} ms`;
        if (ronda >= cfg.rondas) finish();
      }
    }, 50);
  }

  function stop() {
    running = false; keepAwake(false);
    metro && metro.stop(); metro = null; offHit && offHit(); offHit = null; input && input.stop(); input = null;
    clearInterval(loop); loop = null;
    [...beats.children].forEach(d => { d.className = 'beat'; });
    draw();
  }

  async function finish() {
    const wasRunning = running;
    stop();
    if (!wasRunning || !resultados.length) return;
    const mm = mergeMatches(resultados);
    const media = Math.round(resultados.reduce((a, m) => a + scoreOf(m), 0) / resultados.length);
    alertEl.textContent = `FIN · ${media}% DE MEDIA`;
    alertEl.style.color = media >= 75 ? 'var(--green)' : media >= 50 ? 'var(--orange)' : 'var(--red)';
    const r = await api.guardarSesion({ juego: eco ? 'eco' : 'lectura', bpm: cfg.bpm, puntuacion: media, precisionMs: mm.meanAbs != null ? Math.round(mm.meanAbs * 1000) : null, minutos: (Date.now() - startedAt) / 60000, detalles: { nivel: cfg.nivel, rondas: resultados.length, entrada: kind } });
    if (r) toast(eco ? 'Sesión de eco guardada' : 'Sesión de lectura guardada');
  }

  draw();
  return () => { if (running) finish(); };
}
