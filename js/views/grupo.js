// Ajustes del grupo (profe): código para los alumnos, exportar datos, datos de demo y borrado.
import { api } from '../data/store.js';
import { h, icon, toast, confirmDialog } from '../ui.js';
import { LECCIONES } from '../content/teoria.js';

async function cargarDemo() {
  const nombres = ['demo_Ane', 'demo_Iker', 'demo_June', 'demo_Unai', 'demo_Maddi'];
  const existentes = new Set((await api.listarAlumnos()).map(a => a.alias.toLowerCase()));
  const creados = [];
  for (const n of nombres) if (!existentes.has(n.toLowerCase())) creados.push(await api.crearAlumno({ alias: n, pin: '1234', demo: true }));
  const rnd = (a, b) => a + Math.random() * (b - a);
  creados.forEach((a, k) => {
    const constancia = [0.8, 0.55, 0.9, 0.3, 0.65][k];
    let bpm = Math.round(rnd(62, 84)), prec = rnd(28, 42);
    for (let d = 24; d >= 0; d--) {
      if (Math.random() > constancia) continue;
      const f = new Date(Date.now() - d * 864e5); f.setHours(17 + Math.floor(rnd(0, 4)), Math.floor(rnd(0, 60)));
      bpm += Math.round(rnd(-1, 4)); prec = Math.max(8, prec - rnd(-1, 1.6));
      api._insertarSesionDemo(a.id, { fecha: f.toISOString(), juego: 'speed', bpmInicio: bpm - 5, bpm, precisionMs: Math.round(prec), puntuacion: Math.round(rnd(40, 80)), minutos: rnd(6, 18), detalles: { modo: 'mic', figura: 'corcheas', demo: true } });
      if (Math.random() > 0.5) api._insertarSesionDemo(a.id, { fecha: new Date(f.getTime() + 15 * 60e3).toISOString(), juego: 'pulso', bpm: 80, precisionMs: Math.round(prec * 0.9), puntuacion: Math.round(Math.min(98, 100 - prec * 1.2 + rnd(-5, 5))), minutos: rnd(1, 3), detalles: { figura: 'negras', demo: true } });
      if (Math.random() > 0.7) api._insertarSesionDemo(a.id, { fecha: new Date(f.getTime() + 25 * 60e3).toISOString(), juego: 'groove', bpm: 90, minutos: rnd(4, 12), detalles: { demo: true } });
      if (Math.random() > 0.75) api._insertarSesionDemo(a.id, { fecha: new Date(f.getTime() + 35 * 60e3).toISOString(), juego: ['rudimentos', 'oido', 'eco', 'tempo', 'coordinacion', 'cascada', 'memoria'][Math.floor(rnd(0, 7))], bpm: 70, puntuacion: Math.round(rnd(50, 95)), minutos: rnd(2, 6), detalles: { demo: true } });
    }
    // Teoría: cada uno va por una lección distinta, repartida en los últimos días
    const nLec = [9, 4, 12, 2, 6][k];
    LECCIONES.slice(0, nLec).forEach((l, i) => {
      const f = new Date(Date.now() - (nLec - i) * rnd(0.4, 1.6) * 864e5);
      const err = Math.floor(rnd(0, 4));
      api._insertarSesionDemo(a.id, { fecha: f.toISOString(), juego: 'teoria', puntuacion: Math.round(100 - err * 12), minutos: rnd(2, 5), detalles: { leccion: l.key, titulo: l.titulo, xp: 10 + (err ? 0 : 5), estrellas: err === 0 ? 3 : err <= 2 ? 2 : 1, errores: err, demo: true } });
    });
  });
  let reto = await api.retoActivo();
  if (!reto) reto = await api.crearReto({ titulo: 'Corcheas limpias a 90', bpm: 90, figura: 'corcheas', compases: 8, dias: 7 });
  for (const a of creados) {
    if (Math.random() > 0.85) continue;
    const n = 1 + Math.floor(rnd(0, 3));
    for (let i = 0; i < n; i++) await api._insertarIntentoDemo(reto.id, a.id, Math.round(rnd(55, 94)), Math.round(rnd(9, 30)), new Date(Date.now() - rnd(0, 3) * 864e5).toISOString());
  }
  return creados.length;
}

function csv(rows) {
  const keys = Object.keys(rows[0] || {});
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [keys.join(';'), ...rows.map(r => keys.map(k => q(r[k])).join(';'))].join('\n');
}

export async function render(root, _p, app) {
  const s = app.session;
  const wrap = h('div', { class: 'wrap' }, app.header());
  root.append(wrap);
  wrap.append(h('div', { class: 'hero' }, h('div', {}, h('div', { class: 'label' }, 'Ajustes'), h('h1', {}, 'Tu grupo'))));

  wrap.append(h('div', { class: 'panel col center', style: { gap: '8px' } },
    h('span', { class: 'label' }, 'Código de grupo para tus alumnos'),
    h('div', { class: 'mono', style: { fontSize: '40px', fontWeight: 900, letterSpacing: '.18em', color: '#4ade80', textShadow: '0 0 18px rgba(34,197,94,.4)' } }, s.codigo),
    h('p', { class: 'note', style: { margin: 0 } }, 'Entran con este código, su alias y su PIN. Sin email ni datos personales.')));

  wrap.append(h('div', { class: 'grid2' },
    h('a', { class: 'btn block', href: '#/calibrar' }, icon('mic'), 'Calibrar micro'),
    h('a', { class: 'btn block', href: '#/aprende' }, icon('book'), 'Ver la teoría')));

  wrap.append(h('div', { class: 'panel col', style: { gap: '10px' } },
    h('h2', {}, 'Datos'),
    h('button', { class: 'btn block', onclick: async () => {
      const ses = await api.sesionesDelGrupo();
      const al = new Map((await api.listarAlumnos()).map(a => [a.id, a.alias]));
      if (!ses.length) { toast('No hay sesiones todavía'); return; }
      const rows = ses.map(x => ({ fecha: x.fecha, alumno: al.get(x.alumnoId) || '', juego: x.juego, bpm: x.bpm ?? '', puntuacion: x.puntuacion ?? '', precision_ms: x.precisionMs ?? '', minutos: (x.minutos || 0).toFixed(1) }));
      const blob = new Blob(['﻿' + csv(rows)], { type: 'text/csv;charset=utf-8' });
      const a = h('a', { href: URL.createObjectURL(blob), download: `tutupa-lab-${s.codigo}-${new Date().toISOString().slice(0, 10)}.csv` });
      document.body.append(a); a.click(); a.remove();
    } }, icon('download'), 'Exportar sesiones (CSV para Excel)'),
    h('button', { class: 'btn block', onclick: async () => { const n = await cargarDemo(); toast(n ? `${n} alumnos de demo creados (PIN 1234)` : 'Los alumnos de demo ya existían'); app.go('/profe'); } }, icon('users'), 'Cargar alumnos de demo'),
    h('p', { class: 'note', style: { margin: 0 } }, 'Los de demo empiezan por «demo_» y tienen PIN 1234. Sirven para enseñar la vista de profe; bórralos cuando quieras.'),
    h('button', { class: 'btn ghost block sm', onclick: async () => {
      const demo = (await api.listarAlumnos()).filter(a => a.demo);
      if (!demo.length) { toast('No hay alumnos de demo'); return; }
      if (await confirmDialog(`¿Borrar los ${demo.length} alumnos de demo?`, 'Borrar')) { for (const a of demo) await api.borrarAlumno(a.id); toast('Demo borrada'); }
    } }, 'Borrar alumnos de demo')));

  wrap.append(h('div', { class: 'panel col', style: { gap: '10px' } },
    h('h2', {}, 'Dónde se guarda'),
    h('p', { class: 'note', style: { margin: 0 } }, api.nombre === 'local'
      ? 'Versión 0: todo vive en este navegador. Si los alumnos juegan en sus móviles, sus datos se quedan en sus móviles. La versión con base de datos compartida (Supabase) ya está diseñada y se activa cuando des el OK.'
      : 'Datos en la nube (Supabase), compartidos entre dispositivos.'),
    h('button', { class: 'btn danger block sm', onclick: async () => {
      if (await confirmDialog('¿Borrar TODOS los datos de este navegador (profes, alumnos, sesiones y retos)?', 'Borrar todo')) { await api.borrarTodo(); app.go('/login'); }
    } }, icon('trash'), 'Borrar todo en este navegador')));
}
