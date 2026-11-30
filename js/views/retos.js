// Retos semanales (vista del profe): crear uno (de Pulso perfecto o un bolo) y ver el ranking del grupo.
import { api } from '../data/store.js';
import { h, icon, toast, stepper, seg, FIGURAS, confirmDialog, fmtFecha, retoDetalle } from '../ui.js';
import { CANCIONES, DIFICULTADES, cancion, partitura } from '../content/canciones.js';

export async function render(root, _p, app) {
  const wrap = h('div', { class: 'wrap' }, app.header());
  root.append(wrap);
  const retos = await api.listarRetos();
  const ahora = new Date().toISOString();

  wrap.append(h('div', { class: 'hero' }, h('div', {}, h('div', { class: 'label' }, 'Minicomunidad'), h('h1', {}, 'Retos semanales'))));

  // Crear reto: un bolo (por defecto, es lo más divertido) o un ejercicio de Pulso perfecto
  const f = { juego: 'bolo', cancion: CANCIONES[0].id, dificultad: 'normal', bpm: 90, figura: 'corcheas', compases: 8, dias: 7 };
  const titulo = h('input', { class: 'input', maxlength: 60 });
  const campos = h('div', { class: 'col', style: { gap: '12px' } });
  const nota = h('p', { class: 'note', style: { margin: 0 } });
  const pinta = () => {
    titulo.placeholder = f.juego === 'bolo' ? `Ej. ${cancion(f.cancion).titulo} en ${DIFICULTADES[f.dificultad].nombre}` : 'Ej. Corcheas limpias a 90';
    campos.replaceChildren(...(f.juego === 'bolo' ? [
      h('label', { class: 'field' }, h('span', { class: 'label' }, 'Canción'),
        h('select', { class: 'input', onchange: e => { f.cancion = e.target.value; pinta(); } },
          CANCIONES.map(c => h('option', { value: c.id, selected: c.id === f.cancion }, `${c.titulo} · ${c.bpm} BPM · ${c.estilo}`)))),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Dificultad'), seg(Object.entries(DIFICULTADES).map(([k, d]) => ({ value: k, label: d.nombre })), f.dificultad, v => { f.dificultad = v; pinta(); })),
    ] : [
      h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Tempo'), stepper(f.bpm, { min: 40, max: 240, onChange: v => { f.bpm = v; } })),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Figura'), seg(Object.entries(FIGURAS).map(([k, x]) => ({ value: k, label: x.nombre })), f.figura, v => { f.figura = v; })),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Duración'), seg([4, 8, 16, 32].map(n => ({ value: n, label: `${n} comp.` })), f.compases, v => { f.compases = v; })),
    ]));
    nota.textContent = f.juego === 'bolo'
      ? 'Tus alumnos tocan esa canción con la banda, a velocidad de concierto. Cuenta el mejor intento de cada uno; empate = menos ms de error.'
      : 'Se juega como Pulso perfecto con estos parámetros. Cuenta el mejor intento de cada alumno; empate = menos ms.';
  };
  pinta();
  wrap.append(h('div', { class: 'panel col', style: { gap: '12px' } },
    h('h2', {}, 'Nuevo reto'),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Qué tienen que tocar'), seg([{ value: 'bolo', label: '🎸 Un bolo' }, { value: 'pulso', label: '🎯 Pulso perfecto' }], f.juego, v => { f.juego = v; pinta(); })),
    campos,
    h('label', { class: 'field' }, h('span', { class: 'label' }, 'Título'), titulo),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Abierto durante'), seg([3, 7, 14].map(n => ({ value: n, label: `${n} días` })), f.dias, v => { f.dias = v; })),
    h('button', { class: 'btn orange block', onclick: async () => {
      let datos = f;
      if (f.juego === 'bolo') {
        const C = cancion(f.cancion);
        datos = { ...f, bpm: C.bpm, compases: Math.min(64, partitura(C, f.dificultad).compases), titulo: titulo.value.trim() || `${C.titulo} en ${DIFICULTADES[f.dificultad].nombre}` };
      } else datos = { ...f, titulo: titulo.value.trim() || `${FIGURAS[f.figura].nombre} a ${f.bpm}` };
      await api.crearReto(datos);
      toast('Reto publicado para tu grupo'); app.rerender();
    } }, icon('trophy'), 'Publicar reto'),
    nota));

  if (!retos.length) { wrap.append(h('div', { class: 'panel empty' }, 'Aún no has puesto ningún reto.')); return; }

  for (const r of retos) {
    const activo = r.inicio <= ahora && r.fin > ahora;
    const rk = await api.rankingReto(r.id);
    wrap.append(h('div', { class: 'panel col', style: { gap: '10px', borderColor: activo ? 'rgba(249,115,22,.35)' : '' } },
      h('div', { class: 'row between' },
        h('div', { class: 'col', style: { gap: '2px' } }, h('b', { style: { fontSize: '16px' } }, r.titulo),
          h('span', { class: 'tiny dim' }, `${retoDetalle(r)} · ${fmtFecha(r.inicio)} → ${fmtFecha(r.fin)}`)),
        activo ? h('span', { class: 'chip orange' }, 'activo') : h('span', { class: 'chip' }, 'cerrado')),
      rk.length ? h('div', { class: 'list' }, rk.map((x, i) => h('div', { class: 'it' },
        h('div', { class: 'row' }, h('span', { class: 'rank' + (i < 3 ? ` r${i + 1}` : '') }, i + 1), h('b', { style: { color: x.color } }, x.alias), h('span', { class: 'tiny dim' }, `${x.intentos} intentos`)),
        h('div', { class: 'row' }, h('span', { class: 'tiny dim mono' }, `±${x.precisionMs} ms`), h('b', { class: 'mono' }, x.puntuacion + '%')))))
        : h('div', { class: 'empty' }, 'Sin intentos todavía.'),
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } },
        activo ? h('button', { class: 'btn sm', onclick: async () => { await api.cerrarReto(r.id); app.rerender(); } }, 'Cerrar ya') : null,
        h('button', { class: 'btn ghost sm', onclick: async () => { if (await confirmDialog('¿Borrar este reto y su ranking?', 'Borrar')) { await api.borrarReto(r.id); app.rerender(); } } }, icon('trash')))));
  }
}
