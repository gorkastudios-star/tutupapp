// PORTADA: es la propia app. Lo primero, tocar (sin cuenta). Debajo, tu cuenta: crearla tú mismo (nombre de batería,
// email y contraseña) o entrar con ella, para que tu progreso se guarde y sigas en cualquier móvil.
// Otras formas de entrar: con el código, alias y PIN que da el profe, o como profe.
import { api } from '../data/store.js';
import { h, toast } from '../ui.js';
import { CUENTAS } from '../data/config.js';

const YA = 'tutupa.yaTengoCuenta'; // en este móvil ya se entró alguna vez con cuenta (solo una marca, sin el email)
const leer = k => { try { return localStorage.getItem(k); } catch { return null; } };
const marcar = () => { try { localStorage.setItem(YA, '1'); } catch { /* nada */ } };

export async function render(root, params = {}, app) {
  // Vuelta desde el email de «he olvidado la contraseña»: pantalla para poner la nueva
  if (params.nuevaClave) return nuevaClave(root, app);

  const grupos = await api.grupos();
  const vieneDeInvitado = !!leer('tutupa.invitado');
  let modo = params.modo || (leer(YA) && !vieneDeInvitado ? 'entrar' : 'crear');
  let emailHecho = '';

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

  const card = h('section', { class: 'cuenta', id: 'cuenta', 'aria-label': 'Tu cuenta' });
  wrap.append(card);
  if (api.avisoVuelta) { toast(api.avisoVuelta); api.avisoVuelta = null; }

  const ir = m => { modo = m; draw(); card.querySelector('input:not([type=checkbox])')?.focus({ preventScroll: true }); };

  function draw() {
    card.innerHTML = '';
    if (modo === 'crear' || modo === 'entrar') {
      card.append(h('div', { class: 'cuenta-tabs', role: 'tablist' },
        h('button', { type: 'button', role: 'tab', 'aria-selected': String(modo === 'crear'), class: modo === 'crear' ? 'on' : '', onclick: () => ir('crear') }, 'Crear cuenta'),
        h('button', { type: 'button', role: 'tab', 'aria-selected': String(modo === 'entrar'), class: modo === 'entrar' ? 'on' : '', onclick: () => ir('entrar') }, 'Entrar')));
    } else {
      card.append(h('button', { type: 'button', class: 'cuenta-volver', onclick: () => ir(modo === 'olvido' ? 'entrar' : leer(YA) ? 'entrar' : 'crear') }, '← Volver'));
    }
    const cuerpo = { crear: formCrear, entrar: formEntrar, olvido: formOlvido, pin: formPin, profe: formProfe, profeNuevo: formProfeNuevo }[modo]();
    card.append(cuerpo);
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
    const f = h('form', { class: 'cuenta-form', novalidate: true, onsubmit: async e => {
      e.preventDefault();
      if (btn.disabled) return;
      msg.textContent = ''; msg.className = 'cuenta-msg';
      btn.disabled = true; btn.textContent = 'Un momento…';
      try { await accion(msg); }
      catch (er) { msg.textContent = er.userMessage || er.message || 'Algo ha fallado. Prueba otra vez.'; if (er.confirmar) msg.classList.add('ok'); }
      finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = boton; } }
    } }, campos, msg, btn, pie);
    return f;
  }
  const campo = (label, input, ayuda) => h('label', { class: 'field' }, h('span', { class: 'label' }, label), input, ayuda ? h('small', { class: 'cuenta-ayuda' }, ayuda) : null);
  const entrada = (attrs) => h('input', { class: 'input', ...attrs });
  function clave(attrs) {
    const i = entrada({ type: 'password', ...attrs });
    const ver = h('button', { type: 'button', class: 'cuenta-ver', 'aria-label': 'Ver la contraseña', onclick: () => {
      const oculto = i.type === 'password'; i.type = oculto ? 'text' : 'password';
      ver.textContent = oculto ? 'Ocultar' : 'Ver'; ver.setAttribute('aria-label', oculto ? 'Ocultar la contraseña' : 'Ver la contraseña');
    } }, 'Ver');
    return { input: i, nodo: h('div', { class: 'cuenta-clave' }, i, ver) };
  }
  const listo = async ses => { marcar(); toast(ses.rol === 'profe' ? 'Hola, ' + (ses.nombre || 'profe') : '¡Dentro, ' + ses.alias + '!'); app.go(ses.rol === 'profe' ? '/profe' : '/'); };

  function formCrear() {
    const alias = entrada({ placeholder: 'Ej. Baquetas Locas', maxlength: 20, autocomplete: 'nickname', autocapitalize: 'words' });
    const email = entrada({ type: 'email', placeholder: 'tu@email.com', autocomplete: 'email', autocapitalize: 'off', inputmode: 'email', value: emailHecho });
    const pw = clave({ placeholder: 'mínimo 6 caracteres', autocomplete: 'new-password', minlength: 6 });
    const edad = h('input', { type: 'checkbox' });
    const codigo = entrada({ class: 'input mono', placeholder: 'Ej. NK7QA', maxlength: 6, autocapitalize: 'characters', autocomplete: 'off' });
    return h('div', {},
      h('p', { class: 'cuenta-intro' }, vieneDeInvitado ? '🎒 Te llevas a tu cuenta lo que ya has tocado sin ella.' : 'Tu progreso se guarda en tu cuenta y sigues en cualquier móvil.'),
      formulario([
        campo('Tu nombre de batería', alias, 'Es el que sale en las listas. Mejor un mote que tu nombre real.'),
        campo('Email', email),
        campo('Contraseña', pw.nodo),
        h('details', { class: 'cuenta-codigo' }, h('summary', {}, '¿Vas a clase con un profe? Pon su código de grupo'), campo('Código de grupo (opcional)', codigo)),
        h('label', { class: 'cuenta-check' }, edad, h('span', {}, 'Tengo 14 años o más, o mi familia está de acuerdo.')),
      ], 'Crear mi cuenta', async msg => {
        if (!edad.checked) { msg.textContent = 'Marca la casilla de la edad. Si tienes menos de 14, pide a tu familia o a tu profe que te ayuden.'; return; }
        try { await listo(await api.registrarAlumno({ alias: alias.value, email: email.value, password: pw.input.value, codigo: codigo.value })); }
        catch (er) { if (er.confirmar) { marcar(); emailHecho = email.value.trim(); } throw er; }
      }));
  }

  function formEntrar() {
    const email = entrada({ type: 'email', placeholder: 'tu@email.com', autocomplete: 'username', autocapitalize: 'off', inputmode: 'email', value: emailHecho });
    const pw = clave({ placeholder: 'tu contraseña', autocomplete: 'current-password' });
    return formulario([campo('Email', email), campo('Contraseña', pw.nodo)], 'Entrar', async () => {
      await listo(await api.loginCuenta(email.value, pw.input.value));
    }, h('button', { type: 'button', class: 'cuenta-link', onclick: () => { emailHecho = email.value.trim(); ir('olvido'); } }, '¿Has olvidado la contraseña?'));
  }

  function formOlvido() {
    const email = entrada({ type: 'email', placeholder: 'tu@email.com', autocomplete: 'email', autocapitalize: 'off', inputmode: 'email', value: emailHecho });
    return h('div', {},
      h('h2', { class: 'cuenta-tit' }, 'Cambiar la contraseña'),
      h('p', { class: 'cuenta-intro' }, 'Te mandamos un enlace a tu email. Ábrelo en este móvil y pon una nueva.'),
      formulario([campo('Email de tu cuenta', email)], 'Mandarme el enlace', async msg => {
        await api.recuperarClave(email.value);
        msg.textContent = '📬 Hecho. Si hay una cuenta con ese email, te llegará el enlace en un minuto (mira también en spam).';
        msg.classList.add('ok');
      }));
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
      h('p', { class: 'cuenta-intro' }, 'Con ella das de alta a tus alumnos (solo alias y PIN) y ves su avance.'),
      formulario([campo('Nombre que verán los alumnos', n), campo('Usuario o email', u), campo('Contraseña', p.nodo)], 'Crear y entrar', async () => {
        await api.registrarProfe({ nombre: n.value, usuario: u.value, password: p.input.value }); marcar(); toast('Cuenta de profe creada'); app.go('/profe');
      }, h('button', { type: 'button', class: 'cuenta-link', onclick: () => ir('profe') }, 'Ya tengo cuenta de profe')));
  }

  draw();
  if (params.modo) card.scrollIntoView({ block: 'start' });
}

// Pantalla a la que lleva el enlace del email para poner una contraseña nueva
function nuevaClave(root, app) {
  const wrap = h('div', { class: 'wrap portada' });
  root.append(wrap);
  if (!api.recuperando) {
    wrap.append(h('section', { class: 'cuenta' }, h('h2', { class: 'cuenta-tit' }, 'El enlace no vale'),
      h('p', { class: 'cuenta-intro' }, 'Ha caducado o ya se usó. Pide otro desde «Entrar» → «¿Has olvidado la contraseña?».'),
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
