// Panel del profe: tabla de alumnos con su evolución, alta de alumnos (alias + PIN) y accesos.
import { api } from '../data/store.js';
import { nombrePantalla } from '../anotar.js';
import { h, icon, toast, modal, hace, retoDetalle } from '../ui.js';
import { resumenAlumno } from '../data/stats.js';
import { SECUENCIA, TITULOS, MEMORIAS, grupoDe } from '../content/cine.js';

export function pinAleatorio() { return String(Math.floor(Math.random() * 10000)).padStart(4, '0'); }

export function dialogoAlumno(onDone) {
  const alias = h('input', { class: 'input', placeholder: 'Ej. Ane_bat, Iker22…', maxlength: 20, autocapitalize: 'off' });
  const pin = h('input', { class: 'input pin', value: pinAleatorio(), inputmode: 'numeric', maxlength: 4 });
  const m = modal([
    h('div', { style: { fontSize: '17px', fontWeight: 900 } }, 'Nuevo alumno'),
    h('p', { class: 'note', style: { margin: 0 } }, 'Usa un alias, no el nombre completo: son menores y no guardamos datos personales.'),
    h('label', { class: 'field' }, h('span', { class: 'label' }, 'Alias'), alias),
    h('label', { class: 'field' }, h('span', { class: 'label' }, 'PIN de 4 cifras'), pin),
    h('div', { class: 'row', style: { justifyContent: 'flex-end' } },
      h('button', { class: 'btn ghost', onclick: () => m.close() }, 'Cancelar'),
      h('button', { class: 'btn primary', onclick: async () => {
        try {
          const a = await api.crearAlumno({ alias: alias.value, pin: pin.value });
          m.close();
          mostrarCredenciales(a.alias, pin.value);
          onDone && onDone();
        } catch (e) { toast(e.userMessage || e.message); }
      } }, 'Crear')),
  ]);
  setTimeout(() => alias.focus(), 50);
}

export function mostrarCredenciales(alias, pin) {
  const s = api.sesionActual();
  const m = modal([
    h('div', { style: { fontSize: '17px', fontWeight: 900 } }, 'Datos de entrada'),
    h('p', { class: 'note', style: { margin: 0 } }, 'Apúntaselos al alumno. El PIN no se vuelve a mostrar (puedes cambiarlo cuando quieras).'),
    h('div', { class: 'panel soft col mono', style: { gap: '6px', fontSize: '15px' } },
      h('div', {}, h('span', { class: 'dim' }, 'Código de grupo: '), h('b', {}, s.codigo)),
      h('div', {}, h('span', { class: 'dim' }, 'Alias: '), h('b', {}, alias)),
      h('div', {}, h('span', { class: 'dim' }, 'PIN: '), h('b', { style: { letterSpacing: '.3em' } }, pin))),
    h('button', { class: 'btn primary block', onclick: () => m.close() }, 'Hecho'),
  ]);
}

// Nombre legible de una escena: «Episodio 2 · El bar: la cuerda»
export const nombreEscena = id => { if (!id || id === 'general') return 'La app en general'; if (String(id).startsWith('app:')) return '✏️ ' + nombrePantalla(id.slice(4)); const m = MEMORIAS.find(x => x[0] === grupoDe(id)); return [m?.[2], TITULOS[id] || id].filter(Boolean).join(' · '); };
const dia = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
// La historia de un alumno: cuántas escenas lleva, cuál es la siguiente y las últimas que ha hecho
export function bloqueHistoria(partida) {
  const hechas = partida?.escenas || {}, n = SECUENCIA.filter(x => hechas[x]).length, sig = SECUENCIA.find(x => !hechas[x]);
  if (!partida || !n) return h('div', { class: 'panel' }, h('h2', {}, 'La historia'), h('p', { class: 'note', style: { margin: 0 } }, 'Todavía no ha jugado la historia con su cuenta.'));
  const ultimas = SECUENCIA.filter(x => typeof hechas[x] === 'number').sort((a, b) => hechas[b] - hechas[a]).slice(0, 6);
  return h('div', { class: 'panel col', style: { gap: '10px' } }, h('h2', {}, 'La historia'),
    h('div', { class: 'grid3' },
      h('div', { class: 'panel soft stat' }, h('b', {}, `${n}`), h('span', {}, `de ${SECUENCIA.length} escenas`)),
      h('div', { class: 'panel soft stat' }, h('b', { class: 'c-green' }, Object.keys(partida.ejercicios || {}).length), h('span', {}, 'ejercicios que ya le salen')),
      h('div', { class: 'panel soft stat' }, h('b', { class: 'c-orange' }, partida.aguante || '—'), h('span', {}, 'aguante (BPM)'))),
    h('div', { style: { height: '8px', borderRadius: '99px', background: 'rgba(255,255,255,.12)', overflow: 'hidden' } }, h('div', { style: { width: Math.round(n / SECUENCIA.length * 100) + '%', height: '100%', background: '#facc15' } })),
    h('p', { style: { margin: 0 } }, sig ? ['Le toca: ', h('b', {}, nombreEscena(sig))] : h('b', {}, '¡Historia terminada!')),
    ultimas.length ? h('div', { class: 'col', style: { gap: '3px' } }, h('span', { class: 'label' }, 'Lo último que ha hecho'), ultimas.map(x => h('div', { class: 'row between small' }, h('span', {}, nombreEscena(x)), h('span', { class: 'dim' }, dia(hechas[x]))))) : null);
}
// Opiniones: pulgar, escena, texto y fecha (y el alias, si son de todo el grupo)
export function bloqueOpiniones(ops, { titulo = 'Opiniones', conAlias = false, max = 40 } = {}) {
  const arriba = ops.filter(o => o.gusto > 0).length, abajo = ops.filter(o => o.gusto < 0).length;
  return h('div', { class: 'panel col', style: { gap: '8px' } }, h('h2', {}, titulo, ops.length ? h('span', { class: 'tiny dim', style: { marginLeft: '8px' } }, `👍 ${arriba} · 👎 ${abajo}`) : null),
    !ops.length ? h('p', { class: 'note', style: { margin: 0 } }, 'Aún no hay opiniones. Los alumnos opinan al acabar cada escena, desde el botón MIX del garaje o con «✏️ Anotar» en cualquier pantalla.')
      : ops.slice(0, max).map(o => h('div', { class: 'row', style: { gap: '8px', alignItems: 'flex-start' } },
        h('span', { style: { fontSize: '18px' } }, o.gusto > 0 ? '👍' : o.gusto < 0 ? '👎' : '✏️'),
        h('div', { class: 'col grow', style: { gap: '1px', minWidth: 0 } },
          h('span', { class: 'tiny dim' }, [conAlias ? o.alias + ' · ' : '', nombreEscena(o.escena), ' · ', dia(o.fecha)].join('')),
          o.texto ? h('span', {}, o.texto) : null))));
}

export async function render(root, _p, app) {
  const s = app.session;
  const alumnos = await api.listarAlumnos();
  const ses = await api.sesionesDelGrupo();
  const reto = await api.retoActivo();

  const wrap = h('div', { class: 'wrap wide' }, app.header());
  root.append(wrap);

  const porAlumno = new Map(alumnos.map(a => [a.id, []]));
  ses.forEach(x => porAlumno.get(x.alumnoId)?.push(x));
  const filas = alumnos.map(a => ({ a, r: resumenAlumno(porAlumno.get(a.id)) }));
  const activos7 = filas.filter(f => f.r.min7 > 0).length;
  const min7 = filas.reduce((x, f) => x + f.r.min7, 0);

  wrap.append(h('div', { class: 'hero' },
    h('div', {}, h('div', { class: 'label' }, `Grupo ${s.codigo}`), h('h1', {}, `Hola, ${s.nombre}`)),
    h('button', { class: 'btn primary sm', onclick: () => dialogoAlumno(() => app.rerender()) }, icon('plus'), 'Alumno')));

  wrap.append(h('div', { class: 'grid3' },
    h('div', { class: 'panel soft stat' }, h('b', {}, alumnos.length), h('span', {}, 'alumnos')),
    h('div', { class: 'panel soft stat' }, h('b', { class: 'c-green' }, `${activos7}`), h('span', {}, 'activos · 7 días')),
    h('div', { class: 'panel soft stat' }, h('b', { class: 'c-orange' }, Math.round(min7)), h('span', {}, 'min · 7 días'))));

  if (reto) wrap.append(h('a', { class: 'game feat', href: '#/profe/retos', style: { borderColor: 'rgba(249,115,22,.35)' } },
    h('div', { class: 'gi orange' }, icon('trophy')),
    h('div', { class: 'grow col', style: { gap: '2px' } }, h('span', { class: 'label', style: { color: '#fb923c' } }, 'Reto activo'), h('b', {}, reto.titulo), h('small', {}, retoDetalle(reto))),
    icon('next')));

  if (!alumnos.length) {
    wrap.append(h('div', { class: 'panel col center', style: { gap: '12px' } },
      h('div', { class: 'empty' }, 'Aún no tienes alumnos. Crea el primero con su alias y un PIN.'),
      h('button', { class: 'btn primary', onclick: () => dialogoAlumno(() => app.rerender()) }, icon('plus'), 'Crear alumno'),
      h('a', { class: 'btn ghost sm', href: '#/profe/grupo' }, 'O carga alumnos de demo para ver cómo queda')));
    return;
  }

  const estado = r => {
    if (!r.ultima) return ['#71717a', 'nuevo'];
    const d = Math.floor((Date.now() - new Date(r.ultima)) / 864e5);
    return d <= 2 ? ['#22c55e', 'al día'] : d <= 7 ? ['#f97316', 'flojea'] : ['#ef4444', 'parado'];
  };

  wrap.append(h('div', { class: 'panel' }, h('h2', {}, 'Alumnos · toca uno para ver su evolución'),
    h('div', { class: 'table-wrap' }, h('table', {},
      h('thead', {}, h('tr', {}, ['Alumno', 'Racha', 'Min · XP', 'BPM', 'ms'].map((t, i) => h('th', { class: i ? 'num' : '' }, t)))),
      h('tbody', {}, filas.sort((x, y) => (y.r.ultima || '').localeCompare(x.r.ultima || '')).map(({ a, r }) => {
        const [col, txt] = estado(r);
        return h('tr', { class: 'click', onclick: () => app.go('/profe/alumno/' + a.id) },
          h('td', {}, h('div', { class: 'row', style: { gap: '8px' } },
            h('span', { title: txt, style: { width: '8px', height: '8px', borderRadius: '50%', background: col, boxShadow: `0 0 8px ${col}`, flexShrink: 0 } }),
            h('div', { class: 'col', style: { gap: '1px' } }, h('b', { style: { color: a.color } }, a.alias), h('span', { class: 'tiny dim' }, `${txt} · ${hace(r.ultima)}`)))),
          h('td', { class: 'num' }, r.racha ? '🔥' + r.racha : '—'),
          h('td', { class: 'num' }, h('div', { class: 'col', style: { gap: '1px', alignItems: 'flex-end' } }, h('b', {}, r.min7), h('span', { class: 'tiny', style: { color: '#facc15' } }, `${r.xpSem} XP`))),
          h('td', { class: 'num' }, h('div', { class: 'col', style: { gap: '1px', alignItems: 'flex-end' } }, h('b', { class: 'c-red' }, r.bpm || '—'),
            r.evolBpm != null ? h('span', { class: 'tiny ' + (r.evolBpm > 0 ? 'c-green' : r.evolBpm < 0 ? 'c-red' : 'dim') }, (r.evolBpm > 0 ? '+' : '') + r.evolBpm) : null)),
          h('td', { class: 'num' }, r.precision ?? '—'));
      })))),
    h('p', { class: 'tiny dim', style: { margin: '10px 0 0' } }, 'Toca un alumno para ver por dónde va en la historia. '), h('p', { class: 'tiny dim', style: { margin: '4px 0 0' } }, 'Min = minutos en 7 días (debajo, XP de la semana: teoría + juegos) · BPM = mejor tempo con buenas en Speed (debajo, lo ganado desde sus 3 primeras sesiones) · ms = error medio reciente (más bajo = mejor).')));
  // Lo último que opinan los alumnos del grupo
  if (api.opinionesDelGrupo) wrap.append(bloqueOpiniones(await api.opinionesDelGrupo().catch(() => []), { titulo: 'Opiniones del grupo', conAlias: true, max: 15 }));
}
