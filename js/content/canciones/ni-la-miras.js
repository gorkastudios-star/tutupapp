// «NI LA MIRAS» — la primera canción de CUA. Nivel 1: rock básico a 80, en Mi menor.
// Es la canción que la banda toca en el capítulo 2, el primer jueves en la lonja. Compuesta para el curso:
// solo lleva lo que se aprende en el nivel 1 (ritmo básico, bombo en 1-2-3, bombo en «y», cuatro en el suelo,
// fill de negras, fill de corcheas por los toms y el crash en el uno).
//
// Cada compás lleva la batería (16 semicorcheas por pieza, 'x' = golpe), el bajo de Ane y la guitarra de Iker.
//   bajo: [pulso, nota MIDI, duración en pulsos, volumen]      (registro del bajo: Mi grave = 40)
//   gtr:  [pulso, raíz MIDI del acorde de quinta, duración, volumen]  (la app pone la quinta y la octava)
// Del mismo archivo salen la partitura del juego, la banda que suena y el archivo MIDI (herramientas/canciones/midi.mjs).

const P = o => ({ hh: '', sd: '', bd: '', cr: '', tom: '', ...o });

// Notas (MIDI): Mi 40 · Sol 43 · Do 36 (bajo) / 48 (guitarra) · Re 38 (bajo) / 50 (guitarra) · Si 47 · Re# 39
const E = 40, G = 43, Cb = 36, Cg = 48, Db = 38, Dg = 50, B = 47, Ds = 39, A = 45, C8 = 48;

// ---------- Batería (lo que toca el alumno) ----------
const NADA = P({});
const CUENTA = P({ hh: 'x...x...x...x...' });                                                    // charles a negras
const CUENTA_CAJA = P({ hh: 'x...x...x...x...', sd: '............x...' });                       // y la caja en el 4, de entrada
const ROCK = P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.......x.......' });      // el ritmo básico
const ROCK_CR = P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.......x.......' });
const ROCK_SUAVE = P({ hh: 'x...x...x...x...', sd: '....x.......x...', bd: 'x.......x.......' }); // charles a negras: más flojo
const BOMBO_123 = P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x...x...x.......' });  // bombo en 1, 2 y 3
const BOMBO_Y = P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.......x.x.....' });   // bombo en «y de 3»
const BOMBO_Y_CR = P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.......x.x.....' });
const SUELO = P({ hh: 'x...x...x...x...', sd: '....x.......x...', bd: 'x...x...x...x...' });      // cuatro en el suelo
const FILL_NEGRAS = P({ hh: 'x.x.............', sd: '....x...x...x...', bd: 'x...............' }); // caja en 2, 3 y 4
const FILL_CORCHEAS = P({ hh: 'x.x.x.x.........', sd: '....x...x.x.x.x.', bd: 'x...............' });
const FILL_TOMS = P({ sd: 'x.x.x.x.........', tom: '........x.x.x.x.', bd: 'x...............' }); // corcheas: caja y toms
const FINAL_1 = P({ cr: 'x.......x.......', bd: 'x.......x.......' });
const FINAL_2 = P({ cr: 'x...............', bd: 'x...............' });

// ---------- Bajo (Ane) ----------
// Corcheas sobre una nota; la última puede ser otra (una nota de paso hacia el acorde siguiente)
const co = (n, ultima = n) => [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((p, k) => [p, k === 7 ? ultima : n, 0.42, k % 2 ? 0.8 : 1]);
// Corcheas con la quinta o la octava en el «y de 4»
const coSalto = (n, salto) => co(n, salto);
const pedal = n => [[0, n, 1.9, 1], [2, n, 1.9, 0.9]];                                             // blancas
const pedalFin = n => [[0, n, 1.9, 1], [2, n, 0.9, 0.9], [3, n, 0.9, 0.9]];
const stabs = (n, oct) => [[0, n, 0.4, 1], [1, n, 0.4, 0.9], [2, n, 0.4, 0.9], [3, n, 0.4, 0.8], [3.5, oct, 0.4, 0.9]];

// ---------- Guitarra (Iker) ----------
const riff = r => [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((p, k) => [p, r, 0.3, k % 2 ? 0.05 : 0.07]); // corcheas, quinta tapada
const blancas = (r, v = 0.5) => [[0, r, 1.9, v], [2, r, 1.9, v]];
const redonda = r => [[0, r, 3.9, 0.45]];
const golpes = r => [0, 0.75, 1.5, 2.5, 3.25].map(p => [p, r, 0.18, 0.06]);

// ---------- La canción, compás a compás ----------
// [parte, batería, { bajo, gtr, oro }]
const c = (parte, bat, bajo, gtr, extra = {}) => [parte, bat, { bajo, gtr, ...extra }];

export const NI_LA_MIRAS = {
  id: 'ni-la-miras', titulo: 'Ni la miras', grupo: 'CUA', bpm: 80, estilo: 'rock', sala: 'garaje', color: '#60a5fa',
  nivel: 1, tonica: E, compas: '4/4',
  frase: 'La primera de CUA. Bombo, caja y no correr.',
  partes: [
    // INTRO (4): Iker solo con el riff; el bajo entra en el 3; tú cuentas con el charles y entras con la caja en el 4
    c('intro', NADA, [], riff(E)),
    c('intro', NADA, [], riff(E)),
    c('intro', CUENTA, co(Cb), riff(Cg)),
    c('intro', CUENTA_CAJA, co(Db, Ds), riff(Dg)),
    // ESTROFA (8): Mi Mi Do Re · Mi Mi Do Re. El ritmo básico; fill de negras al final
    c('a', ROCK_CR, co(E), blancas(E)),
    c('a', ROCK, co(E, B), blancas(E)),
    c('a', ROCK, co(Cb), blancas(Cg)),
    c('a', ROCK, co(Db, Ds), blancas(Dg)),
    c('a', ROCK, co(E), blancas(E)),
    c('a', ROCK, co(E, B), blancas(E)),
    c('a', ROCK, co(Cb), blancas(Cg)),
    c('a', FILL_NEGRAS, co(Db, Ds), blancas(Dg)),
    // PRE-ESTRIBILLO (4): Do Do Re Re. Bombo en 1, 2 y 3, la guitarra a golpes; fill de corcheas
    c('pre', BOMBO_123, stabs(Cb, C8), golpes(Cg)),
    c('pre', BOMBO_123, stabs(Cb, C8), golpes(Cg)),
    c('pre', BOMBO_123, stabs(Db, A), golpes(Dg)),
    c('pre', FILL_CORCHEAS, pedalFin(Db), golpes(Dg)),
    // ESTRIBILLO (8): Mi Sol Do Re · Mi Sol Do Re. Bombo en «y», crash cada dos compases; fill por los toms al final
    c('b', BOMBO_Y_CR, coSalto(E, B), riff(E), { oro: true }),
    c('b', BOMBO_Y, coSalto(G, A), riff(G), { oro: true }),
    c('b', BOMBO_Y_CR, coSalto(Cb, C8), riff(Cg), { oro: true }),
    c('b', BOMBO_Y, co(Db, Ds), riff(Dg), { oro: true }),
    c('b', BOMBO_Y_CR, coSalto(E, B), riff(E)),
    c('b', BOMBO_Y, coSalto(G, A), riff(G)),
    c('b', BOMBO_Y_CR, coSalto(Cb, C8), riff(Cg)),
    c('b', FILL_TOMS, co(Db, Ds), riff(Dg)),
    // PUENTE (4): Do Do Re Re. Cuatro en el suelo, la guitarra en redondas y el bajo en blancas
    c('puente', SUELO, pedal(Cb), redonda(Cg)),
    c('puente', SUELO, pedal(Cb), redonda(Cg)),
    c('puente', SUELO, pedal(Db), redonda(Dg)),
    c('puente', FILL_CORCHEAS, pedalFin(Db), redonda(Dg)),
    // ESTROFA CORTA (4): más flojo, charles a negras
    c('a', ROCK_SUAVE, co(E), blancas(E, 0.35)),
    c('a', ROCK_SUAVE, co(E, B), blancas(E, 0.35)),
    c('a', ROCK_SUAVE, co(Cb), blancas(Cg, 0.35)),
    c('a', FILL_NEGRAS, co(Db, Ds), blancas(Dg, 0.35)),
    // ESTRIBILLO FINAL (8)
    c('b', BOMBO_Y_CR, coSalto(E, B), riff(E), { oro: true }),
    c('b', BOMBO_Y, coSalto(G, A), riff(G), { oro: true }),
    c('b', BOMBO_Y_CR, coSalto(Cb, C8), riff(Cg), { oro: true }),
    c('b', BOMBO_Y, co(Db, Ds), riff(Dg), { oro: true }),
    c('b', BOMBO_Y_CR, coSalto(E, B), riff(E)),
    c('b', BOMBO_Y, coSalto(G, A), riff(G)),
    c('b', BOMBO_Y_CR, coSalto(Cb, C8), riff(Cg)),
    c('b', FILL_TOMS, co(Db, Ds), riff(Dg)),
    // FINAL (2): dos crashes y el acorde largo
    c('fin', FINAL_1, pedal(E), blancas(E)),
    c('fin', FINAL_2, [[0, E, 1.6, 1]], [[0, E, 1.6, 0.5]]),
  ],
};
