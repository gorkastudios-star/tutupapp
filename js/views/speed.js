// SPEED — groove_trainer con oído: la app escucha el pad, clasifica cada ejercicio
// (buena / ambigua / mala según los ms) y sube o baja el tempo con la lógica del semáforo F1.
// Modos: Micro (pad real), Pantalla (toques, para probar) y Manual (A/S/D, como el original).
import { api } from '../data/store.js';
import { h, icon, flash, toast, stepper, seg, FIGURAS, modal } from '../ui.js';
import { Metronome, unlock, at, keepAwake, getCtx, getClickVol, setClickVol } from '../audio/engine.js';
import { createInput, getInputKind, setInputKind } from '../audio/input.js';
import { BarTracker, mergeMatches, gradeBlock, NIVELES, ms, msSigned } from '../audio/rhythm.js';
import { mic, isCalibrated, micSupported } from '../audio/mic.js';
import { bandaViva, botonBanda } from '../audio/banda.js';

const CFG_KEY = 'tutupa.speed.cfg';
const DEF = { modo: 'mic', bpm: 80, salto: 5, figura: 'corcheas', bloque: 2, nivel: 'normal', malas: 4, ambiguas: 3, buenas: 4, clickManual: true, recon: 2 };

export async function render(root, _p, app) {
  const cfg = { ...DEF, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') };
  if (!localStorage.getItem(CFG_KEY)) cfg.modo = getInputKind() === 'tap' ? 'tap' : 'mic';
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));

  // --- Estado del semáforo (idéntico a groove_trainer) ---
  let buenas = 0, malas = 0, ambiguas = 0, limiteMalasActivo = cfg.malas;
  let tot = { buenas: 0, malas: 0, ambiguas: 0, acciones: 0 };
  let log = [];
  let bpm = cfg.bpm;

  // --- Estado de la partida ---
  let running = false, metro = null, input = null, tracker = null, loopTimer = null, offHit = null, offLevel = null;
  let reconLeft = 0, block = [], reconModal = null, countInLeft = 0, lastPhase = null;
  let sesion = null; // datos para guardar

  const wrap = h('div', { class: 'wrap' });
  root.append(wrap);

  // ---------- Construcción de la interfaz ----------
  const btnReset = h('button', { class: 'btn sm', onclick: () => reiniciar() }, icon('reset'), 'Reiniciar');
  wrap.append(app.header({ title: 'speed', back: '/', right: btnReset }));

  const modoSeg = seg([{ value: 'mic', label: '🎙 Micro' }, { value: 'tap', label: 'Pantalla' }, { value: 'manual', label: 'Manual A/S/D' }], cfg.modo, v => {
    if (running) stop();
    cfg.modo = v; saveCfg(); if (v !== 'manual') setInputKind(v); drawMode();
  });
  wrap.append(modoSeg);

  const limits = h('div', { class: 'limits' },
    h('div', { class: 'l' }, h('span', { class: 'label' }, 'Vidas malas'), stepper(cfg.malas, { min: 1, max: 15, color: 'c-red', onChange: v => { cfg.malas = v; saveCfg(); limiteMalasActivo = v; renderSemaforo(); } })),
    h('div', { class: 'vsep' }),
    h('div', { class: 'l' }, h('span', { class: 'label' }, 'Ambiguas'), stepper(cfg.ambiguas, { min: 1, max: 8, color: 'c-orange', onChange: v => { cfg.ambiguas = v; saveCfg(); renderSemaforo(); } })),
    h('div', { class: 'vsep' }),
    h('div', { class: 'l' }, h('span', { class: 'label' }, 'Meta buenas'), stepper(cfg.buenas, { min: 1, max: 15, color: 'c-green', onChange: v => { cfg.buenas = v; saveCfg(); renderSemaforo(); } })));
  wrap.append(limits);

  const alertText = h('div', { class: 'alert' }, 'SISTEMA LISTO');
  const bpmEl = h('div', { class: 'bpm-big' }, bpm);
  const figEl = h('div', { class: 'bpm-unit' }, `BPM · ${FIGURAS[cfg.figura].nombre.toUpperCase()}`);
  // Banda de fondo: con pantalla y en manual; con el micro no, que se colaría como golpes
  const bandaFila = h('div', { class: 'row', style: { justifyContent: 'center' } }, botonBanda());
  let banda = null;
  const beatsEl = h('div', { class: 'beats' }, [0, 1, 2, 3].map(i => h('div', { class: 'beat' })));
  const hitEl = h('div', { class: 'small mono center', style: { minHeight: '18px', color: '#a1a1aa' } }, '');
  const semaforo = h('div', { class: 'semaforo' });
  const bufferText = h('strong', { style: { color: '#d4d4d8' } }, limiteMalasActivo);
  const ambTrack = h('div', { class: 'row', style: { gap: '7px' } });
  const blockInfo = h('div', { class: 'tiny dim center mono', style: { minHeight: '14px' } }, '');
  const meterFill = h('div', { class: 'fill' });
  const meter = h('div', { class: 'meter', style: { height: '6px' } }, meterFill);

  const main = h('div', { class: 'panel center col', style: { gap: '10px', padding: '18px 14px' } },
    alertText,
    h('div', { class: 'row', style: { justifyContent: 'center', gap: '14px', alignItems: 'center' } },
      h('button', { class: 'btn ghost iconbtn', 'aria-label': 'Bajar tempo', onclick: () => nudge(-1) }, icon('down')),
      h('div', {}, bpmEl, figEl),
      h('button', { class: 'btn ghost iconbtn', 'aria-label': 'Subir tempo', onclick: () => nudge(1) }, icon('up'))),
    bandaFila,
    beatsEl, hitEl, semaforo,
    h('div', { class: 'row between', style: { borderTop: '1px solid rgba(39,39,42,.4)', paddingTop: '12px', flexWrap: 'wrap', gap: '8px' } },
      h('div', { class: 'small dim row', style: { gap: '6px' } }, 'Tolerancia activa:', bufferText),
      h('div', { class: 'row', style: { gap: '8px' } }, h('span', { class: 'label' }, 'Ambiguas'), ambTrack)),
    blockInfo, meter);
  wrap.append(main);

  // Zona de control según modo
  const ctrl = h('div', { class: 'col' });
  wrap.append(ctrl);

  // Ajustes
  const ajustes = h('details', { class: 'panel soft' },
    h('summary', { class: 'h2', style: { cursor: 'pointer', margin: 0 } }, 'Ajustes del ejercicio'),
    h('div', { class: 'col', style: { marginTop: '12px', gap: '12px' } },
      h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Tempo inicial'), stepper(cfg.bpm, { min: 30, max: 260, step: 1, onChange: v => { cfg.bpm = v; saveCfg(); if (!running) setBpm(v); } })),
      h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Salto de tempo'), stepper(cfg.salto, { min: 1, max: 20, fmt: v => `±${v}`, onChange: v => { cfg.salto = v; saveCfg(); } })),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Figura'), seg(Object.entries(FIGURAS).map(([k, f]) => ({ value: k, label: f.nombre })), cfg.figura, v => { cfg.figura = v; saveCfg(); figEl.textContent = `BPM · ${FIGURAS[v].nombre.toUpperCase()}`; if (running) { stop(); toast('Figura cambiada: pulsa empezar'); } })),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Evaluar cada'), seg([1, 2, 4].map(n => ({ value: n, label: `${n} compás${n > 1 ? 'es' : ''}` })), cfg.bloque, v => { cfg.bloque = v; saveCfg(); block = []; })),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Exigencia (error medio para buena / mala)'), seg(Object.entries(NIVELES).map(([k, n]) => ({ value: k, label: `${n.nombre} ${Math.round(n.good * 1000)}/${Math.round(n.bad * 1000)}` })), cfg.nivel, v => { cfg.nivel = v; saveCfg(); })),
      h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Vuelta de reconocimiento'), stepper(cfg.recon, { min: 1, max: 4, fmt: v => `${v} comp.`, onChange: v => { cfg.recon = v; saveCfg(); } })),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Volumen del click'), h('input', { type: 'range', min: 0.05, max: 1, step: 0.05, value: getClickVol(), oninput: e => setClickVol(+e.target.value) })),
      h('p', { class: 'note', style: { margin: 0 } }, 'Buena = como mucho 1 nota fallada de cada 16 y error medio por debajo del primer número. Mala = más de un 25 % de notas falladas o de más, o error medio por encima del segundo. Lo demás, ambigua.')));
  wrap.append(ajustes);

  const stBuenas = h('b', { class: 'c-green' }, 0), stMalas = h('b', { class: 'c-red' }, 0), stTotal = h('b', {}, 0);
  const recom = h('div', { class: 'small row', style: { gap: '6px', justifyContent: 'center', fontWeight: 700, color: '#d4d4d8' } }, 'Mantener ritmo estable');
  const hist = h('div', { class: 'hist' }, h('span', { class: 'tiny dim', style: { fontStyle: 'italic' } }, 'Sin actividad registrada'));
  wrap.append(h('div', { class: 'panel soft col', style: { gap: '12px' } },
    h('div', { class: 'stats' },
      h('div', { class: 'stat' }, stBuenas, h('span', {}, 'Buenas')), h('div', { class: 'vsep' }),
      h('div', { class: 'stat' }, stMalas, h('span', {}, 'Malas totales')), h('div', { class: 'vsep' }),
      h('div', { class: 'stat' }, stTotal, h('span', {}, 'Acciones'))),
    h('div', { class: 'sep' }),
    h('div', { class: 'col center', style: { gap: '4px' } }, h('span', { class: 'label' }, 'Recomendación actual'), recom),
    h('div', { class: 'col', style: { gap: '6px' } }, h('span', { class: 'label' }, 'Historial reciente'), hist)));

  // ---------- Semáforo ----------
  function renderSemaforo() {
    const total = limiteMalasActivo + cfg.buenas;
    // Auto-escalado para que quepa en el ancho del móvil
    const ancho = Math.min(semaforo.clientWidth || 300, 520) - 40;
    const gap = total > 14 ? 3 : 5;
    const sz = Math.max(10, Math.min(28, Math.floor((ancho - gap * total) / total)));
    semaforo.innerHTML = '';
    const left = h('div', { class: 'side', style: { '--gap': gap + 'px' } });
    for (let i = limiteMalasActivo; i >= 1; i--) left.append(h('div', { class: 'circulo mala' + (malas >= i ? ' on' : ''), style: { '--sz': sz + 'px' } }));
    const right = h('div', { class: 'side', style: { '--gap': gap + 'px' } });
    for (let i = 1; i <= cfg.buenas; i++) right.append(h('div', { class: 'circulo buena' + (buenas >= i ? ' on' : ''), style: { '--sz': sz + 'px' } }));
    semaforo.append(left, h('div', { class: 'mid' }, '┠┨'), right);
    ambTrack.innerHTML = '';
    for (let i = 1; i <= cfg.ambiguas; i++) ambTrack.append(h('div', { class: 'mini' + (ambiguas >= i ? ' on' : '') }));
    bufferText.textContent = limiteMalasActivo;
  }

  function setAlert(html, color) { alertText.innerHTML = html; alertText.style.color = color || ''; }
  function setRecom(ic, text, cls = '') { recom.innerHTML = ''; recom.append(icon(ic), h('span', { class: cls }, text)); }
  function setBpm(v) { bpm = v; bpmEl.textContent = v; }
  function nudge(d) {
    const v = Math.max(30, Math.min(260, bpm + d * cfg.salto));
    setBpm(v);
    if (metro) metro.setBpm(v);
    if (!running) { cfg.bpm = v; saveCfg(); }
  }

  function actualizarStats(accion) {
    tot.acciones++;
    if (accion === 'BUENA') tot.buenas++;
    if (accion === 'MALA') tot.malas++;
    if (accion === 'AMBIGUA') tot.ambiguas++;
    stBuenas.textContent = tot.buenas; stMalas.textContent = tot.malas; stTotal.textContent = tot.acciones;
    log.unshift(accion === 'BUENA' ? '#22c55e' : accion === 'MALA' ? '#ef4444' : '#f97316');
    if (log.length > 12) log.pop();
    hist.innerHTML = '';
    log.forEach((c, i) => hist.append(h('i', { style: { background: c, boxShadow: i === 0 ? `0 0 8px ${c}` : 'none', opacity: 1 - i * 0.06 } })));
  }

  // Lógica del semáforo (portada de groove_trainer)
  function procesar(accion) {
    if (reconModal) return;
    actualizarStats(accion);
    if (sesion) { sesion[accion.toLowerCase()]++; if (accion === 'BUENA') sesion.bpmMax = Math.max(sesion.bpmMax, bpm); }
    flash(accion === 'BUENA' ? 'green' : accion === 'MALA' ? 'red' : 'orange');

    if (accion === 'BUENA') {
      malas = 0; limiteMalasActivo = cfg.malas; buenas++;
      setAlert('✓ BUENA EJECUCIÓN', 'var(--green)');
      setRecom('up', 'Buen ritmo. Sigue así.', 'c-green');
      if (buenas >= cfg.buenas) {
        buenas = 0; malas = 0; ambiguas = 0; limiteMalasActivo = cfg.malas + 2;
        cambiarTempo(+1);
        setRecom('gauge', 'Adapta tus manos al nuevo tempo.');
      }
    } else if (accion === 'MALA') {
      buenas = 0; malas++;
      setAlert('✕ INCORRECTO', 'var(--red)');
      setRecom('x', 'Cuidado. Concéntrate en la precisión.', 'c-red');
      if (malas >= limiteMalasActivo) {
        buenas = 0; malas = 0; ambiguas = 0; limiteMalasActivo = cfg.malas + 2;
        cambiarTempo(-1);
        setRecom('down', 'Bajamos el tempo para consolidar técnica.', 'c-red');
      }
    } else if (accion === 'AMBIGUA') {
      ambiguas++;
      setAlert('? AMBIGUA', 'var(--orange)');
      if (ambiguas >= cfg.ambiguas) { ambiguas = 0; renderSemaforo(); procesar('MALA'); return; }
    }
    renderSemaforo();
  }

  function cambiarTempo(dir) {
    const nuevo = Math.max(30, Math.min(260, bpm + dir * cfg.salto));
    setAlert(dir > 0 ? `▲ SUBE A ${nuevo} BPM ▲` : `▼ BAJA A ${nuevo} BPM ▼`, dir > 0 ? '#4ade80' : '#f87171');
    if (sesion) { dir > 0 ? sesion.subidas++ : sesion.bajadas++; }
    setBpm(nuevo);
    if (metro) {
      metro.setBpm(nuevo);
      // Los compases ya programados al tempo anterior no cuentan
      if (tracker) tracker.bars.forEach(b => { if (!b.done && b.phase === 'play') { b.done = true; b.phase = 'skip'; } });
      block = [];
      reconLeft = cfg.recon;
    }
    abrirRecon(dir > 0 ? 'SUBIR' : 'BAJAR', nuevo);
  }

  // Vuelta de reconocimiento: air drumming al nuevo tempo
  function abrirRecon(tipo, nuevo) {
    cerrarRecon();
    const sub = tipo === 'SUBIR'
      ? h('div', { class: 'chip green' }, `▲ Acelerando a ${nuevo} BPM ▲`)
      : h('div', { class: 'chip red' }, `▼ Reduciendo a ${nuevo} BPM ▼`);
    const bar = h('div', {}); const prog = h('div', { class: 'progress' }, bar);
    const cd = h('span', {}, '');
    const btn = h('button', { class: 'btn orange block', onclick: () => cerrarRecon(true) }, icon('play'), h('span', {}, 'Listo para tocar ', cd));
    const m = modal([
      h('div', { class: 'gi orange', style: { width: '60px', height: '60px', borderRadius: '50%' } }, icon('music')),
      h('h3', {}, 'Vuelta de reconocimiento'), sub,
      h('p', { class: 'muted', style: { margin: 0, lineHeight: 1.5, fontSize: '14px' } },
        'Suelta las baquetas. Haz ', h('b', { class: 'c-orange' }, 'air drumming'), ' siguiendo el nuevo pulso para asimilar la velocidad.'),
      prog, btn,
      h('span', { class: 'tiny dim mono' }, metro ? 'Vuelves a tocar cuando acabe la barra' : 'ESPACIO o ENTER para seguir'),
    ], { neutral: false });
    reconModal = { m, bar, cd, total: metro ? cfg.recon * 4 : 5, left: metro ? cfg.recon * 4 : 5 };
    if (!metro) {
      // Manual sin click: cuenta atrás de 5 s como el original
      cd.textContent = '(5s)';
      reconModal.iv = setInterval(() => {
        if (!reconModal) return;
        reconModal.left--; cd.textContent = `(${reconModal.left}s)`;
        bar.style.width = (reconModal.left / reconModal.total * 100) + '%';
        if (reconModal.left <= 0) cerrarRecon();
      }, 1000);
    }
  }
  function cerrarRecon(manual) {
    if (!reconModal) return;
    clearInterval(reconModal.iv);
    reconModal.m.close();
    reconModal = null;
    if (manual && metro && cfg.modo !== 'manual') reconLeft = 0; // empieza a evaluar en el siguiente compás
  }

  // ---------- Partida con micro / pantalla ----------
  async function start() {
    try {
      if (cfg.modo === 'mic' && !micSupported()) { toast('Este navegador no deja usar el micro aquí. Prueba el modo Pantalla.'); return; }
      await unlock({ record: cfg.modo === 'mic' });
      if (cfg.modo !== 'manual') {
        input = createInput(cfg.modo);
        await input.start();
        input.attachTapZone(ctrl.querySelector('.tapzone'));
      }
    } catch (e) {
      console.error(e);
      toast(e.name === 'NotAllowedError' ? 'Sin permiso para el micro. Actívalo en los ajustes del navegador.' : (e.message || 'No se pudo iniciar el audio'));
      input && input.stop(); input = null; return;
    }
    running = true; keepAwake(true);
    sesion = sesion || { inicio: Date.now(), bpmInicio: bpm, bpmMax: 0, buena: 0, mala: 0, ambigua: 0, subidas: 0, bajadas: 0, errs: [], figura: cfg.figura, modo: cfg.modo };
    sesion.reanudado = Date.now();
    const sub = FIGURAS[cfg.figura].sub;
    tracker = new BarTracker({ sub });
    block = []; reconLeft = 0; lastPhase = null; countInLeft = cfg.modo === 'manual' ? 0 : 1;
    const clickOn = () => cfg.modo !== 'manual' || cfg.clickManual;
    banda = cfg.modo === 'mic' ? null : bandaViva();

    metro = new Metronome({
      bpm, beats: 4, clickOn,
      onBar: b => {
        if (cfg.modo === 'manual') { banda?.compas(b.time, b.spb); return; }
        let phase = 'play';
        if (countInLeft > 0) { phase = 'countin'; countInLeft--; }
        if (phase !== 'countin') banda?.compas(b.time, b.spb);
        else if (reconLeft > 0) { phase = 'recon'; reconLeft--; }
        const prevPhase = lastPhase; lastPhase = phase;
        const bar = tracker.addBar({ ...b, phase });
        if (phase === 'play') mic.simulateHits(bar.expected);
        // Avisos en sincronía con lo que suena
        at(b.time, () => {
          if (!running) return;
          if (phase === 'countin') setAlert('PREPARADO… ENTRA EN EL SIGUIENTE 1', '#a1a1aa');
          if (phase === 'play' && prevPhase !== 'play') setAlert(`▶ ¡A TOCAR! ${bpm} BPM`, '#e4e4e7');
          if (phase === 'recon' && reconModal) reconModal.cd.textContent = reconLeft === 0 ? '· último compás' : '';
        });
      },
      onBeat: ({ beat, time, bar }) => at(time, () => {
        if (!running) return;
        const dots = beatsEl.children;
        for (let i = 0; i < dots.length; i++) dots[i].className = 'beat' + (i === beat ? ' on' + (beat === 0 ? ' acc' : '') : '');
        if (reconModal && metro) {
          // En modo micro/pantalla solo cuentan los compases de reconocimiento; al llegar uno "de tocar", se cierra
          const ph = cfg.modo === 'manual' ? 'recon' : (tracker && tracker.bars.find(x => x.index === bar) || {}).phase;
          if (ph === 'play') { cerrarRecon(); return; }
          if (ph !== 'recon') return;
          reconModal.left = Math.max(0, reconModal.left - 1);
          reconModal.bar.style.width = (reconModal.left / reconModal.total * 100) + '%';
          if (cfg.modo === 'manual' && reconModal.left <= 0) cerrarRecon();
        }
      }),
    });

    if (input) offHit = input.onHit(hitH => {
      tracker.addHit(hitH);
      const n = tracker.nearest(hitH.t);
      if (!n) return;
      if (n.extra) { hitEl.textContent = 'golpe fuera'; hitEl.style.color = '#f87171'; return; }
      const a = Math.abs(n.err * 1000);
      hitEl.textContent = `${msSigned(n.err)} ms ${n.err < 0 ? 'adelantado' : 'atrasado'}`;
      hitEl.style.color = a <= 15 ? '#4ade80' : a <= 35 ? '#fb923c' : '#f87171';
    });
    if (cfg.modo === 'mic') offLevel = mic.on('level', m => { const pk = Math.max(...m.pf); meterFill.style.width = Math.min(100, Math.sqrt(pk) * 160) + '%'; });

    metro.start(0.2);
    setAlert(cfg.modo === 'manual' ? 'MARCA CADA EJERCICIO: A / S / D' : 'CUENTA DE ENTRADA…', '#a1a1aa');
    drawCtrl();

    loopTimer = setInterval(() => {
      if (!running || !tracker) return;
      const now = getCtx().currentTime;
      for (const bar of tracker.ready(now)) {
        if (bar.phase !== 'play') continue;
        const m = tracker.evaluate(bar);
        block.push(m);
        if (m.errs.length) sesion.errs.push(...m.errs.map(e => Math.round(e * 1000)));
        if (block.length >= cfg.bloque) {
          const mm = mergeMatches(block); block = [];
          const g = gradeBlock(mm, cfg.nivel);
          blockInfo.textContent = mm.hits ? `${ms(mm.meanAbs)} ms de media · ${mm.misses} sin tocar · ${mm.extras} de más` : '';
          if (g) procesar(g);
          else setAlert('ESPERANDO GOLPES… TOCA CON EL CLICK', '#71717a');
        }
      }
      tracker.prune(now);
    }, 50);
  }

  function stop() {
    running = false; keepAwake(false);
    metro && metro.stop(); metro = null;
    banda?.parar(); banda = null;
    offHit && offHit(); offHit = null;
    offLevel && offLevel(); offLevel = null;
    input && input.stop(); input = null;
    clearInterval(loopTimer); loopTimer = null;
    tracker = null;
    cerrarRecon();
    for (const d of beatsEl.children) d.className = 'beat';
    meterFill.style.width = '0';
    if (sesion) { sesion.acumulado = (sesion.acumulado || 0) + (Date.now() - sesion.reanudado); sesion.reanudado = Date.now(); }
    drawCtrl();
  }

  async function guardar() {
    if (!sesion) return;
    const s = sesion; sesion = null;
    const minutos = (s.acumulado != null ? s.acumulado : Date.now() - s.reanudado) / 60000;
    const acciones = s.buena + s.mala + s.ambigua;
    if (minutos < 0.3 && acciones === 0) return;
    const abs = s.errs.map(Math.abs);
    const row = await api.guardarSesion({
      juego: 'speed', bpmInicio: s.bpmInicio, bpm: s.bpmMax || null, minutos,
      precisionMs: abs.length ? Math.round(abs.reduce((a, b) => a + b, 0) / abs.length) : null,
      puntuacion: acciones ? Math.round(s.buena / acciones * 100) : null,
      detalles: { modo: s.modo, figura: s.figura, buenas: s.buena, malas: s.mala, ambiguas: s.ambigua, subidas: s.subidas, bajadas: s.bajadas, bpmFinal: bpm },
    });
    cfg.bpm = bpm; saveCfg(); // la próxima vez empieza donde lo dejó
    if (row) toast(`Sesión guardada: ${row.bpm ? row.bpm + ' BPM' : 'sin buenas'} · ${Math.max(1, Math.round(minutos))} min`);
  }

  function reiniciar() {
    if (running) stop();
    guardar();
    buenas = malas = ambiguas = 0; limiteMalasActivo = cfg.malas;
    tot = { buenas: 0, malas: 0, ambiguas: 0, acciones: 0 }; log = [];
    stBuenas.textContent = stMalas.textContent = stTotal.textContent = '0';
    hist.innerHTML = '<span class="tiny dim" style="font-style:italic">Sin actividad registrada</span>';
    setRecom('target', 'Mantener ritmo estable');
    setAlert('SISTEMA REINICIADO', '#8e8e93');
    blockInfo.textContent = ''; hitEl.textContent = '';
    setBpm(cfg.bpm);
    renderSemaforo();
  }

  // ---------- Controles por modo ----------
  function drawCtrl() {
    ctrl.innerHTML = '';
    const big = running
      ? h('button', { class: 'btn danger block big', onclick: async () => { stop(); await guardar(); } }, icon('stop'), 'Terminar y guardar')
      : h('button', { class: 'btn primary block big', onclick: start }, icon('play'), cfg.modo === 'manual' ? (cfg.clickManual ? 'Empezar con click' : 'Empezar') : 'Empezar');
    if (cfg.modo === 'manual') {
      const b = (cls, acc, label, k) => h('button', { class: cls, onclick: () => { if (!sesion) sesion = { inicio: Date.now(), reanudado: Date.now(), bpmInicio: bpm, bpmMax: 0, buena: 0, mala: 0, ambigua: 0, subidas: 0, bajadas: 0, errs: [], figura: cfg.figura, modo: 'manual' }; procesar(acc); } },
        h('span', { class: 'd' }), h('b', {}, label), h('span', { class: 'k' }, 'Teclado ' + k));
      ctrl.append(h('div', { class: 'trio' }, b('t-red', 'MALA', 'Incorrecto', 'A'), b('t-orange', 'AMBIGUA', 'Ambiguo', 'S'), b('t-green', 'BUENA', 'Correcto', 'D')));
      ctrl.append(h('label', { class: 'row small muted', style: { justifyContent: 'center' } },
        h('input', { type: 'checkbox', checked: cfg.clickManual, onchange: e => { cfg.clickManual = e.target.checked; saveCfg(); } }), 'Click de la app (si no, usa Songsterr y sube/baja allí)'));
      ctrl.append(big);
    } else {
      if (cfg.modo === 'mic' && !isCalibrated()) ctrl.append(h('a', { class: 'warn', href: '#/calibrar', style: { textDecoration: 'none' } }, h('b', {}, 'Micro sin calibrar. '), 'Funciona con valores por defecto, pero para medir bien los ms calibra antes (20 s).'));
      if (cfg.modo === 'mic' && mic.simulated) ctrl.append(h('div', { class: 'chip orange' }, 'Simulación de golpes activa (?sim)'));
      if (cfg.modo === 'tap') ctrl.append(h('div', { class: 'tapzone' }, running ? 'Toca aquí a tempo (o espacio)' : 'Aquí tocarás con el dedo'));
      ctrl.append(big);
      if (cfg.modo === 'mic') ctrl.append(h('p', { class: 'note center', style: { margin: 0 } }, 'Pon el móvil cerca del pad. Con cascos el click no se cuela en el micro.'));
    }
    if (running && input) input.attachTapZone(ctrl.querySelector('.tapzone'));
  }
  function drawMode() { meter.classList.toggle('hidden', cfg.modo !== 'mic'); bandaFila.classList.toggle('hidden', cfg.modo === 'mic'); drawCtrl(); }

  const onKey = e => {
    if (reconModal && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); cerrarRecon(true); return; }
    if (cfg.modo !== 'manual' || e.repeat) return;
    const k = e.key.toLowerCase();
    if (!['a', 's', 'd'].includes(k)) return;
    if (!sesion) sesion = { inicio: Date.now(), reanudado: Date.now(), bpmInicio: bpm, bpmMax: 0, buena: 0, mala: 0, ambigua: 0, subidas: 0, bajadas: 0, errs: [], figura: cfg.figura, modo: 'manual' };
    procesar(k === 'a' ? 'MALA' : k === 's' ? 'AMBIGUA' : 'BUENA');
  };
  window.addEventListener('keydown', onKey);

  renderSemaforo(); drawMode();

  const onHide = () => { if (document.hidden && running) { stop(); guardar(); } };
  document.addEventListener('visibilitychange', onHide);

  return () => {
    window.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onHide);
    if (running) stop();
    guardar();
  };
}
