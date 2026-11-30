// PENTAGRAMA DE BATERÍA: cinco líneas, clave de percusión y cada pieza en su sitio (como en las partituras de verdad).
// Dibuja un patrón de la escena ({ sd: 'x.x.', bd: 'x...' }, un carácter por pulso o por corchea si sub = 2) en SVG.
// Las manos (caja, charles, toms) llevan la plica hacia arriba; los pies (bombo), hacia abajo.

// Dónde va cada pieza (0 = primera línea de abajo; cada 0.5 es un espacio). Notación estándar de batería.
export const SITIO = {
  bd: { y: 0.5, nombre: 'Bombo', x: false, pie: true },   // primer espacio
  ft: { y: 1.5, nombre: 'Tom base', x: false },           // segundo espacio
  sd: { y: 2.5, nombre: 'Caja', x: false },               // tercer espacio
  t2: { y: 3, nombre: 'Tom', x: false },                  // cuarta línea
  t1: { y: 3.5, nombre: 'Tom agudo', x: false },          // cuarto espacio
  hh: { y: 4.5, nombre: 'Charles', x: true },             // encima de la quinta línea
  rd: { y: 4, nombre: 'Ride', x: true },                  // quinta línea
  cr: { y: 5, nombre: 'Crash', x: true },                 // por encima
};

// patron: { pieza: 'x.x.' }: 'x' golpe, 'o' charles abierto, 'g' nota fantasma; un carácter por subdivisión.
// sub: 1 (negras), 2 (corcheas), 3 (tresillos) o 4 (semicorcheas). pulsos: pulsos por compás (4 por defecto). compasTxt: '6/8', '12/8'…
// swing: escribe «Swing» encima. grades: por evento (en orden de tiempo), 'p'|'b'|'r'|'f'. etiquetas: nombre de cada pieza. ahora: evento que suena.
const CONTAR = { 1: [], 2: ['y'], 3: ['tri', 'pli'], 4: ['ka', 'di', 'mi'] };
// golpes: [{ pos, k, extra }] los golpes que has dado, con su posición real (en subdivisiones, con decimales): se dibujan
// transparentes donde caen, para ver si te adelantas o te atrasas; los que no estaban escritos (extra), en gris.
export function pentagrama(patron, { sub = 1, grades = [], etiquetas = false, ahora = -1, compases = 1, pulsos = 4, compasTxt = '', swing = false, grupos = null, golpes = [] } = {}) {
  const E = 9;                                  // separación entre líneas
  const [arriba, abajo] = (compasTxt || `${pulsos}/4`).split('/');
  const F = 30 + 8 * Math.max(arriba.length, abajo.length);   // hueco del compás
  const L = etiquetas ? 78 : 30, R = 10, TOP = 58;
  const porCompas = pulsos * sub, total = porCompas * compases;
  // En x/8 con un carácter por corchea (7/8, 5/8): corcheas con barra por grupos (7/8 = 2+2+3), no negras
  const ochos = abajo === '8' && sub === 1;
  const G = grupos || (pulsos === 7 ? [2, 2, 3] : pulsos === 5 ? [3, 2] : Array(Math.ceil(pulsos / 2)).fill(2));
  const bloque = i => { if (!ochos) return Math.floor(i / sub); let r = i % porCompas, g = 0; for (const n of G) { if (r < n) break; r -= n; g++; } return Math.floor(i / porCompas) * 100 + g; };
  const ancho = Math.max(320, porCompas * 21);
  const W = L + F + R + ancho * compases, H = TOP + E * 4 + 40;
  const yDe = pos => TOP + E * 4 - pos * E;     // posición de pentagrama → px
  const piezas = Object.keys(patron).filter(k => SITIO[k]);
  const paso = (ancho - 16) / porCompas;
  const xDe = i => L + F + Math.floor(i / porCompas) * ancho + 12 + (i % porCompas) * paso + 6;
  let s = `<svg class="penta" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  for (let i = 0; i < 5; i++) s += `<line class="pl" x1="${L - 8}" x2="${W - 4}" y1="${yDe(i)}" y2="${yDe(i)}"/>`;
  s += `<rect class="pn" x="${L - 7}" y="${yDe(3)}" width="3" height="${E * 2}"/><rect class="pn" x="${L - 2}" y="${yDe(3)}" width="3" height="${E * 2}"/>`;
  // El compás: el número de arriba ocupa los dos espacios de arriba y el de abajo, los dos de abajo
  const num = (t, y) => `<text class="pt" x="${L + F / 2 - 2}" y="${y}" text-anchor="middle" textLength="${E * 1.3 * t.length}" lengthAdjust="spacingAndGlyphs">${t}</text>`;
  s += num(arriba, yDe(2)) + num(abajo, yDe(0));
  if (swing) s += `<text class="pc" x="${L}" y="${TOP - 26}">Swing</text>`;
  for (let m = 1; m < compases; m++) s += `<line class="pl" x1="${L + F + m * ancho}" x2="${L + F + m * ancho}" y1="${yDe(4)}" y2="${yDe(0)}"/>`;
  s += `<line class="pl" x1="${W - 5}" x2="${W - 5}" y1="${yDe(4)}" y2="${yDe(0)}" style="stroke-width:2.5"/>`;
  if (etiquetas) for (const k of piezas) s += `<text class="pe" x="${L - 14}" y="${yDe(SITIO[k].y) + 3}" text-anchor="end">${SITIO[k].nombre}</text>`;
  // Cómo se cuenta: el número en el pulso y «y», «tri-pli» o «ka-di-mi» entre medias
  for (let i = 0; i < total; i++) {
    const r = i % sub, enPulso = r === 0;
    s += `<text class="pc${enPulso ? '' : ' py'}" x="${xDe(i)}" y="${H - 6}" text-anchor="middle">${enPulso ? (Math.floor(i / sub) % pulsos) + 1 : CONTAR[sub][r - 1] || ''}</text>`;
  }
  // Eventos en orden de tiempo (para colorear con las notas)
  const eventos = [];
  for (let i = 0; i < total; i++) for (const k of piezas) {
    const linea = patron[k], c = linea[i % linea.length] || '.';
    if (c === 'x' || c === 'o' || c === 'g') eventos.push({ i, k, c });
  }
  eventos.sort((a, b) => a.i - b.i);
  // Silencios: en cada pulso sin nota de esa voz (manos con plica arriba, pies con plica abajo), un silencio de negra;
  // en corcheas, si solo suena la de contratiempo, un silencio de corchea en la primera mitad.
  const voces = [];
  if (piezas.some(k => !SITIO[k].pie)) voces.push({ pie: false });
  if (piezas.some(k => SITIO[k].pie)) voces.push({ pie: true });
  const negra = (x, y, cls) => `<path class="pn ps${cls}" d="M${x - 2.5},${y - 7.5} L${x + 2.5},${y - 2.5} L${x - 1.5},${y + 1} L${x + 2.5},${y + 5} C${x - 1},${y + 3.5} ${x - 3.5},${y + 6} ${x - 1},${y + 8.5}" fill="none" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const corchea = (x, y, cls) => `<path class="pn ps${cls}" d="M${x - 3},${y - 4} a2.6,2.6 0 1,0 2.6,2.6 l4,-4 l-4,10" fill="none" stroke-width="1.8"/><circle class="pn ps${cls}" cx="${x - 3}" cy="${y - 4}" r="2.4"/>`;
  const vozDe = e => !!SITIO[e.k].pie;
  for (const v of voces) {
    const y = yDe(voces.length === 2 ? (v.pie ? 0.6 : 3.4) : 2);
    for (let b = 0; b < total / sub; b++) {
      const suena = j => eventos.some(e => e.i === j && vozDe(e) === v.pie);
      const i0 = b * sub, cls = v.pie ? ' pie' : '';
      const algo = Array.from({ length: sub }, (_, r) => suena(i0 + r));
      if (!algo.some(Boolean)) s += (ochos ? corchea : negra)(xDe(i0), y, cls);
      else if (sub === 2 && !algo[0]) s += corchea(xDe(i0), y, cls);
    }
  }
  eventos.forEach((e, n) => {
    const S = SITIO[e.k], x = xDe(e.i), y = yDe(S.y);
    const g = grades[n] ? ' ' + grades[n] : '', act = n === ahora ? ' ahora' : '';
    const plica = S.pie ? 1 : -1;                // pies: plica abajo
    if (S.x) s += `<path class="pn${g}${act}" d="M${x - 4},${y - 4} l8,8 M${x + 4},${y - 4} l-8,8" stroke-width="2"/>`;
    else s += `<ellipse class="pn${g}${act}" cx="${x}" cy="${y}" rx="5.2" ry="3.8" transform="rotate(-20 ${x} ${y})"/>`;
    if (e.c === 'o') s += `<circle class="pl" cx="${x}" cy="${y - 13}" r="3.2" fill="none" style="stroke-width:1.4"/>`;   // charles abierto
    if (e.c === 'g') s += `<text class="pc" x="${x - 10}" y="${y + 4}">(</text><text class="pc" x="${x + 6}" y="${y + 4}">)</text>`; // fantasma
    const x0 = x + (S.pie ? -4.8 : 4.8), y1 = y + plica * (E * 3.2);
    s += `<line class="pn${g}${act}" x1="${x0}" x2="${x0}" y1="${y}" y2="${y1}" stroke-width="1.5"/>`;
    if (sub === 1 && !ochos) return;
    // Barras: con la siguiente nota de la misma pieza dentro del mismo pulso (o grupo, en x/8; dos barras si son semicorcheas seguidas); si va sola, corchete
    const pulso = Math.floor(e.i / sub), b = bloque(e.i);
    const sig = eventos.find(z => z.k === e.k && z.i > e.i && bloque(z.i) === b);
    const ant = eventos.find(z => z.k === e.k && z.i < e.i && bloque(z.i) === b);
    const yb = y1 - (S.pie ? 4 : 0);
    if (sig) {
      s += `<rect class="pn${g}" x="${x0 - 0.8}" y="${yb}" width="${xDe(sig.i) - x + 1.6}" height="4"/>`;
      if (sub === 4 && sig.i === e.i + 1) s += `<rect class="pn${g}" x="${x0 - 0.8}" y="${yb - plica * 7}" width="${xDe(sig.i) - x + 1.6}" height="4"/>`;
      if (sub === 3 && abajo !== '8' && !ant) s += `<text class="pc" x="${(x + xDe(pulso * sub + 2)) / 2 + 4}" y="${S.pie ? y1 + 16 : y1 - 6}" text-anchor="middle">3</text>`;
    } else if (!ant && (ochos || e.i % sub !== 0)) {
      s += `<path class="pn${g}" d="M${x0},${y1} q${plica * -1},${plica * -6} ${7},${plica * -12}" fill="none" stroke-width="2"/>`;
      if (sub === 4) s += `<path class="pn${g}" d="M${x0},${y1 - plica * 7} q${plica * -1},${plica * -6} ${7},${plica * -12}" fill="none" stroke-width="2"/>`;
    }
  });
  // Tus golpes de verdad, encima: medio transparentes, en la posición exacta en que han caído
  for (const g of golpes) {
    const S = SITIO[g.k]; if (!S) continue;
    const x = xDe(Math.max(0, Math.min(total - 0.01, g.pos))), y = yDe(S.y), cls = 'pg' + (g.extra ? ' pgx' : '');
    if (S.x) s += `<path class="${cls}" d="M${x - 4},${y - 4} l8,8 M${x + 4},${y - 4} l-8,8" stroke-width="2.4"/>`;
    else s += `<ellipse class="${cls}" cx="${x}" cy="${y}" rx="5.6" ry="4.2" transform="rotate(-20 ${x} ${y})"/>`;
  }
  s += '</svg>';
  return s;
}
