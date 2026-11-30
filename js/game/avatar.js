// Avatares en SVG por piezas (piel, pelo, ojos, boca, ropa, complemento) y el catálogo del Camerino.
// avatarSVG(a) devuelve un <svg> completo; avatarG(a) solo el grupo (120×120) para meterlo en escenas.

export const PIEL = ['#fbd9b8', '#f1bf91', '#d9a06c', '#b07445', '#7f4f2e', '#553420'];
export const COLORES = ['#1c1917', '#5b3a24', '#a0612e', '#e9c46a', '#d9472b', '#8b5cf6', '#22d3ee', '#f472b6', '#d4d4d8', '#22c55e'];
export const ROPA_COLORES = ['#ef4444', '#f97316', '#facc15', '#3b82f6', '#ec4899', '#22c55e', '#0f172a', '#18181b', '#a78bfa', '#f4f4f5'];
export const KITS = { rojo: '#dc2626', azul: '#2563eb', verde: '#16a34a', negro: '#27272a', blanco: '#e5e7eb', oro: '#eab308', neon: '#d946ef' };

// Catálogo del Camerino. precio 0 = gratis. pro = solo con Tutupapp PRO.
export const CATALOGO = {
  pelo: [
    { id: 'corto', nombre: 'Corto', precio: 0 }, { id: 'largo', nombre: 'Largo', precio: 0 }, { id: 'rapado', nombre: 'Rapado', precio: 0 },
    { id: 'rizos', nombre: 'Rizos', precio: 30 }, { id: 'coleta', nombre: 'Coleta', precio: 30 }, { id: 'mono', nombre: 'Moño', precio: 40 },
    { id: 'cresta', nombre: 'Cresta punk', precio: 60 }, { id: 'afro', nombre: 'Afro', precio: 60 },
  ],
  ojos: [{ id: 'normal', nombre: 'Normal', precio: 0 }, { id: 'felices', nombre: 'Felices', precio: 0 }, { id: 'serios', nombre: 'Concentrado', precio: 0 }],
  boca: [{ id: 'sonrisa', nombre: 'Sonrisa', precio: 0 }, { id: 'abierta', nombre: '¡Yeah!', precio: 0 }, { id: 'neutra', nombre: 'Seria', precio: 0 }],
  ropa: [
    { id: 'camiseta', nombre: 'Camiseta', precio: 0 }, { id: 'sudadera', nombre: 'Sudadera', precio: 0 },
    { id: 'tirantes', nombre: 'Tirantes', precio: 40 }, { id: 'camisa', nombre: 'Camisa', precio: 50 },
    { id: 'chupa', nombre: 'Chupa de cuero', precio: 90 }, { id: 'estrella', nombre: 'Traje de estrella', precio: 150, pro: true },
  ],
  extra: [
    { id: 'nada', nombre: 'Nada', precio: 0 }, { id: 'pendiente', nombre: 'Pendiente', precio: 20 }, { id: 'cinta', nombre: 'Cinta', precio: 30 },
    { id: 'gafas', nombre: 'Gafas', precio: 30 }, { id: 'gorra', nombre: 'Gorra', precio: 50 }, { id: 'gafas_sol', nombre: 'Gafas de sol', precio: 70 },
    { id: 'auriculares', nombre: 'Cascos', precio: 90, pro: true }, { id: 'corona', nombre: 'Corona', precio: 200, pro: true },
  ],
  kit: [
    { id: 'rojo', nombre: 'Rojo', precio: 0 }, { id: 'azul', nombre: 'Azul', precio: 0 }, { id: 'negro', nombre: 'Negro', precio: 40 },
    { id: 'blanco', nombre: 'Blanco', precio: 40 }, { id: 'verde', nombre: 'Verde', precio: 40 },
    { id: 'oro', nombre: 'Oro', precio: 150, pro: true }, { id: 'neon', nombre: 'Neón', precio: 150, pro: true },
  ],
};
// Colores de pelo: los 3 primeros + rubio son gratis; los de fantasía cuestan
export const PRECIO_COLOR_PELO = [0, 0, 0, 0, 15, 25, 25, 25, 15, 25];

export const AVATAR_INICIAL = { piel: 1, pelo: 'corto', peloColor: 1, ojos: 'normal', boca: 'sonrisa', ropa: 'camiseta', ropaColor: 3, extra: 'nada', kit: 'rojo' };

function pelo(estilo, c, capa) {
  // capa 'atras' se dibuja antes de la cabeza; 'delante', después
  const A = {
    largo: `<path d="M30 52 C28 30 44 20 60 20 C76 20 92 30 90 52 L94 98 L26 98 Z" fill="${c}"/>`,
    coleta: `<path d="M84 44 C102 46 106 70 96 86 C92 72 90 60 84 54 Z" fill="${c}"/>`,
    afro: `<circle cx="60" cy="44" r="36" fill="${c}"/>`,
    mono: `<circle cx="60" cy="16" r="11" fill="${c}"/>`,
  };
  const D = {
    corto: `<path d="M34 50 C32 28 46 20 60 20 C76 20 88 28 86 50 C80 38 70 34 60 34 C48 34 40 40 34 50 Z" fill="${c}"/>`,
    largo: `<path d="M33 54 C30 28 46 20 60 20 C76 20 90 28 87 54 C84 40 72 32 60 33 C48 32 38 40 33 54 Z" fill="${c}"/>`,
    rapado: `<path d="M36 46 C36 30 48 23 60 23 C72 23 84 30 84 46 C78 37 70 33 60 33 C50 33 42 37 36 46 Z" fill="${c}" opacity=".55"/>`,
    rizos: [[40, 34], [50, 26], [62, 24], [74, 28], [82, 38], [36, 46], [86, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${c}"/>`).join(''),
    coleta: `<path d="M34 50 C32 28 46 20 60 20 C76 20 88 28 86 50 C80 36 66 32 52 36 C44 38 38 43 34 50 Z" fill="${c}"/>`,
    mono: `<path d="M35 48 C34 30 46 23 60 23 C74 23 86 30 85 48 C78 38 70 34 60 34 C50 34 42 38 35 48 Z" fill="${c}"/>`,
    cresta: `<path d="M52 36 L56 6 L62 20 L66 4 L70 22 L74 10 L72 38 Z" fill="${c}"/><path d="M38 46 C38 34 48 28 60 28 C72 28 82 34 82 46 C76 39 68 36 60 36 C52 36 44 39 38 46 Z" fill="${c}" opacity=".5"/>`,
    afro: `<path d="M32 50 C30 34 44 26 60 26 C76 26 90 34 88 50 C82 40 72 36 60 36 C48 36 38 40 32 50 Z" fill="${c}"/>`,
  };
  return (capa === 'atras' ? A : D)[estilo] || '';
}

function ojos(t) {
  if (t === 'felices') return '<path d="M44 58 Q49 52 54 58" stroke="#1c1917" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M66 58 Q71 52 76 58" stroke="#1c1917" stroke-width="3" fill="none" stroke-linecap="round"/>';
  if (t === 'serios') return '<rect x="44" y="56" width="10" height="4" rx="2" fill="#1c1917"/><rect x="66" y="56" width="10" height="4" rx="2" fill="#1c1917"/><path d="M42 49 L55 51 M78 49 L65 51" stroke="#1c1917" stroke-width="3" stroke-linecap="round"/>';
  return '<circle cx="49" cy="57" r="4.5" fill="#1c1917"/><circle cx="71" cy="57" r="4.5" fill="#1c1917"/><circle cx="50.5" cy="55.5" r="1.4" fill="#fff"/><circle cx="72.5" cy="55.5" r="1.4" fill="#fff"/>';
}
function boca(t) {
  if (t === 'abierta') return '<path d="M50 70 Q60 82 70 70 Z" fill="#7f1d1d"/><path d="M53 71 Q60 74 67 71" stroke="#fff" stroke-width="2" fill="none"/>';
  if (t === 'neutra') return '<path d="M53 72 L67 72" stroke="#1c1917" stroke-width="3" stroke-linecap="round"/>';
  return '<path d="M50 69 Q60 78 70 69" stroke="#1c1917" stroke-width="3" fill="none" stroke-linecap="round"/>';
}
function ropa(t, c) {
  const base = `<path d="M22 120 C22 98 38 88 60 88 C82 88 98 98 98 120 Z" fill="${c}"/>`;
  if (t === 'sudadera') return base + `<path d="M46 90 C50 100 70 100 74 90" stroke="rgba(0,0,0,.25)" stroke-width="4" fill="none"/><path d="M54 98 L54 112 M66 98 L66 112" stroke="rgba(255,255,255,.6)" stroke-width="2"/>`;
  if (t === 'tirantes') return `<path d="M30 120 C30 102 40 92 46 90 L74 90 C80 92 90 102 90 120 Z" fill="${c}"/>`;
  if (t === 'camisa') return base + `<path d="M50 88 L60 102 L70 88" fill="#f4f4f5"/><path d="M60 102 L60 120" stroke="rgba(0,0,0,.25)" stroke-width="2"/><circle cx="60" cy="108" r="1.6" fill="rgba(0,0,0,.4)"/><circle cx="60" cy="115" r="1.6" fill="rgba(0,0,0,.4)"/>`;
  if (t === 'chupa') return `<path d="M22 120 C22 98 38 88 60 88 C82 88 98 98 98 120 Z" fill="#18181b"/><path d="M50 89 L60 120 L70 89 Z" fill="${c}"/><path d="M50 89 L42 104 L52 102 Z M70 89 L78 104 L68 102 Z" fill="#3f3f46"/>`;
  if (t === 'estrella') return `<path d="M22 120 C22 98 38 88 60 88 C82 88 98 98 98 120 Z" fill="#facc15"/><path d="M60 96 L63 104 L72 104 L65 109 L68 117 L60 112 L52 117 L55 109 L48 104 L57 104 Z" fill="#fff"/><path d="M30 104 L36 102 M88 104 L84 102 M34 112 L40 110" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
  return base;
}
function extra(t, pc) {
  switch (t) {
    case 'gafas': return '<circle cx="49" cy="57" r="8" fill="none" stroke="#1c1917" stroke-width="2.5"/><circle cx="71" cy="57" r="8" fill="none" stroke="#1c1917" stroke-width="2.5"/><path d="M57 57 L63 57" stroke="#1c1917" stroke-width="2.5"/>';
    case 'gafas_sol': return '<path d="M38 52 L58 52 L56 62 Q48 66 41 61 Z M62 52 L82 52 L79 61 Q72 66 64 62 Z" fill="#0f172a"/><path d="M58 54 L62 54" stroke="#0f172a" stroke-width="3"/><path d="M42 54 L48 54" stroke="rgba(255,255,255,.4)" stroke-width="2"/>';
    case 'gorra': return `<path d="M33 44 C33 26 46 18 60 18 C74 18 87 26 87 44 Z" fill="#ef4444"/><path d="M60 44 L100 44 C100 48 92 50 84 50 L60 48 Z" fill="#b91c1c"/><circle cx="60" cy="20" r="3" fill="#b91c1c"/>`;
    case 'cinta': return '<path d="M35 42 C46 36 74 36 85 42 L85 49 C74 43 46 43 35 49 Z" fill="#ef4444"/><path d="M85 44 L96 40 L94 50 Z" fill="#ef4444"/>';
    case 'auriculares': return '<path d="M32 58 C30 30 44 18 60 18 C76 18 90 30 88 58" stroke="#18181b" stroke-width="5" fill="none"/><rect x="26" y="52" width="10" height="18" rx="4" fill="#ec4899"/><rect x="84" y="52" width="10" height="18" rx="4" fill="#ec4899"/>';
    case 'pendiente': return '<circle cx="33" cy="70" r="3.2" fill="#facc15"/>';
    case 'corona': return '<path d="M40 30 L44 12 L52 24 L60 8 L68 24 L76 12 L80 30 Z" fill="#facc15" stroke="#b45309" stroke-width="2"/><circle cx="60" cy="20" r="3" fill="#ef4444"/>';
    default: return '';
  }
}

function robotG() {
  return `<rect x="30" y="26" width="60" height="54" rx="12" fill="#94a3b8"/><rect x="36" y="34" width="48" height="30" rx="8" fill="#0f172a"/>
  <rect x="42" y="42" width="12" height="8" rx="3" fill="#22d3ee"/><rect x="66" y="42" width="12" height="8" rx="3" fill="#22d3ee"/>
  <path d="M46 70 L74 70" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/><path d="M60 26 L60 14" stroke="#94a3b8" stroke-width="4"/><circle cx="60" cy="12" r="5" fill="#ef4444"/>
  <path d="M22 120 C22 100 38 88 60 88 C82 88 98 100 98 120 Z" fill="#64748b"/><rect x="52" y="78" width="16" height="12" fill="#64748b"/>
  <text x="60" y="110" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a" font-family="ui-rounded,system-ui">KLIK</text>`;
}

// ---------- Avatares en cómic (imágenes hechas con Gemini) ----------
// El jugador elige chica o chico y uno de sus looks. Si un avatar antiguo no tiene «look», se dibuja en SVG como antes.
export const LOOKS = [
  { id: 'chica-1', genero: 'chica', nombre: 'Rapada', fondo: '#c026d3' },
  { id: 'chica-2', genero: 'chica', nombre: 'Trenzas', fondo: '#06b6d4' },
  { id: 'chica-3', genero: 'chica', nombre: 'Rizos', fondo: '#eab308' },
  { id: 'chico-1', genero: 'chico', nombre: 'Cresta', fondo: '#f97316' },
  { id: 'chico-2', genero: 'chico', nombre: 'Melena', fondo: '#22c55e' },
  { id: 'chico-3', genero: 'chico', nombre: 'Flat top', fondo: '#7c3aed' },
];
export const imgAvatar = a => a?.look ? `img/avatar/${a.look}.webp` : null;
// El mismo personaje de cuerpo entero, con fondo transparente (camerino, escenario y escenas)
export const cuerpoAvatar = a => a?.look ? `img/cuerpo/${a.look}.webp` : null;

let nClip = 0;
// Foto recortada en círculo (las imágenes son 2:3; se ve la cabeza y los hombros)
export function fotoG(src, { cx = 60, cy = 60, r = 60, fondo = '#1e1b4b', borde = 0 } = {}) {
  const id = 'fc' + (++nClip), w = r * 2, hgt = w * 1.5;
  return `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>
  ${borde ? `<circle cx="${cx}" cy="${cy}" r="${r + borde}" fill="#07051a"/>` : ''}
  <g clip-path="url(#${id})"><rect x="${cx - r}" y="${cy - r}" width="${w}" height="${w}" fill="${fondo}"/>
  <image href="${src}" x="${cx - r}" y="${cy - r - w * 0.04}" width="${w}" height="${hgt}" preserveAspectRatio="xMidYMin slice"/></g>`;
}
export const fotoSVG = (src, { size = 64, fondo, cls = '' } = {}) =>
  `<svg class="${cls}" viewBox="0 0 120 120" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${fotoG(src, { fondo })}</svg>`;

export function avatarG(a = AVATAR_INICIAL, { robot = false } = {}) {
  if (robot) return robotG();
  if (a?.look) return fotoG(imgAvatar(a), { cx: 60, cy: 52, r: 40, borde: 4 });
  const piel = PIEL[a.piel] ?? PIEL[1], pc = COLORES[a.peloColor] ?? COLORES[1], rc = ROPA_COLORES[a.ropaColor] ?? ROPA_COLORES[3];
  return [
    pelo(a.pelo, pc, 'atras'),
    ropa(a.ropa, rc),
    `<rect x="52" y="76" width="16" height="16" rx="4" fill="${piel}"/>`,
    `<ellipse cx="34" cy="60" rx="6" ry="8" fill="${piel}"/><ellipse cx="86" cy="60" rx="6" ry="8" fill="${piel}"/>`,
    `<ellipse cx="60" cy="56" rx="26" ry="28" fill="${piel}"/>`,
    `<ellipse cx="42" cy="66" rx="5" ry="3" fill="#f472b6" opacity=".28"/><ellipse cx="78" cy="66" rx="5" ry="3" fill="#f472b6" opacity=".28"/>`,
    a.barba ? `<path d="M36 62 C38 84 50 90 60 90 C70 90 82 84 84 62 C78 74 70 78 60 78 C50 78 42 74 36 62 Z" fill="${pc}"/>` : '',
    ojos(a.ojos), boca(a.boca),
    pelo(a.pelo, pc, 'delante'),
    extra(a.extra, pc),
  ].join('');
}

export function avatarSVG(a, { size = 64, fondo = null, robot = false, cls = '' } = {}) {
  if (a?.look && !robot) return fotoSVG(imgAvatar(a), { size, cls, fondo: LOOKS.find(l => l.id === a.look)?.fondo });
  const bg = fondo ? `<circle cx="60" cy="60" r="60" fill="${fondo}"/>` : '';
  const clip = fondo ? `<clipPath id="c${size}"><circle cx="60" cy="60" r="60"/></clipPath>` : '';
  return `<svg class="${cls}" viewBox="0 0 120 120" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${clip}${bg}<g ${fondo ? `clip-path="url(#c${size})"` : ''}>${avatarG(a, { robot })}</g></svg>`;
}

// Avatar de un personaje de relleno (npc) a partir de su nombre, siempre el mismo
export function avatarNpc(nombre = '') {
  let x = 0; for (const c of nombre) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  const pick = (arr, k) => arr[(x >>> k) % arr.length];
  return {
    piel: (x >>> 2) % PIEL.length, pelo: pick(['corto', 'largo', 'rapado', 'rizos', 'coleta', 'mono'], 4), peloColor: (x >>> 7) % 5,
    ojos: pick(['normal', 'felices', 'serios'], 9), boca: pick(['sonrisa', 'neutra'], 11), ropa: pick(['camiseta', 'camisa', 'sudadera'], 13),
    ropaColor: (x >>> 15) % ROPA_COLORES.length, extra: pick(['nada', 'gafas', 'nada', 'pendiente'], 18),
    barba: /Sr\.|Hombre/.test(nombre),
  };
}

// Batería vista de frente (para el escenario): bombo con el nombre de la banda
export function kitG(color = KITS.rojo, banda = '') {
  return `<g>
  <ellipse cx="60" cy="22" rx="22" ry="5" fill="#facc15" opacity=".9"/><path d="M60 22 L60 60" stroke="#a1a1aa" stroke-width="2"/>
  <ellipse cx="160" cy="16" rx="26" ry="6" fill="#facc15" opacity=".9"/><path d="M160 16 L160 60" stroke="#a1a1aa" stroke-width="2"/>
  <rect x="62" y="40" width="30" height="20" rx="4" fill="${color}"/><ellipse cx="77" cy="40" rx="15" ry="4" fill="#f4f4f5"/>
  <rect x="128" y="40" width="30" height="20" rx="4" fill="${color}"/><ellipse cx="143" cy="40" rx="15" ry="4" fill="#f4f4f5"/>
  <circle cx="110" cy="82" r="32" fill="${color}"/><circle cx="110" cy="82" r="25" fill="#f4f4f5"/>
  <text x="110" y="86" text-anchor="middle" font-size="${banda.length > 10 ? 7 : 9}" font-weight="900" fill="#18181b" font-family="ui-rounded,system-ui">${String(banda).replace(/[<&>]/g, '').slice(0, 16).toUpperCase()}</text>
  <rect x="164" y="64" width="28" height="30" rx="4" fill="${color}"/><ellipse cx="178" cy="64" rx="14" ry="4" fill="#f4f4f5"/>
  </g>`;
}
