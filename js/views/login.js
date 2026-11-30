// LANDING: la furgo saliendo de gira a pantalla completa y, encima, la cuenta. Para entrar al juego hace falta
// usuario y contraseña (Gorka, 30/11: «lo primero es una landing… usuario y contraseña… antes de entrar»).
// Sin email: por dentro, el usuario se convierte en una dirección interna que el alumno nunca ve (Supabase Auth
// necesita un email; con «Confirm email» apagado no se manda ningún correo). Otras formas de entrar: con el código,
// alias y PIN que da el profe, o como profe.
import { api } from '../data/store.js';
import { h, toast } from '../ui.js';
import { CUENTAS } from '../data/config.js';

const YA = 'tutupa.yaTengoCuenta'; // en este móvil ya se entró alguna vez con cuenta (solo una marca)
const DOMINIO = 'alumnos.tutupapp.es'; // interno: nunca se envía nada aquí
const leer = k => { try { return localStorage.getItem(k); } catch { return null; } };
const marcar = () => { try { localStorage.setItem(YA, '1'); } catch { /* nada */ } };

// «Baquetas Locas» → baquetas-locas@alumnos.tutupapp.es (sin tildes ni espacios)
const slug = u => String(u || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
const emailDe = u => slug(u) + '@' + DOMINIO;
const conUsuario = er => { // los mensajes del almacén hablan de «email»: aquí se dice «usuario»
  const m = er?.userMessage || er?.message || '';
  const t = /ya hay una cuenta/i.test(m) ? 'Ese usuario ya existe. Prueba con otro o entra con él.'
    : /email o contraseña/i.test(m) ? 'Usuario o contraseña incorrectos.'
    : /email/i.test(m) ? 'Revisa el usuario: solo letras, números y espacios.' : m;
  const e = new Error(t); e.userMessage = t; return e;
};

export async function render(root, params = {}, app) {
  if (params.nuevaClave) return nuevaClave(root, app);

  const grupos = await api.grupos();
  let modo = params.modo || (leer(YA) ? 'entrar' : 'crear');

  const wrap = h('div', { class: 'landing' });
  root.append(wrap);
  wrap.append(h('div', { class: 'landing-fondo', 'aria-hidden': 'true' }));

  const titulo = h('div', { class: 'landing-txt' },
    h('div', { class: 'landing-marca comic-tit' }, 'tutupapp'),
    h('h1', { class: 'landing-lema' }, '¡Sube a la furgo, que nos vamos de gira!'),
    h('p', {}, 'Aprende batería desde cero con una banda de verdad. Ane te enseña golpe a golpe.'));
  const card = h('section', { class: 'cuenta landing-cuenta', id: 'cuenta', 'aria-label': 'Tu cuenta' });
  wrap.append(h('div', { class: 'landing-cuerpo' }, titulo, card));

  if (!CUENTAS) { card.append(h('p', { class: 'cuenta-intro' }, 'Las cuentas aún no están listas en esta versión.')); return; }
  if (api.avisoVuelta) { toast(api.avisoVuelta); api.avisoVuelta = null; }

  const ir = m => { modo = m; draw(); card.querySelector('input:not([type=checkbox])')?.focus({ preventScroll: true }); };

  function draw() {
    card.innerHTML = '';
    if (modo === 'crear' || modo === 'entrar') {
      card.append(h('div', { class: 'cuenta-tabs', role: 'tablist' },
        h('button', { type: 'button', role: 'tab', 'aria-selected': String(modo === 'entrar'), class: modo === 'entrar' ? 'on' : '', onclick: () => ir('entrar') }, 'Entrar'),
        h('button', { type: 'button', role: 'tab', 'aria-selected': String(modo === 'crear'), class: modo === 'crear' ? 'on' : '', onclick: () => ir('crear') }, 'Crear cuenta')));
    } else {
      card.append(h('button', { type: 'button', class: 'cuenta-volver', onclick: () => ir(leer(YA) ? 'entrar' : 'crear') }, '← Volver'));
    }
    card.append({ crear: formCrear, entrar: formEntrar, pin: formPin, profe: formProfe, profeNuevo: formProfeNuevo }[modo]());
    if (modo === 'crear' || modo === 'entrar') {
      card.append(h('div', { class: 'cuenta-otras' },
        h('span', {}, 'Otras formas de entrar'),
        h('div', {},
          h('button', { type: 'button', class: 'btn ghost sm', onclick: () => ir('pin') }, '🔢 Con el código y PIN de mi profe'),
          h('button', { type: 'button', class: 'btn ghost sm', onclick: () => ir('profe') }, '🎓 Soy profe'))));
    }
  }

  // Un formulario con su mensaje de error debajo y el botón ocupado mientras se envía
  function formulario(campos, boton, accion, pie) {
    const msg = h('p', { class: 'cuenta-msg', role: 'alert', 'aria-live': 'polite' });
    const btn = h('button', { class: 'btn primary block big', type: 'submit' }, boton);
    return h('form', { class: 'cuenta-form', novalidate: true, onsubmit: async e => {
      e.preventDefault();
      if (btn.disabled) return;
      msg.textContent = ''; btn.disabled = true; btn.textContent = 'Un momento…';
      try { await accion(msg); }
      catch (er) { msg.textContent = er.userMessage || er.message || 'Algo ha fallado. Prueba otra vez.'; }
      finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = boton; } }
    } }, campos, msg, btn, pie);
  }
  const campo = (label, input, ayuda) => h('label', { class: 'field' }, h('span', { class: 'label' }, label), input, ayuda ? h('small', { class: 'cuenta-ayuda' }, ayuda) : null);
  const entrada = attrs => h('input', { class: 'input', ...attrs });
  function clave(attrs) {
    const i = entrada({ type: 'password', ...attrs });
    const ver = h('button', { type: 'button', class: 'cuenta-ver', 'aria-label': 'Ver la contraseña', onclick: () => {
      const oculto = i.type === 'password'; i.type = oculto ? 'text' : 'password';
      ver.textContent = oculto ? 'Ocultar' : 'Ver'; ver.setAttribute('aria-label', oculto ? 'Ocultar la contraseña' : 'Ver la contraseña');
    } }, 'Ver');
    return { input: i, nodo: h('div', { class: 'cuenta-clave' }, i, ver) };
  }
  const listo = ses => { marcar(); toast(ses.rol === 'profe' ? 'Hola, ' + (ses.nombre || 'profe') : '¡Dentro, ' + ses.alias + '!'); app.go(ses.rol === 'profe' ? '/profe' : '/'); };
  const usuarioValido = u => { const t = String(u || '').trim(); if (!/^[\p{L}\p{N} ._-]{3,20}$/u.test(t) || slug(t).length < 3) throw conUsuario(new Error('Tu usuario: de 3 a 20 letras o números (puede llevar espacios).')); return t; };

  function formEntrar() {
    const u = entrada({ placeholder: 'tu usuario', autocomplete: 'username', autocapitalize: 'off', maxlength: 20 });
    const pw = clave({ placeholder: 'tu contraseña', autocomplete: 'current-password' });
    return formulario([campo('Usuario', u), campo('Contraseña', pw.nodo)], '¡A la furgo!', async () => {
      const t = usuarioValido(u.value);
      try { listo(await api.loginCuenta(emailDe(t), pw.input.value)); } catch (er) { throw conUsuario(er); }
    }, h('p', { class: 'cuenta-ayuda center' }, '¿Has olvidado la contraseña? Pídele a tu profe un PIN y entra con «el código y PIN de mi profe».'));
  }

  function formCrear() {
    const u = entrada({ placeholder: 'Ej. Baquetas Locas', autocomplete: 'username', autocapitalize: 'off', maxlength: 20 });
    const pw = clave({ placeholder: 'mínimo 6 caracteres', autocomplete: 'new-password', minlength: 6 });
    const edad = h('input', { type: 'checkbox' });
    const codigo = entrada({ class: 'input mono', placeholder: 'Ej. NK7QA', maxlength: 6, autocapitalize: 'characters', autocomplete: 'off' });
    return formulario([
      campo('Usuario', u, 'Es tu nombre en el juego y en las listas. Mejor un mote que tu nombre real.'),
      campo('Contraseña', pw.nodo),
      h('details', { class: 'cuenta-codigo' }, h('summary', {}, '¿Tu profe te ha dado un código de grupo?'), campo('Código de grupo (opcional)', codigo)),
      h('label', { class: 'cuenta-check' }, edad, h('span', {}, 'Tengo 14 años o más, o mi familia está de acuerdo.')),
    ], 'Crear cuenta y entrar', async msg => {
      if (!edad.checked) { msg.textContent = 'Marca la casilla de la edad. Si tienes menos de 14, pide a tu familia o a tu profe que te ayuden.'; return; }
      const t = usuarioValido(u.value);
      try { listo(await api.registrarAlumno({ alias: t, email: emailDe(t), password: pw.input.value, codigo: codigo.value })); }
      catch (er) { throw conUsuario(er); }
    }, h('p', { class: 'cuenta-ayuda center' }, 'Tu progreso se guarda en tu cuenta y sigues en cualquier móvil.'));
  }

  function formPin() {
    const ultimo = leer('tutupa.ultimoGrupo') || (grupos.length === 1 ? grupos[0].codigo : '');
    const codigo = entrada({ class: 'input mono', placeholder: 'Ej. NK7QA', value: ultimo, autocapitalize: 'characters', autocomplete: 'off', maxlength: 6 });
    const alias = entrada({ placeholder: 'Tu alias', autocomplete: 'username', autocapitalize: 'off', maxlength: 20 });
    const pin = entrada({ class: 'input pin', placeholder: '••••', inputmode: 'numeric', pattern: '[0-9]*', maxlength: 4, type: 'password', autocomplete: 'current-password' });
    const f = formulario([campo('Código de grupo', codigo), campo('Alias', alias), campo('PIN (4 cifras)', pin)], 'Entrar', async () => {
      try { await api.loginAlumno(codigo.value, alias.value, pin.value); }
      catch (er) { pin.value = ''; throw er; }
      try { localStorage.setItem('tutupa.ultimoGrupo', codigo.value.trim().toUpperCase()); } catch { /* nada */ }
      app.go('/');
    }, h('p', { class: 'note center', style: { margin: 0 } }, 'Tu profe te da el código, el alias y el PIN.'));
    pin.addEventListener('input', () => { if (pin.value.length === 4 && alias.value && codigo.value) f.requestSubmit(); });
    return h('div', {}, h('h2', { class: 'cuenta-tit' }, 'Con el código de tu profe'), f);
  }

  function formProfe() {
    const u = entrada({ placeholder: 'usuario o email', autocapitalize: 'off', autocomplete: 'username' });
    const p = clave({ placeholder: 'contraseña', autocomplete: 'current-password' });
    return h('div', {}, h('h2', { class: 'cuenta-tit' }, 'Panel de profe'),
      formulario([campo('Usuario o email', u), campo('Contraseña', p.nodo)], 'Entrar al panel', async () => {
        await api.loginProfe(u.value, p.input.value); marcar(); app.go('/profe');
      }, h('button', { type: 'button', class: 'cuenta-link', onclick: () => ir('profeNuevo') }, 'Crear una cuenta de profe')));
  }

  function formProfeNuevo() {
    const n = entrada({ placeholder: 'Ej. Gorka', maxlength: 40 });
    const u = entrada({ placeholder: 'usuario o email', autocapitalize: 'off', autocomplete: 'username' });
    const p = clave({ placeholder: 'mínimo 6 caracteres', autocomplete: 'new-password' });
    return h('div', {}, h('h2', { class: 'cuenta-tit' }, 'Nueva cuenta de profe'),
      h('p', { class: 'cuenta-intro' }, 'Con ella ves el avance y las notas de tus alumnos, y puedes darles PIN.'),
      formulario([campo('Nombre que verán los alumnos', n), campo('Usuario o email', u), campo('Contraseña', p.nodo)], 'Crear y entrar', async () => {
        await api.registrarProfe({ nombre: n.value, usuario: u.value, password: p.input.value }); marcar(); toast('Cuenta de profe creada'); app.go('/profe');
      }, h('button', { type: 'button', class: 'cuenta-link', onclick: () => ir('profe') }, 'Ya tengo cuenta de profe')));
  }

  draw();
}

// Pantalla a la que lleva el enlace del email para poner una contraseña nueva (solo profes con email real)
function nuevaClave(root, app) {
  const wrap = h('div', { class: 'wrap portada' });
  root.append(wrap);
  if (!api.recuperando) {
    wrap.append(h('section', { class: 'cuenta' }, h('h2', { class: 'cuenta-tit' }, 'El enlace no vale'),
      h('p', { class: 'cuenta-intro' }, 'Ha caducado o ya se usó.'),
      h('button', { class: 'btn primary block big', onclick: () => app.go('/entrar') }, 'Ir a entrar')));
    return;
  }
  const pw = h('input', { class: 'input', type: 'password', placeholder: 'mínimo 6 caracteres', autocomplete: 'new-password' });
  const msg = h('p', { class: 'cuenta-msg', role: 'alert' });
  wrap.append(h('section', { class: 'cuenta' }, h('h2', { class: 'cuenta-tit' }, 'Tu contraseña nueva'),
    h('form', { class: 'cuenta-form', onsubmit: async e => {
      e.preventDefault();
      try { const s = await api.nuevaClave(pw.value); marcar(); toast('Contraseña cambiada'); app.go(s.rol === 'profe' ? '/profe' : '/'); }
      catch (er) { msg.textContent = er.userMessage || er.message; }
    } }, h('label', { class: 'field' }, h('span', { class: 'label' }, 'Contraseña nueva'), pw), msg,
      h('button', { class: 'btn primary block big', type: 'submit' }, 'Guardar y entrar'))));
}
