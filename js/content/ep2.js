// EPISODIO 2 · «El pedal de 1909» (el suelo): el bombo. Cuatro sesiones largas, como el episodio 1 (8/11, Gorka: largas y divertidas).
// Sustituye a las cuatro escenas cortas de t1.js con los mismos ids: ep2-bar, ep2-clase, ep2-solo, ep2-local.
// Qué se aprende: talón abajo y talón arriba, el bombo a negras, las variaciones (1 y 3 · 1, 2 y 3 · cuatro en el suelo),
// singles en el pad, el fill de negras y el crash en el uno. Historia: Ludwig y el pedal (1909). Pasa: Don Eusebio trae sordinas;
// a Iker se le rompe una cuerda en mitad de la canción; Iker busca «Unai» y dice «nada».
import { IMG, N, A, L, I, BAR3, GARAJE, SOLO, LOCAL } from './molde.js';

const CLICK = { bpm: 70, click: true, banda: false };
const ESC = [70, 80, 90];
const PM = { bd: 'x.x.', sd: '.x.x' };                       // pie-mano: bombo en 1 y 3, caja en 2 y cua
const B123 = { bd: 'xxx.', sd: '.x.x' };                     // bombo en 1, 2 y 3
const SUELO = { bd: 'xxxx', sd: '.x.x' };                    // cuatro en el suelo
const SUELO_HH = { bd: 'xxxx', sd: '.x.x', hh: 'x.x.x.x.'.slice(0, 4) }; // (no se usa: el charles a corcheas es del ep. 1 garaje 2)
const RITMO = { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }; // el ritmo básico, a corcheas
const PUNK = { hh: 'xxxxxxxx', bd: 'x.x.x.x.', sd: '..x...x.' }; // cuatro en el suelo con el charles a corcheas
const REAC = { leire: 'animo', iker: 'rie', ane: 'rie' };
const SUC_NLM = [{ compas: 17, sello: '¡ESTRIBILLO!' }, { compas: 25, sello: 'PUENTE', color: '#60a5fa' }, { compas: 33, sello: '¡ESTRIBILLO!' }, { compas: 41, sello: '¡FINAL!', color: '#f97316' }];
const SUC_FUR = [{ compas: 13, sello: '¡ESTRIBILLO!' }, { compas: 21, sello: '¡PARADA!', color: '#f97316' }, { compas: 27, sello: '¡ESTRIBILLO!' }, { compas: 35, sello: '¡FINAL!', color: '#f97316' }];
const eco = (patron, pista, ok, otraVez) => [
  { jam: { ...CLICK, compases: 1, patron, escucha: true, partitura: true }, pista: 'Escucha el compás de Ane' },
  { jam: { ...CLICK, compases: 1, patron, partitura: true }, pista, ok, otraVez },
];

export const EP2 = {
  // ================= 1 · EL BAR (viernes): la cuerda de Iker, Ludwig y el pedal, y pie-mano en la mesa =================
  'ep2-bar': {
    titulo: 'Episodio 2', sub: 'El pedal de 1909', ...BAR3,
    guion: [
      { pagina: [N('Compás cinco. Una cuerda salta con un chasquido. Iker grita. Nadie para.', { foco: '50% 50%', zoom: 1.3 })] },
      { portada: { num: 'Episodio 2', titulo: 'El pedal de 1909', sub: 'CUA · Temporada 1', fondo: IMG('bar'), foco: '50% 90%' } },
      N('Anteriormente, en CUA…'),
      A('Antes de nada, un repaso: al contar, ¿cuántas sílabas caben en un pulso?', 'mesa'),
      { elige: [
        { t: 'Una: «cua».', r: A('Eso: una sílaba por pulso.', 'mesa') },
        { t: 'Dos.', r: A('Dos no caben: una por pulso.', 'mesa') },
        { t: 'Las que quieras.', r: A('Las que quepan: una. Por eso «cua».', 'mesa') },
      ], bien: 0, defecto: 0, tiempo: 12 },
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
      A('En los teatros de antes de Ludwig, uno tocaba el bombo con una mano y la caja con la otra: lo llamaban «double drumming». Con el pedal nació la batería: una persona, un instrumento.', 'mesa'),
      I('Lo mismo me pasa a mí: un dedo se afloja y la cuerda… se afloja.', 'mesa', { cam: 'iker' }),
      L('Iker, tu guitarra se te ha caído al suelo cuatro veces esta semana.', 'mesa', { cam: 'leire' }),
      I('Cuatro caídas, tres golpes de suerte y un error de cálculo del suelo.', 'mesa', { cam: 'iker' }),
      // --- En la mesa, con la grabación del martes
      N('Txomin pone en el bar la grabación del ensayo del martes. Lo graba todo. Siempre.'),
      A('Pie y mano en la mesa: la mano izquierda hace de bombo, la derecha de caja. Con la grabación.', 'mesa', { cam: 'ane' }),
      { jam: { bpm: 80, compases: 8, cancion: 'ni-la-miras', desde: 5, patron: { mesa: 'x.x.', vaso: '.x.x' } }, pista: 'Pie-mano en la mesa, con la grabación', ok: A('Hasta en una mesa se nota quién lleva el pulso.', 'mesa'), otraVez: 'Izquierda en el uno, derecha en el dos. Otra vez.' },
      A('Y el bombo en todos los pulsos, que es lo que vamos a aprender mañana. Cuatro en el suelo: la mano izquierda en los cuatro.', 'mesa'),
      { jam: { bpm: 90, compases: 8, cancion: 'la-furgoneta', desde: 5, patron: { mesa: 'xxxx', vaso: '.x.x' } }, pista: 'Cuatro en el suelo, en la mesa', ok: I('Esa es la mía. Se nota que es buena hasta en una mesa.', 'mesa'), otraVez: 'La izquierda en los cuatro, sin parar. Otra vez.' },
      { otra: 'Otra vez en la mesa' },
      A('Mañana, en el garaje: el pie manda.', 'mesa', { cam: 'ane' }),
      { fin: '/cine/ep2-clase', boton: 'Seguir' },
    ],
  },

  // ================= 2 · LA CLASE (sábado, el garaje): el pie manda =================
  'ep2-clase': {
    titulo: 'Episodio 2', sub: 'El pie manda', ...GARAJE,
    guion: [
      { titulo: 'Episodio 2', sub: 'El pie manda' },
      { pagina: [
        N('Sábado. Tu garaje. Ane llega con una cuerda de guitarra nueva en el bolsillo y la tira encima de la lavadora.', { foco: '50% 55%' }),
        { pj: { ane: { pose: 'saluda', x: 55 } }, p: 'ane', t: 'Para Iker. Que no se entere de que se la he comprado yo. Hoy, tu pie.' },
      ] },
      { cam: 'ane', poses: { ane: 'explica' } },
      A('Hoy tu pie manda. Pero antes, cómo se sienta un pedal.', 'saluda'),
      { reel: 'pedal', p: 'ane', t: 'El pedal tiene una maza que golpea el parche y un resorte que la devuelve. Con el talón abajo, todo el pie apoyado: control. Con el talón arriba, pega toda la pierna: potencia. Para empezar, talón abajo.' },
      A('Dale una vez y deja que la maza vuelva sola. No la aguantes contra el parche: sonaría apagado, a cojín.', 'senala'),
      N('Ane lo explica con las manos en el aire, sin coger las baquetas. Siempre lo explica así.'),
      { elige: [{ t: 'Tócalo tú, anda.', r: A('No. Tú.', 'base') }, { t: 'Vale, yo.', r: A('Eso.', 'rie') }], defecto: 1, tiempo: 8 },
      { toca: 'bd', pista: 'Pisa el pedal una vez', ok: A('Eso. Y la maza vuelve sola.', 'rie') },
      A('Bombo en cada pulso con el click. El tronco quieto: se mueve solo el pie. Y el pedal tiene un pequeño viaje: empieza a pisar un pelín antes de lo que parece.'),
      { jam: { ...CLICK, compases: 2, patron: { bd: 'xxxx' }, partitura: true, escalera: ESC }, pista: 'Bombo en cada pulso, con el click', ok: A('Ese es el pie.', 'rie'), otraVez: 'Casi. Pisa justo con el click, ni antes ni después. Otra vez.' },
      A('Ahora con el talón arriba: el talón despegado, y pega toda la pierna. Suena más fuerte y cansa más. Compara.', 'senala'),
      { jam: { ...CLICK, compases: 2, patron: { bd: 'xxxx' }, partitura: true }, pista: 'Bombo en cada pulso, talón arriba', ok: A('¿Notas la diferencia? Abajo, control; arriba, potencia. Hoy, abajo.', 'rie') },
      // --- Las variaciones del bombo
      A('Pie y mano, con partitura: el bombo, abajo; la caja, arriba. Es lo de la semana pasada, pero ahora el pie sabe lo que hace.'),
      { jam: { ...CLICK, compases: 4, patron: PM, partitura: true, escalera: ESC }, pista: 'Pie, mano, pie, mano', ok: A('Y ahora las variaciones: el mismo ritmo con el bombo cambiando de sitio.', 'rie'), otraVez: 'Pie en el uno, mano en el dos. Otra vez.' },
      A('Bombo en el uno, el dos y el tres. La caja no se mueve: dos y cua. Es el ritmo de media canción de pop.', 'senala', { pizarra: { patron: B123 } }),
      { jam: { ...CLICK, compases: 4, patron: B123, partitura: true, escalera: ESC }, pista: 'Bombo en 1, 2 y 3', ok: A('Esa es. Fíjate: en el dos pisas y pegas a la vez.', 'rie'), otraVez: 'Uno, dos, tres con el pie; dos y cua con la mano. Otra vez.' },
      A('Y el truco de las discotecas. Cuatro en el suelo: el bombo en los cuatro pulsos. Lo que hace bailar a toda una sala.', 'senala', { pizarra: { patron: SUELO } }),
      { jam: { ...CLICK, compases: 4, patron: SUELO, partitura: true, escalera: [70, 80, 90, 100] }, pista: 'Cuatro en el suelo', ok: A('Eso es una discoteca entera, en tu garaje.', 'rie'), otraVez: 'Casi. Que el pie no se adelante: pisa con el click.' },
      { otra: 'Otra vez cuatro en el suelo' },
      // --- Juegos: eco con el pie
      A('Juego: eco. Yo toco un compás con el pie y tú lo repites. Sin partitura, a oído.', 'rie'),
      ...eco({ bd: 'x.xx' }, 'Repítelo: bombo en 1, 3 y cua', A('¡Eco! Otro.'), 'Casi: uno, tres y cua. Otra vez.'),
      ...eco({ bd: 'xx.x' }, 'Repítelo: bombo en 1, 2 y cua', A('Ese es difícil. Otro.'), 'Uno, dos y cua. Otra vez.'),
      ...eco({ bd: 'x..x', sd: '.x..' }, 'Repítelo: bombo 1 y cua, caja en 2', A('Tienes pie. Y oído.', 'rie'), 'Bombo uno y cua, caja en el dos. Otra vez.'),
      // --- Las manos: singles en el pad
      A('Las manos no se olvidan. Singles: derecha, izquierda, derecha, izquierda, a corcheas, en la caja. Que las dos suenen igual.', 'senala', { pizarra: { patron: { sd: 'xxxxxxxx' }, sub: 2 } }),
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxxxxxx' }, sub: 2, partitura: true, escalera: [70, 80, 90] }, pista: 'Singles a corcheas, D I D I', ok: A('Si la izquierda suena más floja, baja la derecha. No subas la débil.', 'rie'), otraVez: 'Suelta la muñeca y que rebote. Otra vez.' },
      // --- La canción con el bombo nuevo
      A('Y ahora «La furgoneta» con el bombo en todas. La estrofa, ocho compases, a noventa, con la grabación de los otros.', 'explica', { pizarra: { patron: SUELO } }),
      { jam: { bpm: 90, compases: 8, cancion: 'la-furgoneta', desde: 5, patron: SUELO, partitura: true }, pista: '«La furgoneta», la estrofa: cuatro en el suelo', ok: A('Iker va a decir que así suena mejor que con él. Y es verdad.', 'rie'), otraVez: 'Bombo en los cuatro, caja en dos y cua. Otra vez.' },
      A('Entera. Treinta y seis compases. En la parada, para todo el mundo: tú también.', 'explica'),
      { jam: { bpm: 90, compases: 36, abierto: true, cancion: 'la-furgoneta', desde: 1, patron: SUELO, partitura: true, minimo: 0.5, sucesos: SUC_FUR }, pista: '«La furgoneta» entera, cuatro en el suelo', ok: A('Entera. Con el pie. La semana pasada el pie era un adorno.', 'rie'), otraVez: 'Otra vez entera. Si te pierdes, bombo en los cuatro hasta que vuelvas.' },
      { otra: 'Otra vez entera' },
      A('Me voy a llevarle la cuerda a Iker antes de que compre otra de las malas. Tú, el pie: tres cosas, y el juego del final.', 'rie'),
      { sale: 'ane', cam: 'todos' },
      { fin: '/cine/ep2-solo', boton: 'Seguir' },
    ],
  },

  // ================= 3 · A SOLAS (el garaje, sin Ane): el pie, el silencio y Don Eusebio =================
  'ep2-solo': {
    titulo: 'Episodio 2', sub: 'A solas', ...SOLO,
    guion: [
      { titulo: 'Episodio 2', sub: 'A solas' },
      N('Tú solo. Uno: bombo a negras, con el tronco quieto, subiendo el tempo mientras salga limpio.'),
      { jam: { ...CLICK, compases: 4, patron: { bd: 'xxxx' }, partitura: true, escalera: [70, 80, 90, 100] }, pista: 'Bombo en cada pulso', otraVez: 'Otra vez: se mueve solo el pie.' },
      N('Dos: el desafío de silencio con el pie. El tercer compás, sin click.'),
      { jam: { ...CLICK, compases: 4, patron: { bd: 'xxxx' }, partitura: true, mudo: [2] }, pista: 'El tercer compás, sin click', otraVez: 'Otra vez. En el compás mudo, sigue contando por dentro.' },
      N('Tres: las tres variaciones seguidas, sin parar a pensar. Pie-mano, bombo en 1-2-3, cuatro en el suelo.'),
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: PM, partitura: true }, pista: 'Pie-mano', otraVez: 'Otra vez. Pie en el uno, mano en el dos.' },
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: B123, partitura: true }, pista: 'Bombo en 1, 2 y 3', otraVez: 'Otra vez. Uno, dos, tres.' },
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: SUELO, partitura: true }, pista: 'Cuatro en el suelo', otraVez: 'Otra vez. El pie en los cuatro.' },
      N('Y las manos, que no se olviden: singles a corcheas, cuatro compases.'),
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: { sd: 'xxxxxxxx' }, sub: 2, partitura: true, escalera: [80, 90, 100] }, pista: 'Singles, D I D I', otraVez: 'Otra vez, más suave.' },
      // --- Don Eusebio
      { pagina: [
        N('Las ocho menos cinco. Llaman a la puerta de la lonja. Tres golpes secos.', { foco: '50% 55%', zoom: 1.2 }),
        N('Don Eusebio, el vecino, el de la tienda de música. Lleva desde el sábado oyéndote. Esperas una queja.', { foco: '50% 40%', zoom: 1.4 }),
        N('Trae una caja de cartón: sordinas de goma y unos platos de bajo volumen, con agujeros. «Para practicar. Para tocar de verdad, el local».', { foco: '50% 60%', zoom: 1.3, ono: '¡TOC TOC!' }),
        N('Se va sin decir nada más. En la caja, debajo de las sordinas, unas baquetas gastadas con un nombre a boli: UNAI.', { foco: '50% 70%', zoom: 1.6 }),
      ] },
      N('Con las sordinas puestas, la batería suena a la mitad. Tu madre no se entera. Pruébalo: cuatro en el suelo, a noventa.'),
      { jam: { ...CLICK, bpm: 90, compases: 4, patron: SUELO, partitura: true }, pista: 'Cuatro en el suelo, con sordinas', otraVez: 'Otra vez. El pie en los cuatro.' },
      // --- El juego: pie-mano cada vez más rápido
      N('El juego del final. Pie-mano desde setenta, cada dos compases más rápido, hasta que falles dos seguidos. Apunta hasta dónde llegas.'),
      { jam: { bpm: 70, click: true, aguante: true, subida: 5, cada: 2, patron: PM, partitura: true }, pista: 'AGUANTE: pie-mano, cada vez más rápido', ok: N('Apúntalo. Ane va a preguntar.') },
      { otra: 'Otra vez', sigue: 'Ya está' },
      N('Se oye la furgoneta. Ane vuelve con Iker, con la cuerda nueva puesta y cara de no haberla pagado.'),
      { fin: '/cine/ep2-local', boton: 'Seguir' },
    ],
  },

  // ================= 4 · EL ENSAYO (martes, el local): la cuerda, el fill, el crash y las canciones enteras =================
  'ep2-local': {
    titulo: 'Episodio 2', sub: 'El ensayo', ...LOCAL,
    guion: [
      { titulo: 'Episodio 2', sub: 'El ensayo' },
      { pagina: [
        N('Martes, siete y media. El local huele a cable quemado y a pizza de ayer. Faltan 22 días.', { foco: '50% 60%' }),
        { pj: { leire: { pose: 'animo', x: 60 } }, p: 'leire', t: 'Hoy, el riff de Iker.' },
        { pj: { iker: { pose: 'brazos', x: 45 } }, p: 'iker', t: 'El riff de Iker, nada: ¡es de TODOS!', zoom: 1.3 },
      ] },
      { cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
      { espera: 1.2 },
      A('«Ni la miras», la estrofa, a ochenta. Yo cuento. Si algo pasa, vosotros no paráis. Tú menos que nadie.', 'explica', { cam: 'ane', pizarra: { patron: PM } }),
      { jam: { bpm: 80, compases: 8, cancion: 'ni-la-miras', desde: 5, patron: PM, partitura: true,
        sucesos: [
          { compas: 5, poses: { iker: 'susto' }, dice: { p: 'iker', t: '¡¡ME HAN ROTO UNA CUERDA!!' }, sello: '¡SE ROMPE!', color: '#fb923c' },
          { compas: 6, poses: { leire: 'animo' }, dice: { p: 'leire', t: '¡NO PARES!' } },
          { compas: 7, poses: { iker: 'rie' }, sello: '¡LA CANCIÓN SIGUE!', color: '#4ade80' },
        ] },
        pista: 'Pie y mano con la banda. Pase lo que pase: no pares', reac: REAC,
        ok: A('Eso. Una cuerda no es una canción.', 'rie', { cam: 'ane' }), otraVez: 'Casi. Aunque se rompa algo, la canción sigue. Otra vez.' },
      I('Para tu información: la cuerda venía floja de fábrica.', 'brazos', { cam: 'iker' }),
      L('Para la tuya: tú la apretaste. Dos veces.', 'rie', { cam: 'leire' }),
      A('Y ahora, un fill: el compás de la bandera. En el último compás de cada cuatro, caja en cada pulso: avisa de que viene algo.', 'explica', { cam: 'ane', pizarra: { patron: { sd: 'xxxx' } } }),
      { jam: { bpm: 80, compases: 4, cancion: 'ni-la-miras', desde: 9, patron: PM, ultimo: { bd: 'x...', sd: 'xxxx' }, partitura: true, sucesos: [{ compas: 4, sello: '¡EL FILL!', color: '#fde047' }] }, pista: 'Compás 4: fill de negras en la caja', ok: L('¡Eso suena a banda de verdad!', 'animo'), otraVez: 'Casi. En el último compás, caja en los cuatro pulsos. Otra vez.' },
      { reel: 'crash', p: 'ane', t: 'Y el crash en el uno: el cartel luminoso de la canción. El fill dice «viene algo»; el crash, «ya está aquí».' },
      { jam: { bpm: 80, compases: 4, cancion: 'ni-la-miras', desde: 17, patron: { cr: 'x...', bd: 'x.x.', sd: '.x.x' }, partitura: true }, pista: 'Crash en el uno, pie y mano: el estribillo', ok: A('El fill avisa; el crash firma.', 'senala'), otraVez: 'Casi. El crash cae en el uno de cada compás.' },
      // --- Las canciones enteras
      L('Entera. Y con el fill antes de cada estribillo, que para eso lo has aprendido.', 'animo', { cam: 'leire' }),
      { jam: { bpm: 80, compases: 42, abierto: true, cancion: 'ni-la-miras', desde: 1, patron: PM, partitura: true, minimo: 0.5, sucesos: SUC_NLM }, pista: '«Ni la miras» entera, pie-mano', reac: REAC, ok: A('Entera, y con el pie mandando.', 'rie'), otraVez: 'Otra vez entera. Si te pierdes, busca el bajo.' },
      { otra: 'Otra vez entera' },
      I('La mía. Con el bombo en todas, que me han dicho que ya sabes. A noventa y seis.', 'brazos', { cam: 'iker' }),
      { jam: { bpm: 96, compases: 36, abierto: true, cancion: 'la-furgoneta', desde: 1, patron: SUELO, partitura: true, minimo: 0.5, sucesos: SUC_FUR }, pista: '«La furgoneta» entera, cuatro en el suelo', reac: REAC, ok: I('Vale. Con el bombo en todas suena a canción mía.', 'rie'), otraVez: 'Bombo en los cuatro, sin parar. Otra vez.' },
      { otra: 'Otra vez «La furgoneta»' },
      L('Y la mía, para bajar pulsaciones. Despacio.', 'animo', { cam: 'leire' }),
      { jam: { bpm: 65, compases: 36, abierto: true, cancion: 'la-lenta', desde: 1, patron: PM, partitura: true, minimo: 0.5, sucesos: [{ compas: 13, sello: '¡ESTRIBILLO!' }, { compas: 21, sello: 'PUENTE', color: '#60a5fa' }, { compas: 25, sello: '¡ESTRIBILLO!' }, { compas: 33, sello: '¡FINAL!', color: '#f97316' }] }, pista: '«La lenta» entera, pie-mano', reac: { leire: 'animo', ane: 'rie' }, ok: L('Gracias. A Iker nunca le sale tan despacio.', 'animo'), otraVez: 'Despacio. Pie en el uno, mano en el dos. Otra vez.' },
      { otra: 'Otra vez «La lenta»' },
      // --- Preguntas
      I('A ver si te ha entrado algo. ¿Quién le puso el pedal al bombo?', 'brazos', { cam: 'iker' }),
      { elige: [
        { t: 'William Ludwig, en 1909', r: I('Correcto. Y gracias a él una persona suena como tres. Tú, de momento, como una y media.', 'rie') },
        { t: 'John Bonham', r: A('Bonham lo tocaba como nadie, pero el pedal es de Ludwig, en 1909.') },
        { t: 'Txomin', r: L('Txomin le pone pedales a todo, pero no. Ludwig, 1909.', 'rie') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      L('¿Y el cuatro en el suelo?', 'base', { cam: 'leire' }),
      { elige: [
        { t: 'Bombo en los cuatro pulsos', r: L('¡Esa! Lo que hace bailar a una sala.', 'animo') },
        { t: 'Caja en los cuatro pulsos', r: A('No: el bombo en los cuatro. La caja sigue en el dos y el cua.') },
        { t: 'Tocar sentado en el suelo', r: I('Ja. El bombo en los cuatro pulsos. Lo acabas de tocar en mi canción.', 'rie') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      // --- Cierre: Unai
      I('Si mi cuerda fuera tan buena como tu pedal…', 'brazos', { cam: 'iker' }),
      L('Si tu cuerda fuera tan buena como tu orgullo, no se rompía.', 'rie', { cam: 'leire' }),
      N('Iker se queda mirando la cuerda rota, en la mano. Algo se le ha pasado por la cabeza.', { cam: 'iker' }),
      I('Esta cuerda la rompió Unai una vez. Igual, en el mismo sitio.', 'susto'),
      A('Cambiemos de tema.', 'base', { cam: 'ane' }),
      { pagina: [
        N('Al recoger, Iker saca el móvil y escribe «Unai» en el buscador. Lo cierra rápido.', { foco: '70% 50%', zoom: 1.5 }),
        { pj: { iker: { pose: 'base', x: 50 } }, p: 'iker', t: 'Nada.', zoom: 1.3 },
        N('Faltan 21 días. En tu garaje, debajo de las sordinas, unas baquetas con un nombre a boli.', { foco: '50% 60%', zoom: 1.3 }),
      ] },
      { musica: 'suave', cam: 'todos', fin: '/', boton: 'Volver al garaje' },
    ],
  },
};
