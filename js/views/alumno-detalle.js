// Ficha de un alumno para el profe: su evolución, cambiar PIN, entrar como él o borrarlo.
import { api } from '../data/store.js';
import { h, icon, toast, confirmDialog, modal } from '../ui.js';
import { bloqueProgreso } from './progreso.js';
import { pinAleatorio, mostrarCredenciales, bloqueHistoria, bloqueOpiniones } from './profe.js';

export async function render(root, params, app) {
  const alumnos = await api.listarAlumnos();
  const a = alumnos.find(x => x.id === params.id);
  const wrap = h('div', { class: 'wrap' }, app.header({ back: '/profe' }));
  root.append(wrap);
  if (!a) { wrap.append(h('div', { class: 'panel empty' }, 'Alumno no encontrado.')); return; }
  const ses = await api.sesionesDeAlumno(a.id);

  wrap.append(h('div', { class: 'hero' },
    h('div', {}, h('div', { class: 'label' }, 'Alumno' + (a.demo ? ' · demo' : '')), h('h1', { style: { color: a.color } }, a.alias)),
    h('div', { class: 'row', style: { gap: '6px' } },
      h('button', { class: 'btn sm', title: 'Cambiar PIN', onclick: () => cambiarPin(a) }, icon('key'), 'PIN'),
      h('button', { class: 'btn primary sm', title: 'Entrar como este alumno: lo que juegues se guarda en su progreso', onclick: async () => { await api.entrarComoAlumno(a.id); app.go('/'); } }, icon('play'), 'Jugar'))));

  // La historia: por dónde va y a qué ritmo; y lo que opina
  const [partida, opiniones] = await Promise.all([api.estadoDeAlumno ? api.estadoDeAlumno(a.id).catch(() => null) : null, api.opinionesDelGrupo ? api.opinionesDelGrupo().catch(() => []) : []]);
  wrap.append(bloqueHistoria(partida));
  wrap.append(bloqueOpiniones(opiniones.filter(o => o.alumnoId === a.id), { titulo: 'Lo que opina' }));
  wrap.append(bloqueProgreso(ses));

  wrap.append(h('button', { class: 'btn danger block', onclick: async () => {
    if (await confirmDialog(`¿Borrar a «${a.alias}» y todo su progreso? No se puede deshacer.`, 'Borrar')) {
      await api.borrarAlumno(a.id); toast('Alumno borrado'); app.go('/profe');
    }
  } }, icon('trash'), 'Borrar alumno'));

  function cambiarPin(al) {
    const pin = h('input', { class: 'input pin', value: pinAleatorio(), inputmode: 'numeric', maxlength: 4 });
    const m = modal([
      h('div', { style: { fontSize: '17px', fontWeight: 900 } }, `Nuevo PIN para ${al.alias}`),
      pin,
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } },
        h('button', { class: 'btn ghost', onclick: () => m.close() }, 'Cancelar'),
        h('button', { class: 'btn primary', onclick: async () => {
          try { await api.cambiarPin(al.id, pin.value); m.close(); mostrarCredenciales(al.alias, pin.value); } catch (e) { toast(e.userMessage || e.message); }
        } }, 'Guardar')),
    ]);
  }
}
