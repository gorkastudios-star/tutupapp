// RUDIMENTOS — golpe simple, doble, paradiddle… con el click. En pantalla tocas con dos zonas (izquierda y derecha)
// y la app comprueba el tiempo Y la mano. Con el pad y el micro mide el tiempo (el micro no distingue manos).
import { api } from '../data/store.js';
import { h, icon, flash, toast, stepper, seg } from '../ui.js';
import { Metronome, unlock, at, keepAwake, getCtx, eventToCtxTime } from '../audio/engine.js';
import { createInput } from '../audio/input.js';
import { hitScore, msSigned } from '../audio/rhythm.js';
import { mic, micSupported, getCalib, tiempoDe } from '../audio/mic.js';

export const RUDIMENTOS = {
  simple: { nombre: 'Golpe simple', stick: 'RL', acc: [0], subs: [2, 4] },
  doble: { nombre: 'Golpe doble', stick: 'RRLL', acc: [0], subs: [2, 4] },
  paradiddle: { nombre: 'Paradiddle', stick: 'RLRRLRLL', acc: [0, 4], subs: [2, 4] },
  pdd: { nombre: 'Paradiddle-diddle', stick: 'RLRRLL', acc: [0], subs: [3] },
  doblepd: { nombre: 'Doble paradiddle', stick: 'RLRLRRLRLRLL', acc: [0, 6], subs: [3] },
  invertido: { nombre: 'Paradiddle invertido', stick: 'RLLRLRRL', acc: [0, 4], subs: [2, 4] },
  triplepd: { nombre: 'Triple paradiddle', stick: 'RLRLRLRRLRLRLRLL', acc: [0, 8], subs: [4] },
  seis: { nombre: 'Seis golpes', stick: 'RLLRRL', ver: 'R LL RR L', acc: [0, 5], subs: [3] },
  triple: { nombre: 'Golpe triple', stick: 'RRRLLL', ver: 'RRR LLL', acc: [0, 3], subs: [3] },
  viaja: { nombre: 'Acento que viaja', stick: 'RLRLRLRLRLRLRLRL', ver: 'RLRL con > en 1, e, y, a', acc: [0, 5, 10, 15], subs: [4] },
};
const SUBS = { 2: 'Corcheas', 3: 'Tresillos', 4: 'Semicorcheas' };
const CFG_KEY = 'tutupa.rudimentos.cfg';

export async function render(root, _p, app) {
  const cfg = { rud: 'paradiddle', sub: 2, bpm: 70, compases: 8, entrada: 'tap', ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') };
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  const fixSub = () => { const r = RUDIMENTOS[cfg.rud]; if (!r.subs.includes(cfg.sub)) cfg.sub = r.subs[0]; };
  fixSub();

  const wrap = h('div', { class: 'wrap' }, app.header({ title: 'rudimentos', back: '/' }));
  root.append(wrap);

  wrap.append(seg([{ value: 'tap', label: '✋ Dos manos en pantalla' }, { value: 'mic', label: '🎙 Pad + micro' }], cfg.entrada, v => { cfg.entrada = v; saveCfg(); if (running) stop(); draw(); }));

  const alertEl = h('div', { class: 'alert' }, 'ELIGE RUDIMENTO Y EMPIEZA');
  const nameEl = h('div', { style: { fontSize: '22px', fontWeight: 900 } });
  const bpmEl = h('div', { class: 'mono dim small' });
  const live = h('div', { class: 'sticking' });
  const prevLbl = h('div', { class: 'label', style: { textAlign: 'left' } });
  const prev = h('div', { class: 'sticking' });
  const prevWrap = h('div', { class: 'col hidden', style: { gap: '6px', borderTop: '1px solid rgba(39,39,42,.5)', paddingTop: '10px' } }, prevLbl, prev);
  const lastEl = h('div', { class: 'mono small', style: { minHeight: '18px' } });
  const beats = h('div', { class: 'beats' }, [0, 1, 2, 3].map(() => h('div', { class: 'beat' })));
  wrap.append(h('div', { class: 'panel col center', style: { gap: '12px' } }, alertEl, h('div', {}, nameEl, bpmEl), beats, live, lastEl, prevWrap));
  const ctrl = h('div', { class: 'col' });
  wrap.append(ctrl);

  const rudSel = h('select', { class: 'input', onchange: e => { cfg.rud = e.target.value; fixSub(); saveCfg(); pintarAjustes(); cabecera(); } }, Object.entries(RUDIMENTOS).map(([k, r]) => h('option', { value: k, selected: k === cfg.rud }, `${r.nombre}  ·  ${r.ver || r.stick.match(/.{1,4}/g).join(' ')}`)));
  const subBox = h('div', {});
  const ajustes = h('div', { class: 'panel soft col', style: { gap: '12px' } },
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Rudimento'), rudSel),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Figura'), subBox),
    h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Tempo'), stepper(cfg.bpm, { min: 40, max: 200, step: 2, onChange: v => { cfg.bpm = v; saveCfg(); cabecera(); } })),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Duración'), seg([4, 8, 16].map(n => ({ value: n, label: `${n} comp.` })), cfg.compases, v => { cfg.compases = v; saveCfg(); })));
  wrap.append(ajustes);
  wrap.append(h('p', { class: 'note', style: { margin: 0 } }, 'R = derecha, L = izquierda, > = acento. En pantalla: zona izquierda para la L y derecha para la R (o teclas F y J). Un compás de entrada y a tocar.'));

  function pintarAjustes() {
    subBox.innerHTML = '';
    subBox.append(seg(RUDIMENTOS[cfg.rud].subs.map(s => ({ value: s, label: SUBS[s] })), cfg.sub, v => { cfg.sub = v; saveCfg(); cabecera(); }));
  }
  const notasCompas = () => {
    const r = RUDIMENTOS[cfg.rud], n = 4 * cfg.sub;
    return Array.from({ length: n }, (_, i) => ({ hand: r.stick[i % r.stick.length], acc: r.acc.includes(i % r.stick.length) }));
  };
  function pintarFila(el, notas, grades = []) {
    el.innerHTML = '';
    notas.forEach((n, i) => el.append(h('div', { class: `n ${n.hand} ${grades[i] || ''}` }, h('span', { class: 'ac' }, n.acc ? '>' : ''), n.hand)));
  }
  function cabecera() {
    nameEl.textContent = RUDIMENTOS[cfg.rud].nombre;
    bpmEl.textContent = `${cfg.bpm} BPM · ${SUBS[cfg.sub].toLowerCase()}`;
    pintarFila(live, notasCompas());
  }
  pintarAjustes(); cabecera();

  // ---------- Partida ----------
  let running = false, metro = null, input = null, loop = null, offs = [];
  let bars = [], hits = [], results = [], startedAt = 0;

  function draw() {
    ctrl.innerHTML = '';
    if (cfg.entrada === 'tap') {
      const zl = h('div', { class: 'tapzone L' }, 'L'), zr = h('div', { class: 'tapzone R' }, 'R');
      ctrl.append(h('div', { class: 'hands' }, zl, zr));
      if (running) { tapZone(zl, 'L'); tapZone(zr, 'R'); }
    }
    ctrl.append(running
      ? h('button', { class: 'btn danger block big', onclick: () => finish() }, icon('stop'), 'Parar')
      : h('button', { class: 'btn primary block big', onclick: start }, icon('play'), 'Empezar'));
  }

  function addHit(t, hand) {
    hits.push({ t, hand });
    // Feedback inmediato con la nota más cercana
    let best = null;
    for (const b of bars.slice(-3)) b.exp.forEach((e, i) => { const d = t - e.t; if (!best || Math.abs(d) < Math.abs(best.d)) best = { d, n: e }; });
    if (!best || Math.abs(best.d) > 0.12) return;
    const manoMal = hand && hand !== best.n.hand;
    lastEl.textContent = manoMal ? `¡mano ${hand === 'R' ? 'derecha' : 'izquierda'}! tocaba ${best.n.hand}` : `${msSigned(best.d)} ms`;
    lastEl.style.color = manoMal ? '#f87171' : Math.abs(best.d) <= 0.02 ? '#4ade80' : Math.abs(best.d) <= 0.045 ? '#fb923c' : '#f87171';
  }
  function tapZone(el, hand) {
    const down = e => { e.preventDefault(); addHit(tiempoDe(e), hand); el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 70); };
    el.addEventListener('pointerdown', down);
    offs.push(() => el.removeEventListener('pointerdown', down));
  }

  async function start() {
    try {
      if (cfg.entrada === 'mic') {
        if (!micSupported()) { toast('El micro no está disponible aquí. Usa las dos manos en pantalla.'); return; }
        await unlock({ record: true });
        input = createInput('mic'); await input.start();
        offs.push(input.onHit(hh => addHit(hh.t, null)));
      } else {
        await unlock();
        const key = e => {
          if (e.repeat || e.metaKey || e.ctrlKey) return;
          const k = e.key.toLowerCase();
          const hand = ['f', 'd', 's'].includes(k) ? 'L' : ['j', 'k', 'l'].includes(k) ? 'R' : null;
          if (hand) { e.preventDefault(); addHit(tiempoDe(e), hand); }
        };
        window.addEventListener('keydown', key);
        offs.push(() => window.removeEventListener('keydown', key));
      }
    } catch (e) { toast(e.message || 'No se pudo iniciar'); stop(); return; }
    running = true; keepAwake(true);
    bars = []; hits = []; results = []; startedAt = Date.now();
    prevWrap.classList.add('hidden'); lastEl.textContent = '';
    ajustes.classList.add('hidden');
    const notas = notasCompas();
    metro = new Metronome({
      bpm: cfg.bpm, beats: 4,
      onBar: b => {
        if (b.index > cfg.compases) { metro.stop(); return; }
        if (b.index === 0) { at(b.time, () => { if (running) { alertEl.textContent = 'PREPARADO… ENTRA EN EL 1'; alertEl.style.color = '#a1a1aa'; } }); return; }
        const slot = b.spb / cfg.sub;
        const exp = notas.map((n, i) => ({ ...n, t: b.time + i * slot }));
        const bar = { index: b.index, time: b.time, end: b.time + 4 * b.spb, slot, exp, done: false };
        bars.push(bar);
        mic.simulateHits(exp.map(e => e.t));
        at(b.time, () => { if (running) { alertEl.textContent = `COMPÁS ${b.index}/${cfg.compases}`; alertEl.style.color = 'var(--green)'; } });
        exp.forEach((e, i) => at(e.t, () => { if (!running) return; [...live.children].forEach((c, k) => c.classList.toggle('now', k === i)); }));
      },
      onBeat: ({ beat, time }) => at(time, () => { if (running) [...beats.children].forEach((d, i) => { d.className = 'beat' + (i === beat ? ' on' + (beat === 0 ? ' acc' : '') : ''); }); }),
    });
    metro.start(0.2);
    draw();
    loop = setInterval(() => {
      const now = getCtx().currentTime;
      for (const bar of bars) {
        if (bar.done || now < bar.end + 0.21) continue;
        bar.done = true;
        const r = evaluar(bar);
        results.push(r);
        pintarFila(prev, bar.exp, r.grades);
        prevLbl.textContent = `Compás ${bar.index} · ${r.score}%` + (r.manoMal ? ` · ${r.manoMal} con la mano cambiada` : '');
        prevWrap.classList.remove('hidden');
        flash(r.score >= 80 ? 'green' : r.score >= 55 ? 'orange' : 'red', 1.4);
        if (results.length >= cfg.compases) finish();
      }
      hits = hits.filter(x => x.t > now - 6);
    }, 50);
  }

  function evaluar(bar) {
    const half = Math.min(bar.slot / 2, 0.12), maxWin = half;
    const enVentana = hits.filter(x => x.t >= bar.time - half && x.t < bar.end - half);
    const best = bar.exp.map(() => null);
    let extras = 0;
    for (const hh of enVentana) {
      let idx = 0, md = Infinity;
      bar.exp.forEach((e, i) => { const d = Math.abs(hh.t - e.t); if (d < md) { md = d; idx = i; } });
      if (md > maxWin) { extras++; continue; }
      const err = hh.t - bar.exp[idx].t;
      if (!best[idx]) best[idx] = { err, hand: hh.hand };
      else { extras++; if (Math.abs(err) < Math.abs(best[idx].err)) best[idx] = { err, hand: hh.hand }; }
    }
    let s = 0, manoMal = 0;
    const errs = [];
    const grades = best.map((b, i) => {
      if (!b) return 'ko';
      const handOk = !b.hand || b.hand === bar.exp[i].hand;
      if (!handOk) manoMal++;
      errs.push(Math.abs(b.err));
      s += hitScore(b.err) * (handOk ? 1 : 0.25);
      if (!handOk) return 'ko';
      return Math.abs(b.err) <= 0.02 ? 'ok' : Math.abs(b.err) <= 0.045 ? 'meh' : 'ko';
    });
    const score = Math.round(Math.max(0, Math.min(100, (s - extras * 0.5) / bar.exp.length * 100)));
    return { grades, score, manoMal, errs, faltan: best.filter(b => !b).length };
  }

  function stop() {
    running = false; keepAwake(false);
    metro && metro.stop(); metro = null;
    offs.forEach(f => f()); offs = [];
    input && input.stop(); input = null;
    clearInterval(loop); loop = null;
    [...beats.children].forEach(d => { d.className = 'beat'; });
    [...live.children].forEach(c => c.classList.remove('now'));
    ajustes.classList.remove('hidden');
    draw();
  }

  async function finish() {
    const was = running;
    stop();
    if (!was || !results.length) return;
    const media = Math.round(results.reduce((a, r) => a + r.score, 0) / results.length);
    const errs = results.flatMap(r => r.errs);
    const ms = errs.length ? Math.round(errs.reduce((a, b) => a + b, 0) / errs.length * 1000) : null;
    const manos = results.reduce((a, r) => a + r.manoMal, 0);
    alertEl.textContent = `FIN · ${media}%` + (ms != null ? ` · ${ms} MS` : '');
    alertEl.style.color = media >= 75 ? 'var(--green)' : media >= 50 ? 'var(--orange)' : 'var(--red)';
    lastEl.textContent = cfg.entrada === 'tap' ? (manos ? `${manos} golpes con la mano cambiada` : 'Manos perfectas 👌') : '';
    lastEl.style.color = manos ? '#fb923c' : '#4ade80';
    const r = await api.guardarSesion({ juego: 'rudimentos', bpm: cfg.bpm, puntuacion: media, precisionMs: ms, minutos: (Date.now() - startedAt) / 60000, detalles: { rudimento: cfg.rud, sub: cfg.sub, compases: results.length, manoMal: manos, entrada: cfg.entrada } });
    if (r) toast('Sesión de rudimentos guardada');
  }

  draw();
  return () => { if (running) finish(); };
}
