// «PIZZA DE AYER» — funk a 92, en Mi. Nivel 2-3: el bombo sincopado (en el «y»), notas fantasma en la caja, el charles
// abierto en el «y de 4» y una guitarra a golpes. La canción con la que la banda baila. Mismo formato que ni-la-miras.js.

const P = o => ({ hh: '', sd: '', bd: '', cr: '', tom: '', ...o });

// Notas MIDI: Mi 40 · Sol 43 · La 45 · Si 47 · Re 38 (bajo) / 50 (guitarra) · Do 36 / 48 · Fa# 42 · Sol# 44
const E = 40, G = 43, A = 45, B = 47, Db = 38, Dg = 50, Cb = 36, Cg = 48, Fs = 42, Gs = 44;

const NADA = P({});
const FUNK = P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x...x.....' });        // bombo en 1, «y de 2» y 3
const FUNK_CR = P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.....x...x.....' });
const FUNK_G = P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x..g....x.g.', bd: 'x.....x...x.....' });      // con fantasmas (g)
const FUNK_ABRE = P({ hh: 'x.x.x.x.x.x.x.o.', sd: '....x..g....x.g.', bd: 'x.....x...x.....' }); // charles abierto en el «y de 4»
const SOLO_BAJO = P({ hh: 'x...x...x...x...' });
const FILL = P({ hh: 'x.x.x.x.........', sd: '....x...x.x.xx..', tom: '..............x.', bd: 'x.....x.........' });
const FINAL = P({ cr: 'x...............', bd: 'x...............' });

// Bajo funk: raíz en el uno, octava en el «y de 2», séptima/quinta de paso; con huecos
// (el bajo real llega hasta el 51: por encima, la octava se queda en la raíz y la quinta se toca por debajo)
const funk = (n, oct = n + 12 > 51 ? n : n + 12, paso = n + 7 > 51 ? n - 5 : n + 7) => [[0, n, 0.4, 1], [0.75, oct, 0.2, 0.8], [1.5, n, 0.4, 0.9], [2.5, paso, 0.3, 0.8], [2.75, oct, 0.2, 0.8], [3.5, n, 0.4, 0.9]];
const pedal = n => [[0, n, 0.4, 1], [1.5, n, 0.4, 0.9], [2.5, n, 0.3, 0.8], [3.5, n + 7 > 51 ? n - 5 : n + 7, 0.4, 0.9]];
// Guitarra a golpes secos (como el estilo «golpes» de la banda)
const golpes = r => [0, 0.75, 1.5, 2.5, 3.25].map(p => [p, r, 0.18, 0.06]);
const golpes2 = r => [0.5, 1.5, 2, 3.5].map(p => [p, r, 0.18, 0.06]);

const c = (parte, bat, bajo, gtr, extra = {}) => [parte, bat, { bajo, gtr, ...extra }];

export const PIZZA_DE_AYER = {
  id: 'pizza-de-ayer', titulo: 'Pizza de ayer', grupo: 'CUA', bpm: 92, estilo: 'funk', sala: 'garaje', color: '#22c55e',
  nivel: 2, tonica: E, compas: '4/4',
  frase: 'Funk de local. El bombo en el «y» y la caja que susurra.',
  partes: [
    // INTRO (4): el bajo solo con el charles a negras; la guitarra entra en el 3
    c('intro', SOLO_BAJO, funk(E), []),
    c('intro', SOLO_BAJO, funk(E), []),
    c('intro', SOLO_BAJO, funk(E), golpes2(E)),
    c('intro', SOLO_BAJO, funk(E), golpes2(E)),
    // ESTROFA (8): Mi Mi Sol La · Mi Mi Sol La
    c('a', FUNK_CR, funk(E), golpes(E)),
    c('a', FUNK, funk(E), golpes(E)),
    c('a', FUNK, funk(G), golpes(G)),
    c('a', FUNK, funk(A), golpes(A)),
    c('a', FUNK, funk(E), golpes(E)),
    c('a', FUNK, funk(E), golpes(E)),
    c('a', FUNK, funk(G), golpes(G)),
    c('a', FILL, pedal(A), golpes(A)),
    // ESTRIBILLO (8): La Sol Mi Mi · La Sol Re Mi, con fantasmas y el charles abierto
    c('b', FUNK_CR, funk(A), golpes(A), { oro: true }),
    c('b', FUNK_G, funk(G), golpes(G), { oro: true }),
    c('b', FUNK_G, funk(E), golpes(E), { oro: true }),
    c('b', FUNK_ABRE, funk(E), golpes(E), { oro: true }),
    c('b', FUNK_CR, funk(A), golpes(A)),
    c('b', FUNK_G, funk(G), golpes(G)),
    c('b', FUNK_G, funk(Db), golpes(Dg)),
    c('b', FILL, pedal(E), golpes(E)),
    // PUENTE (4): solo bajo y charles, la banda respira
    c('puente', SOLO_BAJO, funk(Cb), []),
    c('puente', SOLO_BAJO, funk(Cb), []),
    c('puente', SOLO_BAJO, funk(Db), golpes2(Dg)),
    c('puente', FILL, pedal(B), golpes2(B)),
    // ESTRIBILLO FINAL (8)
    c('b', FUNK_CR, funk(A), golpes(A), { oro: true }),
    c('b', FUNK_G, funk(G), golpes(G), { oro: true }),
    c('b', FUNK_G, funk(E), golpes(E), { oro: true }),
    c('b', FUNK_ABRE, funk(E), golpes(E), { oro: true }),
    c('b', FUNK_CR, funk(A), golpes(A)),
    c('b', FUNK_G, funk(G), golpes(G)),
    c('b', FUNK_G, funk(Db), golpes(Dg)),
    c('b', FILL, pedal(E), golpes(E)),
    // FINAL (2): el bajo solo, y un golpe seco de todos
    c('fin', SOLO_BAJO, funk(E), []),
    c('fin', FINAL, [[0, E, 0.5, 1]], [[0, E, 0.5, 0.5]]),
  ],
};
