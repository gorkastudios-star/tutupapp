// Piezas de interfaz de la gira que se ven dentro de los juegos: la franja con el objetivo de la canción
// y la hoja de resultado (estrellas, Tutus) que sale al guardar la partida.
import { h, icon } from '../ui.js';
import { sala, PERSONAJES, OBJETIVO } from '../content/historia.js';
import { avatarSVG, avatarNpc, fotoSVG } from './avatar.js';
import { estado, empezarCancion } from './estado.js';

export const estrellasHTML = (n, max = 3, cls = '') => h('span', { class: 'stars ' + cls }, Array.from({ length: max }, (_, i) => h('i', { class: i < n ? 'on' : '' }, '★')));
export const tutus = n => h('span', { class: 'coin' }, h('i', {}, 'T'), Number(n).toLocaleString('es-ES'));

// Secundarios con retrato en cómic
const FOTOS_NPC = { 'Sr. Silencio': 'img/pj/silencio.webp', 'Hombre de gris': 'img/pj/silencio.webp' };

// Retrato de un personaje (o del jugador con p = 'yo')
export function retrato(p, n, size = 44) {
  if (p === 'yo') return h('span', { class: 'retrato', html: avatarSVG(estado().avatar, { size, fondo: '#4338ca' }) });
  const P = PERSONAJES[p];
  const foto = P?.img || FOTOS_NPC[n];
  if (foto) return h('span', { class: 'retrato', html: fotoSVG(foto, { size, fondo: P?.color || '#334155' }) });
  if (P?.robot) return h('span', { class: 'retrato', html: avatarSVG(null, { size, robot: true, fondo: '#1e293b' }) });
  const a = P?.avatar || avatarNpc(n || '');
  return h('span', { class: 'retrato', html: avatarSVG(a, { size, fondo: P?.color ? P.color + '55' : '#334155' }) });
}
export const nombreDe = (p, n) => p === 'npc' ? n : PERSONAJES[p]?.nombre || '';
// Texto de la historia: nombre de la banda y concordancia con chica/chico ({el} batería nuev{o})
export function texto(t) {
  const e = estado(), chica = e.avatar?.genero === 'chica';
  const DESEO = { bolo: 'tocar en un concierto', canciones: 'tocar tus canciones favoritas', amigos: 'tocar con tus amigos', mejor: 'ser el mejor de la clase' };
  return String(t || '').replaceAll('{deseo}', DESEO[e.deseo] || 'tocar la batería').replaceAll('{bateria}', e.bateria || 'la granate de siempre').replaceAll('{banda}', e.banda || 'CUA').replaceAll('{yo}', 'tú').replaceAll('{nombre}', e.apodo || 'tú')
    .replaceAll('{El}', chica ? 'La' : 'El').replaceAll('{el}', chica ? 'la' : 'el').replaceAll('{o}', chica ? 'a' : 'o');
}

// Franja de arriba en el juego cuando se toca una fase de la operación: qué hay que conseguir y lo que está pasando
export function franjaMision(m, app) {
  const s = sala(m.sala), c = s.canciones[m.idx];
  return h('div', { class: 'franja', style: { '--c': s.color } },
    h('div', { class: 'row between', style: { gap: '10px', alignItems: 'flex-start' } },
      h('div', { class: 'col', style: { gap: '1px' } },
        h('span', { class: 'label', style: { color: s.color } }, `${s.operacion || s.nombre} · fase ${m.idx + 1}/3`),
        h('b', {}, c.titulo)),
      h('div', { class: 'col', style: { alignItems: 'flex-end', gap: '1px' } },
        h('span', { class: 'tiny dim' }, 'para pasar'), h('b', { class: 'mono' }, OBJETIVO + '%'))),
    c.mision ? h('span', { class: 'franja-obj' }, '🎯 ', texto(c.mision)) : null,
    c.evento ? h('span', { class: 'franja-evento' }, texto(c.evento)) : null);
}

// Hoja de resultado tras guardar la partida de una canción
export function hojaResultado(r, app) {
  const s = sala(r.sala), c = s.canciones[r.idx], ok = r.estrellas >= 1;
  document.querySelector('.sheet-res')?.remove();
  const cerrar = () => el.remove();
  const el = h('div', { class: 'sheet-res' + (ok ? ' ok' : ' ko') },
    h('div', { class: 'sheet-in' },
      h('div', { class: 'row', style: { gap: '12px' } },
        retrato(c.quien, c.n, 52),
        h('div', { class: 'grow col', style: { gap: '2px' } },
          h('span', { class: 'label', style: { color: s.color } }, ok ? (r.estrellas === 3 ? '¡Perfecto!' : '¡Fase superada!') : '¡La has liado!'),
          h('b', { style: { fontSize: '17px' } }, c.titulo),
          h('span', { class: 'small muted' }, ok ? `${r.puntuacion}%` : `${r.puntuacion}% · necesitas ${OBJETIVO}%`)),
        estrellasHTML(r.estrellas, 3, 'big')),
      (ok ? c.bien : c.mal) ? h('div', { class: 'res-dice' }, retrato((ok ? c.bien : c.mal).p, (ok ? c.bien : c.mal).n, 40),
        h('div', {}, h('b', {}, nombreDe((ok ? c.bien : c.mal).p, (ok ? c.bien : c.mal).n)), ' ', texto((ok ? c.bien : c.mal).t))) : null,
      !ok && c.riesgo ? h('div', { class: 'res-riesgo' }, '💀 ', texto(c.riesgo), '. ¡Otra vez!') : null,
      r.monedas ? h('div', { class: 'premio-linea' }, '+', tutus(r.monedas)) : null,
      h('div', { class: 'row', style: { gap: '8px' } },
        h('button', { class: 'btn block', onclick: () => { cerrar(); empezarCancion(r.sala, r.idx); app.rerender(); } }, icon('reset'), 'Otra vez'),
        h('button', { class: 'btn primary block', onclick: () => { cerrar(); app.go('/sala/' + r.sala); } }, ok ? 'Seguir la operación' : 'Volver'))));
  document.body.append(el);
  document.querySelectorAll('.topbar .coin').forEach(c => c.replaceWith(tutus(estado().monedas)));
  requestAnimationFrame(() => el.classList.add('in'));
}
