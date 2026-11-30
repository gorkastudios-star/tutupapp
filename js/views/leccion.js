// LECCIÓN — tarjetas de teoría y después preguntas, con 3 vidas, corrección al momento, estrellas y XP (estilo Duolingo).
// Sirve para las lecciones de la app, los mini-exámenes de cada unidad y las lecciones propias del profe.
import { api } from '../data/store.js';
import { h, icon, flash, shuffle, videoEmbed, confirmDialog } from '../ui.js';
import { UNIDADES, XP } from '../content/teoria.js';
import { staff, tocarPatron, variantes } from '../audio/notation.js';
import { unlock, playDing } from '../audio/engine.js';

const VIDAS = 3;

export async function render(root, params, app) {
  const esProfe = app.session.rol === 'profe';
  const propias = await api.listarLecciones();
  let titulo, tarjetas = [], preguntas = [], key, esExamen = false, color = 'var(--green)';

  if (params.u === 'profe') {
    const l = propias.find(x => x.id === params.l);
    if (!l) { app.go('/aprende'); return; }
    key = 'profe/' + l.id; titulo = l.titulo; color = '#e4e4e7';
    tarjetas = [{ t: l.titulo, x: l.texto, video: l.video }];
    preguntas = (l.preguntas || []).map(p => ({ t: 'elige', q: p.q, ops: p.ops, ok: p.ok ?? 0 }));
  } else {
    const u = UNIDADES.find(x => x.id === params.u);
    if (!u) { app.go('/aprende'); return; }
    color = `var(--u-${u.color})`;
    if (params.l === 'examen') {
      esExamen = true; key = `${u.id}/examen`; titulo = `Mini-examen · ${u.titulo}`;
      preguntas = shuffle(u.lecciones.flatMap(l => l.preguntas)).slice(0, 8);
    } else {
      const l = u.lecciones.find(x => x.id === params.l);
      if (!l) { app.go('/aprende'); return; }
      key = `${u.id}/${l.id}`; titulo = l.titulo;
      tarjetas = l.tarjetas.slice();
      preguntas = l.preguntas.slice();
      // Vídeos que el profe ha añadido a esta lección
      propias.filter(p => p.para === key).forEach(p => tarjetas.unshift({ t: p.titulo || 'Vídeo de tu profe', x: p.texto, video: p.video, profe: true }));
    }
  }

  const el = h('div', { class: 'lesson' });
  root.append(el);
  const progFill = h('div', { style: { width: '0%' } });
  const heartsEl = h('div', { class: 'hearts' });
  el.append(h('div', { class: 'top' },
    h('button', { class: 'btn ghost iconbtn', 'aria-label': 'Salir', onclick: salir }, icon('x')),
    h('div', { class: 'progress' }, progFill), heartsEl));
  const body = h('div', { class: 'body' });
  el.append(body);

  let vidas = VIDAS, errores = 0, aciertosPrimera = 0, pasos = 0, terminado = false;
  const total = tarjetas.length + preguntas.length;
  const cola = preguntas.map((p, i) => ({ ...p, _i: i }));
  const falladas = new Set();
  const t0 = Date.now();

  const pintarVidas = () => { heartsEl.innerHTML = ''; heartsEl.append(icon('heart'), h('span', {}, vidas)); };
  const avanzar = () => { pasos++; progFill.style.width = Math.min(100, pasos / total * 100) + '%'; };
  pintarVidas();

  async function salir() {
    if (!terminado && pasos > 0 && !(await confirmDialog('¿Salir de la lección? Perderás lo que llevas.', 'Salir'))) return;
    app.go('/aprende');
  }

  // ---------- Tarjetas de teoría ----------
  let ti = 0;
  function tarjeta() {
    if (ti >= tarjetas.length) { siguiente(); return; }
    const c = tarjetas[ti];
    body.innerHTML = '';
    body.append(h('div', { class: 'kicker' }, c.profe ? 'Vídeo de tu profe' : esExamen ? '' : `Teoría · ${ti + 1}/${tarjetas.length}`));
    const card = h('div', { class: 'card-t', style: { borderColor: 'rgba(255,255,255,.08)', borderTop: `4px solid ${color}` } }, h('h3', {}, c.t));
    const v = videoEmbed(c.video);
    if (v) card.append(v);
    if (c.x) c.x.split(/\n+/).forEach(p => card.append(h('p', {}, p)));
    body.append(card, h('div', { class: 'grow' }));
    body.append(h('button', { class: 'btn primary block check', onclick: () => { unlock(); avanzar(); ti++; tarjeta(); } }, ti === tarjetas.length - 1 ? (cola.length ? '¡A practicar!' : 'Terminar') : 'Siguiente'));
  }

  // ---------- Preguntas ----------
  function siguiente() {
    if (!cola.length) { fin(true); return; }
    const p = cola.shift();
    body.innerHTML = '';
    const r = pregunta(p);
    body.append(r.el, h('div', { class: 'grow' }));
    const btn = h('button', { class: 'btn primary block check', disabled: true, onclick: () => comprobar() }, 'Comprobar');
    if (p.t !== 'pares') body.append(btn);
    r.onReady = () => { btn.disabled = false; };
    r.onAuto = ok => comprobar(ok); // las parejas se corrigen solas al terminar

    function comprobar(okAuto) {
      const ok = okAuto ?? r.check();
      btn.remove();
      r.lock && r.lock();
      playDing(ok);
      if (ok) { if (!falladas.has(p._i)) aciertosPrimera++; avanzar(); flash('green', 1.2); }
      else {
        errores++; vidas--; pintarVidas(); flash('red', 1.2);
        if (!falladas.has(p._i)) { falladas.add(p._i); cola.push(p); } // vuelve al final, como en Duolingo
        else avanzar();
      }
      const fb = h('div', { class: 'feedback ' + (ok ? 'good' : 'bad') },
        h('div', { class: 'fb-t' }, icon(ok ? 'check' : 'x'), ok ? pick(['¡Correcto!', '¡Muy bien!', '¡Eso es!', '¡Genial!']) : 'Casi…'),
        !ok && r.solucion ? h('div', { class: 'fb-x' }, h('b', {}, 'Respuesta: '), r.solucion) : null,
        p.exp && (!ok || p.t === 'vf') ? h('div', { class: 'fb-x' }, p.exp) : null,
        h('button', { class: 'btn block check ' + (ok ? 'primary' : 'bad'), onclick: () => { if (vidas <= 0) fin(false); else siguiente(); } }, 'Continuar'));
      body.append(fb);
      fb.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }

  // Cada tipo de pregunta devuelve { el, check(), solucion, lock(), onReady }
  function pregunta(p) {
    const r = { onReady: () => {}, onAuto: () => {} };
    const wrap = h('div', { class: 'col', style: { gap: '16px' } });
    r.el = wrap;
    const kick = { elige: 'Elige la respuesta', vf: '¿Verdadero o falso?', pares: 'Une las parejas', ver: 'Lee el ritmo', oir: 'Escucha' }[p.t];
    wrap.append(h('div', { class: 'kicker' }, kick), h('p', { class: 'q' }, p.q));

    if (p.t === 'elige' || p.t === 'ver') {
      if (p.t === 'ver') wrap.append(h('div', { class: 'panel soft', html: staff(p.masks) }));
      const orden = shuffle(p.ops.map((o, i) => i));
      let sel = null;
      const btns = orden.map(i => h('button', { class: 'opt', onclick: () => { sel = i; btns.forEach(b => b.classList.toggle('sel', b === btns[orden.indexOf(i)])); r.onReady(); } }, p.ops[i]));
      wrap.append(h('div', { class: 'opts' }, btns));
      r.check = () => sel === p.ok;
      r.solucion = p.ops[p.ok];
      r.lock = () => btns.forEach((b, k) => { b.disabled = true; if (orden[k] === p.ok) b.classList.add('good'); else if (orden[k] === sel) b.classList.add('bad'); });
    }

    if (p.t === 'vf') {
      let sel = null;
      const mk = v => h('button', { class: 'opt', onclick: e => { sel = v; [...e.currentTarget.parentNode.children].forEach(b => b.classList.toggle('sel', b === e.currentTarget)); r.onReady(); } }, v ? 'Verdadero' : 'Falso');
      const row = h('div', { class: 'vfrow' }, mk(true), mk(false));
      wrap.append(row);
      r.check = () => sel === p.ok;
      r.solucion = p.ok ? 'Verdadero' : 'Falso';
      r.lock = () => [...row.children].forEach((b, k) => { b.disabled = true; const v = k === 0; if (v === p.ok) b.classList.add('good'); else if (v === sel) b.classList.add('bad'); });
    }

    if (p.t === 'oir') {
      const opciones = shuffle([p.masks, ...variantes(p.masks, 2, p.nivel || 1)]);
      const bpm = 72;
      const play = () => { unlock(); tocarPatron(p.masks, bpm); };
      wrap.append(h('button', { class: 'playbtn', 'aria-label': 'Escuchar', onclick: play }, icon('volume')),
        h('div', { class: 'tiny dim center' }, '4 clicks de entrada y después el ritmo. Puedes repetirlo.'));
      let sel = null;
      const btns = opciones.map((m, i) => h('button', { class: 'opt', html: staff(m), onclick: () => { sel = i; btns.forEach((b, k) => b.classList.toggle('sel', k === i)); r.onReady(); } }));
      wrap.append(h('div', { class: 'opts' }, btns));
      const okIdx = opciones.indexOf(p.masks);
      r.check = () => sel === okIdx;
      r.lock = () => btns.forEach((b, k) => { b.disabled = true; if (k === okIdx) b.classList.add('good'); else if (k === sel) b.classList.add('bad'); });
      setTimeout(play, 350);
    }

    if (p.t === 'pares') {
      const izq = shuffle(p.pares.map((x, i) => i)), der = shuffle(p.pares.map((x, i) => i));
      let a = null, b = null, hechos = 0, fallosPar = 0;
      const L = izq.map(i => h('button', { class: 'opt', onclick: () => { a = i; L.forEach(x => x.classList.remove('sel')); L[izq.indexOf(i)].classList.add('sel'); probar(); } }, p.pares[i][0]));
      const R = der.map(i => h('button', { class: 'opt', onclick: () => { b = i; R.forEach(x => x.classList.remove('sel')); R[der.indexOf(i)].classList.add('sel'); probar(); } }, p.pares[i][1]));
      const grid = h('div', { class: 'pairs' });
      for (let k = 0; k < p.pares.length; k++) grid.append(L[k], R[k]);
      wrap.append(grid);
      function probar() {
        if (a == null || b == null) return;
        const la = L[izq.indexOf(a)], rb = R[der.indexOf(b)];
        if (a === b) {
          [la, rb].forEach(x => { x.classList.remove('sel'); x.classList.add('good'); setTimeout(() => { x.classList.remove('good'); x.classList.add('done'); }, 350); });
          hechos++; playDing(true);
          if (hechos === p.pares.length) setTimeout(() => r.onAuto(fallosPar === 0), 400);
        } else {
          fallosPar++;
          [la, rb].forEach(x => { x.classList.remove('sel'); x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 450); });
        }
        a = b = null;
      }
      r.check = () => fallosPar === 0;
      r.solucion = null;
      r.lock = () => {};
    }
    return r;
  }

  // ---------- Final ----------
  async function fin(ok) {
    terminado = true;
    body.innerHTML = '';
    const nPreg = preguntas.length;
    const pct = nPreg ? Math.round(aciertosPrimera / nPreg * 100) : 100;
    if (!ok) {
      body.append(h('div', { class: 'col center', style: { gap: '14px', margin: 'auto 0' } },
        h('div', { style: { fontSize: '60px' } }, '💔'),
        h('p', { class: 'q' }, 'Te has quedado sin vidas'),
        h('p', { class: 'muted', style: { margin: 0 } }, 'Repasa la teoría y vuelve a intentarlo. ¡Así se aprende!')),
        h('div', { class: 'grow' }),
        h('button', { class: 'btn primary block check', onclick: () => app.rerender() }, 'Intentarlo otra vez'),
        h('button', { class: 'btn ghost block', onclick: () => app.go('/aprende') }, 'Volver'));
      return;
    }
    const estrellas = errores === 0 ? 3 : errores <= 2 ? 2 : 1;
    const xp = (esExamen ? XP.examen : XP.leccion) + (errores === 0 ? XP.perfecta : 0);
    flash('green', 3);
    const min = (Date.now() - t0) / 60000;
    body.append(h('div', { class: 'col center', style: { gap: '14px', margin: 'auto 0' } },
      h('div', { class: 'kicker', style: { color: '#facc15' } }, esExamen ? '¡Examen superado!' : '¡Lección completada!'),
      h('p', { class: 'q' }, titulo),
      h('div', { class: 'stars row', style: { justifyContent: 'center', gap: '6px', color: '#facc15' } },
        [1, 2, 3].map(n => { const s = icon('star'); s.style.width = '40px'; s.style.height = '40px'; s.style.fill = n <= estrellas ? 'currentColor' : 'none'; s.style.opacity = n <= estrellas ? 1 : 0.3; return s; })),
      h('div', { class: 'big-xp' }, `+${xp} XP`),
      h('div', { class: 'stats panel soft' },
        h('div', { class: 'stat' }, h('b', { class: 'c-green' }, pct + '%'), h('span', {}, 'a la primera')),
        h('div', { class: 'vsep' }),
        h('div', { class: 'stat' }, h('b', {}, errores), h('span', {}, 'fallos')),
        h('div', { class: 'vsep' }),
        h('div', { class: 'stat' }, h('b', {}, Math.max(1, Math.round(min))), h('span', {}, 'min')))),
      h('div', { class: 'grow' }),
      h('button', { class: 'btn primary block check', onclick: () => app.go('/aprende') }, 'Continuar'));
    if (!esProfe) await api.guardarSesion({ juego: 'teoria', puntuacion: pct, minutos: min, detalles: { leccion: key, titulo, xp, estrellas, errores, examen: esExamen } });
  }

  if (tarjetas.length) tarjeta(); else siguiente();
}

const pick = a => a[Math.floor(Math.random() * a.length)];
