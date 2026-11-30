// Dibujos de la gira en SVG: el escenario del concierto (banda + público) y los edificios del mapa.
import { avatarG, kitG, KITS, fotoG } from './avatar.js';
import { PERSONAJES } from '../content/historia.js';

const cabeza = k => PERSONAJES[k].img ? fotoG(PERSONAJES[k].img, { cx: 60, cy: 52, r: 40, borde: 4, fondo: PERSONAJES[k].color }) : avatarG(PERSONAJES[k].avatar);
const g = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

// Público: más gente cuanto más «hype» (0–1). Semilla fija para que no salte al repintar.
function publico(hype, ancho = 360, y0 = 188) {
  const n = Math.round(10 + hype * 46);
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const cols = ['#f472b6', '#60a5fa', '#facc15', '#4ade80', '#f97316', '#a78bfa', '#22d3ee', '#fda4af'];
  let out = '';
  for (let i = 0; i < n; i++) {
    const fila = i % 3, x = rnd() * ancho, y = y0 + fila * 14 + rnd() * 6, c = cols[Math.floor(rnd() * cols.length)], arriba = rnd() < 0.25 + hype * 0.5;
    const d = (rnd() * 1.2).toFixed(2);
    out += `<g class="fan" style="animation-delay:-${d}s">
      ${arriba ? `<path d="M${x - 6} ${y + 4} L${x - 10} ${y - 12} M${x + 6} ${y + 4} L${x + 10} ${y - 12}" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>` : ''}
      <circle cx="${x}" cy="${y}" r="7" fill="${c}"/><path d="M${x - 11} ${y + 30} C${x - 11} ${y + 12} ${x + 11} ${y + 12} ${x + 11} ${y + 30} Z" fill="${c}" opacity=".85"/></g>`;
  }
  return `<g opacity=".95">${out}</g>`;
}

export function escenarioSVG({ avatar, kit = 'rojo', banda = '', color = '#a78bfa', hype = 0.3, vacio = false, fondo = null } = {}) {
  const P = PERSONAJES;
  const guitarra = (x, y, c) => `<g transform="translate(${x} ${y}) rotate(-28)"><rect x="0" y="-3" width="46" height="5" rx="2" fill="#78350f"/><ellipse cx="-4" cy="0" rx="12" ry="10" fill="${c}"/><circle cx="-4" cy="0" r="3" fill="#18181b"/></g>`;
  return `<svg viewBox="0 0 360 240" class="escenario" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0820"/><stop offset="1" stop-color="${color}" stop-opacity=".35"/></linearGradient>
    <linearGradient id="haz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="360" height="240" fill="url(#eg)"/>
  ${fondo ? `<image href="${fondo}" width="360" height="240" preserveAspectRatio="xMidYMid slice"/><rect width="360" height="240" fill="#0b0820" opacity=".25"/>` : ''}
  <g class="beams">
    <polygon class="beam b1" points="60,0 80,0 150,175 40,175" fill="${color}" opacity=".28"/>
    <polygon class="beam b2" points="170,0 190,0 250,175 110,175" fill="#fff" opacity=".14"/>
    <polygon class="beam b3" points="280,0 300,0 330,175 200,175" fill="${color}" opacity=".28"/>
  </g>
  <rect x="0" y="0" width="360" height="10" fill="#1e1b4b"/>
  ${[30, 70, 180, 290, 330].map(x => `<circle cx="${x}" cy="10" r="5" fill="#fde68a"/>`).join('')}
  <polygon points="0,168 360,168 360,186 0,186" fill="#1e1b4b"/><rect x="0" y="166" width="360" height="3" fill="${color}" opacity=".8"/>
  ${vacio ? '' : `
  ${g(282, 92, 0.6, cabeza('ane'))}${guitarra(296, 150, '#2563eb')}
  ${g(12, 92, 0.62, cabeza('iker'))}${guitarra(28, 150, '#f97316')}
  ${g(125, 60, 0.56, avatarG(avatar))}
  ${g(70, 80, 0.8, kitG(KITS[kit] || KITS.rojo, banda))}
  ${g(228, 100, 0.58, cabeza('leire'))}<path d="M262 150 L262 186 M254 186 L270 186" stroke="#a1a1aa" stroke-width="2"/><circle cx="262" cy="148" r="4" fill="#3f3f46"/>`}
  ${publico(hype)}
  </svg>`;
}

// Fondos en cómic (img/comic) de cada sitio de la historia. Las salas sin dibujo usan el escenario SVG.
export const FONDOS = {
  prologo: 'img/comic/ritmopolis.webp', prologo2: 'img/comic/sala-garaje.webp',
  garaje: 'img/comic/sala-garaje.webp', txoko: 'img/comic/sala-txoko.webp',
  fiestas: 'img/comic/sala-fiestas.webp', caverna: 'img/comic/sala-caverna.webp',
  concurso: 'img/comic/sala-concurso.webp', festival: 'img/comic/sala-festival.webp',
  teatro: 'img/comic/sala-teatro.webp', estadio: 'img/comic/sala-estadio.webp',
};

// Edificios del mapa (48×48)
export function edificio(tipo, c) {
  const D = {
    garaje: `<path d="M6 22 L24 8 L42 22 L42 42 L6 42 Z" fill="${c}"/><rect x="12" y="24" width="24" height="18" fill="#1e1b4b"/><path d="M12 29 H36 M12 34 H36 M12 39 H36" stroke="${c}" stroke-width="2" opacity=".6"/>`,
    bar: `<rect x="8" y="14" width="32" height="28" rx="2" fill="${c}"/><path d="M6 20 L42 20 L39 26 L9 26 Z" fill="#fef3c7"/><path d="M9 26 L13 20 M17 26 L21 20 M25 26 L29 20 M33 26 L37 20" stroke="#ef4444" stroke-width="2"/><rect x="20" y="30" width="9" height="12" fill="#1e1b4b"/><rect x="12" y="8" width="24" height="7" rx="2" fill="#1e1b4b"/><circle cx="18" cy="11.5" r="1.5" fill="#fde68a"/><circle cx="24" cy="11.5" r="1.5" fill="#fde68a"/><circle cx="30" cy="11.5" r="1.5" fill="#fde68a"/>`,
    txosna: `<path d="M4 40 L24 10 L44 40 Z" fill="${c}"/><path d="M24 10 L18 40 M24 10 L30 40" stroke="#fef3c7" stroke-width="2"/><path d="M24 10 L24 3 L32 6 L24 8" fill="#ef4444"/><path d="M4 40 H44" stroke="#1e1b4b" stroke-width="3"/>`,
    sala: `<rect x="8" y="10" width="32" height="32" rx="3" fill="${c}"/><rect x="11" y="13" width="26" height="9" rx="2" fill="#1e1b4b"/>${[14, 19, 24, 29, 34].map(x => `<circle cx="${x}" cy="17.5" r="1.6" fill="#fde68a"/>`).join('')}<rect x="18" y="28" width="12" height="14" fill="#1e1b4b"/>`,
    concurso: `<rect x="4" y="30" width="12" height="12" fill="${c}" opacity=".7"/><rect x="16" y="22" width="16" height="20" fill="${c}"/><rect x="32" y="34" width="12" height="8" fill="${c}" opacity=".7"/><path d="M18 6 H30 V12 C30 17 27 19 24 19 C21 19 18 17 18 12 Z" fill="#facc15"/><rect x="22.5" y="18" width="3" height="4" fill="#facc15"/>`,
    festival: `<path d="M4 18 Q24 4 44 18 L44 22 L4 22 Z" fill="${c}"/><rect x="6" y="22" width="36" height="20" fill="#1e1b4b"/><rect x="6" y="38" width="36" height="4" fill="${c}"/><path d="M12 22 L8 38 M24 22 L24 38 M36 22 L40 38" stroke="#fde68a" stroke-width="2" opacity=".7"/>`,
    teatro: `<path d="M4 16 L24 5 L44 16 Z" fill="${c}"/><rect x="6" y="16" width="36" height="4" fill="${c}"/>${[9, 17, 25, 33].map(x => `<rect x="${x}" y="20" width="5" height="18" fill="#fef3c7"/>`).join('')}<rect x="4" y="38" width="40" height="5" fill="${c}"/>`,
    estadio: `<ellipse cx="24" cy="28" rx="21" ry="13" fill="${c}"/><ellipse cx="24" cy="27" rx="14" ry="7" fill="#16a34a"/><path d="M24 20 V34" stroke="#fff" stroke-width="1" opacity=".7"/><path d="M6 18 L6 8 M42 18 L42 8" stroke="#a1a1aa" stroke-width="2"/><circle cx="6" cy="7" r="3" fill="#fde68a"/><circle cx="42" cy="7" r="3" fill="#fde68a"/>`,
  };
  return `<svg viewBox="0 0 48 48" width="40" height="40" xmlns="http://www.w3.org/2000/svg">${D[tipo] || D.sala}</svg>`;
}
