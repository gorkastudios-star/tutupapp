// GROOVE — generador de ritmos de práctica (claves, ostinatos y desplazamientos), integrado con el registro.
// Lógica de patrones portada de Groove.tsx de Gorka, en la estética de Tutupapp.
import { api } from '../data/store.js';
import { h, icon, toast, stepper, seg } from '../ui.js';
import { Metronome, unlock, at, keepAwake, playClick, playKick, playSnare, playHat } from '../audio/engine.js';
import { bandaViva, botonBanda } from '../audio/banda.js';

const FIJOS = [
  ['off', 'Silencio'], ['4ths', 'Negras'], ['8ths', 'Corcheas'], ['16ths', 'Semicorcheas'], ['offbeat', 'Contratiempos'],
  ['backbeat', 'Backbeat'], ['clave_son_32', 'Clave son 3-2'], ['clave_son_23', 'Clave son 2-3'], ['clave_rumba_32', 'Clave rumba 3-2'],
  ['clave_rumba_23', 'Clave rumba 2-3'], ['cascara', 'Cáscara'], ['tresillo', 'Doble tresillo'], ['samba', 'Ostinato samba'],
  ['baiao', 'Ostinato baião'], ['tumbao', 'Tumbao'],
];
const DESPL = [
  ['disp_1', 'Desplazar 1 nota'], ['disp_2', 'Combinaciones de 2'], ['disp_3', 'Combinaciones de 3'], ['disp_synco', 'Síncopas'],
  ['disp_g3', 'Agrupaciones de 3'], ['disp_g5', 'Agrupaciones de 5'], ['random', 'Aleatorio'],
];

function fijo(id, steps) {
  const g = Array(steps).fill(0);
  const ap = a => a.filter(x => x < steps).forEach(i => { g[i] = 1; });
  switch (id) {
    case '4ths': ap([0, 4, 8, 12, 16]); break;
    case '8ths': ap([0, 2, 4, 6, 8, 10, 12, 14, 16, 18]); break;
    case '16ths': ap(Array.from({ length: 20 }, (_, i) => i)); break;
    case 'offbeat': ap([2, 6, 10, 14, 18]); break;
    case 'backbeat': ap(steps === 12 ? [4] : steps === 20 ? [4, 12, 16] : [4, 12]); break;
    case 'clave_son_32': ap([0, 3, 6, 10, 12]); break;
    case 'clave_son_23': ap([2, 4, 8, 11, 14]); break;
    case 'clave_rumba_32': ap([0, 3, 7, 10, 12]); break;
    case 'clave_rumba_23': ap([2, 5, 8, 11, 15]); break;
    case 'cascara': ap([0, 3, 4, 7, 8, 11, 12, 14]); break;
    case 'tresillo': ap([0, 3, 6, 8, 11, 14]); break;
    case 'samba': ap([0, 3, 4, 7, 8, 11, 12, 15, 16, 19]); break;
    case 'baiao': ap([0, 3, 4, 8, 11, 12, 16, 19]); break;
    case 'tumbao': ap([6, 14]); break;
    default: break;
  }
  return g;
}
function desplazamientos(id, steps) {
  const gs = [];
  const z = () => Array(steps).fill(0);
  if (id === 'disp_1') for (let i = 0; i < steps; i++) { const g = z(); g[i] = 1; gs.push(g); }
  else if (id === 'disp_2') for (let i = 0; i < steps; i++) for (let j = i + 1; j < steps; j++) { const g = z(); g[i] = g[j] = 1; gs.push(g); }
  else if (id === 'disp_3') for (let i = 0; i < steps; i++) for (let j = i + 1; j < steps; j++) for (let k = j + 1; k < steps; k++) { const g = z(); g[i] = g[j] = g[k] = 1; gs.push(g); }
  else if (id === 'disp_synco') [[1, 5, 9, 13], [3, 7, 11, 15], [1, 3, 5, 7], [9, 11, 13, 15]].forEach(b => { const g = z(); b.filter(x => x < steps).forEach(x => { g[x] = 1; }); gs.push(g); });
  else if (id === 'disp_g3' || id === 'disp_g5') { const n = id === 'disp_g3' ? 3 : 5; for (let o = 0; o < n; o++) { const g = z(); for (let i = o; i < steps; i += n) g[i] = 1; gs.push(g); } }
  else if (id === 'random') for (let n = 0; n < 8; n++) { const g = z(); const k = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < k; i++) g[Math.floor(Math.random() * steps)] = 1; gs.push(g); }
  return gs.length ? gs : [z()];
}

const VOCES = [
  { key: 'hh', nombre: 'Charles', ciclo: 4, def: { modo: 'fijo', id: '8ths' } },
  { key: 'sd', nombre: 'Caja', ciclo: 4, def: { modo: 'fijo', id: 'backbeat' } },
  { key: 'bd', nombre: 'Bombo', ciclo: 2, def: { modo: 'desp', id: 'disp_1' } },
];
const CFG_KEY = 'tutupa.groove.cfg';

export async function render(root, _p, app) {
  const cfg = {
    bpm: 80, compas: 4, repes: 2, click: '4ths',
    voces: Object.fromEntries(VOCES.map(v => [v.key, { ...v.def }])),
    libre: Object.fromEntries(VOCES.map(v => [v.key, Array(20).fill(0)])),
    ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}'),
  };
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  const steps = () => cfg.compas * 4;
  let idx = { hh: 0, sd: 0, bd: 0 }, rep = 1;
  let metro = null, playing = false, startedAt = 0, acumulado = 0, curStep = -1;

  const patrones = k => {
    const v = cfg.voces[k];
    if (v.modo === 'libre') return [cfg.libre[k].slice(0, steps())];
    if (v.modo === 'desp') return desplazamientos(v.id, steps());
    return [fijo(v.id, steps())];
  };
  let cache = {};
  const recalc = () => { cache = Object.fromEntries(VOCES.map(v => [v.key, patrones(v.key)])); };
  const actual = k => { const ps = cache[k]; return ps[idx[k] % ps.length]; };
  recalc();

  const wrap = h('div', { class: 'wrap' }, app.header({ title: 'groove', back: '/' }));
  root.append(wrap);

  const bpmEl = h('div', { class: 'bpm-big' }, cfg.bpm);
  const info = h('div', { class: 'tiny dim mono' });
  const gridEl = h('div', { class: 'ggrid' });
  const btnPlay = h('button', { class: 'btn primary big grow' });
  let banda = null;

  wrap.append(h('div', { class: 'panel col center', style: { gap: '12px' } },
    h('div', { class: 'row', style: { justifyContent: 'center', gap: '14px' } },
      h('button', { class: 'btn ghost iconbtn', onclick: () => setBpm(cfg.bpm - 2) }, icon('down')),
      h('div', {}, bpmEl, h('div', { class: 'bpm-unit' }, 'BPM')),
      h('button', { class: 'btn ghost iconbtn', onclick: () => setBpm(cfg.bpm + 2) }, icon('up'))),
    h('input', { type: 'range', min: 40, max: 200, value: cfg.bpm, oninput: e => setBpm(+e.target.value) }),
    gridEl, info, botonBanda(),
    h('div', { class: 'row' },
      h('button', { class: 'btn iconbtn', title: 'Reiniciar permutaciones', onclick: () => { idx = { hh: 0, sd: 0, bd: 0 }; rep = 1; drawGrid(); } }, icon('reset')),
      btnPlay,
      h('button', { class: 'btn iconbtn', title: 'Siguiente patrón', onclick: () => { avanzar(); drawGrid(); } }, icon('next')),
      h('button', { class: 'btn iconbtn', title: 'Aleatorio', onclick: aleatorio }, icon('shuffle')))));

  const voiceBox = h('div', { class: 'col' });
  wrap.append(h('div', { class: 'panel soft col', style: { gap: '12px' } },
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Compás'), seg([3, 4, 5].map(n => ({ value: n, label: `${n}/4` })), cfg.compas, v => { cfg.compas = v; saveCfg(); recalc(); drawGrid(); if (metro) { metro.beats = v; } })),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Repeticiones por patrón'), seg([1, 2, 4, 0].map(n => ({ value: n, label: n ? `${n}×` : '∞' })), cfg.repes, v => { cfg.repes = v; saveCfg(); })),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Click'), seg([['off', 'Sin click'], ['4ths', 'Negras'], ['8ths', 'Corcheas']].map(([value, label]) => ({ value, label })), cfg.click, v => { cfg.click = v; saveCfg(); })),
    voiceBox,
    h('p', { class: 'note', style: { margin: 0 } }, 'Toca una casilla para editarla (charles: cerrado → abierto → fantasma; caja: normal → aro → fantasma). El tiempo que practiques queda en tu progreso.')));

  function drawVoices() {
    voiceBox.innerHTML = '';
    for (const v of VOCES) {
      const c = cfg.voces[v.key];
      const sel = h('select', { class: 'input', style: { fontSize: '14px', padding: '9px 10px' }, onchange: e => {
        const [modo, id] = e.target.value.split(':');
        cfg.voces[v.key] = { modo, id }; idx[v.key] = 0; saveCfg(); recalc(); drawGrid();
      } },
        h('optgroup', { label: 'Fijo' }, FIJOS.map(([id, l]) => h('option', { value: 'fijo:' + id, selected: c.modo === 'fijo' && c.id === id }, l))),
        h('optgroup', { label: 'Desplazamiento (avanza solo)' }, DESPL.map(([id, l]) => h('option', { value: 'desp:' + id, selected: c.modo === 'desp' && c.id === id }, l))),
        h('optgroup', { label: 'Libre' }, h('option', { value: 'libre:', selected: c.modo === 'libre' }, 'Editado a mano')));
      voiceBox.append(h('label', { class: 'field' }, h('span', { class: 'label' }, v.nombre), sel));
    }
  }

  function drawGrid() {
    const n = steps();
    gridEl.style.gridTemplateColumns = `34px repeat(${n}, 1fr)`;
    gridEl.innerHTML = '';
    gridEl.append(h('div'));
    for (let i = 0; i < n; i++) gridEl.append(h('div', { class: 'tiny dim center', style: { fontWeight: 800 } }, i % 4 === 0 ? (i / 4 + 1) : ['', 'e', 'y', 'a'][i % 4]));
    for (const v of VOCES) {
      gridEl.append(h('div', { class: 'rowlbl' }, v.key.toUpperCase()));
      const pat = actual(v.key);
      for (let i = 0; i < n; i++) {
        const val = pat[i] || 0;
        gridEl.append(h('div', { class: `cell ${v.key} v${val}${i % 4 === 0 ? ' beatstart' : ''}${i === curStep ? ' now' : ''}`, 'data-step': i, onclick: () => editar(v, i) }));
      }
    }
    const pd = VOCES.filter(v => cfg.voces[v.key].modo === 'desp').map(v => `${v.nombre} ${idx[v.key] % cache[v.key].length + 1}/${cache[v.key].length}`);
    info.textContent = (pd.length ? pd.join(' · ') + ' · ' : '') + (cfg.repes ? `repetición ${rep}/${cfg.repes}` : 'patrón fijo');
  }
  function marcarPaso(s) {
    curStep = s;
    gridEl.querySelectorAll('.cell.now').forEach(c => c.classList.remove('now'));
    gridEl.querySelectorAll(`.cell[data-step="${s}"]`).forEach(c => c.classList.add('now'));
  }

  function editar(v, i) {
    const pat = actual(v.key).slice();
    while (pat.length < 20) pat.push(0);
    pat[i] = ((pat[i] || 0) + 1) % v.ciclo;
    cfg.libre[v.key] = pat; cfg.voces[v.key] = { modo: 'libre', id: '' };
    saveCfg(); recalc(); drawVoices(); drawGrid();
  }
  function aleatorio() {
    const n = steps();
    cfg.libre = {
      hh: Array.from({ length: 20 }, (_, i) => i < n && i % 2 === 0 ? 1 + (Math.random() > 0.85 ? 1 : 0) : 0),
      sd: Array.from({ length: 20 }, (_, i) => i < n && Math.random() > 0.75 ? (Math.random() > 0.7 ? 3 : 1) : 0),
      bd: Array.from({ length: 20 }, (_, i) => i < n && Math.random() > 0.7 ? 1 : 0),
    };
    VOCES.forEach(v => { cfg.voces[v.key] = { modo: 'libre', id: '' }; });
    saveCfg(); recalc(); drawVoices(); drawGrid();
  }
  function avanzar() { VOCES.forEach(v => { if (cfg.voces[v.key].modo === 'desp') idx[v.key]++; }); rep = 1; }
  function setBpm(b) { cfg.bpm = Math.max(40, Math.min(220, b)); bpmEl.textContent = cfg.bpm; saveCfg(); if (metro) metro.setBpm(cfg.bpm); }

  async function play() {
    await unlock();
    playing = true; startedAt = Date.now(); keepAwake(true);
    banda = bandaViva();
    metro = new Metronome({
      bpm: cfg.bpm, beats: cfg.compas,
      onBar: b => {
        banda?.compas(b.time, b.spb, b.beats);   // la batería de Groove suena desde el primer compás, la banda también
        if (b.index === 0) return;
        // Se decide al programar el compás (antes de que suene), y se pinta cuando empieza
        if (cfg.repes && rep >= cfg.repes) avanzar(); else rep++;
        at(b.time, drawGrid);
      },
      sound: (t, beat) => {
        const spb = 60 / metro.bpm;
        for (let k = 0; k < 4; k++) {
          const st = beat * 4 + k, tt = t + k * spb / 4;
          if (cfg.click === '4ths' && k === 0) playClick(tt, beat === 0, 0.7);
          if (cfg.click === '8ths' && k % 2 === 0) playClick(tt, beat === 0 && k === 0, k ? 0.4 : 0.7);
          playHat(tt, actual('hh')[st]); playSnare(tt, actual('sd')[st]); playKick(tt, actual('bd')[st]);
          at(tt, () => marcarPaso(st));
        }
      },
    });
    metro.start(0.1);
    drawPlay();
  }
  function pause() {
    if (metro) { metro.stop(); metro = null; }
    banda?.parar(); banda = null;
    if (playing) acumulado += Date.now() - startedAt;
    playing = false; keepAwake(false); marcarPaso(-1); drawPlay();
  }
  function drawPlay() {
    btnPlay.innerHTML = ''; btnPlay.className = 'btn big grow ' + (playing ? 'orange' : 'primary');
    btnPlay.append(icon(playing ? 'pause' : 'play'), playing ? 'Pausa' : 'Tocar');
    btnPlay.onclick = () => (playing ? pause() : play());
  }
  async function guardar() {
    const min = acumulado / 60000; acumulado = 0;
    if (min < 0.3) return;
    const r = await api.guardarSesion({ juego: 'groove', bpm: cfg.bpm, minutos: min, detalles: { compas: cfg.compas, voces: cfg.voces } });
    if (r) toast(`Groove: ${Math.round(min)} min guardados`);
  }

  drawVoices(); drawGrid(); drawPlay();
  const onHide = () => { if (document.hidden && playing) { pause(); guardar(); } };
  document.addEventListener('visibilitychange', onHide);
  return () => { document.removeEventListener('visibilitychange', onHide); pause(); guardar(); };
}
