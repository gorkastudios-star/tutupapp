// «LA LENTA» — la canción de Leire. Balada a 72, en Sol mayor. La toca la banda en el local del episodio 1.
// La batería (9/11, Gorka: «que mole más»): charles a corcheas con el abierto en el «y de 4», bombo en el uno, el tres y
// el «y de 3», caja en el dos y el cua con una fantasma antes del cua, crash en los unos del estribillo, un fill de toms
// de entrada y otro antes del final, y un puente a medio tiempo (la caja solo en el tres). El alumno toca lo suyo encima;
// esta es la parte de verdad, la del MIDI y la de los bolos.
// Mismo formato que ni-la-miras.js: batería (16 semicorcheas por pieza), bajo [pulso, nota, duración, volumen] y guitarra [pulso, raíz, duración, volumen].

const P = o => ({ hh: '', sd: '', bd: '', cr: '', tom: '', ...o });

// Notas MIDI: Sol 43 · Re 38 (bajo) / 50 (guitarra) · Mi 40 · Do 36 (bajo) / 48 (guitarra) · Si 47 · Fa# 42 · La 45
const G = 43, Db = 38, Dg = 50, E = 40, Cb = 36, Cg = 48, B = 47, Fs = 42, A = 45;

const NADA = P({});
const HH4 = P({ hh: 'x...x...x...x...' });
const GROOVE = P({ hh: 'x.x.x.x.x.x.x.o.', sd: '....x......g.x..', bd: 'x.......x.x.....' });          // el bombo en 1, 3 y «y de 3»; fantasma antes del cua
const GROOVE_CR = P({ cr: 'x...............', hh: '..x.x.x.x.x.x.o.', sd: '....x......g.x..', bd: 'x.......x.x.....' });
const GROOVE_SUAVE = P({ hh: 'x...x...x...x...', sd: '....x.......x...', bd: 'x.......x.x.....' });   // la estrofa, más quieta
const MEDIO = P({ hh: 'x.x.x.x.x.x.x.x.', sd: '........x.......', bd: 'x.....x...x.....' });          // el puente a medio tiempo: la caja solo en el tres
const FILL_ENTRADA = P({ hh: 'x...x...........', sd: '........x.x.....', tom: '..........x.x.x.', bd: 'x...x...........' }); // caja y toms bajando
const FILL_FINAL = P({ sd: 'x.x.x...........', tom: '......x.x.x.x.x.', bd: 'x.......x.......' });
const FILL_CAJA = P({ hh: 'x.x.x.x.........', sd: '....x...x.x.xx..', bd: 'x.......x.......' });
const FINAL_1 = P({ cr: 'x.......x.......', bd: 'x.......x.......' });
const FINAL_2 = P({ cr: 'x...............', bd: 'x...............' });

// Bajo: blancas, y en el cuarto pulso una nota de paso hacia el acorde siguiente
const bl = (n, paso = n) => [[0, n, 1.9, 1], [2, n, 0.9, 0.9], [3, paso, 0.9, 0.85]];
const corch = n => [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((p, k) => [p, n, 0.42, k % 2 ? 0.75 : 0.95]); // el estribillo empuja
const ped = n => [[0, n, 3.8, 1]];
// Guitarra: redondas (acordes abiertos, suaves) y arpegio en la intro
const red = (r, v = 0.4) => [[0, r, 3.9, v]];
const arp = r => [[0, r, 1.9, 0.3], [2, r, 1.9, 0.3]];
const golpes = r => [[0, r, 0.3, 0.06], [1.5, r, 0.3, 0.06], [2.5, r, 0.3, 0.06]];

const c = (parte, bat, bajo, gtr, extra = {}) => [parte, bat, { bajo, gtr, ...extra }];

export const LA_LENTA = {
  id: 'la-lenta', titulo: 'La lenta', grupo: 'CUA', bpm: 72, estilo: 'balada', sala: 'garaje', color: '#f472b6',
  nivel: 1, tonica: G, compas: '4/4',
  frase: 'La de Leire. El bombo respira y el charles se abre.',
  partes: [
    // INTRO (4): guitarra sola, el bajo entra en el 3, y un fill de toms para entrar
    c('intro', NADA, [], arp(G)),
    c('intro', NADA, [], arp(Dg)),
    c('intro', HH4, bl(E, E), arp(E)),
    c('intro', FILL_ENTRADA, bl(Cb, Db), arp(Cg)),
    // ESTROFA (8): Sol Re Mi Do · Sol Re Mi Do, quieta
    c('a', GROOVE_SUAVE, bl(G, Fs), red(G)),
    c('a', GROOVE_SUAVE, bl(Db, E), red(Dg)),
    c('a', GROOVE_SUAVE, bl(E, Db), red(E)),
    c('a', GROOVE_SUAVE, bl(Cb, Db), red(Cg)),
    c('a', GROOVE, bl(G, Fs), red(G)),
    c('a', GROOVE, bl(Db, E), red(Dg)),
    c('a', GROOVE, bl(E, Db), red(E)),
    c('a', FILL_CAJA, bl(Cb, Db), red(Cg)),
    // ESTRIBILLO (8): Do Re Sol Sol · Do Re Mi Re, con crash y el bajo a corcheas
    c('b', GROOVE_CR, corch(Cb), red(Cg, 0.5), { oro: true }),
    c('b', GROOVE, corch(Db), red(Dg, 0.5), { oro: true }),
    c('b', GROOVE_CR, corch(G), red(G, 0.5), { oro: true }),
    c('b', GROOVE, corch(G), red(G, 0.5), { oro: true }),
    c('b', GROOVE_CR, corch(Cb), red(Cg, 0.5)),
    c('b', GROOVE, corch(Db), red(Dg, 0.5)),
    c('b', GROOVE_CR, corch(E), red(E, 0.5)),
    c('b', FILL_FINAL, bl(Db, Db), red(Dg, 0.5)),
    // PUENTE (4): a medio tiempo, Mi Do Sol Re, la guitarra a golpes
    c('puente', MEDIO, ped(E), golpes(E)),
    c('puente', MEDIO, ped(Cb), golpes(Cg)),
    c('puente', MEDIO, ped(G), golpes(G)),
    c('puente', FILL_CAJA, bl(Db, Db), golpes(Dg)),
    // ESTRIBILLO FINAL (8)
    c('b', GROOVE_CR, corch(Cb), red(Cg, 0.5), { oro: true }),
    c('b', GROOVE, corch(Db), red(Dg, 0.5), { oro: true }),
    c('b', GROOVE_CR, corch(G), red(G, 0.5), { oro: true }),
    c('b', GROOVE, corch(G), red(G, 0.5), { oro: true }),
    c('b', GROOVE_CR, corch(Cb), red(Cg, 0.5)),
    c('b', GROOVE, corch(Db), red(Dg, 0.5)),
    c('b', GROOVE_CR, corch(E), red(E, 0.5)),
    c('b', FILL_FINAL, bl(Db, Db), red(Dg, 0.5)),
    // FINAL (4): Do Re Sol, y el acorde largo
    c('fin', GROOVE_CR, bl(Cb, Db), red(Cg)),
    c('fin', GROOVE, bl(Db, Db), red(Dg)),
    c('fin', FINAL_1, [[0, G, 1.9, 1], [2, G, 1.9, 0.9]], red(G, 0.45)),
    c('fin', FINAL_2, [[0, G, 1.6, 1]], [[0, G, 1.6, 0.45]]),
  ],
};
