// COORDINACIÓN — grooves a 3 voces (bombo, caja y charles) y polirritmos con dos manos (3 contra 2, 4 contra 3…).
// En pantalla cada voz tiene su zona y la app comprueba el tiempo y la voz. Con pad y micro, solo el tiempo.
import { api } from '../data/store.js';
import { h, icon, flash, toast, stepper, seg } from '../ui.js';
import { Metronome, unlock, at, keepAwake, getCtx, eventToCtxTime, outputLatency, oidoAhora } from '../audio/engine.js';
import { createInput } from '../audio/input.js';
import { msSigned } from '../audio/rhythm.js';
import { mic, micSupported, getCalib, tiempoDe } from '../audio/mic.js';
import { VOCES, GROOVES, POLIS, notasGroove, notasPoli, evaluarVoces, fundirSimultaneas, sonarAhora } from '../audio/voces.js';

const CFG_KEY = 'tutupa.coord.cfg';

export async function render(root, _p, app) {
  const cfg = { tipo: 'groove', groove: 'rock', poli: '3:2', bpm: 70, compases: 8, entrada: 'tap', demo: true, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') };
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  const patron = () => cfg.tipo === 'groove' ? { nombre: GROOVES[cfg.groove].nombre, voces: ['hh', 'sd', 'bd'], notas: notasGroove(GROOVES[cfg.groove]) }
    : { nombre: POLIS[cfg.poli].nombre, voces: ['R', 'L'], notas: notasPoli(POLIS[cfg.poli]) };

  const wrap = h('div', { class: 'wrap' }, app.header({ title: 'coordinación', back: '/' }));
  root.append(wrap);
  const tipoSeg = h('div', {});
  wrap.append(tipoSeg);

  const alertEl = h('div', { class: 'alert' }, 'ELIGE Y EMPIEZA');
  const nameEl = h('div', { style: { fontSize: '20px', fontWeight: 900 } });
  const subEl = h('div', { class: 'mono dim small' });
  const pista = h('div', { class: 'col', style: { gap: '8px', position: 'relative' } });
  const prevLbl = h('div', { class: 'label', style: { textAlign: 'left' } });
  const prevPista = h('div', { class: 'col', style: { gap: '8px' } });
  const prevWrap = h('div', { class: 'col hidden', style: { gap: '8px', borderTop: '1px solid rgba(39,39,42,.5)', paddingTop: '10px' } }, prevLbl, prevPista);
  const lastEl = h('div', { class: 'mono small', style: { minHeight: '18px' } });
  const beats = h('div', { class: 'beats' }, [0, 1, 2, 3].map(() => h('div', { class: 'beat' })));
  wrap.append(h('div', { class: 'panel col center', style: { gap: '12px' } }, alertEl, h('div', {}, nameEl, subEl), beats, pista, lastEl, prevWrap));
  const ctrl = h('div', { class: 'col' });
  wrap.append(ctrl);
  const ajustes = h('div', { class: 'panel soft col', style: { gap: '12px' } });
  wrap.append(ajustes);
  wrap.append(h('p', { class: 'note', style: { margin: 0 } }, 'Cada fila es una voz y cada punto, un golpe. El primer compás la app te lo toca para que lo oigas (puedes quitarlo). Teclado: Espacio = bombo, F = caja / izquierda, J = charles / derecha.'));

  // Fila de una voz: etiqueta + pista con un punto por golpe
  function filas(el, notas, voces, grades) {
    el.innerHTML = '';
    for (const v of voces) {
      const track = h('div', { class: 'vtrack' }, [1, 2, 3].map(b => h('i', { class: 'vbeat', style: { left: (b / 4 * 100) + '%' } })));
      notas.forEach((n, i) => { if (n.voz === v) track.append(h('span', { class: 'vd ' + (grades ? grades[i] : ''), style: { left: (n.pos / 4 * 100) + '%', background: grades ? '' : VOCES[v].color } })); });
      el.append(h('div', { class: 'row', style: { gap: '8px' } }, h('span', { class: 'vlbl', style: { color: VOCES[v].color } }, VOCES[v].corto), track));
    }
  }
  const cursor = h('div', { class: 'vcursor hidden' });

  function pintar() {
    const p = patron();
    nameEl.textContent = p.nombre;
    subEl.textContent = `${cfg.bpm} BPM · ${p.notas.length} golpes por compás`;
    filas(pista, p.notas, p.voces);
    pista.append(cursor);
    tipoSeg.innerHTML = '';
    tipoSeg.append(seg([{ value: 'groove', label: '🥁 Grooves (3 voces)' }, { value: 'poli', label: '✋ Polirritmos' }], cfg.tipo, v => { cfg.tipo = v; saveCfg(); pintar(); pintarAjustes(); draw(); }));
  }
  function pintarAjustes() {
    ajustes.innerHTML = '';
    const opts = cfg.tipo === 'groove' ? GROOVES : POLIS;
    const key = cfg.tipo === 'groove' ? 'groove' : 'poli';
    ajustes.append(
      h('div', { class: 'field' }, h('span', { class: 'label' }, cfg.tipo === 'groove' ? 'Groove' : 'Polirritmo'),
        h('select', { class: 'input', onchange: e => { cfg[key] = e.target.value; saveCfg(); pintar(); } }, Object.entries(opts).map(([k, o]) => h('option', { value: k, selected: k === cfg[key] }, o.nombre)))),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Entrada'), seg([{ value: 'tap', label: 'Pantalla (por voces)' }, { value: 'mic', label: 'Pad + micro (solo tiempo)' }], cfg.entrada, v => { cfg.entrada = v; saveCfg(); draw(); })),
      h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Tempo'), stepper(cfg.bpm, { min: 40, max: 160, step: 2, onChange: v => { cfg.bpm = v; saveCfg(); pintar(); } })),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Duración'), seg([4, 8, 16].map(n => ({ value: n, label: `${n} comp.` })), cfg.compases, v => { cfg.compases = v; saveCfg(); })),
      h('label', { class: 'row small muted' }, h('input', { type: 'checkbox', checked: cfg.demo, onchange: e => { cfg.demo = e.target.checked; saveCfg(); } }), 'Escuchar el patrón en el primer compás'));
  }

  // ---------- Partida ----------
  let running = false, metro = null, input = null, loop = null, raf = 0, offs = [];
  let bars = [], hits = [], results = [], startedAt = 0, actual = null;

  function draw() {
    ctrl.innerHTML = '';
    if (cfg.entrada === 'tap') {
      const voces = patron().voces;
      const z = v => h('div', { class: 'tapzone vz', style: { borderColor: VOCES[v].color + '66', color: VOCES[v].color } }, h('b', {}, VOCES[v].nombre), h('small', { class: 'tiny dim' }, VOCES[v].tecla));
      const zonas = {};
      voces.forEach(v => { zonas[v] = z(v); });
      ctrl.append(cfg.tipo === 'groove'
        ? h('div', { class: 'kit' }, zonas.sd, zonas.hh, zonas.bd)
        : h('div', { class: 'hands' }, zonas.L, zonas.R));
      zonas.bd && zonas.bd.classList.add('wide');
      if (running) voces.forEach(v => tapZone(zonas[v], v));
    }
    ctrl.append(running
      ? h('button', { class: 'btn danger block big', onclick: () => finish() }, icon('stop'), 'Parar')
      : h('button', { class: 'btn primary block big', onclick: start }, icon('play'), 'Empezar'));
  }

  function addHit(t, voz) {
    hits.push({ t, voz });
    let best = null;
    for (const b of bars.slice(-3)) b.exp.forEach(e => { if (voz && e.voz !== voz) return; const d = t - e.t; if (!best || Math.abs(d) < Math.abs(best)) best = d; });
    if (best == null || Math.abs(best) > 0.12) { if (voz) { lastEl.textContent = `${VOCES[voz].nombre}: no tocaba`; lastEl.style.color = '#f87171'; } return; }
    lastEl.textContent = `${voz ? VOCES[voz].nombre + ' ' : ''}${msSigned(best)} ms`;
    lastEl.style.color = Math.abs(best) <= 0.02 ? '#4ade80' : Math.abs(best) <= 0.045 ? '#fb923c' : '#f87171';
  }
  function tapZone(el, voz) {
    const down = e => { e.preventDefault(); sonarAhora(voz); addHit(tiempoDe(e), voz); el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 70); };
    el.addEventListener('pointerdown', down);
    offs.push(() => el.removeEventListener('pointerdown', down));
  }

  async function start() {
    actual = patron();
    try {
      if (cfg.entrada === 'mic') {
        if (!micSupported()) { toast('El micro no está disponible aquí. Usa la pantalla.'); return; }
        await unlock({ record: true });
        input = createInput('mic'); await input.start();
        offs.push(input.onHit(x => addHit(x.t, null)));
      } else {
        await unlock();
        const key = e => {
          if (e.repeat || e.metaKey || e.ctrlKey) return;
          const k = e.key.toLowerCase();
          const voz = actual.voces.find(v => VOCES[v].keys.includes(k));
          if (voz) { e.preventDefault(); sonarAhora(voz); addHit(tiempoDe(e), voz); }
        };
        window.addEventListener('keydown', key);
        offs.push(() => window.removeEventListener('keydown', key));
      }
    } catch (e) { toast(e.message || 'No se pudo iniciar'); stop(); return; }
    running = true; keepAwake(true);
    bars = []; hits = []; results = []; startedAt = Date.now();
    prevWrap.classList.add('hidden'); lastEl.textContent = '';
    ajustes.classList.add('hidden'); cursor.classList.remove('hidden');
    metro = new Metronome({
      bpm: cfg.bpm, beats: 4,
      onBar: b => {
        if (b.index > cfg.compases) { metro.stop(); return; }
        const exp = actual.notas.map(n => ({ voz: n.voz, t: b.time + n.pos * b.spb }));
        const bar = { index: b.index, time: b.time, end: b.time + 4 * b.spb, exp, done: b.index === 0 };
        bars.push(bar);
        if (b.index === 0) {
          if (cfg.demo) exp.forEach(e => VOCES[e.voz].sonar(e.t));
          at(b.time, () => { if (running) { alertEl.textContent = cfg.demo ? 'ESCUCHA… Y ENTRA EN EL 1' : 'PREPARADO… ENTRA EN EL 1'; alertEl.style.color = '#a1a1aa'; } });
          return;
        }
        mic.simulateHits(fundirSimultaneas(exp).map(e => e.t));
        at(b.time, () => { if (running) { alertEl.textContent = `COMPÁS ${b.index}/${cfg.compases}`; alertEl.style.color = 'var(--green)'; } });
      },
      onBeat: ({ beat, time }) => at(time, () => { if (running) [...beats.children].forEach((d, i) => { d.className = 'beat' + (i === beat ? ' on' + (beat === 0 ? ' acc' : '') : ''); }); }),
    });
    metro.start(0.2);
    draw();
    const mover = () => {
      if (!running) return;
      const now = oidoAhora();
      const bar = bars.find(b => now >= b.time && now < b.end);
      if (bar) cursor.style.left = `calc(34px + (100% - 34px) * ${((now - bar.time) / (bar.end - bar.time)).toFixed(4)})`;
      raf = requestAnimationFrame(mover);
    };
    raf = requestAnimationFrame(mover);
    loop = setInterval(() => {
      const now = getCtx().currentTime;
      for (const bar of bars) {
        if (bar.done || now < bar.end + 0.21) continue;
        bar.done = true;
        const half = Math.min(60 / cfg.bpm / 8, 0.1);
        const exp = cfg.entrada === 'mic' ? fundirSimultaneas(bar.exp) : bar.exp;
        const enVentana = hits.filter(x => x.t >= bar.time - half && x.t < bar.end - half);
        const r = evaluarVoces(exp, enVentana, Math.min(half * 1.6, 0.1));
        results.push(r);
        if (cfg.entrada === 'mic') prevPista.innerHTML = '';
        else filas(prevPista, actual.notas.map(n => n), actual.voces, r.grades);
        prevLbl.textContent = `Compás ${bar.index} · ${r.score}%` + (r.vozMal ? ` · ${r.vozMal} con la voz cambiada` : '') + (r.fallos ? ` · ${r.fallos} sin tocar` : '');
        prevWrap.classList.remove('hidden');
        flash(r.score >= 80 ? 'green' : r.score >= 55 ? 'orange' : 'red', 1.4);
        if (results.length >= cfg.compases) finish();
      }
      hits = hits.filter(x => x.t > now - 6);
    }, 50);
  }

  function stop() {
    running = false; keepAwake(false);
    metro && metro.stop(); metro = null;
    offs.forEach(f => f()); offs = [];
    input && input.stop(); input = null;
    clearInterval(loop); loop = null; cancelAnimationFrame(raf);
    cursor.classList.add('hidden');
    [...beats.children].forEach(d => { d.className = 'beat'; });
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
    alertEl.textContent = `FIN · ${media}%` + (ms != null ? ` · ${ms} MS` : '');
    alertEl.style.color = media >= 75 ? 'var(--green)' : media >= 50 ? 'var(--orange)' : 'var(--red)';
    const r = await api.guardarSesion({ juego: 'coordinacion', bpm: cfg.bpm, puntuacion: media, precisionMs: ms, minutos: (Date.now() - startedAt) / 60000, detalles: { tipo: cfg.tipo, patron: cfg.tipo === 'groove' ? cfg.groove : cfg.poli, compases: results.length, entrada: cfg.entrada } });
    if (r) toast('Sesión de coordinación guardada');
  }

  pintar(); pintarAjustes(); draw();
  return () => { if (running) finish(); cancelAnimationFrame(raf); };
}
