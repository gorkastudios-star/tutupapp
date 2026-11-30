// OÍDO RÍTMICO — dictado: suena un compás y eliges cuál de los escritos es. Entrena oído y lectura a la vez.
import { api } from '../data/store.js';
import { h, icon, flash, toast, stepper, seg, shuffle } from '../ui.js';
import { unlock, playDing } from '../audio/engine.js';
import { NIVELES, nuevoPatron, staff, tocarPatron, variantes } from '../audio/notation.js';

const CFG_KEY = 'tutupa.oido.cfg';

export async function render(root, _p, app) {
  const cfg = { bpm: 72, nivel: 1, rondas: 10, opciones: 3, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') };
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  const wrap = h('div', { class: 'wrap' }, app.header({ title: 'oído rítmico', back: '/' }));
  root.append(wrap);

  const head = h('div', { class: 'row between' });
  const prog = h('div', { style: { width: '0%', background: 'var(--green)' } });
  const main = h('div', { class: 'col', style: { gap: '14px' } });
  wrap.append(h('div', { class: 'panel col', style: { gap: '12px' } }, head, h('div', { class: 'progress' }, prog), main));
  const ajustes = h('div', { class: 'panel soft col', style: { gap: '12px' } },
    h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Tempo'), stepper(cfg.bpm, { min: 50, max: 140, step: 2, onChange: v => { cfg.bpm = v; saveCfg(); } })),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Nivel'), seg(Object.entries(NIVELES).map(([k, n]) => ({ value: +k, label: n.nombre })), cfg.nivel, v => { cfg.nivel = v; saveCfg(); })),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Opciones'), seg([2, 3, 4].map(n => ({ value: n, label: `${n}` })), cfg.opciones, v => { cfg.opciones = v; saveCfg(); })));
  wrap.append(ajustes);
  wrap.append(h('p', { class: 'note', style: { margin: 0 } }, 'Suenan 4 clicks y luego el ritmo en la caja. Escúchalo las veces que quieras y elige el compás que has oído.'));

  let ronda = 0, aciertos = 0, repeticiones = 0, t0 = 0, actual = null, bloqueado = false;

  function inicio() {
    head.innerHTML = '';
    head.append(h('span', { class: 'label' }, NIVELES[cfg.nivel].nombre), h('span', { class: 'chip' }, `${cfg.rondas} rondas`));
    main.innerHTML = '';
    main.append(h('div', { class: 'col center', style: { gap: '10px', padding: '10px 0' } },
      h('div', { class: 'gi purple', style: { width: '64px', height: '64px', borderRadius: '18px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, icon('ear')),
      h('b', { style: { fontSize: '18px' } }, '¿Lo reconoces de oído?'),
      h('button', { class: 'btn primary block big', onclick: empezar }, icon('play'), 'Empezar')));
  }

  function empezar() {
    unlock();
    ronda = 0; aciertos = 0; repeticiones = 0; t0 = Date.now();
    ajustes.classList.add('hidden');
    nueva();
  }

  function nueva() {
    if (ronda >= cfg.rondas) { fin(); return; }
    bloqueado = false;
    const correcto = nuevoPatron(cfg.nivel);
    const ops = shuffle([correcto, ...variantes(correcto, cfg.opciones - 1, cfg.nivel)]);
    actual = { correcto, ops };
    head.innerHTML = '';
    head.append(h('span', { class: 'label' }, `Ronda ${ronda + 1}/${cfg.rondas}`), h('span', { class: 'chip green' }, `${aciertos} ✓`));
    prog.style.width = (ronda / cfg.rondas * 100) + '%';
    main.innerHTML = '';
    const play = () => { repeticiones++; tocarPatron(correcto, cfg.bpm); };
    main.append(h('div', { class: 'row', style: { justifyContent: 'center', gap: '14px' } },
      h('button', { class: 'playbtn', 'aria-label': 'Escuchar', onclick: play }, icon('volume'))));
    const btns = ops.map((m, i) => h('button', { class: 'opt', html: staff(m), onclick: () => elegir(i, btns) }));
    main.append(h('div', { class: 'opts' }, btns));
    setTimeout(play, 300);
  }

  function elegir(i, btns) {
    if (bloqueado) return;
    bloqueado = true;
    const okIdx = actual.ops.indexOf(actual.correcto);
    const ok = i === okIdx;
    if (ok) aciertos++;
    playDing(ok); flash(ok ? 'green' : 'red', 1.2);
    btns.forEach((b, k) => { b.disabled = true; if (k === okIdx) b.classList.add('good'); else if (k === i) b.classList.add('bad'); });
    ronda++;
    main.append(h('div', { class: 'grid2' },
      h('button', { class: 'btn', onclick: () => tocarPatron(actual.correcto, cfg.bpm) }, icon('volume'), 'Oír otra vez'),
      h('button', { class: 'btn primary', onclick: nueva }, ronda >= cfg.rondas ? 'Ver resultado' : 'Siguiente')));
  }

  async function fin() {
    const pct = Math.round(aciertos / cfg.rondas * 100);
    prog.style.width = '100%';
    head.innerHTML = '';
    head.append(h('span', { class: 'label' }, 'Resultado'), h('span', { class: 'chip' }, NIVELES[cfg.nivel].nombre));
    main.innerHTML = '';
    main.append(h('div', { class: 'col center', style: { gap: '8px', padding: '6px 0' } },
      h('div', { class: 'bpm-big', style: { color: pct >= 80 ? '#4ade80' : pct >= 50 ? '#fb923c' : '#f87171' } }, pct + '%'),
      h('div', { class: 'muted' }, `${aciertos} de ${cfg.rondas} · ${repeticiones} escuchas`),
      h('button', { class: 'btn primary block', onclick: empezar }, icon('reset'), 'Otra vez'),
      h('button', { class: 'btn ghost block', onclick: () => { ajustes.classList.remove('hidden'); inicio(); } }, 'Cambiar ajustes')));
    flash(pct >= 80 ? 'green' : 'orange', 2);
    const r = await api.guardarSesion({ juego: 'oido', bpm: cfg.bpm, puntuacion: pct, minutos: (Date.now() - t0) / 60000, detalles: { nivel: cfg.nivel, rondas: cfg.rondas, aciertos, opciones: cfg.opciones } });
    if (r) toast('Partida guardada');
  }

  inicio();
}
