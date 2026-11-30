// PULSO PERFECTO — toca a tiempo con el click durante N compases. Puntuación en % y error en ms.
// También es el motor del RETO SEMANAL (mismos parámetros para todo el grupo y ranking).
import { api } from '../data/store.js';
import { h, icon, flash, toast, stepper, seg, FIGURAS } from '../ui.js';
import { Metronome, unlock, at, keepAwake, getCtx } from '../audio/engine.js';
import { createInput, getInputKind, setInputKind } from '../audio/input.js';
import { BarTracker, mergeMatches, scoreOf, hitScore, msSigned } from '../audio/rhythm.js';
import { mic, micSupported } from '../audio/mic.js';
import { bandaViva, botonBanda } from '../audio/banda.js';

const CFG_KEY = 'tutupa.pulso.cfg';

export async function render(root, params, app) {
  const esReto = !!params.reto;
  const cfg = { bpm: 80, figura: 'negras', compases: 8, intermitente: false, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') };
  const saveCfg = () => { if (!esReto) localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); };
  let kind = getInputKind();

  const wrap = h('div', { class: 'wrap' }, app.header({ title: esReto ? 'reto semanal' : 'pulso perfecto', back: '/' }));
  root.append(wrap);

  let reto = null, ranking = [];
  if (esReto) {
    reto = await api.retoActivo();
    if (!reto) {
      wrap.append(h('div', { class: 'panel empty' }, 'Ahora mismo no hay reto activo. Tu profe lo pondrá pronto.'));
      return;
    }
    if (reto.juego === 'bolo') { app.go('/bolo/' + reto.cancion); return; } // el reto de esta semana es un bolo
    Object.assign(cfg, { bpm: reto.bpm, figura: reto.figura, compases: reto.compases, intermitente: false });
    ranking = await api.rankingReto(reto.id);
  }

  let running = false, metro = null, input = null, tracker = null, loop = null, offHit = null;
  let playBars = 0, evaluated = [], startedAt = 0;

  // ---------- Interfaz ----------
  if (esReto) {
    wrap.append(h('div', { class: 'panel col', style: { gap: '6px', borderColor: 'rgba(249,115,22,.35)' } },
      h('span', { class: 'label', style: { color: '#fb923c' } }, 'Reto de la semana'),
      h('div', { style: { fontSize: '20px', fontWeight: 900 } }, reto.titulo),
      h('div', { class: 'row wrapr', style: { gap: '6px' } },
        h('span', { class: 'chip orange' }, `${reto.bpm} BPM`), h('span', { class: 'chip' }, FIGURAS[reto.figura]?.nombre || reto.figura),
        h('span', { class: 'chip' }, `${reto.compases} compases`), h('span', { class: 'chip' }, 'hasta ' + new Date(reto.fin).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })))));
  }
  let ajustesEl = null;
  if (!esReto) {
    ajustesEl = (h('div', { class: 'panel soft col', style: { gap: '12px' } },
      h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Tempo'), stepper(cfg.bpm, { min: 30, max: 240, onChange: v => { cfg.bpm = v; saveCfg(); bpmEl.textContent = v; } })),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Figura'), seg(Object.entries(FIGURAS).map(([k, f]) => ({ value: k, label: f.nombre })), cfg.figura, v => { cfg.figura = v; saveCfg(); figEl.textContent = 'BPM · ' + FIGURAS[v].nombre.toUpperCase(); })),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Duración'), seg([4, 8, 16, 32].map(n => ({ value: n, label: `${n} comp.` })), cfg.compases, v => { cfg.compases = v; saveCfg(); })),
      h('label', { class: 'row small muted' }, h('input', { type: 'checkbox', checked: cfg.intermitente, onchange: e => { cfg.intermitente = e.target.checked; saveCfg(); } }),
        'Click intermitente (2 compases con click, 2 sin: ¿mantienes el pulso tú solo?)')));
  }

  wrap.append(seg([{ value: 'mic', label: '🎙 Pad + micro' }, { value: 'tap', label: 'Dedo / espacio' }], kind, v => { kind = v; setInputKind(v); if (running) stop(); draw(); }));

  const alertEl = h('div', { class: 'alert' }, 'LISTO');
  const bpmEl = h('div', { class: 'bpm-big' }, cfg.bpm);
  const figEl = h('div', { class: 'bpm-unit' }, 'BPM · ' + FIGURAS[cfg.figura].nombre.toUpperCase());
  const big = h('div', { class: 'count hidden' }, '');
  // La banda acompaña con el dedo; con el micro no (se colaría como golpes) ni en el reto (todos en igualdad)
  const bandaFila = h('div', { class: 'row', style: { justifyContent: 'center' } }, botonBanda());
  let banda = null;
  const beats = h('div', { class: 'beats' }, [0, 1, 2, 3].map(() => h('div', { class: 'beat' })));
  const lastHit = h('div', { class: 'mono', style: { fontSize: '22px', fontWeight: 900, minHeight: '28px' } }, '');
  const scatter = h('div', { class: 'scatter' }, h('div', { class: 'band', style: { left: 'calc(50% - 13.3%)', width: '26.6%' } }), h('div', { class: 'zero' }));
  const progBar = h('div', { style: { width: '0%', background: 'var(--green)' } });
  const prog = h('div', { class: 'progress' }, progBar);
  const scoreLive = h('div', { class: 'tiny dim mono' }, '');

  const mainP = h('div', { class: 'panel center col', style: { gap: '12px' } },
    alertEl, h('div', {}, bpmEl, figEl), bandaFila, big, beats, lastHit,
    h('div', { class: 'row between tiny dim' }, h('span', {}, '← pronto'), h('span', {}, '±20 ms'), h('span', {}, 'tarde →')),
    scatter, prog, scoreLive);
  wrap.append(mainP);

  const ctrl = h('div', { class: 'col' });
  wrap.append(ctrl);
  const result = h('div', { class: 'col' });
  wrap.append(result);
  const rankBox = h('div', {});
  wrap.append(rankBox);
  if (ajustesEl) wrap.append(ajustesEl);

  function draw() {
    ctrl.innerHTML = '';
    bandaFila.classList.toggle('hidden', kind === 'mic' || esReto);
    if (kind === 'tap') ctrl.append(h('div', { class: 'tapzone' }, running ? 'Toca aquí con cada nota' : 'Aquí tocarás con el dedo (o la barra espaciadora)'));
    if (kind === 'mic' && mic.simulated) ctrl.append(h('div', { class: 'chip orange' }, 'Simulación de golpes activa (?sim)'));
    ctrl.append(running
      ? h('button', { class: 'btn danger block big', onclick: () => finish(true) }, icon('stop'), 'Parar')
      : h('button', { class: 'btn primary block big', onclick: start }, icon('play'), esReto ? 'Jugar el reto' : 'Empezar'));
    if (running && input) input.attachTapZone(ctrl.querySelector('.tapzone'));
  }

  function drawRanking() {
    if (!esReto) return;
    rankBox.innerHTML = '';
    const me = app.session.alumnoId;
    rankBox.append(h('div', { class: 'panel' }, h('h2', {}, `Ranking del grupo · ${ranking.length} participantes`),
      ranking.length ? h('div', { class: 'list' }, ranking.slice(0, 15).map((r, i) => h('div', { class: 'it' + (r.alumnoId === me ? ' me' : '') },
        h('div', { class: 'row' }, h('span', { class: 'rank' + (i < 3 ? ` r${i + 1}` : '') }, i + 1), h('b', { style: { color: r.color } }, r.alias), h('span', { class: 'tiny dim' }, `${r.intentos} int.`)),
        h('div', { class: 'row' }, h('span', { class: 'tiny dim mono' }, `±${r.precisionMs} ms`), h('b', { class: 'mono' }, r.puntuacion + '%')))))
        : h('div', { class: 'empty' }, 'Nadie lo ha jugado aún. ¡Estrénalo!')));
  }

  function addDot(err) {
    const x = 50 + Math.max(-1, Math.min(1, err / 0.075)) * 50;
    const sc = hitScore(err);
    const c = sc > 0.85 ? '#22c55e' : sc > 0.5 ? '#f97316' : '#ef4444';
    scatter.append(h('i', { style: { left: x + '%', background: c, boxShadow: `0 0 6px ${c}`, top: (30 + Math.random() * 40) + '%' } }));
    const dots = scatter.querySelectorAll('i');
    if (dots.length > 64) dots[0].remove();
  }

  async function start() {
    try {
      if (kind === 'mic' && !micSupported()) { toast('El micro no está disponible aquí. Usa el modo dedo.'); return; }
      await unlock({ record: kind === 'mic' });
      input = createInput(kind);
      await input.start();
    } catch (e) {
      toast(e.name === 'NotAllowedError' ? 'Sin permiso para el micro.' : (e.message || 'No se pudo iniciar')); input && input.stop(); input = null; return;
    }
    running = true; keepAwake(true);
    result.innerHTML = ''; scatter.querySelectorAll('i').forEach(d => d.remove());
    playBars = 0; evaluated = []; startedAt = Date.now(); lastHit.textContent = ''; scoreLive.textContent = ''; progBar.style.width = '0%';
    const sub = FIGURAS[cfg.figura].sub;
    tracker = new BarTracker({ sub });
    const total = cfg.compases;
    // Compás 0 = cuenta de entrada; después, total compases; con intermitente, los compases 3-4, 7-8… van sin click
    const silent = idx => cfg.intermitente && idx >= 1 && ((idx - 1) % 4 >= 2);
    banda = kind === 'mic' || esReto ? null : bandaViva();
    metro = new Metronome({
      bpm: cfg.bpm, beats: 4,
      clickOn: idx => idx === 0 || (idx <= total && !silent(idx)),
      onBar: b => {
        if (b.index === 0) { at(b.time, () => { alertEl.textContent = 'CUENTA DE ENTRADA'; }); return; }
        if (b.index > total) { banda?.final(b.time); metro.stop(); return; }
        // En los compases sin click la banda también calla: el pulso lo llevas tú
        if (banda) { if (silent(b.index)) banda.descanso(); else banda.compas(b.time, b.spb); }
        const bar = tracker.addBar({ ...b, phase: 'play' });
        mic.simulateHits(bar.expected);
        at(b.time, () => {
          if (!running) return;
          big.classList.add('hidden');
          alertEl.textContent = silent(b.index) ? 'SIN CLICK: MANTÉN EL PULSO' : `COMPÁS ${b.index} DE ${total}`;
          alertEl.style.color = silent(b.index) ? '#fb923c' : '';
          progBar.style.width = ((b.index - 1) / total * 100) + '%';
        });
      },
      onBeat: ({ bar, beat, time, audible }) => at(time, () => {
        if (!running) return;
        if (bar === 0) { big.classList.remove('hidden'); big.textContent = 4 - beat; }
        [...beats.children].forEach((d, i) => { d.className = 'beat' + (i === beat && audible ? ' on' + (beat === 0 ? ' acc' : '') : ''); });
      }),
    });
    offHit = input.onHit(hit => {
      tracker.addHit(hit);
      const n = tracker.nearest(hit.t);
      if (!n || n.extra) { if (n) { lastHit.textContent = '¿?'; lastHit.style.color = '#f87171'; } return; }
      addDot(n.err);
      const a = Math.abs(n.err);
      lastHit.textContent = `${msSigned(n.err)} ms`;
      lastHit.style.color = a <= 0.015 ? '#4ade80' : a <= 0.035 ? '#fb923c' : '#f87171';
    });
    metro.start(0.25);
    draw();
    input.attachTapZone(ctrl.querySelector('.tapzone'));
    loop = setInterval(() => {
      const now = getCtx().currentTime;
      for (const bar of tracker.ready(now)) {
        evaluated.push(tracker.evaluate(bar)); playBars++;
        const mm = mergeMatches(evaluated);
        scoreLive.textContent = `${Math.round(scoreOf(mm))}% · ${mm.hits}/${mm.slots} notas`;
        if (playBars >= total) finish(false);
      }
    }, 50);
  }

  function stop() {
    running = false; keepAwake(false);
    metro && metro.stop(); metro = null;
    banda?.parar(true); banda = null;
    offHit && offHit(); offHit = null;
    input && input.stop(); input = null;
    clearInterval(loop); loop = null;
    big.classList.add('hidden');
    [...beats.children].forEach(d => { d.className = 'beat'; });
    draw();
  }

  async function finish(aborted) {
    stop();
    alertEl.style.color = '';
    if (aborted || !evaluated.length) { alertEl.textContent = 'PARADO'; return; }
    progBar.style.width = '100%';
    const mm = mergeMatches(evaluated);
    const score = Math.round(scoreOf(mm));
    const meanAbs = mm.meanAbs != null ? Math.round(mm.meanAbs * 1000) : null;
    const tend = mm.meanSigned == null ? '—' : Math.abs(mm.meanSigned) < 0.004 ? 'centrado' : mm.meanSigned < 0 ? `adelantas ${Math.round(-mm.meanSigned * 1000)} ms` : `atrasas ${Math.round(mm.meanSigned * 1000)} ms`;
    flash(score >= 85 ? 'green' : score >= 60 ? 'orange' : 'red');
    alertEl.textContent = score >= 90 ? '¡PULSO PERFECTO!' : score >= 75 ? 'MUY BIEN' : score >= 50 ? 'SIGUE ASÍ' : 'A POR OTRA';
    alertEl.style.color = score >= 75 ? 'var(--green)' : score >= 50 ? 'var(--orange)' : 'var(--red)';
    const minutos = (Date.now() - startedAt) / 60000;

    result.innerHTML = '';
    result.append(h('div', { class: 'panel col', style: { gap: '12px' } },
      h('div', { class: 'row', style: { justifyContent: 'center', alignItems: 'baseline', gap: '6px' } },
        h('div', { class: 'bpm-big', style: { color: score >= 75 ? '#4ade80' : score >= 50 ? '#fb923c' : '#f87171' } }, score), h('div', { class: 'bpm-unit' }, '%')),
      h('div', { class: 'stats' },
        h('div', { class: 'stat' }, h('b', {}, meanAbs ?? '—'), h('span', {}, 'ms de media')),
        h('div', { class: 'vsep' }),
        h('div', { class: 'stat' }, h('b', {}, mm.std != null ? Math.round(mm.std * 1000) : '—'), h('span', {}, 'ms de variación')),
        h('div', { class: 'vsep' }),
        h('div', { class: 'stat' }, h('b', {}, `${mm.hits}/${mm.slots}`), h('span', {}, 'notas'))),
      h('div', { class: 'center small muted' }, `Tendencia: ${tend}${mm.extras ? ` · ${mm.extras} golpes de más` : ''}`)));

    await api.guardarSesion({ juego: esReto ? 'reto' : 'pulso', bpm: cfg.bpm, puntuacion: score, precisionMs: meanAbs, minutos, detalles: { figura: cfg.figura, compases: cfg.compases, intermitente: cfg.intermitente, entrada: kind, retoId: reto?.id } });
    if (esReto && app.session.rol === 'alumno') {
      await api.guardarIntentoReto({ retoId: reto.id, puntuacion: score, precisionMs: meanAbs ?? 999 });
      ranking = await api.rankingReto(reto.id);
      const pos = ranking.findIndex(r => r.alumnoId === app.session.alumnoId) + 1;
      toast(`Intento guardado. Vas ${pos}º de ${ranking.length}`);
      drawRanking();
    } else if (app.session.rol === 'alumno') toast('Sesión guardada');
  }

  draw(); drawRanking();
  return () => { if (running) stop(); };
}
