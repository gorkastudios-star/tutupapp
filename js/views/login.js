// PORTADA: es la propia app. Lo primero, tocar (sin cuenta); y quien tiene cuenta entra desde aquí para que su progreso
// y sus opiniones le lleguen a su profe. Alumnos: código de grupo + alias + PIN; profes: usuario y contraseña.
import { api } from '../data/store.js';
import { h, seg, toast } from '../ui.js';
import { CUENTAS } from '../data/config.js';

export async function render(root, _p, app) {
  const hayProfes = await api.hayProfes();
  const grupos = await api.grupos();
  let modo = hayProfes ? 'alumno' : 'nuevo';

  const wrap = h('div', { class: 'wrap portada' });
  root.append(wrap);

  // El garaje de fondo, como dentro: la portada ya es el juego
  const entrar = async () => { await api.probarDemo(); try { localStorage.setItem('tutupa.invitado', api.sesionActual().alumnoId); } catch { /* nada */ } app.go('/'); };
  const hero = h('div', { class: 'portada-hero' },
    h('div', { class: 'portada-fondo' }), h('img', { class: 'portada-ane', src: 'img/cine/ane-saluda.webp', alt: '' }),
    h('div', { class: 'portada-txt' },
      h('div', { class: 'wordmark' }, 'tutupapp'),
      h('h1', { class: 'comic-tit' }, 'Aprende batería tocando'),
      h('p', {}, 'Una historia, una banda y tú a la batería. Ane te enseña desde cero, golpe a golpe.'),
      api.probarDemo ? h('button', { class: 'lb-play login-probar', type: 'button', onclick: entrar },
        h('span', { class: 'lb-play-txt' }, '¡A TOCAR!'), h('span', { class: 'lb-play-sub' }, 'Sin cuenta: entra y toca')) : null));
  wrap.append(hero);
  wrap.append(h('div', { class: 'portada-puntos' },
    h('div', {}, h('b', {}, '🥁 Tocas desde el minuto uno'), h('span', {}, 'En la pantalla, con el teclado o con tu batería electrónica.')),
    h('div', {}, h('b', {}, '📖 40 episodios'), h('span', {}, 'Del primer golpe de caja al último bolo de la gira.')),
    h('div', {}, h('b', {}, '🎸 Con banda de verdad'), h('span', {}, 'Bajo, guitarra y canciones propias que te siguen.'))));
  if (!CUENTAS) {
    wrap.append(h('p', { class: 'note center' }, 'Tu partida se guarda en este móvil. Las cuentas para seguir en otro aparato llegan pronto.'));
    return;
  }
  wrap.append(h('h2', { class: 'portada-cuenta' }, '¿Tienes cuenta?'), h('p', { class: 'note center', style: { margin: '0 0 8px' } }, 'Con tu cuenta se guarda tu progreso, sigues en cualquier móvil y tus opiniones le llegan a tu profe.'));


  const box = h('div', { class: 'panel col', style: { gap: '14px' } });
  wrap.append(box);

  const draw = () => {
    box.innerHTML = '';
    if (hayProfes) box.append(seg([{ value: 'alumno', label: 'Soy alumno' }, { value: 'profe', label: 'Soy profe' }], modo === 'nuevo' ? 'profe' : modo, v => { modo = v; draw(); }));
    if (modo === 'alumno') box.append(formAlumno());
    else if (modo === 'profe') box.append(formProfe());
    else box.append(formNuevo());
  };

  function formAlumno() {
    const ultimo = localStorage.getItem('tutupa.ultimoGrupo') || (grupos.length === 1 ? grupos[0].codigo : '');
    const codigo = h('input', { class: 'input mono', placeholder: 'Ej. NK7QA', value: ultimo, autocapitalize: 'characters', autocomplete: 'off', maxlength: 6 });
    const alias = h('input', { class: 'input', placeholder: 'Tu alias', autocomplete: 'username', autocapitalize: 'off', maxlength: 20 });
    const pin = h('input', { class: 'input pin', placeholder: '••••', inputmode: 'numeric', pattern: '[0-9]*', maxlength: 4, type: 'password', autocomplete: 'current-password' });
    const go = async e => {
      e.preventDefault();
      try {
        await api.loginAlumno(codigo.value, alias.value, pin.value);
        localStorage.setItem('tutupa.ultimoGrupo', codigo.value.trim().toUpperCase());
        app.go('/');
      } catch (er) { toast(er.userMessage || er.message); pin.value = ''; }
    };
    pin.addEventListener('input', () => { if (pin.value.length === 4 && alias.value && codigo.value) go(new Event('submit')); });
    return h('form', { class: 'col', style: { gap: '12px' }, onsubmit: go },
      h('label', { class: 'field' }, h('span', { class: 'label' }, 'Código de grupo'), codigo),
      h('label', { class: 'field' }, h('span', { class: 'label' }, 'Alias'), alias),
      h('label', { class: 'field' }, h('span', { class: 'label' }, 'PIN (4 cifras)'), pin),
      h('button', { class: 'btn primary block big', type: 'submit' }, 'Entrar'),
      h('p', { class: 'note center', style: { margin: 0 } }, 'Tu profe te da el código, el alias y el PIN.'));
  }

  function formProfe() {
    const u = h('input', { class: 'input', placeholder: 'usuario', autocapitalize: 'off', autocomplete: 'username' });
    const p = h('input', { class: 'input', type: 'password', placeholder: 'contraseña', autocomplete: 'current-password' });
    return h('form', { class: 'col', style: { gap: '12px' }, onsubmit: async e => {
      e.preventDefault();
      try { await api.loginProfe(u.value, p.value); app.go('/profe'); } catch (er) { toast(er.userMessage || er.message); }
    } },
      h('label', { class: 'field' }, h('span', { class: 'label' }, 'Usuario'), u),
      h('label', { class: 'field' }, h('span', { class: 'label' }, 'Contraseña'), p),
      h('button', { class: 'btn primary block big', type: 'submit' }, 'Entrar al panel'),
      h('button', { class: 'btn ghost block sm', type: 'button', onclick: () => { modo = 'nuevo'; draw(); } }, 'Crear otra cuenta de profe'));
  }

  function formNuevo() {
    const n = h('input', { class: 'input', placeholder: 'Ej. Gorka', maxlength: 40 });
    const u = h('input', { class: 'input', placeholder: 'usuario (sin espacios)', autocapitalize: 'off', autocomplete: 'username' });
    const p = h('input', { class: 'input', type: 'password', placeholder: 'mínimo 6 caracteres', autocomplete: 'new-password' });
    return h('form', { class: 'col', style: { gap: '12px' }, onsubmit: async e => {
      e.preventDefault();
      try { await api.registrarProfe({ nombre: n.value, usuario: u.value, password: p.value }); toast('Cuenta de profe creada'); app.go('/profe'); }
      catch (er) { toast(er.userMessage || er.message); }
    } },
      h('div', {}, h('div', { style: { fontWeight: 800, fontSize: '16px' } }, hayProfes ? 'Nueva cuenta de profe' : 'Primera vez: crea tu cuenta de profe'),
        h('p', { class: 'note', style: { margin: '6px 0 0' } }, 'Con ella das de alta a tus alumnos (solo alias y PIN) y ves su avance. En esta versión todo se guarda en este navegador.')),
      h('label', { class: 'field' }, h('span', { class: 'label' }, 'Nombre que verán los alumnos'), n),
      h('label', { class: 'field' }, h('span', { class: 'label' }, 'Usuario'), u),
      h('label', { class: 'field' }, h('span', { class: 'label' }, 'Contraseña'), p),
      h('button', { class: 'btn primary block big', type: 'submit' }, 'Crear y entrar'),
      hayProfes ? h('button', { class: 'btn ghost block sm', type: 'button', onclick: () => { modo = 'profe'; draw(); } }, 'Ya tengo cuenta') : null);
  }

  draw();
}
