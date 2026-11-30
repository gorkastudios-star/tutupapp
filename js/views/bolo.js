// BOLO — tocar una canción entera con la banda, tipo «autopista de notas».
// Las notas bajan por la carretera; las tocas al llegar a la línea (botones de abajo, teclado o tu batería con el micro).
// Combo y multiplicador, frases de oro que cargan «¡A TOPE!» (puntos x2) y el público, que si se vacía te abuchea.
import { api } from '../data/store.js';
import { h, icon, toast } from '../ui.js';
import { unlock, keepAwake, getCtx, oidoAhora, outputLatency, playClick, playHat, playCrash } from '../audio/engine.js';
import { getCalib, tiempoDe, isCalibrated } from '../audio/mic.js';
import { createInput } from '../audio/input.js';
import { midiDisponible, escucharMidi } from '../audio/midi.js';
import { VOCES, sonarAhora } from '../audio/voces.js';
import { crearBanda } from '../audio/banda.js';
import { ovacion, abucheo } from '../audio/publico.js';
import { cancion as buscar, partitura, DIFICULTADES, CANCIONES } from '../content/canciones.js';
import { COLOR } from '../game/autopista.js';
import { crearPartitura } from '../game/partitura-bat.js';
import { FONDOS } from '../game/escenario.js';
import { ajustarTiempo, marca, ms } from '../game/ajuste-tiempo.js';

const CFG = 'tutupa.bolo.cfg', BEST_VIEJA = 'tutupa.bolo.best';
// Los récords son de cada alumno (antes eran del aparato: en una tablet compartida uno veía las estrellas de otro).
// Los que había guardados sin dueño se los queda el primer alumno que entre, y la clave vieja se borra.
const claveBest = () => {
  const k = BEST_VIEJA + '.' + (api.sesionActual()?.alumnoId || 'anon');
  try { const vieja = localStorage.getItem(BEST_VIEJA); if (vieja && api.sesionActual()?.alumnoId) { if (!localStorage.getItem(k)) localStorage.setItem(k, vieja); localStorage.removeItem(BEST_VIEJA); } } catch { /* sin almacenamiento */ }
  return k;
};
export const getCfg = () => ({ dif: 'facil', entrada: 'tap', cascos: false, vel: 1, ...JSON.parse(localStorage.getItem(CFG) || '{}') });
export const setCfg = p => localStorage.setItem(CFG, JSON.stringify({ ...getCfg(), ...p }));
export const records = () => { try { return JSON.parse(localStorage.getItem(claveBest()) || '{}'); } catch { return {}; } };
export const record = (id, dif) => records()[id]?.[dif] || null;

// Ventanas de tiempo (segundos a cada lado de la nota): PERFECTO, BIEN y VALE. Más estrictas cuanto más difícil.
// Antes eran ±45 ms en todas y, con 30 ms que se restaban de más, un golpe 70 ms tarde salía «¡PERFECTO!».
const VENTANAS = { facil: [0.04, 0.08, 0.125], normal: [0.033, 0.07, 0.115], dificil: [0.027, 0.06, 0.1] };
const juiciosDe = dif => { const [p, b, r] = VENTANAS[dif] || VENTANAS.normal; return [
  { max: p, txt: '¡PERFECTO!', pts: 100, col: '#4ade80', peso: 1, k: 'p' },
  { max: b, txt: '¡BIEN!', pts: 70, col: '#facc15', peso: 0.8, k: 'b' },
  { max: r, txt: 'VALE', pts: 40, col: '#fb923c', peso: 0.5, k: 'r' },
]; };
// La pantalla enseña cada imagen un poco después de pintarla: dibujamos ese poquito por delante
const ADELANTO_PANTALLA = 0.016;
const NOMBRE = { hh: 'Charles', sd: 'Caja', tom: 'Tom', cr: 'Crash', x: 'Golpe' };
// Estrellas (de 5) por % de acierto
export const estrellasDe = pct => pct >= 96 ? 5 : pct >= 88 ? 4 : pct >= 75 ? 3 : pct >= 60 ? 2 : pct >= 40 ? 1 : 0;

export async function render(root, { id }, app) {
  const C = buscar(id);
  if (!C) { app.go('/bolos'); return; }
  const cfg = getCfg();
  // ¿Es el reto semanal que ha puesto el profe? Entonces arrancamos en su dificultad y a velocidad de concierto.
  const reto = app.session?.rol === 'alumno' ? await api.retoActivo().catch(() => null) : null;
  const esReto = reto?.juego === 'bolo' && reto.cancion === C.id;
  if (esReto) setCfg({ dif: reto.dificultad, vel: 1 });
  const cuentaReto = c => esReto && c.dif === reto.dificultad && c.vel === 1;
  const wrap = h('div', { class: 'bolo', style: { '--c': C.color } });
  root.append(wrap);
  const bg = h('div', { class: 'bolo-bg', style: { backgroundImage: `url(${FONDOS[C.sala]})` } });
  wrap.append(bg);

  // ---------- Pantalla de antes de tocar ----------
  function previa() {
    wrap.querySelector('.bolo-juego')?.remove();
    wrap.querySelector('.bolo-pre')?.remove();
    const c = getCfg();
    const difBtn = k => h('button', { class: 'bolo-dif' + (c.dif === k ? ' on' : ''), type: 'button', onclick: () => { setCfg({ dif: k }); previa(); } },
      h('b', {}, DIFICULTADES[k].nombre), h('small', {}, DIFICULTADES[k].txt),
      record(C.id, k) ? h('span', { class: 'bolo-mini-est' }, '★'.repeat(record(C.id, k).estrellas) || '—') : null);
    const entBtn = (k, txt, ic) => h('button', { class: 'bolo-ent' + (c.entrada === k ? ' on' : ''), type: 'button', onclick: () => { setCfg({ entrada: k }); previa(); } }, icon(ic), txt);
    const r = record(C.id, c.dif);
    wrap.append(h('div', { class: 'bolo-pre' },
      h('button', { class: 'bolo-x', 'aria-label': 'Volver', onclick: () => app.go('/bolos') }, icon('back')),
      h('div', { class: 'bolo-cartel' },
        h('small', {}, C.grupo + ' · ' + C.bpm + ' BPM'),
        h('h1', { class: 'comic-tit' }, C.titulo),
        h('p', {}, C.frase),
        r ? h('div', { class: 'bolo-rec' }, '🏆 Tu récord: ', h('b', {}, r.puntos.toLocaleString('es-ES')), ' · ', '★'.repeat(r.estrellas)) : null),
      esReto ? h('div', { class: 'bolo-reto' + (cuentaReto(c) ? ' ok' : '') }, '🏆 Reto de tu profe: ', h('b', {}, DIFICULTADES[reto.dificultad].nombre),
        cuentaReto(c) ? ' · este bolo cuenta' : ` · para que cuente, ponlo en ${DIFICULTADES[reto.dificultad].nombre} y a velocidad de concierto`) : null,
      h('div', { class: 'bolo-difs' }, ['facil', 'normal', 'dificil'].map(difBtn)),
      h('div', { class: 'bolo-ents' }, entBtn('tap', 'Pantalla', 'drum'), entBtn('mic', 'Mi batería (micro)', 'mic'), midiDisponible() ? entBtn('midi', 'Electrónica (MIDI)', 'zap') : null),
      h('div', { class: 'bolo-vels' }, h('span', {}, '🐢 Velocidad'), [0.7, 0.85, 1].map(v => h('button', { class: 'bolo-vel' + (c.vel === v ? ' on' : ''), type: 'button', onclick: () => { setCfg({ vel: v }); previa(); } },
        v === 1 ? 'Concierto' : Math.round(v * 100) + ' %'))),
      c.vel < 1 ? h('p', { class: 'bolo-ayuda', style: { marginTop: '-6px' } }, `Modo práctica: a ${Math.round(C.bpm * c.vel)} BPM. Cuenta como ensayo, pero el récord solo vale a velocidad de concierto.`) : null,
      c.entrada === 'mic' && !isCalibrated() ? h('a', { class: 'bolo-calibra', href: '#/calibrar' }, icon('mic'), ' Calibra el micro antes (20 s): así sé cuándo golpeas de verdad.') : null,
      c.entrada === 'mic' ? h('label', { class: 'bolo-cascos' }, h('input', { type: 'checkbox', checked: c.cascos, onchange: e => setCfg({ cascos: e.target.checked }) }),
        ' Llevo cascos (así suena la banda sin que el micro la oiga)') : null,
      h('button', { class: 'bolo-go', type: 'button', onclick: jugar }, '¡A TOCAR!'),
      h('button', { class: 'bolo-ajuste', type: 'button', onclick: () => ajustarTiempo({ entrada: c.entrada === 'midi' && midiDisponible() ? 'midi' : c.entrada === 'mic' ? 'mic' : 'tap', alAcabar: previa }) },
        '⏱ ¿Te dice «perfecto» y vas tarde? ', h('b', {}, 'Ajusta el retraso')),
      h('p', { class: 'bolo-ayuda' }, c.entrada === 'midi'
        ? 'Conecta tu batería electrónica por USB. Cada pieza va a su carril: bombo, caja, charles, toms y crash.'
        : c.entrada === 'mic'
        ? 'Toca tu batería o tu pad cuando cada nota llegue a la línea. Con el micro hay un solo carril: vale cualquier golpe.'
        : 'Toca el botón de cada color cuando su nota llegue a la línea. La barra rosa que cruza toda la carretera es el bombo: la franja de abajo.')));
    ranking(c.dif).then(el => { if (el) wrap.querySelector('.bolo-pre .bolo-ents')?.before(el); });
  }

  // Los mejores del grupo en esta canción (solo alias)
  async function ranking(dif, resaltar = true) {
    let rows = [];
    try { rows = await api.rankingCancion(C.id, dif); } catch { return null; }
    if (!rows.length) return null;
    const yo = app.session?.alumnoId;
    return h('div', { class: 'bolo-rank' },
      h('b', {}, '🏆 En tu grupo · ' + DIFICULTADES[dif].nombre),
      h('ol', {}, rows.slice(0, 5).map((r, i) => h('li', { class: resaltar && r.alumnoId === yo ? 'yo' : '' },
        h('span', { class: 'bolo-rank-n' }, i + 1), h('span', { class: 'grow' }, r.alias), h('span', { class: 'mono' }, r.puntos.toLocaleString('es-ES'))))));
  }

  // ---------- El bolo ----------
  let fin = null;
  async function jugar() {
    const c = getCfg();
    const mic = c.entrada === 'mic', midi = c.entrada === 'midi' && midiDisponible();
    await unlock({ record: mic });
    let input = null, midiIn = null, golpeRef = () => {};
    if (mic) {
      try { input = createInput('mic'); await input.start(); }
      catch (e) { toast('No puedo usar el micro: ' + (e.userMessage || e.message)); return; }
    }
    if (midi) {
      try { midiIn = await escucharMidi((voz, t) => golpeRef(voz, t)); }
      catch (e) { toast(e.userMessage || 'No puedo usar el MIDI: ' + e.message); return; }
      if (!midiIn.nombres().length) toast('No veo ninguna batería MIDI. Conéctala y vuelve a probar.');
    }
    wrap.querySelector('.bolo-pre')?.remove();
    const P = partitura(C, c.dif, { mic });
    const D = DIFICULTADES[c.dif];
    const JUICIOS = juiciosDe(c.dif), VENT = JUICIOS[2].max;
    const vel = c.vel || 1, bpm = Math.round(C.bpm * vel);
    const spb = 60 / bpm, ctx = getCtx();
    const t0 = ctx.currentTime + 0.5, tS = t0 + 4 * spb;
    const notas = P.notas.map(n => ({ ...n, t: tS + n.beat * spb, estado: null }));
    if (!P.conBombo) notas.forEach(n => { if (n.voz === 'bd') n.voz = 'x'; });
    const tFin = tS + P.compases * 4 * spb;
    const pulsos = [];
    for (let b = 0; b <= P.compases * 4; b++) pulsos.push({ t: tS + b * spb, compas: b % 4 === 0 });
    // Frases de oro: compases seguidos marcados con oro
    const frases = new Map();
    notas.forEach(n => { if (!n.oro) return; const compas = Math.floor(n.beat / 4); let f = compas; while (frases.has('c' + (f - 1))) f--; n.frase = f; frases.set('c' + compas, f); });

    // Montaje de la pantalla
    // La partitura: 2 compases por línea en el móvil, 4 en pantallas anchas
    const hojaEl = h('div', { class: 'bolo-partitura' });
    notas.forEach((n, i) => { n.idx = i; });
    const compasesOro = new Set(notas.filter(n => n.oro).map(n => Math.floor(n.beat / 4)));
    const pista = crearPartitura(hojaEl, { notas: notas.map(n => ({ beat: n.beat, voz: n.voz })), compases: P.compases,
      porLinea: window.innerWidth >= 900 ? 4 : 2, nombres: true, oro: compasesOro });
    const puntosEl = h('b', { class: 'bolo-pts' }, '0');
    const multEl = h('span', { class: 'bolo-mult' }, 'x1');
    const comboEl = h('small', { class: 'bolo-combo' }, '');
    const energiaEl = h('div', { class: 'bolo-energia' }, h('i'));
    const topeBtn = h('button', { class: 'bolo-tope', type: 'button', disabled: true }, '¡A TOPE!');
    const publicoEl = h('div', { class: 'bolo-publico' }, h('i'), h('span', {}, '🤘'));
    const progEl = h('div', { class: 'bolo-prog' }, h('i'));
    const juicioEl = h('div', { class: 'bolo-juicio' });
    // Tempómetro: cada golpe deja una rayita; a la izquierda vas pronto, a la derecha tarde
    const tempoEl = h('div', { class: 'bolo-tempo' }, h('span', {}, 'pronto'), h('span', {}, 'tarde'));
    const cuentaEl = h('div', { class: 'bolo-cuenta' });
    const tituloEl = h('div', { class: 'bolo-titulo' }, h('small', {}, C.grupo), h('b', { class: 'comic-tit' }, C.titulo));
    const salir = h('button', { class: 'bolo-x', 'aria-label': 'Parar', onclick: () => terminar('parado') }, icon('stop'));
    const pads = h('div', { class: 'bolo-pads' + (mic ? ' mic' : '') });
    const padEls = {};
    if (mic) pads.append(h('div', { class: 'bolo-mic' }, icon('mic'), h('b', {}, 'Toca tu batería'), h('small', {}, 'te escucho por el micro')));
    else {
      const fila = h('div', { class: 'bolo-fila' });
      P.carriles.forEach(v => { const b = h('button', { class: 'bolo-pad', type: 'button', style: { '--p': COLOR[v] } }, h('b', {}, NOMBRE[v]), h('kbd', {}, VOCES[v]?.tecla)); padEls[v] = b; fila.append(b); });
      const bombo = h('button', { class: 'bolo-pad bombo', type: 'button', style: { '--p': COLOR.bd } }, h('b', {}, 'BOMBO'), h('kbd', {}, 'espacio'));
      padEls.bd = bombo;
      pads.append(fila, bombo);
    }
    const juego = h('div', { class: 'bolo-juego' + (c.dif === 'facil' ? ' facil' : '') },
      h('div', { class: 'bolo-hud' }, salir,
        h('div', { class: 'col', style: { gap: '2px', minWidth: 0 } }, h('div', { class: 'row', style: { gap: '8px', alignItems: 'baseline' } }, puntosEl, multEl), comboEl),
        h('div', { class: 'grow' }),
        h('div', { class: 'col', style: { gap: '4px', alignItems: 'flex-end' } }, h('small', { class: 'bolo-lab' }, 'Público'), publicoEl)),
      progEl,
      h('div', { class: 'bolo-stage' }, hojaEl, juicioEl, cuentaEl, tituloEl, tempoEl,
        h('div', { class: 'bolo-topebox' }, energiaEl, topeBtn)),
      pads);
    wrap.append(juego);

    // Estado de la partida
    let puntos = 0, combo = 0, comboMax = 0, publico = 0.6, energia = 0, aTope = 0, temblor = 0, vivo = true;
    const cuenta = { p: 0, b: 0, r: 0, f: 0, extras: 0 };
    let errMs = 0, errN = 0, errSum = 0; // error medio de los aciertos (desempata el reto) y hacia dónde (pronto/tarde)
    const startedAt = Date.now();
    const mult = () => Math.min(4, 1 + Math.floor(combo / 10)) * (aTope > ctx.currentTime ? 2 : 1);
    const ahora = () => oidoAhora();

    function hud() {
      puntosEl.textContent = puntos.toLocaleString('es-ES');
      const m = mult(); multEl.textContent = 'x' + m; multEl.className = 'bolo-mult m' + Math.min(8, m);
      comboEl.textContent = combo >= 4 ? `${combo} seguidas` : '';
      energiaEl.firstChild.style.width = Math.round(energia * 100) + '%';
      topeBtn.disabled = !(energia >= 0.5 && aTope < ctx.currentTime);
      topeBtn.classList.toggle('listo', !topeBtn.disabled);
      publicoEl.firstChild.style.width = Math.round(publico * 100) + '%';
      publicoEl.lastChild.textContent = publico > 0.75 ? '🤘' : publico > 0.45 ? '🙂' : publico > 0.2 ? '😐' : '😴';
      publicoEl.classList.toggle('peligro', publico < 0.25);
    }
    let jT = 0;
    function juicio(txt, col, grande = false) {
      juicioEl.textContent = txt; juicioEl.style.color = col;
      juicioEl.classList.remove('pop'); void juicioEl.offsetWidth; juicioEl.classList.add('pop');
      juicioEl.classList.toggle('grande', grande);
      clearTimeout(jT); jT = setTimeout(() => juicioEl.classList.remove('pop'), 420);
    }

    function golpe(voz, t, sonar = true) {
      if (!vivo) return;
      if (sonar && voz !== 'x') sonarAhora(voz);
      const pad = padEls[voz]; if (pad) { pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit'); }
      let best = null;
      for (const n of notas) {
        if (n.t > t + VENT) break;
        if (n.estado || n.voz !== voz) continue;
        const d = t - n.t;
        if (Math.abs(d) <= VENT && (!best || Math.abs(d) < Math.abs(best.d))) best = { n, d };
      }
      if (!best) { cuenta.extras++; publico = Math.max(0, publico - 0.008); hud(); return; }
      const j = JUICIOS.find(x => Math.abs(best.d) <= x.max);
      best.n.estado = j.k; cuenta[j.k]++; errMs += Math.abs(best.d) * 1000; errN++; errSum += best.d;
      marca(tempoEl, best.d, VENT, j.col);
      combo++; comboMax = Math.max(comboMax, combo);
      const antes = mult();
      puntos += Math.round(j.pts * mult());
      publico = Math.min(1, publico + (j.k === 'p' ? 0.022 : 0.014));
      pista.marcar(best.n.idx, j.k);
      if (!mic && navigator.vibrate) navigator.vibrate(j.k === 'p' ? 12 : 6);
      // ¿Ha completado una frase de oro?
      if (best.n.oro && !best.n.rota) {
        const resto = notas.filter(n => n.frase === best.n.frase);
        if (resto.every(n => n.estado && n.estado !== 'f')) { energia = Math.min(1, energia + 0.5); juicio('¡ENERGÍA!', '#facc15', true); hud(); return; }
      }
      if (mult() > antes && combo % 10 === 0) juicio(`¡x${mult()}!`, '#facc15', true);
      else juicio(j.txt + (j.k !== 'p' ? (best.d < 0 ? ' · pronto' : ' · tarde') : ''), j.col);
      hud();
    }
    function fallo(n) {
      n.estado = 'f'; cuenta.f++; pista.marcar(n.idx, 'f');
      if (combo >= 10) temblor = 7;
      combo = 0;
      publico = Math.max(0, publico - D.publico);
      if (n.oro) notas.filter(x => x.frase === n.frase).forEach(x => { x.rota = true; });
      juicio('FALLO', '#f87171');
      hud();
      if (D.falla && publico <= 0) terminar('abucheo');
    }
    function activarTope() {
      if (!(energia >= 0.5) || aTope > ctx.currentTime) return;
      aTope = ctx.currentTime + energia * 8 * 4 * spb / 2; // la mitad de 8 compases por cada barra llena
      energia = 0;
      ovacion(ctx.currentTime + 0.02, 1.6, 0.7);
      juicio('¡A TOPE! x2', '#facc15', true);
      wrap.classList.add('tope');
      hud();
    }
    topeBtn.addEventListener('pointerdown', e => { e.preventDefault(); activarTope(); });

    // Entradas
    const offs = [];
    // MIDI: cada pieza a su carril; las que no hay en esta dificultad pasan a la parecida (tom → caja, crash → charles)
    const pasa = { tom: 'sd', cr: 'hh' };
    golpeRef = (voz, t) => { const v = P.carriles.includes(voz) || voz === 'bd' ? voz : P.carriles.includes(pasa[voz]) ? pasa[voz] : null; if (v) golpe(v, t, false); };
    if (midiIn) offs.push(() => midiIn.parar());
    const tTap = e => tiempoDe(e);
    if (mic) offs.push(input.onHit(hit => golpe('x', hit.t, false)));
    else {
      for (const [v, el] of Object.entries(padEls)) {
        const f = e => { e.preventDefault(); golpe(v, tTap(e)); };
        el.addEventListener('pointerdown', f); offs.push(() => el.removeEventListener('pointerdown', f));
      }
    }
    const key = e => {
      if (e.repeat || e.metaKey || e.ctrlKey) return;
      const k = e.key.toLowerCase();
      if (k === 'enter') { e.preventDefault(); activarTope(); return; }
      if (mic) return;
      const v = [...P.carriles, 'bd'].find(x => VOCES[x]?.keys.includes(k));
      if (v) { e.preventDefault(); golpe(v, tTap(e)); }
    };
    window.addEventListener('keydown', key); offs.push(() => window.removeEventListener('keydown', key));

    // Sonido: cuenta de 4 baquetazos, banda compás a compás y las piezas que toca la app
    const banda = !mic || c.cascos ? crearBanda({ estilo: C.estilo, cancion: C }) : null;
    for (let k = 0; k < 4; k++) playClick(t0 + k * spb, k === 0);
    // Con el micro y sin cascos, la app no toca nada durante la canción: el micro lo tomaría por golpes tuyos
    const appNotas = mic && !c.cascos ? [] : P.app.filter(n => n.voz === 'hh' || n.voz === 'cr').map(n => ({ ...n, t: tS + n.beat * spb }));
    let sigCompas = 0, sigApp = 0;
    const prog = setInterval(() => {
      const hasta = ctx.currentTime + 0.35;
      while (sigCompas < P.compases && tS + sigCompas * 4 * spb < hasta) {
        const t = tS + sigCompas * 4 * spb;
        if (banda) { if (sigCompas === P.compases - 1) banda.final(t); else banda.compas(t, spb, sigCompas + 1); }
        sigCompas++;
      }
      while (sigApp < appNotas.length && appNotas[sigApp].t < hasta) {
        const n = appNotas[sigApp++];
        if (n.voz === 'hh') playHat(n.t, 1, 0.4); else playCrash(n.t, 0.5);
      }
    }, 40);
    // Cuenta en pantalla
    const cuentaT = [1, 2, 3, 4].map((n, k) => setTimeout(() => { cuentaEl.textContent = n; cuentaEl.classList.remove('pop'); void cuentaEl.offsetWidth; cuentaEl.classList.add('pop'); },
      Math.max(0, (t0 + k * spb - ctx.currentTime - outputLatency()) * 1000)));
    const limpiaCuenta = setTimeout(() => { cuentaEl.textContent = ''; }, (tS - ctx.currentTime) * 1000 + 150);

    // ?auto en la dirección: la app toca sola (para probar y hacer capturas)
    // ?auto=60 → toca 60 ms tarde (para probar el juicio de tiempo)
    const auto = location.search.match(/[?&]auto(?:=(-?\d+))?/);
    // En auto, la app toca cada nota en su sitio y el bucle va con el reloj de audio (así funciona también con la pestaña oculta)
    let autoNodo = null;
    if (auto) {
      const tarde = Number(auto[1] || 0) / 1000;
      try {
        autoNodo = ctx.createScriptProcessor(1024, 1, 1); const z = ctx.createGain(); z.gain.value = 0; autoNodo.connect(z); z.connect(ctx.destination);
        autoNodo.onaudioprocess = () => { if (!vivo) { try { autoNodo.disconnect(); } catch { /* ya */ } return; } const now = ctx.currentTime; for (const n of notas) { if (n.auto || n.estado || n.t > now + 0.03) continue; n.auto = true; golpe(n.voz, n.t + tarde + (Math.random() - 0.5) * 0.02); } frame(); };
      } catch { notas.forEach(n => setTimeout(() => vivo && golpe(n.voz, n.t + tarde + (Math.random() - 0.5) * 0.02), Math.max(0, (n.t - ctx.currentTime) * 1000))); }
    }
    keepAwake(true);
    hud();
    let raf = 0;
    const frame = () => {
      if (!vivo) return;
      const now = ahora();
      for (const n of notas) { if (n.t > now - VENT) break; if (!n.estado) fallo(n); }
      if (!vivo) return;
      if (aTope && aTope < ctx.currentTime && wrap.classList.contains('tope')) { wrap.classList.remove('tope'); hud(); }
      pista.dibujar((now + ADELANTO_PANTALLA - tS) / spb);
      // El fondo late con el pulso
      if (now > t0) { const f = ((now - t0) / spb) % 1; bg.style.transform = `scale(${(1.04 + 0.014 * (1 - f) ** 3).toFixed(4)})`; }
      temblor *= 0.85; if (temblor < 0.3) temblor = 0;
      progEl.firstChild.style.width = Math.max(0, Math.min(100, (now - tS) / (tFin - tS) * 100)) + '%';
      if (now > tFin + 0.8) { terminar('fin'); return; }
      if (!autoNodo) raf = requestAnimationFrame(frame);
    };
    if (!autoNodo) raf = requestAnimationFrame(frame);

    async function terminar(como) {
      if (!vivo) return;
      vivo = false; keepAwake(false);
      cancelAnimationFrame(raf); clearInterval(prog); cuentaT.forEach(clearTimeout); clearTimeout(limpiaCuenta);
      offs.forEach(f => { try { f(); } catch { /* ya quitado */ } });
      input?.stop();
      banda?.parar(como === 'fin');
      wrap.classList.remove('tope');
      fin = null;
      const jugadas = notas.filter(n => n.estado).length;
      const total = como === 'fin' ? notas.length : Math.max(1, jugadas);
      const pct = Math.round((cuenta.p + cuenta.b * 0.8 + cuenta.r * 0.5) / Math.max(1, total) * 100);
      const est = como === 'fin' ? estrellasDe(pct) : 0;
      if (como === 'parado') { previa(); return; }
      if (como === 'abucheo') abucheo(); else ovacion(ctx.currentTime + 0.05, 3, Math.max(0.35, pct / 100));
      // Récord
      const recs = records(), antes = recs[C.id]?.[c.dif];
      const prueba = /[?&]auto/.test(location.search); // la app ha tocado sola: no se guarda nada
      const nuevo = !prueba && vel === 1 && como === 'fin' && (!antes || puntos > antes.puntos);
      if (nuevo) { recs[C.id] = { ...(recs[C.id] || {}), [c.dif]: { puntos, estrellas: est, pct } }; localStorage.setItem(claveBest(), JSON.stringify(recs)); }
      resultados({ como, pct, est, nuevo, total });
      if (jugadas && !prueba) await api.guardarSesion({ juego: 'bolo', bpm, puntuacion: pct, minutos: (Date.now() - startedAt) / 60000,
        detalles: { cancion: C.id, dificultad: c.dif, entrada: c.entrada, velocidad: vel, puntos, estrellas: est, comboMax, ...cuenta, completa: como === 'fin' } });
      if (como === 'fin') ranking(c.dif).then(el => { if (el) wrap.querySelector('.bolo-res-tip')?.after(el); });
      // Reto del profe: cuenta el bolo entero (también si te abuchean), sobre todas las notas de la canción
      if (!prueba && cuentaReto(c)) {
        const pctReto = como === 'fin' ? pct : Math.round((cuenta.p + cuenta.b * 0.8 + cuenta.r * 0.5) / notas.length * 100);
        try {
          await api.guardarIntentoReto({ retoId: reto.id, puntuacion: pctReto, precisionMs: errN ? errMs / errN : 999 });
          const rk = await api.rankingReto(reto.id), yo = rk.findIndex(x => x.alumnoId === app.session.alumnoId);
          wrap.querySelector('.bolo-res-tip')?.before(h('div', { class: 'bolo-reto ok' }, '🏆 Reto de tu profe: ', h('b', {}, yo >= 0 ? `vas ${yo + 1}º de ${rk.length}` : 'apuntado'),
            yo >= 0 ? ` · tu mejor: ${rk[yo].puntuacion} %` : ''));
        } catch (e) { toast('No he podido apuntar el reto: ' + (e.userMessage || e.message)); }
      }
    }
    fin = terminar;

    function resultados({ como, pct, est, nuevo }) {
      const sig = CANCIONES[CANCIONES.indexOf(C) + 1];
      const otraDif = c.dif === 'facil' ? 'normal' : c.dif === 'normal' ? 'dificil' : null;
      const hoja = h('div', { class: 'bolo-res' + (como === 'abucheo' ? ' mal' : '') },
        h('div', { class: 'bolo-res-card' },
          h('small', {}, C.titulo + ' · ' + DIFICULTADES[c.dif].nombre + (vel < 1 ? ` · práctica al ${Math.round(vel * 100)} %` : '')),
          h('h2', { class: 'comic-tit' }, como === 'abucheo' ? '¡Os han abucheado!' : est >= 4 ? '¡Bolazo!' : est >= 2 ? '¡Buen bolo!' : 'Has sobrevivido'),
          h('div', { class: 'bolo-res-est' }, Array.from({ length: 5 }, (_, i) => h('i', { class: i < est ? 'on' : '', style: { animationDelay: (0.25 + i * 0.18) + 's' } }, '★'))),
          h('div', { class: 'bolo-res-pts' }, puntos.toLocaleString('es-ES'), h('small', {}, ' puntos')),
          nuevo ? h('div', { class: 'bolo-res-rec' }, '🏆 ¡Nuevo récord!') : null,
          h('div', { class: 'bolo-res-grid' },
            h('div', {}, h('b', { class: 'c-green' }, pct + '%'), h('span', {}, 'acierto')),
            h('div', {}, h('b', {}, comboMax), h('span', {}, 'mejor racha')),
            h('div', {}, h('b', { class: 'c-red' }, cuenta.f), h('span', {}, 'fallos'))),
          tempoRes(),
          h('p', { class: 'bolo-res-tip' }, consejo(pct, como)),
          h('button', { class: 'bolo-go', type: 'button', onclick: () => { hoja.remove(); juego.remove(); jugar(); } }, como === 'abucheo' ? '¡La revancha!' : 'Otra vez'),
          // Si sale mal, un botón para repetirla más despacio (dificultad que se adapta)
          (pct < 60 || como === 'abucheo') && vel > 0.7 ? h('button', { class: 'btn block', type: 'button', onclick: () => { setCfg({ vel: vel === 1 ? 0.85 : 0.7 }); hoja.remove(); juego.remove(); jugar(); } }, `🐢 Repetir al ${vel === 1 ? 85 : 70} %`) : null,
          est >= 4 && otraDif ? h('button', { class: 'btn block', type: 'button', onclick: () => { setCfg({ dif: otraDif }); hoja.remove(); previa(); } }, `Súbele: ${DIFICULTADES[otraDif].nombre}`) : null,
          est >= 3 && sig ? h('button', { class: 'btn block', type: 'button', onclick: () => app.go('/bolo/' + sig.id) }, `Siguiente: ${sig.titulo}`) : null,
          h('div', { class: 'row', style: { gap: '6px' } },
            h('button', { class: 'btn ghost grow', type: 'button', onclick: () => app.go('/bolos') }, 'Otra canción'),
            h('button', { class: 'btn ghost grow', type: 'button', onclick: () => app.go('/gira') }, 'A la gira'))));
      wrap.append(hoja);
    }
    // Hacia dónde vas de media: así se ve si arrastras o corres (o si el aparato tiene retraso)
    function tempoRes() {
      if (errN < 8) return null;
      const m = errSum / errN, clavado = Math.abs(m) < 0.012;
      return h('div', { class: 'bolo-res-tempo' + (clavado ? ' ok' : '') },
        h('span', {}, '⏱ Tu tempo: ', h('b', {}, clavado ? 'clavado' : `${ms(m)} ${m > 0 ? 'tarde' : 'pronto'}`), clavado ? ` (±${ms(errMs / errN / 1000)})` : ' de media'),
        Math.abs(m) >= 0.025 ? h('button', { class: 'bolo-ajuste mini', type: 'button', onclick: () => ajustarTiempo({ entrada: mic ? 'mic' : midi ? 'midi' : 'tap' }) },
          m > 0 ? '¿Es el retraso del aparato? Ajústalo' : '¿Vas con prisa o es el aparato? Ajústalo') : null);
    }
    function consejo(pct, como) {
      const pr = notas.filter(n => n.estado && n.estado !== 'f');
      if (como === 'abucheo') return c.dif === 'facil' ? 'Respira y sigue a la banda: el bombo va con el bajo.' : 'Prueba en Fácil: ahí el público no se va nunca.';
      if (pct >= 90) return 'Tocas como en el estadio. Súbele la dificultad.';
      if (cuenta.f > pr.length / 3) return 'Se te escapan notas: mira la línea de abajo, no las notas de arriba.';
      return 'Cuenta «1, 2, 3, 4» con la banda y deja que el bombo caiga con el bajo.';
    }
  }

  previa();
  return () => { fin && fin('parado'); };
}
