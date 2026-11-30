// Utilidades de interfaz: creación de nodos, iconos, destello ambiental, avisos y modales.
import { cancion as buscarCancion } from './content/canciones.js';

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export const $ = (sel, root = document) => root.querySelector(sel);

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Iconos (trazos al estilo Lucide, sin dependencias externas)
const P = {
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  map: '<path d="M14.1 5.1 9 3 3 5.5v15.5l6-2.5 6 2.5 6-2.5V3z"/><path d="M9 3v15.5M15 5.5V21"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
  next: '<polygon points="5 4 15 12 5 20 5 4"/><path d="M19 5v14"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  video: '<path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  ear: '<path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  drum: '<ellipse cx="12" cy="9" rx="9" ry="4"/><path d="M3 9v6c0 2.2 4 4 9 4s9-1.8 9-4V9"/><path d="M6 12.5v4M18 12.5v4M12 13v6"/>',
  sticks: '<path d="M3 3l11 11M21 3 10 14"/><path d="M14 14l2 2M10 14l-2 2"/><circle cx="17" cy="17" r="1.5"/><circle cx="7" cy="17" r="1.5"/>',
  disc: '<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="11.5" rx="2.5" ry="1"/>',
  league: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
};
export function icon(name, cls = 'ico') {
  const span = document.createElement('span');
  span.style.display = 'inline-flex';
  span.innerHTML = `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
  return span.firstChild;
}

// Destello ambiental de pantalla completa: ataque instantáneo y caída lenta (como groove_trainer)
const GLOWS = {
  green: 'radial-gradient(circle, rgba(34,197,94,.4) 0%, rgba(4,47,26,.25) 50%, rgba(4,4,5,.1) 100%), rgba(34,197,94,.05)',
  red: 'radial-gradient(circle, rgba(239,68,68,.4) 0%, rgba(69,10,10,.25) 50%, rgba(4,4,5,.1) 100%), rgba(239,68,68,.05)',
  orange: 'radial-gradient(circle, rgba(249,115,22,.35) 0%, rgba(67,20,7,.25) 50%, rgba(4,4,5,.1) 100%), rgba(249,115,22,.05)',
  white: 'radial-gradient(circle, rgba(255,255,255,.12) 0%, rgba(4,4,5,0) 70%)',
};
export function flash(kind, decay = 5) {
  const g = document.getElementById('ambient-glow');
  if (!g) return;
  g.style.background = GLOWS[kind] || GLOWS.white;
  g.style.transition = 'opacity .03s cubic-bezier(.1,.9,.2,1)';
  g.style.opacity = '1';
  void g.offsetHeight;
  setTimeout(() => {
    g.style.transition = `opacity ${decay}s cubic-bezier(.16,1,.3,1)`;
    g.style.opacity = '0';
  }, 60);
}

let toastTimer;
export function toast(msg, ms = 2600) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), ms);
}

// Modal genérico; devuelve { el, close }
export function modal(content, { neutral = true, onClose } = {}) {
  const box = h('div', { class: 'box' + (neutral ? ' neutral' : '') }, content);
  const el = h('div', { class: 'modal' }, box);
  const close = () => { el.remove(); onClose && onClose(); };
  el.addEventListener('click', e => { if (e.target === el && neutral) close(); });
  document.body.append(el);
  return { el, box, close };
}

export function confirmDialog(text, okLabel = 'Sí') {
  return new Promise(res => {
    const m = modal([
      h('p', { style: { margin: 0, lineHeight: 1.5 } }, text),
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } },
        h('button', { class: 'btn ghost', onclick: () => { m.close(); res(false); } }, 'Cancelar'),
        h('button', { class: 'btn danger', onclick: () => { m.close(); res(true); } }, okLabel)),
    ], { onClose: () => res(false) });
  });
}

// Stepper "- valor +"
export function stepper(value, { min = 0, max = 99, step = 1, color = '', onChange, fmt = v => v } = {}) {
  let v = value;
  const span = h('span', { class: color }, fmt(v));
  const set = nv => { nv = Math.max(min, Math.min(max, nv)); if (nv === v) return; v = nv; span.textContent = fmt(v); onChange && onChange(v); };
  const el = h('div', { class: 'stepper' },
    h('button', { onclick: () => set(v - step), 'aria-label': 'menos' }, '−'), span,
    h('button', { onclick: () => set(v + step), 'aria-label': 'más' }, '+'));
  el.setValue = nv => { v = nv; span.textContent = fmt(v); };
  return el;
}

export function seg(options, value, onChange) {
  const el = h('div', { class: 'seg' });
  const render = () => {
    el.innerHTML = '';
    for (const o of options) {
      el.append(h('button', { class: o.value === value ? 'on' : '', onclick: () => { value = o.value; render(); onChange(o.value); } }, o.label));
    }
  };
  render();
  return el;
}

export function fmtFecha(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}
export function fmtFechaHora(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}
export function hace(iso) {
  if (!iso) return '—';
  const dias = Math.floor((startOfDay(new Date()) - startOfDay(new Date(iso))) / 864e5);
  if (dias <= 0) return 'hoy';
  if (dias === 1) return 'ayer';
  return `hace ${dias} d`;
}
export function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }

export const JUEGOS = {
  speed: { nombre: 'Speed', color: 'red', icono: 'gauge' },
  pulso: { nombre: 'Pulso perfecto', color: 'green', icono: 'target' },
  groove: { nombre: 'Groove', color: 'blue', icono: 'grid' },
  lectura: { nombre: 'Lectura rítmica', color: 'orange', icono: 'music' },
  reto: { nombre: 'Reto semanal', color: 'orange', icono: 'trophy' },
  teoria: { nombre: 'Teoría', color: 'yellow', icono: 'book' },
  oido: { nombre: 'Oído rítmico', color: 'purple', icono: 'ear' },
  eco: { nombre: 'Eco', color: 'cyan', icono: 'repeat' },
  rudimentos: { nombre: 'Rudimentos', color: 'purple', icono: 'sticks' },
  tempo: { nombre: 'Adivina el tempo', color: 'cyan', icono: 'clock' },
  coordinacion: { nombre: 'Coordinación', color: 'blue', icono: 'drum' },
  memoria: { nombre: 'Memoria', color: 'yellow', icono: 'star' },
  cascada: { nombre: 'Cascada', color: 'green', icono: 'zap' },
  bolo: { nombre: 'Bolo', color: 'purple', icono: 'zap' },
  clase: { nombre: 'Clase jugable', color: 'yellow', icono: 'book' },
};

// Una línea que resume un reto semanal (de Pulso o de bolo).
export function retoDetalle(r) {
  if (r.juego === 'bolo') {
    const t = buscarCancion(r.cancion)?.titulo || r.cancion, d = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' }[r.dificultad] || '';
    return ['🎸 Bolo con la banda', !r.titulo.includes(t) && t, !r.titulo.includes(d) && d, `${r.bpm} BPM`].filter(Boolean).join(' · ');
  }
  return `${r.bpm} BPM · ${FIGURAS[r.figura]?.nombre || r.figura} · ${r.compases} compases`;
}
// Adónde lleva el botón de un reto
export const retoHref = r => r.juego === 'bolo' ? `#/bolo/${r.cancion}` : '#/reto';

export const FIGURAS = {
  negras: { nombre: 'Negras', sub: 1 },
  corcheas: { nombre: 'Corcheas', sub: 2 },
  tresillos: { nombre: 'Tresillos', sub: 3 },
  semicorcheas: { nombre: 'Semicorcheas', sub: 4 },
};

// Gráfica de líneas SVG simple (valores en el tiempo)
export function lineChart(points, { height = 120, color = '#22c55e', yLabel = '', min, max, fmt = v => Math.round(v) } = {}) {
  const W = 320, H = height, pl = 28, pr = 8, pt = 10, pb = 18;
  if (!points.length) return h('div', { class: 'empty' }, 'Aún no hay datos');
  const ys = points.map(p => p.y);
  let lo = min ?? Math.min(...ys), hi = max ?? Math.max(...ys);
  if (hi - lo < 1e-6) { lo -= 5; hi += 5; }
  const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
  const xs = points.map((_, i) => points.length === 1 ? (pl + W - pr) / 2 : pl + i * (W - pl - pr) / (points.length - 1));
  const yOf = v => pt + (1 - (v - lo) / (hi - lo)) * (H - pt - pb);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${xs[i].toFixed(1)},${yOf(p.y).toFixed(1)}`).join(' ');
  const area = `${path} L${xs[xs.length - 1].toFixed(1)},${H - pb} L${xs[0].toFixed(1)},${H - pb} Z`;
  const id = 'g' + Math.random().toString(36).slice(2, 8);
  const ticks = [lo + pad, (lo + hi) / 2, hi - pad];
  const svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    ${ticks.map(t => `<line x1="${pl}" x2="${W - pr}" y1="${yOf(t)}" y2="${yOf(t)}" stroke="#27272a" stroke-width="1"/><text x="${pl - 4}" y="${yOf(t) + 3}" text-anchor="end">${fmt(t)}</text>`).join('')}
    <path d="${area}" fill="url(#${id})"/>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" style="filter:drop-shadow(0 0 4px ${color}88)"/>
    ${points.map((p, i) => `<circle cx="${xs[i]}" cy="${yOf(p.y)}" r="2.6" fill="${color}"/>`).join('')}
    ${points.length > 1 ? `<text x="${xs[0]}" y="${H - 4}" text-anchor="start">${esc(points[0].label || '')}</text><text x="${xs[xs.length - 1]}" y="${H - 4}" text-anchor="end">${esc(points[points.length - 1].label || '')}</text>` : ''}
    ${yLabel ? `<text x="${W - pr}" y="${pt}" text-anchor="end">${esc(yLabel)}</text>` : ''}
  </svg>`;
  const d = h('div'); d.innerHTML = svg; return d.firstChild;
}

// Barras de minutos por día (últimos n días)
export function barsChart(values, labels, { height = 90, color = '#f97316' } = {}) {
  const W = 320, H = height, pb = 14, pt = 6;
  const max = Math.max(1, ...values);
  const bw = W / values.length;
  const bars = values.map((v, i) => {
    const bh = (v / max) * (H - pb - pt);
    return `<rect x="${i * bw + bw * 0.18}" y="${H - pb - bh}" width="${bw * 0.64}" height="${Math.max(bh, v > 0 ? 2 : 1)}" rx="3" fill="${v > 0 ? color : '#27272a'}" ${v > 0 ? `style="filter:drop-shadow(0 0 4px ${color}66)"` : ''}/>
      <text x="${i * bw + bw / 2}" y="${H - 3}" text-anchor="middle">${esc(labels[i])}</text>`;
  }).join('');
  const d = h('div'); d.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}">${bars}</svg>`; return d.firstChild;
}

// Vídeo incrustado a partir de un enlace de YouTube, Vimeo o un archivo de vídeo
export function videoEmbed(url) {
  url = String(url || '').trim();
  if (!url) return null;
  let m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (m) return h('div', { class: 'video' }, h('iframe', { src: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&playsinline=1`, allow: 'encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, loading: 'lazy', title: 'Vídeo' }));
  m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return h('div', { class: 'video' }, h('iframe', { src: `https://player.vimeo.com/video/${m[1]}`, allow: 'fullscreen; picture-in-picture', allowfullscreen: true, loading: 'lazy', title: 'Vídeo' }));
  if (/^https?:\/\/.+\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) return h('div', { class: 'video' }, h('video', { src: url, controls: true, playsinline: true, preload: 'metadata' }));
  if (/^https?:\/\//i.test(url)) return h('a', { class: 'btn ghost block', href: url, target: '_blank', rel: 'noopener' }, icon('video'), 'Ver vídeo');
  return null;
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
