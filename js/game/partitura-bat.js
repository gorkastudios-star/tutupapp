// PARTITURA QUE AVANZA: el pentagrama de batería de verdad, línea a línea, con un cursor que pasa por encima
// mientras suena la banda. Ves la línea que tocas y la siguiente debajo (para leer por delante, como en clase).
// Cada nota se pinta verde, amarilla, naranja o roja según cómo la toques.
//
// Notación estándar de batería (5 líneas, clave de percusión):
//   crash: x en una línea adicional encima · charles: x encima de la 5ª línea · tom: 4º espacio
//   caja: 3er espacio · bombo: 1er espacio, con la plica hacia abajo (los pies van abajo, las manos arriba).
// El espacio es proporcional al tiempo (cada semicorchea mide lo mismo), así el cursor va siempre a la misma velocidad.
import { beatEvents } from '../audio/notation.js';

const S = 10;                       // distancia entre líneas
const Y = { cr: -10, hh: -5, tom: 5, sd: 15, x: 15, bd: 35 };
const EQUIS = new Set(['cr', 'hh']);
const NOMBRE = { cr: 'crash', hh: 'charles', tom: 'tom', sd: 'caja', x: 'golpe', bd: 'bombo' };
const ARRIBA = -30, ABAJO = 66;     // altura de las barras de las plicas (manos arriba, pies abajo)
const WC = 200, L0 = 44, R0 = 8;    // ancho de compás, margen izquierdo (clave + nombres) y derecho
const VY = -48, VH = 130;           // caja visible del SVG

export function crearPartitura(cont, { notas, compases, porLinea = 2, nombres = true, oro = new Set() }) {
  const lineas = Math.ceil(compases / porLinea);
  const W = L0 + porLinea * WC + R0;
  // Las notas de cada compás, con su semicorchea (0–15) y su índice en `notas`
  const porCompas = Array.from({ length: compases }, () => []);
  notas.forEach((n, i) => {
    const c = Math.floor(n.beat / 4 + 1e-6);
    if (c < compases) porCompas[c].push({ ...n, i, slot: Math.round((n.beat - c * 4) * 4) });
  });
  const vocesUsadas = [...new Set(notas.map(n => n.voz))];

  const hoja = document.createElement('div');
  hoja.className = 'pt-hoja';
  const els = [];
  for (let l = 0; l < lineas; l++) {
    const w = document.createElement('div');
    w.className = 'pt-linea';
    w.innerHTML = svgLinea(l);
    const cur = document.createElement('i'); cur.className = 'pt-cursor';
    w.append(cur);
    els.push(w);
  }
  hoja.append(...els);
  cont.append(hoja);
  // Las cabezas de nota de cada índice, para colorearlas
  const cabezas = new Map();
  hoja.querySelectorAll('[data-n]').forEach(e => { const k = +e.dataset.n; if (!cabezas.has(k)) cabezas.set(k, []); cabezas.get(k).push(e); });

  function svgLinea(l) {
    const c0 = l * porLinea, cN = Math.min(compases, c0 + porLinea);
    const ancho = L0 + (cN - c0) * WC + R0;
    let s = `<svg class="pt-svg" viewBox="0 ${VY} ${W} ${VH}" preserveAspectRatio="xMinYMid meet">`;
    // Zonas de oro (¡A TOPE!) detrás
    for (let c = c0; c < cN; c++) if (oro.has(c)) s += `<rect class="pt-oro" x="${L0 + (c - c0) * WC + 2}" y="-40" width="${WC - 4}" height="${ABAJO + 36}" rx="8"/>`;
    for (let k = 0; k < 5; k++) s += `<line class="pt-l" x1="4" x2="${ancho - R0}" y1="${k * S}" y2="${k * S}"/>`;
    // Clave de percusión (dos barras gordas)
    s += `<rect class="pt-ink" x="8" y="${S}" width="3.4" height="${2 * S}"/><rect class="pt-ink" x="15" y="${S}" width="3.4" height="${2 * S}"/>`;
    // Nombres de las piezas al principio de la línea (para quien empieza)
    if (nombres) for (const v of vocesUsadas) s += `<text class="pt-nom" x="${L0 - 3}" y="${Y[v] + 3}" text-anchor="end">${NOMBRE[v]}</text>`;
    for (let c = c0; c < cN; c++) {
      const x0 = L0 + (c - c0) * WC;
      s += `<text class="pt-num" x="${x0 + 3}" y="-36">${c + 1}</text>`;
      s += `<line class="pt-l bar" x1="${x0 + WC}" x2="${x0 + WC}" y1="0" y2="${4 * S}"/>`;
      s += compas(porCompas[c], x0);
    }
    if (cN === compases) s += `<line class="pt-l" x1="${ancho - R0 - 5}" x2="${ancho - R0 - 5}" y1="0" y2="${4 * S}" style="stroke-width:1.2"/><rect class="pt-ink" x="${ancho - R0 - 3}" y="0" width="3.4" height="${4 * S}"/>`;
    return s + '</svg>';
  }

  function xDe(x0, slot) { return x0 + 14 + slot * (WC - 24) / 16; }

  // Un compás: dos voces (manos arriba, pies abajo), cada pulso con sus figuras, barras y silencios
  function compas(ns, x0) {
    let s = '';
    for (const voz of ['arriba', 'abajo']) {
      const mias = ns.filter(n => (n.voz === 'bd') === (voz === 'abajo'));
      if (!mias.length && voz === 'abajo') continue; // en Fácil-micro, sin bombo: no ensuciamos
      for (let b = 0; b < 4; b++) {
        const enPulso = mias.filter(n => Math.floor(n.slot / 4) === b);
        let mask = 0;
        enPulso.forEach(n => { mask |= 8 >> (n.slot % 4); });
        const evs = beatEvents(mask);
        const up = voz === 'arriba';
        const yBarra = up ? ARRIBA : ABAJO;
        const notasEv = [];
        for (const e of evs) {
          const slot = b * 4 + e.o, x = xDe(x0, slot);
          if (e.type === 'rest') { if (up) s += silencio(x, e, up); continue; } // los silencios del bombo ensucian: fuera, como en las partituras de batería
          const acorde = enPulso.filter(n => n.slot === slot);
          for (const n of acorde) s += cabeza(n, x);
          // Plica: de la cabeza más lejana a la barra
          const ys = acorde.map(n => Y[n.voz]);
          const yIni = up ? Math.max(...ys) : Math.min(...ys);
          const xs = up ? x + 5 : x - 5;
          s += `<line class="pt-ink st" x1="${xs}" x2="${xs}" y1="${yIni + (up ? -2 : 2)}" y2="${e.d === 4 ? yIni + (up ? -32 : 30) : yBarra}"/>`;
          if (e.dot) s += `<circle class="pt-ink" cx="${x + 9}" cy="${(up ? Math.min(...ys) : yIni) - 3}" r="1.7"/>`;
          notasEv.push({ ...e, xs });
        }
        s += barras(notasEv, yBarra, up);
      }
    }
    return s;
  }

  function cabeza(n, x) {
    const y = Y[n.voz] ?? 15;
    let s = '';
    if (n.voz === 'cr') s += `<line class="pt-l" x1="${x - 8}" x2="${x + 8}" y1="${-S}" y2="${-S}"/>`; // línea adicional
    if (EQUIS.has(n.voz)) {
      s += `<g class="pt-n" data-n="${n.i}"><path d="M${x - 4.5},${y - 4} L${x + 4.5},${y + 4} M${x - 4.5},${y + 4} L${x + 4.5},${y - 4}"/>${n.voz === 'cr' ? `<circle cx="${x}" cy="${y}" r="6.5" fill="none"/>` : ''}</g>`;
    } else {
      s += `<ellipse class="pt-n lleno" data-n="${n.i}" cx="${x}" cy="${y}" rx="5.6" ry="4.1" transform="rotate(-20 ${x} ${y})"/>`;
    }
    return s;
  }

  // Barras de corcheas y semicorcheas (o corchete si la nota va sola en su pulso)
  function barras(ns, yB, up) {
    let s = '';
    const g = up ? 1 : -1, h = 4.2;
    const conBarra = ns.filter(n => n.d < 4);
    if (conBarra.length >= 2) {
      const a = conBarra[0].xs, z = conBarra[conBarra.length - 1].xs;
      s += `<rect class="pt-ink" x="${a - 0.8}" y="${up ? yB : yB - h}" width="${z - a + 1.6}" height="${h}"/>`;
      conBarra.forEach((n, i) => {
        if (n.d !== 1) return;
        const sig = conBarra[i + 1], ant = conBarra[i - 1];
        const y2 = up ? yB + 7 * g : yB - h - 7;
        if (sig && sig.d === 1 && sig.o === n.o + 1) s += `<rect class="pt-ink" x="${n.xs - 0.8}" y="${y2}" width="${sig.xs - n.xs + 1.6}" height="${h}"/>`;
        else if (!(ant && ant.d === 1 && ant.o === n.o - 1)) {
          const izq = i === conBarra.length - 1;
          s += `<rect class="pt-ink" x="${izq ? n.xs - 8 : n.xs - 0.8}" y="${y2}" width="8.8" height="${h}"/>`;
        }
      });
    } else if (conBarra.length === 1) {
      const n = conBarra[0], fl = n.d === 1 ? 2 : 1;
      for (let f = 0; f < fl; f++) {
        const y = yB + f * 7 * g;
        s += up ? `<path class="pt-ink fl" d="M${n.xs},${y} q7,5 6,15"/>` : `<path class="pt-ink fl" d="M${n.xs},${y} q7,-5 6,-15"/>`;
      }
    }
    return s;
  }

  function silencio(x, e, up) {
    const y = up ? 12 : 42;
    if (e.d === 4) return `<path class="pt-ink fl sil" d="M${x - 2},${y - 10} l5,6 l-4,5 l5,6 q-7,-3 -4,5"/>`;
    let s = `<g class="sil"><path class="pt-ink fl" d="M${x + 3},${y - 3} L${x - 1},${y + 9}"/><circle class="pt-ink" cx="${x - 1}" cy="${y - 3}" r="2"/>`;
    if (e.d === 1) s += `<circle class="pt-ink" cx="${x - 2}" cy="${y + 2}" r="2"/>`;
    return s + '</g>';
  }

  let actual = -1;
  return {
    lineas, porLinea,
    // beat: pulso de la canción (puede ser negativo en la cuenta). Coloca el cursor y pasa de línea
    dibujar(beat) {
      const c = Math.max(0, Math.floor(beat / 4));
      const l = Math.min(lineas - 1, Math.floor(c / porLinea));
      if (l !== actual) {
        actual = l;
        els.forEach((e, k) => { e.classList.toggle('ahora', k === l); e.classList.toggle('luego', k === l + 1); e.classList.toggle('fuera', k < l || k > l + 1); });
      }
      const dentro = Math.max(0, beat) - l * porLinea * 4; // pulsos desde el principio de la línea
      // Misma cuenta que las notas: así el cursor pasa por cada nota justo cuando suena
      const x16 = beat < 0 ? L0 + 4 : L0 + Math.floor(dentro / 4) * WC + 14 + ((dentro % 4) * 4) * (WC - 24) / 16;
      const cur = els[l].lastChild;
      cur.style.left = (x16 / W * 100) + '%';
    },
    marcar(i, k) { (cabezas.get(i) || []).forEach(e => { e.classList.remove('p', 'b', 'r', 'f'); e.classList.add(k); }); },
    quitar() { hoja.remove(); },
  };
}
