// TUTUPAPP PRO — pantalla de suscripción (diseño). Los pagos NO están activados: el botón solo avisa.
import { h, icon, toast } from '../ui.js';
import { esPro, PLAN } from '../game/estado.js';

export async function render(root, _p, app) {
  let plan = 'anual';
  const wrap = h('div', { class: 'wrap pro' }, app.header({ title: 'tutupapp pro', back: '/yo' }));
  root.append(wrap);

  wrap.append(h('div', { class: 'pro-hero' },
    h('div', { class: 'pro-corona' }, '★'),
    h('h1', {}, 'Tutupapp ', h('span', {}, 'PRO')),
    h('p', {}, 'Vive la gira entera, desbloquea temporadas nuevas y lleva tu batería al estadio.')));

  if (esPro() && PLAN.academia) wrap.append(h('div', { class: 'panel soft center' }, h('b', { style: { color: '#4ade80' } }, '✓ Ya tienes PRO'), h('div', { class: 'small muted' }, 'Tu academia lo incluye en tu matrícula.')));

  const ventajas = [
    ['star', 'La gira completa', 'Las 8 salas de Ritmópolis y cada temporada nueva: otra ciudad, otros estilos, otro rival.'],
    ['user', 'Camerino PRO', 'Traje de estrella, cascos, corona y baterías de oro y neón.'],
    ['chart', 'Estadísticas a fondo', 'Tu precisión en ms, tendencias y cómo mejoras cada semana.'],
    ['users', 'Batallas de bandas', 'Retos entre academias y bandas con tus amigos (próximamente).'],
  ];
  wrap.append(h('div', { class: 'col', style: { gap: '10px' } }, ventajas.map(([ic, t, x]) => h('div', { class: 'ventaja' }, h('span', { class: 'fila-ico' }, icon(ic)), h('div', { class: 'col', style: { gap: '2px' } }, h('b', {}, t), h('small', { class: 'muted' }, x))))));

  const planes = h('div', { class: 'planes' });
  const pintar = () => {
    planes.innerHTML = '';
    planes.append(
      h('button', { class: 'plan' + (plan === 'anual' ? ' sel' : ''), onclick: () => { plan = 'anual'; pintar(); } },
        h('span', { class: 'plan-tag' }, 'AHORRA 38 %'), h('b', {}, 'Anual'), h('div', { class: 'plan-precio' }, '59 €', h('small', {}, '/año')), h('small', { class: 'muted' }, 'Solo 4,92 € al mes')),
      h('button', { class: 'plan' + (plan === 'mensual' ? ' sel' : ''), onclick: () => { plan = 'mensual'; pintar(); } },
        h('b', {}, 'Mensual'), h('div', { class: 'plan-precio' }, '7,99 €', h('small', {}, '/mes')), h('small', { class: 'muted' }, 'Cancela cuando quieras')));
  };
  pintar();
  wrap.append(planes);
  wrap.append(h('button', { class: 'btn primary block big glow', onclick: () => toast('Prototipo: los pagos aún no están activados') }, 'Prueba 14 días gratis'));
  wrap.append(h('p', { class: 'tiny dim center', style: { margin: 0 } }, 'Después de la prueba, se cobra el plan elegido. Puedes cancelar en cualquier momento.'));

  wrap.append(h('div', { class: 'panel soft col', style: { gap: '6px' } },
    h('span', { class: 'label', style: { color: '#facc15' } }, '¿Tienes una academia de música?'),
    h('b', {}, 'Tutupapp para academias'),
    h('span', { class: 'small muted' }, 'PRO para todos tus alumnos, panel del profe, retos semanales y vídeos propios. Desde 390 € al año para 30 alumnos.')));
}
