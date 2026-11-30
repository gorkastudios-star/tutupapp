// CANCIONES DE LOS BOLOS: el juego tipo «autopista de notas». Son todas originales (de los grupos de Ritmópolis).
// Una canción es una lista de partes y cada parte un patrón de 16 semicorcheas por pieza ('x' = golpe).
// Del mismo patrón salen las tres dificultades (ver `partitura`), así que añadir una canción es solo escribirla aquí.
//
// Piezas: bd bombo · sd caja · hh charles · cr crash · tom tom. Las partes con `oro: true` son de «¡A TOPE!»:
// si aciertas todas sus notas, cargas la energía.
// Las canciones compuestas de verdad (con su bajo y su guitarra compás a compás) van en canciones/: la banda las
// toca tal cual, y herramientas/canciones/midi.mjs escribe su archivo MIDI.
import { NI_LA_MIRAS } from './canciones/ni-la-miras.js';
import { LA_LENTA } from './canciones/la-lenta.js';
import { LA_FURGONETA } from './canciones/la-furgoneta.js';
import { PIZZA_DE_AYER } from './canciones/pizza-de-ayer.js';

const P = (o) => ({ hh: '', sd: '', bd: '', cr: '', tom: '', ...o });
// Patrones que se repiten en muchas canciones
const ROCK = P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.......x.......' });
const ROCK_CR = P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.......x.......' });
const ROCK2 = P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.......x.x.....' });
const RED_SD = P({ hh: 'x.x.x.x.........', sd: '....x...x.x.x.x.', bd: 'x...............' });
const RED_TOM = P({ sd: 'x.x.x.x.........', tom: '........x.x.x.x.', bd: 'x...............' });
const FINAL = P({ cr: 'x...............', bd: 'x...............' });

export const CANCIONES = [
  NI_LA_MIRAS,
  LA_LENTA,
  LA_FURGONETA,
  PIZZA_DE_AYER,
  {
    id: 'garaje-en-llamas', titulo: 'Garaje en llamas', grupo: 'Los Tutupa', bpm: 80, estilo: 'rock', sala: 'garaje', color: '#a78bfa',
    nivel: 1, frase: 'La primera de la banda. Bombo, caja y a correr.',
    partes: [
      ['intro', P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', bd: 'x.......x.......' })],
      ['a', ROCK], ['a', ROCK], ['a', ROCK], ['r', RED_SD],
      ['b', ROCK_CR], ['b', ROCK], ['b', ROCK_CR, { oro: true }], ['b', ROCK, { oro: true }],
      ['a', ROCK], ['a', ROCK], ['a', ROCK], ['r', RED_SD],
      ['b', ROCK_CR], ['b', ROCK], ['b', ROCK_CR], ['r', RED_SD],
      ['fin', FINAL],
    ],
  },
  {
    id: 'bravas-a-tope', titulo: 'Bravas a tope', grupo: 'Los Tutupa y Mikel', bpm: 92, estilo: 'punk', sala: 'txoko', color: '#f97316',
    nivel: 1, frase: 'Punk de bar: corcheas sin acelerarte.',
    partes: [
      ['intro', P({ hh: 'x.x.x.x.x.x.x.x.' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['r', RED_SD],
      ['b', P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '..x...x...x...x.', bd: 'x...x...x...x...' }), { oro: true }],
      ['b', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '..x...x...x...x.', bd: 'x...x...x...x...' }), { oro: true }],
      ['b', P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '..x...x...x...x.', bd: 'x...x...x...x...' })],
      ['r', RED_TOM],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['b', P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '..x...x...x...x.', bd: 'x...x...x...x...' })],
      ['b', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '..x...x...x...x.', bd: 'x...x...x...x...' })],
      ['r', RED_SD], ['fin', FINAL],
    ],
  },
  {
    id: 'txosna-disco', titulo: 'Txosna disco', grupo: 'DJ Amona Juli', bpm: 104, estilo: 'disco', sala: 'fiestas', color: '#22c55e',
    nivel: 2, frase: 'Bombo en todos los pulsos y charles al aire.',
    partes: [
      ['intro', P({ bd: 'x...x...x...x...' })],
      ['intro', P({ bd: 'x...x...x...x...', sd: '....x.......x...' })],
      ['a', P({ hh: '..x...x...x...x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['a', P({ hh: '..x...x...x...x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['a', P({ hh: '..x...x...x...x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['r', P({ hh: '..x...x.........', sd: '....x...x.x.x.x.', bd: 'x...x...........' })],
      ['b', P({ cr: 'x...............', hh: '..x...x...x...x.', sd: '....x.......x...', bd: 'x...x...x...x...' }), { oro: true }],
      ['b', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x...x...x...x...' }), { oro: true }],
      ['b', P({ cr: 'x...............', hh: '..x...x...x...x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['b', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x.x.', bd: 'x...x...x...x...' })],
      ['a', P({ hh: '..x...x...x...x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['a', P({ hh: '..x...x...x...x.', sd: '....x.......x...', bd: 'x...x...x...x...' })],
      ['r', RED_TOM], ['fin', FINAL],
    ],
  },
  {
    id: 'la-caverna', titulo: 'La Caverna', grupo: 'Los Murciélagos', bpm: 72, estilo: 'medio', sala: 'caverna', color: '#ef4444',
    nivel: 2, frase: 'Medio tiempo pesado: la caja solo en el 3.',
    partes: [
      ['intro', P({ cr: 'x.......x.......', bd: 'x.......x.......' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '........x.......', bd: 'x.........x.....' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '........x.......', bd: 'x.........x.....' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '........x.......', bd: 'x.........x.x...' })],
      ['r', RED_TOM],
      ['b', P({ cr: 'x...............', hh: '....x...x...x...', sd: '........x.......', bd: 'x.x.......x.....' }), { oro: true }],
      ['b', P({ cr: 'x...............', hh: '....x...x...x...', sd: '........x.......', bd: 'x.x.......x.x...' }), { oro: true }],
      ['b', P({ cr: 'x...............', hh: '....x...x...x...', sd: '........x.......', bd: 'x.x.......x.....' })],
      ['r', P({ sd: 'x...x...x.x.x.x.', tom: '..x...x.........', bd: 'x...............' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '........x.......', bd: 'x.........x.....' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '........x.......', bd: 'x.........x.x...' })],
      ['fin', FINAL],
    ],
  },
  {
    id: 'silencio-no-nos-para', titulo: 'Silencio S.A. no nos para', grupo: 'Los Tutupa', bpm: 100, estilo: 'rock', sala: 'concurso', color: '#38bdf8',
    nivel: 2, frase: 'El himno de la banda. Bombo con prisa.',
    partes: [
      ['intro', P({ sd: 'x.x.x.x.x.x.x.x.' })],
      ['a', ROCK2], ['a', ROCK2], ['a', ROCK2], ['r', RED_SD],
      ['b', P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x.x.x.....' }), { oro: true }],
      ['b', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x.x.x.....' }), { oro: true }],
      ['b', P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x.x.x.....' })],
      ['r', RED_TOM],
      ['a', ROCK2], ['a', ROCK2],
      ['b', P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x.x.x.....' }), { oro: true }],
      ['b', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x.x.x.....' }), { oro: true }],
      ['r', P({ sd: 'x.x.x.x.xxxxxxxx', bd: 'x...............' })], ['fin', FINAL],
    ],
  },
  {
    id: 'ola-de-ritmo', titulo: 'Ola de ritmo', grupo: 'Las Sirenas del Puerto', bpm: 90, estilo: 'funk', sala: 'festival', color: '#facc15',
    nivel: 3, frase: 'Funk de playa: el bombo va a contratiempo.',
    partes: [
      ['intro', P({ hh: 'x.x.x.x.x.x.x.x.', bd: 'x.....x...x.....' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x...x.....' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x..x', bd: 'x.....x...x.....' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x...x...x.' })],
      ['r', P({ hh: 'x.x.x.x.........', sd: '....x...xx.xx.x.', bd: 'x...............' })],
      ['b', P({ cr: 'x...............', hh: '..xxx.xxx.xxx.xx', sd: '....x.......x...', bd: 'x.....x...x.....' }), { oro: true }],
      ['b', P({ hh: 'xxx.xxx.xxx.xxx.', sd: '....x.......x...', bd: 'x.....x...x...x.' }), { oro: true }],
      ['b', P({ cr: 'x...............', hh: '..xxx.xxx.xxx.xx', sd: '....x.......x...', bd: 'x.....x...x.....' })],
      ['r', RED_TOM],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x...x.....' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x..x', bd: 'x.....x...x...x.' })],
      ['fin', FINAL],
    ],
  },
  {
    id: 'telon-arriba', titulo: 'Telón arriba', grupo: 'Leire y la Orquesta', bpm: 68, estilo: 'balada', sala: 'teatro', color: '#f472b6',
    nivel: 3, frase: 'Balada con charles en semicorcheas: suave y sin correr.',
    partes: [
      ['intro', P({ cr: 'x...............', bd: 'x...............' })],
      ['a', P({ hh: 'xxxxxxxxxxxxxxxx', sd: '....x.......x...', bd: 'x.......x.......' })],
      ['a', P({ hh: 'xxxxxxxxxxxxxxxx', sd: '....x.......x...', bd: 'x.....x.x.......' })],
      ['a', P({ hh: 'xxxxxxxxxxxxxxxx', sd: '....x.......x...', bd: 'x.......x.......' })],
      ['r', P({ hh: 'xxxxxxxx........', sd: '........x.x.x.x.', bd: 'x...............' })],
      ['b', P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x.x.......' }), { oro: true }],
      ['b', P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x.x.......' }), { oro: true }],
      ['r', P({ sd: 'x.x.x.x.........', tom: '........x.x.x.x.', bd: 'x...............' })],
      ['a', P({ hh: 'xxxxxxxxxxxxxxxx', sd: '....x.......x...', bd: 'x.......x.......' })],
      ['fin', FINAL],
    ],
  },
  {
    id: 'estadio-del-pulso', titulo: 'Estadio del Pulso', grupo: 'Los Tutupa', bpm: 112, estilo: 'metal', sala: 'estadio', color: '#22d3ee',
    nivel: 3, frase: 'La final. Doble bombo y todo el estadio contigo.',
    partes: [
      ['intro', P({ cr: 'x.......x.......', bd: 'x.x.x.x.x.x.x.x.' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.x.x.x.x.x.x.x.' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.x.x.x.x.x.x.x.' })],
      ['r', RED_TOM],
      ['b', P({ cr: 'x...x...x...x...', sd: '....x.......x...', bd: 'xxxxxxxxxxxxxxxx' }), { oro: true }],
      ['b', P({ cr: 'x...x...x...x...', sd: '....x.......x...', bd: 'xxxxxxxxxxxxxxxx' }), { oro: true }],
      ['r', P({ sd: 'x.x.x.x.xxxxxxxx', bd: 'x...............' })],
      ['a', P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.x.x.x.x.x.x.x.' })],
      ['b', P({ cr: 'x...x...x...x...', sd: '....x.......x...', bd: 'xxxxxxxxxxxxxxxx' }), { oro: true }],
      ['b', P({ cr: 'x...x...x...x...', sd: '....x.......x...', bd: 'xxxxxxxxxxxxxxxx' })],
      ['r', RED_SD], ['fin', FINAL],
    ],
  },
];

export const DIFICULTADES = {
  facil: { nombre: 'Fácil', carriles: ['sd'], paso: 4, publico: 0.025, falla: false, txt: 'Bombo y caja' },
  normal: { nombre: 'Normal', carriles: ['hh', 'sd'], paso: 2, publico: 0.045, falla: true, txt: 'Bombo, caja y charles' },
  dificil: { nombre: 'Difícil', carriles: ['hh', 'sd', 'tom', 'cr'], paso: 1, publico: 0.06, falla: true, txt: 'La batería entera' },
};

// Convierte una canción en notas { beat, voz, oro } para una dificultad. modo 'mic': un solo carril (cualquier golpe).
// En Fácil y Normal las piezas que no tocas se pasan a la más parecida (tom → caja, crash → charles) o las toca la app.
export function partitura(c, dif = 'normal', { mic = false } = {}) {
  const D = DIFICULTADES[dif] || DIFICULTADES.normal;
  const tuyas = [], app = [];
  c.partes.forEach(([, pat, op = {}], compas) => {
    for (const voz of ['bd', 'sd', 'hh', 'cr', 'tom']) {
      [...(pat[voz] || '')].forEach((ch, i) => {
        if (ch !== 'x') return;
        const beat = compas * 4 + i / 4;
        let v = voz;
        if (dif !== 'dificil') { if (v === 'tom') v = 'sd'; if (v === 'cr') v = dif === 'normal' ? 'hh' : null; }
        if (dif === 'facil' && v === 'hh') v = null;
        const cuenta = v && (i % D.paso === 0);
        if (cuenta) tuyas.push({ beat, voz: v, oro: !!op.oro });
        else app.push({ beat, voz });
      });
    }
  });
  // Si un golpe de charles cae con el crash en Normal, se queda solo uno
  const uniq = new Map();
  for (const n of tuyas) { const k = n.beat + '|' + n.voz; if (!uniq.has(k)) uniq.set(k, n); }
  let notas = [...uniq.values()].sort((a, b) => a.beat - b.beat);
  if (mic) {
    const por = new Map();
    for (const n of notas) if (!por.has(n.beat)) por.set(n.beat, { beat: n.beat, voz: 'x', oro: n.oro });
    notas = [...por.values()];
  }
  const carriles = mic ? ['x'] : D.carriles;
  return { notas, app, carriles, conBombo: !mic, compases: c.partes.length };
}

export const cancion = id => CANCIONES.find(c => c.id === id);
