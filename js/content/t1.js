// TEMPORADA 1 · «El garaje» · episodios 2-8 (el 1 está en ep1.js). Guiones: docs/t1-guiones.md. Tono: caña de colegas.
// Cada episodio son 4 escenas-sesión: -bar (10 min), -clase (15), -solo (10), -local (15 + cierre). Faltan dibujos de la tienda y la plaza (de momento, fondos prestados).
const IMG = n => `img/cine/${n}.webp`;
const BAR3 = { fondo: IMG('bar2'), fondoMal: IMG('bar'), kit: IMG('mesa'), sentados: 'mesa', mesaAncha: 118,
  sitio: { iker: { x: 22, pies: 86, alto: 74 }, ane: { x: 50, pies: 84, alto: 80 }, leire: { x: 78, pies: 86, alto: 74 } },
  piezas: { mesa: { x: 38, y: 72, w: 66, h: 44, nombre: 'La mesa' }, vaso: { x: 80, y: 40, r: 11, nombre: 'El vaso' } } };
const GARAJE = { fondo: IMG('garaje'), fondoMal: IMG('local'), kit: IMG('kit'), sitio: { ane: { x: 24, pies: 90, alto: 66 } } };
const SOLO = { fondo: IMG('garaje'), fondoMal: IMG('local'), kit: IMG('kit'), sitio: {} };
const LOCAL = { fondo: IMG('local'), fondoMal: 'img/comic/sala-garaje.webp', kit: IMG('kit'), sitio: { ane: { x: 22, pies: 88, alto: 64 }, leire: { x: 50, pies: 86, alto: 60 }, iker: { x: 78, pies: 88, alto: 65 } } };
const TIENDA = { fondo: IMG('tienda-eusebio'), fondoMal: IMG('local'), kit: IMG('kit'), sitio: { ane: { x: 24, pies: 90, alto: 66 }, leire: { x: 76, pies: 88, alto: 62 } } };
const TIENDA_GRANDE = { ...TIENDA, fondo: IMG('tienda-grande') };
const PLAZA = { fondo: IMG('plaza'), fondoMal: IMG('local'), kit: IMG('kit'), sitio: { ane: { x: 22, pies: 88, alto: 64 }, leire: { x: 50, pies: 86, alto: 60 }, iker: { x: 78, pies: 88, alto: 65 } } };
const A = (t, pose = 'explica', extra = {}) => ({ p: 'ane', pose, t, ...extra });
const L = (t, pose = 'base', extra = {}) => ({ p: 'leire', pose, t, ...extra });
const I = (t, pose = 'base', extra = {}) => ({ p: 'iker', pose, t, ...extra });
const N = (t, extra = {}) => ({ narra: t, ...extra });
const CLICK = { bpm: 70, click: true, banda: false };
const ESC = [60, 65, 70];
const RITMO = { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' };
const escena = (titulo, sub, base, guion, sigue) => ({ titulo, sub, ...base, guion: [{ titulo, sub }, ...guion, { fin: sigue || '/', boton: sigue ? 'Seguir' : 'Al garaje' }] });


// Cada episodio abre como una serie: un adelanto (cold open) del momento fuerte, la portada y «Anteriormente…», un repaso de una pregunta de la última vez
// (recuperar lo aprendido, con un poco de tiempo por medio, es lo que lo fija).
const FRIO = (n, titulo, frio, repaso) => [
  { pagina: [N(frio, { foco: '50% 50%', zoom: 1.3 })] },
  { portada: { num: 'Episodio ' + n, titulo, sub: 'CUA · Temporada 1', fondo: IMG('bar'), foco: '50% 90%' } },
  N('Anteriormente, en CUA…'),
  A(repaso.q, 'mesa'),
  { elige: repaso.o.map(([t, r]) => ({ t, r: A(r, 'mesa') })), bien: repaso.bien, defecto: repaso.bien, tiempo: 12 },
];

export const T1_SECUENCIA = [
  'ep2-bar', 'ep2-clase', 'ep2-solo', 'ep2-local', 'ep3-bar', 'ep3-tienda', 'ep3-solo', 'ep3-local', 'ep4-bar', 'ep4-clase', 'ep4-solo', 'ep4-local',
  'ep5-bar', 'ep5-clase', 'ep5-solo', 'ep5-local', 'ep6-bar', 'ep6-clase', 'ep6-solo', 'ep6-local', 'ep7-bar', 'ep7-tienda', 'ep7-solo', 'ep7-local',
  'ep8-bar', 'ep8-clase', 'ep8-solo', 'ep8-plaza', 'ep8-bolo',
];
const ep = (n, t, rest) => rest.map((s, i) => [`ep${n}-${s}`, t[i]]);
export const T1_TITULOS = Object.fromEntries([
  ...ep(2, ['El pedal de 1909: el bar', 'El pedal de 1909: la clase', 'El pedal de 1909: a solas', 'El pedal de 1909: el ensayo'], ['bar', 'clase', 'solo', 'local']),
  ...ep(3, ['Por dentro: el bar', 'Por dentro: la tienda de Don Eusebio', 'Por dentro: a solas', 'Por dentro: el ensayo'], ['bar', 'tienda', 'solo', 'local']),
  ...ep(4, ['La «y»: el bar', 'La «y»: la clase', 'La «y»: a solas', 'La «y»: la pared'], ['bar', 'clase', 'solo', 'local']),
  ...ep(5, ['Cuatro y ocho: el bar', 'Cuatro y ocho: la clase', 'Cuatro y ocho: a solas', 'Cuatro y ocho: «Un mes»'], ['bar', 'clase', 'solo', 'local']),
  ...ep(6, ['Suave y fuerte: el bar', 'Suave y fuerte: la clase', 'Suave y fuerte: a solas', 'Suave y fuerte: bajito'], ['bar', 'clase', 'solo', 'local']),
  ...ep(7, ['Las de verdad: el bar', 'Las de verdad: la tienda grande', 'Las de verdad: a solas', 'Las de verdad: el ensayo general'], ['bar', 'tienda', 'solo', 'local']),
  ...ep(8, ['Las fiestas: el día antes', 'Las fiestas: último repaso', 'Las fiestas: el examen', 'Las fiestas: la plaza', 'Las fiestas: el bolo'], ['bar', 'clase', 'solo', 'plaza', 'bolo']),
]);

export const T1 = {
  // ================= EPISODIO 2 · EL PEDAL DE 1909 (faltan 23 días) =================
  'ep2-bar': escena('Episodio 2', 'El pedal de 1909', BAR3, [
    ...FRIO(2, 'El pedal de 1909', 'Compás cinco. Una cuerda salta con un chasquido. Iker grita. Nadie para.', {"q": "Antes de nada, un repaso: al contar, ¿cuántas sílabas caben en un pulso?", "o": [["Una: «cua».", "Eso: una sílaba por pulso."], ["Dos.", "Dos no caben: una por pulso."], ["Las que quieras.", "Las que quepan: una."]], "bien": 0}),
    { pagina: [
      N('Viernes. El bar de Txomin. Faltan 23 días.', { foco: '50% 40%', zoom: 1.2 }),
      N('Iker llega con la guitarra en la mano y cara de funeral.', { foco: '20% 60%', zoom: 1.6, ono: '¡PLONC!' }),
      N('Txomin, en la barra, hojea una libreta de cómics sin levantar la vista.', { foco: '85% 40%', zoom: 1.8 }),
    ] },
    { cam: 'iker' },
    I('Se me ha aflojado una cuerda. UNA. Es culpa del afinador.', 'mesa'),
    L('Del afinador, de la humedad, de Mercurio retrógrado. Todo menos de ti.', 'mesa', { cam: 'leire' }),
    A('Ya que estamos con cosas que se rompen: ¿sabes de dónde viene el pedal del bombo?', 'mesa', { cam: 'ane' }),
    { elige: [
      { t: 'Ni idea.', r: A('Pues siéntate, que es una de mis historias favoritas.', 'mesa') },
      { t: 'De un tal Ludwig.', r: A('Mira el listillo. Sí: de un tal Ludwig. Pero ahora te cuento el resto.', 'mesa') },
    ], defecto: 0, tiempo: 10 },
    A('Antes de 1909, el bombo se tocaba con una maza, a mano. O tocabas el bombo, o tocabas la caja: las dos cosas, imposible. Un tal William Ludwig, en Chicago, le puso un pedal.', 'mesa', { cam: 'ane' }),
    A('¿Y sabes qué cambió?', 'mesa'),
    { elige: [
      { t: 'Que el bombo sonaba más fuerte.', r: A('No. Sonaba igual.', 'mesa') },
      { t: 'Que las manos quedaron libres.', r: A('Eso es. Un pie libera dos manos: una persona suena como tres.', 'mesa') },
      { t: 'Que el bombo se hizo más pequeño.', r: A('Tampoco. El bombo sigue siendo enorme. Las manos, libres.', 'mesa') },
    ], bien: 1, defecto: 1, tiempo: 12 },
    I('Lo mismo me pasa a mí: un dedo se afloja y la cuerda… se afloja.', 'mesa', { cam: 'iker' }),
    L('Iker, tu guitarra se te ha caído al suelo cuatro veces esta semana.', 'mesa', { cam: 'leire' }),
    I('Cuatro caídas, tres golpes de suerte y un error de cálculo del suelo.', 'mesa', { cam: 'iker' }),
    A('Mañana, en el garaje: el pie manda.', 'mesa', { cam: 'ane' }),
  ], '/cine/ep2-clase'),
  'ep2-clase': escena('Episodio 2', 'El pie manda', GARAJE, [
    { cam: 'ane', poses: { ane: 'explica' } },
    A('Hoy tu pie manda. Pero antes, cómo se sienta un pedal.', 'saluda'),
    { reel: 'pedal', p: 'ane', t: 'El pedal tiene una maza que golpea el parche y un resorte que la devuelve. Con el talón abajo, todo el pie apoyado: control. Con el talón arriba, pega toda la pierna: potencia. Para empezar, talón abajo.' },
    A('Dale una vez y deja que la maza vuelva sola. No la aguantes contra el parche: sonaría apagado.', 'senala'),
    N('Ane lo explica con las manos en el aire, sin coger las baquetas. Siempre lo explica así.'),
    { elige: [{ t: 'Tócalo tú, anda.', r: A('No. Tú.', 'base') }, { t: 'Vale, yo.', r: A('Eso.', 'rie') }], defecto: 1, tiempo: 8 },
    { toca: 'bd', pista: 'Pisa el pedal una vez', ok: A('Eso. Y la maza vuelve sola.', 'rie') },
    A('Bombo en cada pulso con el click. El tronco quieto: se mueve solo el pie. Y el pedal tiene un pequeño viaje: empieza a pisar un pelín antes de lo que parece.'),
    { jam: { ...CLICK, compases: 2, patron: { bd: 'xxxx' }, escalera: ESC }, pista: 'Bombo en cada pulso, con el click', ok: A('Ese es el pie.', 'rie'), otraVez: 'Casi. Pisa justo con el click, ni antes ni después. Otra vez.' },
    A('Pie y mano, otra vez. Ahora con partitura: el bombo, abajo; la caja, arriba.'),
    { jam: { ...CLICK, bpm: 60, compases: 4, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, escalera: ESC }, pista: 'Pie, mano, pie, mano', ok: A('Y ahora, el truco de las discotecas.', 'rie') },
    A('Cuatro en el suelo: el bombo en los cuatro pulsos, y un golpe de charles en el uno. Lo que hace bailar a toda una sala.'),
    { jam: { ...CLICK, bpm: 70, compases: 4, patron: { bd: 'xxxx', hh: 'x...' }, partitura: true, escalera: [70, 80, 90] }, pista: 'Cuatro en el suelo', ok: A('Eso es una discoteca entera, en tu garaje.', 'rie'), otraVez: 'Casi. Que el pie no se adelante: pisa con el click.' },
  ], '/cine/ep2-solo'),
  'ep2-solo': escena('Episodio 2', 'A solas', SOLO, [
    N('Tú solo. Bombo a negras, con el tronco quieto.'),
    { jam: { ...CLICK, bpm: 60, compases: 4, patron: { bd: 'xxxx' }, partitura: true, escalera: [60, 70, 80] }, pista: 'Bombo en cada pulso', otraVez: 'Otra vez: se mueve solo el pie.' },
    N('El desafío de silencio con el pie: el tercer compás, sin click.'),
    { jam: { ...CLICK, compases: 4, patron: { bd: 'xxxx' }, mudo: [2] }, pista: 'El tercer compás, sin click', otraVez: 'Otra vez. En el compás mudo, sigue contando por dentro.' },
    N('Pie y mano alternos, subiendo el tempo mientras salga limpio.'),
    { jam: { ...CLICK, bpm: 60, compases: 4, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, escalera: [60, 70, 80, 90] }, pista: 'Pie, mano, pie, mano', otraVez: 'Otra vez. Pie en el uno, mano en el dos.' },
    N('Se oye la furgoneta. Ane se va a por una cuerda de repuesto para Iker.'),
  ], '/cine/ep2-local'),
  'ep2-local': escena('Episodio 2', 'El ensayo', LOCAL, [
    { pagina: [
      N('Martes, siete y media. El local huele a cable quemado y a pizza de ayer. Faltan 23 días.', { foco: '50% 60%' }),
      { pj: { leire: { pose: 'animo', x: 60 } }, p: 'leire', t: 'Hoy, el riff de Iker.' },
      { pj: { iker: { pose: 'brazos', x: 45 } }, p: 'iker', t: 'El riff de Iker, nada: ¡es de TODOS!', zoom: 1.3 },
    ] },
    { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
    { espera: 1.2 },
    A('Ocho compases a ochenta. Yo cuento. Si algo pasa, vosotros no paráis. Tú menos que nadie.', 'explica', { cam: 'ane' }),
    { jam: { bpm: 80, compases: 8, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true,
      sucesos: [
        { compas: 5, poses: { iker: 'susto' }, dice: { p: 'iker', t: '¡¡ME HAN ROTO UNA CUERDA!!' }, sello: '¡SE ROMPE!', color: '#fb923c' },
        { compas: 6, poses: { leire: 'animo' }, dice: { p: 'leire', t: '¡NO PARES!' } },
        { compas: 7, poses: { iker: 'rie' }, sello: '¡LA CANCIÓN SIGUE!', color: '#4ade80' },
      ] },
      pista: 'Pie y mano con la banda. Pase lo que pase: no pares', reac: { leire: 'animo', iker: 'rie', ane: 'rie' },
      ok: A('Eso. Una cuerda no es una canción.', 'rie', { cam: 'ane' }), otraVez: 'Casi. Aunque se rompa algo, la canción sigue. Otra vez.' },
    I('Para tu información: la cuerda venía floja de fábrica.', 'brazos', { cam: 'iker' }),
    L('Para la tuya: tú la apretaste. Dos veces.', 'rie', { cam: 'leire' }),
    A('Y ahora, un fill: el compás de la bandera. En el último compás de cada cuatro, caja en cada pulso: avisa de que viene algo.', 'explica', { cam: 'ane', pizarra: { patron: { sd: 'xxxx' } } }),
    { jam: { bpm: 80, compases: 4, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, sucesos: [{ compas: 4, sello: '¡EL FILL!', color: '#fde047' }] }, pista: 'Compás 4: fill de negras en la caja', ok: L('¡Eso suena a banda de verdad!', 'animo'), otraVez: 'Casi. En el último compás, caja en los cuatro pulsos. Otra vez.' },
    { reel: 'crash', p: 'ane', t: 'Y el crash en el uno: el cartel luminoso de la canción. El fill dice «viene algo»; el crash, «ya está aquí».' },
    { jam: { bpm: 70, compases: 4, patron: { cr: 'x...', bd: 'x.x.', sd: '.x.x' }, partitura: true }, pista: 'Crash en el uno, pie y mano', ok: A('El fill avisa; el crash firma.', 'senala'), otraVez: 'Casi. El crash cae en el uno de cada compás.' },
    I('Si mi cuerda fuera tan buena como tu pedal…', 'brazos', { cam: 'iker' }),
    L('Si tu cuerda fuera tan buena como tu orgullo, no se rompía.', 'rie', { cam: 'leire' }),
    N('Iker se queda mirando la cuerda rota, en la mano. Algo se le ha pasado por la cabeza.', { cam: 'iker' }),
    I('Esta cuerda la rompió Unai una vez. Igual, en el mismo sitio.', 'susto'),
    A('Cambiemos de tema.', 'base', { cam: 'ane' }),
  ], '/'),

  // ================= EPISODIO 3 · POR DENTRO (faltan 20 días) =================
  'ep3-bar': escena('Episodio 3', 'Por dentro', BAR3, [
    ...FRIO(3, 'Por dentro', 'Una pegatina vieja, con un pato dibujado a boli: «CUA». Ane la mira y no dice nada.', {"q": "Repaso: ¿qué liberó el pedal del bombo?", "o": [["El sonido.", "No: el sonido era el mismo."], ["Las manos.", "Eso: un pie libera dos manos."], ["El bombo.", "No: el bombo sigue siendo enorme."]], "bien": 1}),
    { pagina: [
      N('Viernes. El bar. Faltan 20 días.', { foco: '50% 40%', zoom: 1.2 }),
      N('Leire se sienta con una lista de la compra: cuerdas, púas, un afinador… y una pregunta.', { foco: '80% 60%', zoom: 1.6 }),
    ] },
    L('Esta tarde vienes conmigo a la tienda de Don Eusebio. Tengo cuerdas que comprar y tú tienes un instrumento que no entiendes.', 'mesa', { cam: 'leire' }),
    I('Yo no voy. Me da cosa: Don Eusebio me mira como si le debiera dinero.', 'mesa', { cam: 'iker' }),
    L('Le debes dinero.', 'mesa', { cam: 'leire' }),
    { elige: [
      { t: '¿Cómo se afina una batería?', r: A('Con el oído. Las manos son para el destornillador.', 'mesa') },
      { t: '¿Y si no tengo oído?', r: A('Se entrena. Como todo en esta banda, menos el orgullo de Iker.', 'mesa') },
    ], defecto: 0, tiempo: 10 },
    A('Me quedo yo de guardia con la batería granate. Id y volved enteros.', 'mesa', { cam: 'ane' }),
  ], '/cine/ep3-tienda'),
  'ep3-tienda': escena('Episodio 3', 'La tienda de Don Eusebio', TIENDA, [
    { pagina: [
      N('La tienda de música de Don Eusebio. Guitarras colgadas hasta el techo, cajas de ritmos en una vitrina, olor a madera y a barniz.', { foco: '50% 40%', zoom: 1.3 }),
      N('DON EUSEBIO (setenta años, las gafas en la frente): «Así que tú eres el de la batería granate. Esa batería… suena distinto a otras.»', { foco: '70% 50%', zoom: 1.6 }),
    ] },
    { cam: 'leire', poses: { leire: 'base' } },
    N('DON EUSEBIO: «Un parche es un trampolín. Más tenso, más agudo. Más flojo, más grave. Mira.»'),
    { reel: 'parche', p: 'leire', t: 'Un parche es una piel tensada, como un trampolín. Si lo tensas más, vibra más deprisa y suena más agudo. Si lo aflojas, vibra más despacio y suena más grave.' },
    N('DON EUSEBIO: «Pega en cada tornillo y escucha el tono. Tiene que sonar igual en los ocho.»'),
    { jam: { ...CLICK, bpm: 60, compases: 2, patron: { sd: 'xxxx' }, escucha: true }, pista: 'Escucha el tono: el mismo en cada golpe' },
    { jam: { ...CLICK, bpm: 60, compases: 2, patron: { sd: 'xxxx' } }, pista: 'Caja en cada pulso: escucha el tono', ok: L('Suena redondo. Don Eusebio te está mirando raro. Es buena señal.', 'rie'), otraVez: 'Casi. Escucha el tono y pega siempre en el mismo sitio.' },
    L('Una cosa más, que Ane se enfada si no te lo digo: el oído.', 'animo'),
    { elige: [
      { t: 'Como una conversación.', r: L('Si fuera una conversación, no hacían falta tapones.', 'rie') },
      { t: 'Más de cien: como un taladro.', r: L('Eso. Más de cien decibelios. Por eso los baterías llevan tapones desde los catorce.', 'animo') },
      { t: 'Como un susurro.', r: L('Si fuera un susurro, Iker no se quejaría.', 'rie') },
    ], bien: 1, defecto: 1, tiempo: 12 },
    N('DON EUSEBIO te vende unos tapones: «Los baterías que los usan oyen a los ochenta. Los que no, a los cincuenta. Elige.»'),
    N('Los tapones, en el bolsillo. Y una pregunta en la cabeza: ¿de quién era esta batería?'),
  ], '/cine/ep3-solo'),
  'ep3-solo': escena('Episodio 3', 'A solas', SOLO, [
    N('Tú solo. Manos: dobles lentos. Derecha, derecha, izquierda, izquierda.'),
    { jam: { ...CLICK, bpm: 60, compases: 4, patron: { sd: 'xxxxxxxx' }, sub: 2, partitura: true, escalera: [60, 65, 70] }, pista: 'Dobles lentos: D D I I', otraVez: 'Otra vez. Las dos manos igual de fuertes.' },
    N('Llevas los tapones. Todo suena distinto: más seco, más claro, más tuyo.'),
    { toca: 'sd', pista: 'Pega en el centro y escucha el tono', ok: N('La caja afinada suena a caja. Qué cosa.') },
  ], '/cine/ep3-local'),
  'ep3-local': escena('Episodio 3', 'El ensayo', LOCAL, [
    { pagina: [N('Jueves. El local. Faltan 20 días.', { foco: '50% 60%' }), { pj: { iker: { pose: 'brazos', x: 50 } }, p: 'iker', t: '¿Por qué suena tan seca la caja?' }] },
    { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
    { espera: 1.2 },
    A('Porque la afinó alguien que sabía. Tú.', 'rie', { cam: 'ane' }),
    I('¿Tú? ¿Con tus manos?', 'susto', { cam: 'iker' }),
    L('Con las orejas, Iker. Con las orejas.', 'animo', { cam: 'leire' }),
    { jam: { bpm: 80, compases: 8, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true }, pista: 'Pie y mano con la banda', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: L('¡Eso suena a canción!', 'animo'), otraVez: 'Casi. Pie en el uno, mano en el dos; con la banda.' },
    A('Ven, que te enseño algo. Ayúdame a quitar el parche del bombo.', 'senala', { cam: 'ane' }),
    N('Quitáis el parche. Dentro, pegada con cinta, hay una pegatina. Escrita a mano, con un pato dibujado: «CUA».'),
    A('Dobla el parche, que se arruga.', 'base'),
    N('Ane no te mira. Iker y Leire sí. Se miran entre ellos.'),
    I('Eso era de Unai.', 'susto', { cam: 'iker' }),
    A('Cambiemos de tema.', 'base', { cam: 'ane' }),
  ], '/'),

  // ================= EPISODIO 4 · LA «Y» (faltan 17 días) =================
  'ep4-bar': escena('Episodio 4', 'La «y»', BAR3, [
    ...FRIO(4, 'La «y»', 'Al otro lado de la pared, alguien aplaude. Una sola persona. Despacio.', {"q": "Repaso: si tensas un parche, ¿cómo suena?", "o": [["Más agudo.", "Eso: más tenso, más agudo."], ["Más grave.", "Al revés: más tenso, más agudo."], ["Igual.", "No: el tono cambia."]], "bien": 0}),
    { pagina: [
      N('Viernes. El bar. Faltan 17 días.', { foco: '50% 40%', zoom: 1.2 }),
      N('La puerta se abre. Entran cuatro chavales con el mismo flequillo, la misma camisa y cuatro aguas con gas. Modo Avión.', { foco: '10% 60%', zoom: 1.5, ono: '¡CLIC!' }),
    ] },
    N('MIKEL, el de la voz: «Nos han dicho que sois los de las pajitas.»'),
    I('Nos han dicho que sois los de la caja de ritmos.', 'mesa', { cam: 'iker' }),
    N('MIKEL: «Se llama Cris.»'),
    I('Se llama trampa.', 'mesa', { cam: 'iker' }),
    N('TXOMIN, desde la barra, sin levantar la vista de su libreta: «En mi bar no se pelea. Pegáis menos que mis cómics.»'),
    L('Venga, tranquis. Que Modo Avión se ha venido por algo.', 'mesa', { cam: 'leire' }),
    N('MIKEL: «Venimos a decir que somos vecinos de local. Pared con pared. Pasad a vernos.»'),
    A('Pasaremos. Con los oídos abiertos.', 'mesa', { cam: 'ane' }),
  ], '/cine/ep4-clase'),
  'ep4-clase': escena('Episodio 4', 'La «y»', GARAJE, [
    { cam: 'ane', poses: { ane: 'explica' } },
    A('Hoy vamos a tocar lo que no suena. Los silencios.', 'saluda'),
    { reel: 'silencio', p: 'ane', t: 'Un silencio dura lo mismo que una nota. El de corchea dura medio pulso y se escribe como un siete tumbado. Quien sabe callarse toca mejor que quien no.' },
    A('El bombo en la «y»: entre los números, en medio del pulso. Es el segundo ritmo de la radio.'),
    { jam: { ...CLICK, bpm: 60, compases: 4, patron: { bd: 'x.x.x.x.' }, sub: 2, partitura: true, escalera: [60, 65, 70] }, pista: 'Bombo en cada pulso, a corcheas', ok: A('Ahora, solo en la «y».', 'senala') },
    { jam: { ...CLICK, bpm: 60, compases: 4, patron: { bd: '.x.x.x.x' }, sub: 2, partitura: true, escalera: [60, 65, 70] }, pista: 'Bombo en la «y»: un-Y, dos-Y…', ok: A('Eso es el pie en la «y». Se nota que lo oyes.', 'rie'), otraVez: 'Casi. Cuenta «un-y, dos-y» y pisa solo en la «y».' },
    { elige: [
      { t: 'Entre los números.', r: A('Eso: la «y» cae entre los números, en medio del pulso.', 'rie') },
      { t: 'Encima del número.', r: A('No: encima del número está el pulso. La «y» va en medio.', 'base') },
      { t: 'Después del cuatro.', r: A('No: después del cuatro empieza otro compás. La «y» está entre medias.', 'base') },
    ], bien: 0, defecto: 0, tiempo: 12 },
    A('Charles a corcheas más el bombo en la «y». Ahora sí: ritmo de verdad.'),
    { jam: { ...CLICK, bpm: 70, compases: 4, patron: { hh: 'xxxxxxxx', bd: '.x.x.x.x' }, sub: 2, partitura: true, escalera: [70, 75, 80] }, pista: 'Charles a corcheas y bombo en la «y»', ok: A('Eso suena a radio.', 'rie'), otraVez: 'Casi. El charles no se para, el pie entra en la «y».' },
  ], '/cine/ep4-solo'),
  'ep4-solo': escena('Episodio 4', 'A solas', SOLO, [
    N('Tú solo. Contar en voz alta: un-y, dos-y, tres-y, cua-y. Aunque te mires al espejo y te dé vergüenza.'),
    { jam: { ...CLICK, bpm: 70, compases: 4, patron: { hh: 'xxxxxxxx', bd: '.x.x.x.x' }, sub: 2, partitura: true, escalera: [70, 75, 80] }, pista: 'Charles a corcheas y bombo en la «y»', otraVez: 'Otra vez. Cuenta en voz alta.' },
    N('Y el desafío: el tercer compás, sin click.'),
    { jam: { ...CLICK, bpm: 70, compases: 4, patron: { hh: 'xxxxxxxx', bd: '.x.x.x.x' }, sub: 2, mudo: [2] }, pista: 'El tercer compás, sin click', otraVez: 'Otra vez. En el mudo, sigue contando por dentro.' },
  ], '/cine/ep4-local'),
  'ep4-local': escena('Episodio 4', 'La pared', LOCAL, [
    { pagina: [
      N('Martes. El local. Faltan 17 días.', { foco: '50% 60%' }),
      N('A través de la pared se oye una caja de ritmos: perfecta, sin una nota fuera de sitio.', { foco: '10% 40%', zoom: 1.8, ono: 'TSS TSS TSS' }),
      { pj: { iker: { pose: 'susto', x: 50 } }, p: 'iker', t: 'Qué asco. Es como vivir al lado de una batidora.' },
      { pj: { leire: { pose: 'rie', x: 50 } }, p: 'leire', t: 'Una batidora que clava el tempo.', zoom: 1.3 },
    ] },
    { musica: 'jam', cam: 'ane', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
    A('Tocad encima. Si nos oyen, que nos oigan.', 'senala', { cam: 'ane' }),
    { jam: { bpm: 90, compases: 8, patron: { hh: 'xxxxxxxx', bd: '.x.x.x.x', sd: '..x...x.' }, sub: 2, partitura: true,
      sucesos: [{ compas: 4, sello: 'LA CAJA SE PIERDE…', color: '#fb923c' }, { compas: 6, poses: { leire: 'animo' }, dice: { p: 'leire', t: '¡Se han perdido! ¡Nosotros no!' } }] },
      pista: 'Charles, bombo en la «y» y caja: con la banda', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: L('¡Esto es otro mundo!', 'animo'), otraVez: 'Casi. Mira el charles y deja que el pie entre en la «y».' },
    A('¿Os habéis dado cuenta? La caja de ritmos de la pared se ha quedado atrás. Y nosotros no.', 'explica', { cam: 'ane' }),
    I('Porque nos oímos entre nosotros.', 'brazos', { cam: 'iker' }),
    L('Un tío con una caja no oye a nadie.', 'rie', { cam: 'leire' }),
    A('Un fill de corcheas para cerrar: caja en cada corchea del último compás.', 'senala', { cam: 'ane', pizarra: { patron: { sd: 'xxxxxxxx' }, sub: 2 } }),
    { jam: { bpm: 80, compases: 4, patron: { hh: 'xxxxxxxx', bd: '.x.x.x.x' }, sub: 2, partitura: true, sucesos: [{ compas: 4, sello: '¡FILL DE CORCHEAS!', color: '#fde047' }] }, pista: 'Último compás: caja en cada corchea', ok: L('¡Brutal!', 'animo'), otraVez: 'Casi. En el último compás, caja en las ocho corcheas.' },
    N('Al otro lado de la pared, alguien aplaude. Una persona. Despacio.'),
    A('Hugo. Siempre es Hugo.', 'base', { cam: 'ane' }),
    I('¿Quién es Hugo?', 'susto', { cam: 'iker' }),
    A('El batería de Modo Avión. El único que escucha.', 'explica', { cam: 'ane' }),
  ], '/'),

  // ================= EPISODIO 5 · CUATRO Y OCHO (faltan 13 días) =================
  'ep5-bar': escena('Episodio 5', 'Cuatro y ocho', BAR3, [
    ...FRIO(5, 'Cuatro y ocho', 'Medio segundo. Leire se queda en blanco. Mira al techo. Sigue.', {"q": "Repaso: ¿dónde cae la «y» de «un-y, dos-y»?", "o": [["Entre los números.", "Eso: en medio del pulso."], ["Encima del número.", "No: encima está el pulso."], ["Después del cuatro.", "No: ya sería otro compás."]], "bien": 0}),
    { pagina: [N('Viernes. El bar. Faltan 13 días.', { foco: '50% 40%', zoom: 1.2 }), N('Leire saca una libreta con las tapas dobladas. Se le nota que lleva meses con ella.', { foco: '80% 60%', zoom: 1.6 })] },
    L('Tengo una canción. Una de verdad. Se llama «Un mes».', 'mesa', { cam: 'leire' }),
    I('¿Una canción propia? ¿Tú? ¿Con lo que cuesta que te aprendas el himno del Athletic?', 'mesa', { cam: 'iker' }),
    L('Cállate.', 'mesa', { cam: 'leire' }),
    N('TXOMIN, hojeando su libreta de cómics: «Contad los versos como compases. Cuatro, cuatro, ocho.»'),
    { elige: [
      { t: 'Me encantaría oírla.', r: L('¿De verdad? Mañana. En el local.', 'mesa', { pose: 'rie', cam: 'leire' }) },
      { t: '¿Y si sale mal?', r: A('Sale mal, vuelve a entrar en el dos. Pero que no sea hoy, que me lo pierdo.', 'mesa', { cam: 'ane' }) },
    ], defecto: 0, tiempo: 10 },
    A('La canción necesita una casa: intro, estrofa y estribillo. Mañana te enseño cómo se construye.', 'mesa', { cam: 'ane' }),
  ], '/cine/ep5-clase'),
  'ep5-clase': escena('Episodio 5', 'La casa de la canción', GARAJE, [
    { cam: 'ane', poses: { ane: 'explica' } },
    A('Una canción es una casa: la intro es el portal, la estrofa es el salón, el estribillo es la terraza donde todos cantan.', 'saluda'),
    { reel: 'estructura', p: 'ane', t: 'Casi todas las canciones se organizan en bloques de cuatro y de ocho compases. Intro, estrofa, estribillo, otra estrofa, estribillo y final. Si cuentas los bloques, nunca te pierdes.' },
    A('Cuenta conmigo: cuatro compases de intro, cuatro de estrofa.'),
    { jam: { ...CLICK, bpm: 70, compases: 8, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, sucesos: [{ compas: 1, sello: 'INTRO', color: '#60a5fa' }, { compas: 5, sello: 'ESTROFA', color: '#4ade80' }] }, pista: 'Intro (4) y estrofa (4)', ok: A('Eso: dos bloques de cuatro.', 'rie'), otraVez: 'Casi. Cuenta los compases en voz alta: uno-dos-tres-cua, dos…' },
    { elige: [
      { t: 'Dos.', r: A('Algunas sí. Pero casi siempre, cuatro u ocho.', 'base') },
      { t: 'Cuatro u ocho.', r: A('Eso: cuatro u ocho. Si cuentas por bloques, nunca te pierdes.', 'rie') },
      { t: 'Doce.', r: A('Doce hay en el blues. En el pop, cuatro u ocho.', 'base') },
    ], bien: 1, defecto: 1, tiempo: 12 },
    A('Ahora, entrar tras el fill: cuatro compases de estrofa, fill, y el crash en el uno del estribillo.'),
    { jam: { ...CLICK, bpm: 70, compases: 8, patron: { cr: 'x...', bd: 'x.x.', sd: '.x.x' }, partitura: true, sucesos: [{ compas: 4, sello: 'FILL', color: '#fde047' }, { compas: 5, sello: '¡ESTRIBILLO!', color: '#fb923c' }] }, pista: 'Fill en el 4, crash en el uno del estribillo', ok: A('Eso es entrar bien.', 'rie'), otraVez: 'Casi. El fill avisa; el crash firma el estribillo.' },
  ], '/cine/ep5-solo'),
  'ep5-solo': escena('Episodio 5', 'A solas', SOLO, [
    N('Tú solo. Contar bloques de cuatro y de ocho, sin que nadie te los cante.'),
    { jam: { ...CLICK, bpm: 70, compases: 16, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, escalera: [70, 75, 80], sucesos: [{ compas: 1, sello: 'INTRO' }, { compas: 5, sello: 'ESTROFA' }, { compas: 9, sello: 'ESTRIBILLO' }] }, pista: 'Intro, estrofa y estribillo', otraVez: 'Otra vez. Cuenta los bloques tú.' },
    N('Ahora sin avisos: la canción entera, de memoria.'),
    { jam: { ...CLICK, bpm: 70, compases: 16, patron: { bd: 'x.x.', sd: '.x.x' } }, pista: 'Dieciséis compases, sin ayuda', otraVez: 'Otra vez. Cuenta cuatro y cuatro y ocho.' },
  ], '/cine/ep5-local'),
  'ep5-local': escena('Episodio 5', '«Un mes»', LOCAL, [
    { pagina: [N('Martes. El local. Faltan 13 días.', { foco: '50% 60%' }), { pj: { leire: { pose: 'animo', x: 50 } }, p: 'leire', t: 'Hoy toca «Un mes». Entera. Prometo no llorar.' }] },
    { musica: 'jam', cam: 'leire', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
    { espera: 1.2 },
    L('Ahí va. Si me quedo en blanco, tocad más fuerte.', 'animo', { cam: 'leire' }),
    A('Hoy te dejo entrar tarde a propósito. En el compás cinco, calla la banda y cuentas tú un compás entero para volver.', 'senala', { cam: 'ane' }),
    { jam: { bpm: 65, compases: 16, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, sucesos: [{ compas: 1, sello: 'INTRO' }, { compas: 5, sello: '¡CUENTA TÚ!', color: '#fb923c' }, { compas: 9, sello: 'ESTRIBILLO' }, { compas: 12, poses: { leire: 'base' }, dice: { p: 'leire', t: '…' } }, { compas: 13, poses: { leire: 'animo' } }] },
      pista: 'La canción entera con la banda', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: I('Vale. Esa me gusta.', 'rie', { cam: 'iker' }), otraVez: 'Casi. Cuenta por bloques y entra en el uno del estribillo.' },
    L('¿Os gusta de verdad?', 'rie', { cam: 'leire' }),
    I('Yo solo digo que el estribillo es pegadizo. Que no se me note.', 'brazos', { cam: 'iker' }),
    A('Leire, mañana la tocamos otra vez.', 'rie', { cam: 'ane' }),
    N('A mitad del estribillo, Leire se quedó en blanco medio segundo. Miró al techo. Siguió.'),
    A('Lo has visto.', 'base', { cam: 'ane' }),
    N('Asientes.'),
    A('Pues no lo has visto.', 'base'),
  ], '/'),

  // ================= EPISODIO 6 · SUAVE Y FUERTE (faltan 9 días) =================
  'ep6-bar': escena('Episodio 6', 'Suave y fuerte', BAR3, [
    ...FRIO(6, 'Suave y fuerte', '«Señora, hoy es el último día, de verdad.» «Eso me dijo usted ayer, jovencito.»', {"q": "Repaso: ¿cuántos compases suele tener una estrofa?", "o": [["Dos.", "Alguna sí, pero no es lo normal."], ["Cuatro u ocho.", "Eso: bloques de cuatro u ocho."], ["Doce.", "Doce es del blues."]], "bien": 1}),
    { pagina: [N('Viernes. El bar. Faltan 9 días.', { foco: '50% 40%', zoom: 1.2 }), N('Una señora mayor, la de la mesa de al lado, se levanta con su bastón y viene hacia vosotros.', { foco: '10% 60%', zoom: 1.5 })] },
    N('LA SEÑORA: «Chicos, que no oigo mi telenovela.»'),
    N('TXOMIN: «Señora, hoy es el último día, de verdad.»'),
    I('Si ni siquiera estamos tocando. Solo hablamos.', 'mesa', { cam: 'iker' }),
    L('Iker, es que tú hablas como quien toca.', 'mesa', { cam: 'leire' }),
    { elige: [
      { t: 'Más bajito, Iker.', r: I('Esto es bajito.', 'mesa', { cam: 'iker' }) },
      { t: 'Déjalo, es su volumen.', r: L('Su volumen se oye desde Bilbao.', 'mesa', { cam: 'leire' }) },
    ], defecto: 0, tiempo: 10 },
    A('Mañana te enseño a tocar bajito. Todos vamos a aprender.', 'mesa', { cam: 'ane' }),
  ], '/cine/ep6-clase'),
  'ep6-clase': escena('Episodio 6', 'Volumen', GARAJE, [
    { cam: 'ane', poses: { ane: 'explica' } },
    A('Hoy, volumen. El volumen es una decisión, no un accidente.', 'saluda'),
    { reel: 'dinamicas', p: 'ane', t: 'Se toca más fuerte o más suave con la altura de la mano: cuanto más arriba, más fuerte; cuanto más cerca del parche, más suave. A los volúmenes se les llama piano, suave; y forte, fuerte.' },
    { jam: { ...CLICK, bpm: 70, compases: 4, patron: { sd: 'xxxx' }, partitura: true }, pista: 'Caja en cada pulso, mano a media altura', ok: A('Ahora, solo el uno fuerte.', 'senala') },
    { jam: { ...CLICK, bpm: 70, compases: 4, patron: { sd: 'xxxx' }, partitura: true, escalera: [70, 75] }, pista: 'El uno, más fuerte (acento)', ok: A('Eso: un acento. El uno se oye más que el resto.', 'rie'), otraVez: 'Casi. Sube la mano en el uno y baja en los demás.' },
    A('Ahora, el paradiddle: derecha, izquierda, derecha, derecha; izquierda, derecha, izquierda, izquierda.'),
    { jam: { ...CLICK, bpm: 60, compases: 4, patron: { sd: 'xxxxxxxx' }, sub: 2, partitura: true, escalera: [60, 70, 80] }, pista: 'Paradiddle: D I D D · I D I I', ok: A('Eso es un paradiddle.', 'rie'), otraVez: 'Casi. Despacio y por partes: D I D D · I D I I.' },
  ], '/cine/ep6-solo'),
  'ep6-solo': escena('Episodio 6', 'A solas', SOLO, [
    N('Tú solo. El ritmo básico dos veces: fuerte y suave.'),
    { jam: { ...CLICK, bpm: 70, compases: 4, patron: RITMO, sub: 2, partitura: true, escalera: [70, 75, 80] }, pista: 'Ritmo básico a «forte»', otraVez: 'Otra vez. Charles seguido, pie y caja.' },
    N('Y ahora, tan suave que Txomin te pregunte si sigues ahí.'),
    { jam: { ...CLICK, bpm: 70, compases: 4, patron: RITMO, sub: 2, partitura: true }, pista: 'Ritmo básico a «piano»', otraVez: 'Otra vez. Las manos cerca del parche.' },
    N('El volumen es una decisión. No un accidente.'),
  ], '/cine/ep6-local'),
  'ep6-local': escena('Episodio 6', 'Bajito', LOCAL, [
    { pagina: [N('Martes. El local. Faltan 9 días.', { foco: '50% 60%' }), { pj: { ane: { pose: 'explica', x: 50 } }, p: 'ane', t: 'Hoy tocamos bajito. Todos.' }, { pj: { iker: { pose: 'susto', x: 50 } }, p: 'iker', t: '¿Bajito? Yo no sé tocar bajito.', zoom: 1.3 }] },
    { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
    A('Entonces hoy aprendes.', 'explica', { cam: 'ane' }),
    { jam: { bpm: 70, compases: 8, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true, sucesos: [{ compas: 2, poses: { iker: 'susto' }, dice: { p: 'iker', t: '¡Es que no sé!' } }, { compas: 5, poses: { iker: 'rie' }, sello: 'RESPIRA', color: '#4ade80' }, { compas: 6, poses: { leire: 'animo' }, dice: { p: 'leire', t: '¡Se oye mi voz!' } }] },
      pista: 'El ritmo básico, todos bajito', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: I('Vale, vale… me gusta.', 'rie', { cam: 'iker' }), otraVez: 'Casi. Más cerca del parche y más suave.' },
    L('¡Se oye mi voz! ¡Hasta la letra!', 'animo', { cam: 'leire' }),
    I('Pues no sabía que tenías esa voz tan fina.', 'brazos', { cam: 'iker' }),
    L('Es la misma voz de siempre. Solo que ahora no la tapa nadie.', 'rie', { cam: 'leire' }),
    N('Se abre la puerta. Txomin entra con una cámara de vídeo vieja y la libreta.'),
    N('TXOMIN: «Quiero grabar el ensayo. Tengo un cómic con vuestro nombre y una página en blanco.»'),
    A('¿Y para qué?', 'base', { cam: 'ane' }),
    N('TXOMIN: «Para que no se pierda.»'),
  ], '/'),

  // ================= EPISODIO 7 · LAS DE VERDAD (faltan 5 días) =================
  'ep7-bar': escena('Episodio 7', 'Las de verdad', BAR3, [
    ...FRIO(7, 'Las de verdad', 'Cuarenta baterías. Una cuesta tres mil euros. Tú tocas la tuya. Suena igual.', {"q": "Repaso: ¿qué es un acento?", "o": [["Una nota más fuerte que las demás.", "Eso: se oye más que el resto."], ["Una nota más larga.", "No: la duración es otra cosa."], ["Una nota más aguda.", "No: eso es la altura del sonido."]], "bien": 0}),
    { pagina: [N('Viernes. El bar. Faltan 5 días.', { foco: '50% 40%', zoom: 1.2 })] },
    N('TXOMIN: «La de Unai está bien, pero para las fiestas quiero algo que se vea.»'),
    I('Una gigante. Con diez bombos.', 'mesa', { cam: 'iker' }),
    L('Una que podamos transportar sin cuatro furgonetas.', 'mesa', { cam: 'leire' }),
    A('Una que no te limite.', 'mesa', { cam: 'ane' }),
    { elige: [
      { t: 'Una grande, de rock.', pon: { bateria: 'una grande, de rock' }, r: I('¡Esa! ¡Esa!', 'mesa', { cam: 'iker' }) },
      { t: 'Una pequeña, de jazz.', pon: { bateria: 'una pequeña, de jazz' }, r: L('Compacta. Cabe en cualquier sitio.', 'mesa', { cam: 'leire' }) },
      { t: 'La granate de siempre.', pon: { bateria: 'la granate de siempre' }, r: A('Eso: la que ya suena a ti.', 'mesa', { cam: 'ane' }) },
    ], defecto: 2, tiempo: 14 },
    N('TXOMIN: «Mañana os presto la furgoneta. Id a Bilbao a mirar.»'),
  ], '/cine/ep7-tienda'),
  'ep7-tienda': escena('Episodio 7', 'La tienda grande', TIENDA_GRANDE, [
    { pagina: [N('Bilbao. Una tienda enorme: cuarenta baterías, platos colgados como un bosque, paredes de espejos.', { foco: '50% 40%', zoom: 1.2 }), N('DEPENDIENTE (chulo, de brazos cruzados): «Así que buscáis batería. ¿De qué presupuesto hablamos?»', { foco: '70% 50%', zoom: 1.6 })] },
    { cam: 'ane', poses: { ane: 'explica' } },
    { reel: 'tipos', p: 'ane', t: 'Hay baterías acústicas de cinco piezas, de jazz más pequeñas, compactas para llevar, y electrónicas, que suenan por altavoces y se tocan sobre pads. Cada una tiene su sitio.' },
    { reel: 'marcas', p: 'ane', t: 'Marcas famosas: Ludwig, Pearl, Tama, Yamaha, DW, Gretsch, Sonor. No hay que casarse con ninguna: lo que importa es cómo suena en tus manos.' },
    N('El dependiente te deja probar tres baterías. El mismo ritmo en cada una.'),
    { jam: { ...CLICK, bpm: 70, compases: 2, patron: RITMO, sub: 2, escalera: [70] }, pista: 'La primera: el ritmo básico', ok: A('Ahora, la segunda.', 'base') },
    { jam: { ...CLICK, bpm: 70, compases: 2, patron: RITMO, sub: 2 }, pista: 'La segunda: el mismo ritmo', ok: A('Y la de tres mil euros.', 'senala') },
    { jam: { ...CLICK, bpm: 70, compases: 2, patron: RITMO, sub: 2 }, pista: 'La tercera, la cara', ok: A('¿Y tu mano? ¿Toca mejor?', 'rie') },
    { elige: [
      { t: 'Suena mejor.', r: A('Suena diferente. Mejor, no.', 'base') },
      { t: 'Suena igual.', r: A('Eso. Suena igual: solo cambia el cartel.', 'rie') },
    ], bien: 1, defecto: 1, tiempo: 12 },
    N('Ane se vuelve al dependiente: «Gracias. Nos llevamos la nuestra.»'),
    N('Salís. En el cristal de la tienda, un cartel recién pegado: «FIESTAS DEL BARRIO: MODO AVIÓN (20:00) · TXOMIN BAND (21:30)».'),
    L('Antes que nosotros.', 'base'),
  ], '/cine/ep7-solo'),
  'ep7-solo': escena('Episodio 7', 'A solas', SOLO, [
    N('Tú solo. A oído: ¿rock clásico, jazz o funk?'),
    { elige: [{ t: 'Rock clásico.', r: N('Un bombo seco y una caja a saco. Rock.') }, { t: 'Jazz.', r: N('Escobillas y ride: eso es jazz.') }, { t: 'Funk.', r: N('Charles a dieciseisavos y fantasmas en la caja. Funk.') }], bien: 0, defecto: 0, tiempo: 14 },
    N('Ensayas el ritmo básico con la granate. Suena a ti.'),
    { jam: { ...CLICK, bpm: 80, compases: 4, patron: RITMO, sub: 2, partitura: true, escalera: [80, 85, 90] }, pista: 'El ritmo básico, con tu batería', otraVez: 'Otra vez. Charles seguido; pie en 1 y 3; caja en 2 y cua.' },
  ], '/cine/ep7-local'),
  'ep7-local': escena('Episodio 7', 'Ensayo general', LOCAL, [
    { pagina: [N('Martes. El local. Faltan 5 días.', { foco: '50% 60%' }), { pj: { iker: { pose: 'brazos', x: 50 } }, p: 'iker', t: '¿Qué hacemos? ¿Preparamos el repertorio?' }, { pj: { leire: { pose: 'animo', x: 50 } }, p: 'leire', t: '«Un mes», el riff de Iker y una versión.', zoom: 1.3 }] },
    { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
    A('Hoy, ensayo general. Con la batería que habéis elegido y sin parar.', 'explica', { cam: 'ane' }),
    { jam: { bpm: 80, compases: 8, patron: { sd: '.x.x', bd: 'x.x.' }, partitura: true }, pista: 'El riff de Iker, con la banda', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: L('¡Se nos oye mucho más!', 'animo', { cam: 'leire' }), otraVez: 'Casi. Pie y mano; cuenta y entra en el uno.' },
    A('Ahora, mi caja electrónica. Mira cómo suena una caja de ritmos de verdad.', 'senala', { cam: 'ane' }),
    N('Ane toca su caja. Un ritmo exacto, sin una micra de variación.'),
    I('Eso es lo que hace Modo Avión.', 'susto', { cam: 'iker' }),
    A('Y no es trampa. Es otro instrumento. Si queréis mejor, no la odiéis: aprended de ella.', 'explica', { cam: 'ane' }),
    { jam: { bpm: 90, compases: 8, patron: RITMO, sub: 2, partitura: true }, pista: 'El ritmo de rock con la banda', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: L('¡Esto ya es un concierto!', 'animo', { cam: 'leire' }), otraVez: 'Casi. Charles seguido; el pie entra en el uno y el tres.' },
    L('Hemos pasado de estar perdidos a estar listos.', 'rie', { cam: 'leire' }),
    I('Estoy listo desde que nací.', 'brazos', { cam: 'iker' }),
    L('Estabas listo para llegar tarde.', 'rie', { cam: 'leire' }),
  ], '/'),

  // ================= EPISODIO 8 · LAS FIESTAS (día 0) =================
  'ep8-bar': escena('Episodio 8', 'El día antes', BAR3, [
    ...FRIO(8, 'Las fiestas', 'Doscientas personas. Alguien entra tarde. Un segundo de silencio. Y la plaza empieza a bailar.', {"q": "Repaso: ¿qué cambia entre una batería de tres mil euros y la tuya?", "o": [["Todo.", "No todo: sobre todo el cartel."], ["Casi solo el cartel.", "Eso: lo que importa son tus manos."], ["El ritmo.", "El ritmo lo pones tú."]], "bien": 1}),
    { pagina: [N('Sábado. Las fiestas. Txomin colocando sillas, Iker haciéndose el despreocupado, Leire comiéndose las uñas.', { foco: '50% 40%', zoom: 1.2 })] },
    L('No he dormido. Nada. Estoy bien.', 'mesa', { cam: 'leire' }),
    I('Yo he dormido como un ángel. Con la guitarra al lado.', 'mesa', { cam: 'iker' }),
    L('Iker, estás pálido.', 'mesa', { cam: 'leire' }),
    A('Antes de nada: tomad aire. Tres respiraciones. ¿Preparados?', 'mesa', { cam: 'ane' }),
    { elige: [{ t: 'Sí.', r: A('Mentira. Pero me gusta.', 'mesa') }, { t: 'No.', r: A('Perfecto: los que dicen que sí, se lían.', 'mesa') }], defecto: 0, tiempo: 10 },
  ], '/cine/ep8-clase'),
  'ep8-clase': escena('Episodio 8', 'Último repaso', GARAJE, [
    { cam: 'ane', poses: { ane: 'explica' } },
    A('Toma. Mi baqueta de la suerte. No es mágica: es mía.', 'saluda'),
    N('Ane te la pone en la mano. Pesa distinto. Está gastada de tanto uso.'),
    { jam: { ...CLICK, bpm: 80, compases: 4, patron: RITMO, sub: 2 }, pista: 'El ritmo básico, con calma', otraVez: 'Otra vez. Sin prisa.' },
    A('¿Sabes lo más importante? Que si te equivocas, vuelvas a entrar en el dos.', 'senala'),
  ], '/cine/ep8-solo'),
  'ep8-solo': escena('Episodio 8', 'El examen', SOLO, [
    N('El examen técnico del nivel 1. Tres pruebas; a las tres, con click.'),
    N('Una: caja a negras, alternando las manos, a cien.'),
    { jam: { ...CLICK, bpm: 100, compases: 2, patron: { sd: 'xxxxxxxx' }, sub: 2, examen: true }, pista: 'Examen 1: golpes alternos a 100', otraVez: 'Otra vez. Alterna las manos y mira el click.' },
    N('Dos: el backbeat a cien.'),
    { jam: { ...CLICK, bpm: 100, compases: 4, patron: { sd: '.x.x' }, examen: true }, pista: 'Examen 2: backbeat a 100', otraVez: 'Otra vez. Caja en el dos y el cua.' },
    N('Tres: el ritmo básico a noventa.'),
    { jam: { ...CLICK, bpm: 90, compases: 4, patron: RITMO, sub: 2, examen: true }, pista: 'Examen 3: el ritmo básico a 90', otraVez: 'Otra vez. Charles seguido; pie en 1 y 3; caja en 2 y cua.' },
  ], '/cine/ep8-plaza'),
  'ep8-plaza': escena('Episodio 8', 'La plaza', PLAZA, [
    { pagina: [N('La plaza del barrio, a las ocho de la tarde. Doscientas personas. Txomin con la cámara en un trípode.', { foco: '50% 40%', zoom: 1.3 }), N('MODO AVIÓN suben al escenario. Detrás, una caja de ritmos. Delante, cuatro flequillos idénticos.', { foco: '85% 50%', zoom: 1.6, ono: '¡TSS!' })] },
    N('Tocan. Sin una nota fuera de sitio. La plaza baila, pero con cara de hacer fotos.'),
    N('MIKEL, al bajar: «Si mañana queréis que os dé clases de tempo…»'),
    I('Mikel, retírate con dignidad.', 'brazos', { pose: 'brazos' }),
    L('Tranqui, que ahora nos toca.', 'animo'),
    A('Respirad. Pase lo que pase: volvemos en el dos.', 'senala'),
  ], '/cine/ep8-bolo'),
  'ep8-bolo': escena('Episodio 8', 'El bolo', PLAZA, [
    { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
    { espera: 1.2 },
    N('Subís al escenario. La plaza os mira. Alguien grita: «¡Los de las pajitas!».'),
    A('Ocho compases por bloque, dieciséis en total. Yo cuento. Si te pierdes, busca mi bajo.', 'senala', { cam: 'ane' }),
    { jam: { bpm: 80, compases: 16, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true,
      sucesos: [{ compas: 1, poses: { leire: 'base' }, dice: { p: 'ane', t: 'Uno… dos…' } }, { compas: 2, poses: { iker: 'susto' }, sello: '¡ENTRAS TARDE!', color: '#fb923c' }, { compas: 3, poses: { iker: 'rie' }, sello: 'VUELVES EN EL DOS', color: '#4ade80' }, { compas: 5, poses: { leire: 'animo' }, sello: 'ESTROFA' }, { compas: 9, sello: 'ESTRIBILLO' }, { compas: 13, poses: { leire: 'animo', iker: 'rie', ane: 'rie' }, sello: '¡LA PLAZA BAILA!', color: '#fde047' }] },
      pista: '«Un mes», de principio a fin', ok: L('¡LO HEMOS HECHO!', 'animo', { cam: 'leire' }), otraVez: 'Casi. Entra en el dos y sigue. La plaza ya está bailando.' },
    N('La plaza se ríe de tu entrada tardía. Un segundo. Y empieza a bailar con vosotros.'),
    L('¡Se han puesto a bailar! ¡Con NOSOTROS!', 'animo', { cam: 'leire' }),
    I('Os lo dije: lo teníamos controlado.', 'brazos', { cam: 'iker' }),
    N('Cuando subiste, elegiste {bateria}. Y suena como tú.'),
    N('Al principio te dijeron que querías {deseo}. Esta noche, en la plaza, lo has hecho.'),
    A('Eso ha sido de pura suerte. Y de saber volver al dos.', 'rie', { cam: 'ane' }),
    N('TXOMIN: «Os han llamado de Vitoria. El técnico os grabó el otro día.»'),
    N('TXOMIN cuelga una página de cómic en la pared del bar: vuestro nombre, vuestras caras, el cartel tachado y vuelto a escribir.'),
    I('Esto va en serio.', 'brazos', { cam: 'iker' }),
    A('Ya lo sabíamos. Solo faltaba decirlo.', 'rie', { cam: 'ane' }),
    N('Se desbloquean los Bolos y el mapa de la Gira.'),
  ], '/cine/marco-1'),
};
