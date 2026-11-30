// CONTENIDO (profe) — añadir vídeos a las lecciones de la app o crear lecciones propias con vídeo, texto y preguntas.
import { api } from '../data/store.js';
import { h, icon, toast, modal, confirmDialog, videoEmbed } from '../ui.js';
import { UNIDADES, LECCIONES } from '../content/teoria.js';

export async function render(root, _p, app) {
  const wrap = h('div', { class: 'wrap' }, app.header());
  root.append(wrap);
  const lecciones = await api.listarLecciones();

  wrap.append(h('div', { class: 'row between' },
    h('div', {}, h('div', { class: 'label' }, 'Teoría'), h('h1', { style: { margin: 0, fontSize: '24px' } }, 'Contenido')),
    h('a', { class: 'btn sm', href: '#/aprende' }, icon('book'), 'Ver como alumno')));

  wrap.append(h('button', { class: 'btn primary block', onclick: () => editor() }, icon('plus'), 'Añadir vídeo o lección'));

  const list = h('div', { class: 'list' });
  if (!lecciones.length) list.append(h('div', { class: 'empty' }, 'Aún no has añadido nada. Graba un vídeo corto (tipos de baquetas, cómo afinar…), súbelo a YouTube como «oculto» y pega aquí el enlace.'));
  for (const l of lecciones) {
    const base = l.para ? LECCIONES.find(x => x.key === l.para) : null;
    list.append(h('div', { class: 'it' },
      h('div', { class: 'row grow', style: { gap: '10px', minWidth: 0 } },
        h('div', { class: 'gi ' + (base ? base.unidad.color : 'blue'), style: { width: '34px', height: '34px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } }, icon(l.video ? 'video' : 'book')),
        h('div', { class: 'col', style: { gap: '2px', minWidth: 0 } },
          h('b', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, l.titulo || base?.titulo),
          h('small', { class: 'dim' }, base ? `En «${base.titulo}» (${base.unidad.titulo})` : `Lección propia · ${l.preguntas.length} preguntas`))),
      h('div', { class: 'row', style: { gap: '6px' } },
        h('a', { class: 'btn sm ghost', href: base ? `#/leccion/${l.para}` : `#/leccion/profe/${l.id}` }, icon('play')),
        h('button', { class: 'btn sm danger', 'aria-label': 'Borrar', onclick: async () => { if (await confirmDialog('¿Borrar este contenido?', 'Borrar')) { await api.borrarLeccion(l.id); app.rerender(); } } }, icon('trash')))));
  }
  wrap.append(h('div', { class: 'panel' }, h('h2', {}, 'Lo que has añadido'), list));

  wrap.append(h('div', { class: 'panel soft col', style: { gap: '6px' } },
    h('h2', {}, 'La teoría que ya trae la app'),
    UNIDADES.map(u => h('div', { class: 'row between small' }, h('span', {}, u.titulo), h('span', { class: 'dim' }, u.lecciones.map(l => l.titulo).join(' · ')))),
    h('p', { class: 'note', style: { margin: '6px 0 0' } }, 'Cada unidad tiene un mini-examen. Tus vídeos salen al principio de la lección que elijas.')));

  function editor() {
    let modo = 'para', preguntas = [];
    const sel = h('select', { class: 'input' }, LECCIONES.map(l => h('option', { value: l.key }, `${l.unidad.titulo} · ${l.titulo}`)));
    const titulo = h('input', { class: 'input', placeholder: 'Ej.: Cómo elegir tus baquetas', maxlength: 60 });
    const video = h('input', { class: 'input', placeholder: 'https://youtu.be/…', inputmode: 'url' });
    const preview = h('div', {});
    video.addEventListener('input', () => { preview.innerHTML = ''; const v = videoEmbed(video.value); if (v) preview.append(v); });
    const texto = h('textarea', { class: 'input', rows: 3, placeholder: 'Explicación corta (opcional)', maxlength: 2000 });
    const pregBox = h('div', { class: 'col' });
    const paraF = h('div', { class: 'field' }, h('span', { class: 'label' }, 'Lección'), sel);
    const propiaF = h('div', { class: 'col hidden' },
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Preguntas (la primera opción es la correcta; se barajan solas)'), pregBox),
      h('button', { class: 'btn sm ghost', onclick: () => addPregunta() }, icon('plus'), 'Añadir pregunta'));

    function addPregunta() {
      if (preguntas.length >= 10) return;
      const q = h('input', { class: 'input', placeholder: 'Pregunta' });
      const ops = [0, 1, 2, 3].map(i => h('input', { class: 'input', placeholder: i === 0 ? 'Respuesta correcta' : `Respuesta incorrecta ${i}`, style: { fontSize: '14px', padding: '9px 12px', borderColor: i === 0 ? 'rgba(34,197,94,.4)' : '' } }));
      const it = { q, ops };
      preguntas.push(it);
      pregBox.append(h('div', { class: 'panel soft col', style: { gap: '6px', padding: '10px' } }, q, ops));
    }

    const tabs = h('div', { class: 'seg' });
    const pintarTabs = () => {
      tabs.innerHTML = '';
      [['para', 'Vídeo en una lección'], ['propia', 'Lección propia']].forEach(([v, l]) => tabs.append(h('button', { class: modo === v ? 'on' : '', onclick: () => { modo = v; pintarTabs(); paraF.classList.toggle('hidden', modo !== 'para'); propiaF.classList.toggle('hidden', modo !== 'propia'); if (modo === 'propia' && !preguntas.length) addPregunta(); } }, l)));
    };
    pintarTabs();

    const m = modal([
      h('h3', { style: { color: '#e4e4e7', fontSize: '15px' } }, 'Añadir contenido'),
      tabs, paraF,
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Título'), titulo),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Enlace del vídeo (YouTube, Vimeo o .mp4)'), video), preview,
      texto, propiaF,
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } },
        h('button', { class: 'btn ghost', onclick: () => m.close() }, 'Cancelar'),
        h('button', { class: 'btn primary', onclick: guardar }, 'Guardar')),
    ]);
    m.box.style.maxHeight = '88vh'; m.box.style.overflowY = 'auto';

    async function guardar() {
      try {
        const ps = modo === 'propia' ? preguntas.map(p => ({ q: p.q.value.trim(), ops: p.ops.map(o => o.value.trim()).filter(Boolean), ok: 0 })).filter(p => p.q && p.ops.length >= 2) : [];
        if (video.value && !videoEmbed(video.value)) { toast('Ese enlace no parece un vídeo.'); return; }
        await api.crearLeccion({ titulo: titulo.value, para: modo === 'para' ? sel.value : '', video: video.value, texto: texto.value, preguntas: ps });
        m.close(); toast('Guardado'); app.rerender();
      } catch (e) { toast(e.userMessage || e.message); }
    }
  }
}
