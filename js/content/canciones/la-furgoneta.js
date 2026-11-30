// «LA FURGONETA» — punk de bar, a 96, en La. Nivel 1-2: el ritmo básico con el bombo en todas las negras («cuatro en el suelo»
// a lo punk), corcheas en el charles que no paran y un estribillo con crash en cada compás. La canción de Iker.
// Mismo formato que ni-la-miras.js.

const P = o => ({ hh: '', sd: '', bd: '', cr: '', tom: '', ...o });

// Notas MIDI: La 45 · Re 38 (bajo) / 50 (guitarra) · Mi 40 / 52 · Fa# 42 · Sol 43 · Do 48 (guitarra) / 36 (bajo)
const A = 45, Db = 38, Dg = 50, E = 40, Eg = 52, Fs = 42, G = 43, Cb = 36, Cg = 48;

const NADA = P({});
const SOLO_HH = P({ hh: 'x.x.x.x.x.x.x.x.' });
const PUNK = P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x...x...x...x...' });
const PUNK_CR = P({ cr: 'x...............', hh: '..x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x...x...x...x...' });
const ROCK = P({ hh: 'x.x.x.x.x.x.x.x.', sd: '....x.......x...', bd: 'x.......x.......' });
const FILL_CAJA = P({ hh: 'x.x.x.x.........', sd: '....x...x.x.x.x.', bd: 'x...x...........' });
const FILL_TOMS = P({ sd: 'x.x.x.x.........', tom: '........x.x.x.x.', bd: 'x...x...........' });
const PARADA = P({ cr: 'x...............', bd: 'x...............' });
const FINAL = P({ cr: 'x...............', bd: 'x...............' });

// Bajo punk: corcheas martilleadas, todas a tope; la última, nota de paso
const co = (n, ultima = n) => [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((p, k) => [p, k === 7 ? ultima : n, 0.4, k % 2 ? 0.9 : 1]);
const parada = n => [[0, n, 0.5, 1]];
// Guitarra: corcheas de quinta, abiertas (más fuerte que en «Ni la miras»)
const corch = r => [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((p, k) => [p, r, 0.4, k % 2 ? 0.07 : 0.09]);
const golpe = r => [[0, r, 0.6, 0.5]];

const c = (parte, bat, bajo, gtr, extra = {}) => [parte, bat, { bajo, gtr, ...extra }];

export const LA_FURGONETA = {
  id: 'la-furgoneta', titulo: 'La furgoneta', grupo: 'CUA', bpm: 96, estilo: 'punk', sala: 'garaje', color: '#f97316',
  nivel: 1, tonica: A, compas: '4/4',
  frase: 'Punk de bar. Bombo en todas, charles sin parar.',
  partes: [
    // INTRO (4): charles solo dos compases, y la banda entra a la vez que el bombo
    c('intro', SOLO_HH, [], []),
    c('intro', SOLO_HH, [], []),
    c('intro', PUNK_CR, co(A), corch(A)),
    c('intro', PUNK, co(A, G), corch(A)),
    // ESTROFA (8): La La Re Mi · La La Re Mi
    c('a', PUNK, co(A), corch(A)),
    c('a', PUNK, co(A, G), corch(A)),
    c('a', PUNK, co(Db, Db), corch(Dg)),
    c('a', PUNK, co(E, Fs), corch(Eg)),
    c('a', PUNK, co(A), corch(A)),
    c('a', PUNK, co(A, G), corch(A)),
    c('a', PUNK, co(Db, Db), corch(Dg)),
    c('a', FILL_CAJA, co(E, Fs), corch(Eg)),
    // ESTRIBILLO (8): Re Mi La La · Re Mi Sol Mi, crash en cada compás
    c('b', PUNK_CR, co(Db), corch(Dg), { oro: true }),
    c('b', PUNK_CR, co(E), corch(Eg), { oro: true }),
    c('b', PUNK_CR, co(A), corch(A), { oro: true }),
    c('b', PUNK_CR, co(A, G), corch(A), { oro: true }),
    c('b', PUNK_CR, co(Db), corch(Dg)),
    c('b', PUNK_CR, co(E), corch(Eg)),
    c('b', PUNK_CR, co(G, Fs), corch(G)),
    c('b', FILL_TOMS, co(E, E), corch(Eg)),
    // PARADA (2): un golpe por compás, la banda calla y vuelve
    c('parada', PARADA, parada(A), golpe(A)),
    c('parada', PARADA, parada(A), golpe(A)),
    // ESTROFA CORTA (4): a medio gas, el ritmo básico (bombo en el uno y el tres)
    c('a', ROCK, co(A), corch(A)),
    c('a', ROCK, co(A, G), corch(A)),
    c('a', ROCK, co(Db), corch(Dg)),
    c('a', FILL_CAJA, co(E, Fs), corch(Eg)),
    // ESTRIBILLO FINAL (8)
    c('b', PUNK_CR, co(Db), corch(Dg), { oro: true }),
    c('b', PUNK_CR, co(E), corch(Eg), { oro: true }),
    c('b', PUNK_CR, co(A), corch(A), { oro: true }),
    c('b', PUNK_CR, co(A, G), corch(A), { oro: true }),
    c('b', PUNK_CR, co(Db), corch(Dg)),
    c('b', PUNK_CR, co(E), corch(Eg)),
    c('b', PUNK_CR, co(G, Fs), corch(G)),
    c('b', FILL_TOMS, co(E, E), corch(Eg)),
    // FINAL (2): dos golpes y se acabó
    c('fin', P({ cr: 'x.......x.......', bd: 'x.......x.......' }), [[0, A, 1.6, 1], [2, A, 1.6, 1]], [[0, A, 1.6, 0.5], [2, A, 1.6, 0.5]]),
    c('fin', FINAL, [[0, A, 1.2, 1]], [[0, A, 1.2, 0.5]]),
  ],
};
