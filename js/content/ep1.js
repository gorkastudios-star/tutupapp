// EPISODIO 1 · «Cua, como un pato» — la hora 1 del curso contada como novela gráfica en seis escenas LARGAS:
// el bar (conoceros y la teoría hablando), tu garaje con Ane (sesión larga con ratos a solas), el local con la banda,
// tu garaje otra vez (corcheas, charles, el ritmo), el bar (charla y preguntas) y la prueba en el local.
// Contenido: docs/curso-hora-1.md. Cómo se cuenta: docs/novela-grafica.md. Reglas: docs/pedagogia-bateria.md.
const IMG = n => `img/cine/${n}.webp`;
// El bar en capas: fondo sin mesa, Ane de cintura para arriba detrás, y la mesa delante del todo (es el instrumento: la mesa es la caja y el vaso, el charles)
const BAR = { fondo: IMG('bar2'), fondoMal: IMG('bar'), kit: IMG('mesa'), sentados: 'mesa',
  sitio: { ane: { x: 50, pies: 84, alto: 80 } },
  piezas: { mesa: { x: 40, y: 72, w: 62, h: 44, nombre: 'La mesa' }, vaso: { x: 76, y: 40, r: 11, nombre: 'El vaso' } } };
const GARAJE = { fondo: IMG('garaje'), fondoMal: IMG('local'), kit: IMG('kit'), sitio: { ane: { x: 24, pies: 90, alto: 66 } } };
const LOCAL = { fondo: IMG('local'), fondoMal: 'img/comic/sala-garaje.webp', kit: IMG('kit'), sitio: { ane: { x: 22, pies: 88, alto: 64 }, leire: { x: 50, pies: 86, alto: 60 }, iker: { x: 78, pies: 88, alto: 65 } } };
const A = (t, pose = 'explica', extra = {}) => ({ p: 'ane', pose, t, ...extra });
const As = (t, extra = {}) => ({ p: 'ane', pose: 'sentada', t, ...extra }); // Ane sentada (el bar)
const L = (t, pose = 'base', extra = {}) => ({ p: 'leire', pose, t, ...extra });
const I = (t, pose = 'base', extra = {}) => ({ p: 'iker', pose, t, ...extra });
const N = (t, extra = {}) => ({ narra: t, ...extra });
const CLICK = { bpm: 70, click: true, banda: false };
const ESC = [70, 80, 90]; // 8/11: Gorka pide que el arranque no sea tan lento

export const EP1_SECUENCIA = ['ep1-bar', 'ep1-garaje', 'ep1-local', 'ep1-garaje2', 'ep1-bar2', 'ep1-prueba'];
export const EP1_TITULOS = { 'ep1-bar': 'El bar', 'ep1-garaje': 'Tu garaje con Ane', 'ep1-local': 'El local: primer ensayo', 'ep1-garaje2': 'Tu garaje: el ritmo', 'ep1-bar2': 'El bar: la charla', 'ep1-prueba': 'El local: la prueba' };

export const EP1 = {
  // ---------- 1 · EL BAR (largo): os conocéis y, hablando, la teoría del pulso, el tempo y el compás ----------
  'ep1-bar': {
    titulo: 'Episodio 1', sub: 'Cua, como un pato', ...BAR, ausentes: ['ane'],
    guion: [
      { titulo: 'Episodio 1', sub: 'Cua, como un pato' },
      // Empiezas tú solo en el bar, ya jugando: suena una canción en bucle y tienes que seguir su ritmo con las pajitas;
      // cuando te salen dos compases seguidos, llega Ane (sin bajo, sentada). Ane no está antes (ausentes: ['ane']).
      { cam: 'todos' },
      N('Viernes por la tarde. El bar de Txomin, el del barrio. Estás tú solo, con una mesa de madera, dos pajitas y una canción sonando de fondo.'),
      N('Sin darte cuenta, empiezas a seguir su ritmo con las pajitas. Pulso a pulso, en la mesa.'),
      { jam: { bpm: 76, compases: 2, patron: { mesa: 'xxxx' }, click: false, sinCuenta: true, bucle: true, minimo: 0.7 },
        pista: 'Sigue el ritmo de la canción: un golpe en cada pulso', 
        ok: { entra: 'ane', p: 'ane', pose: 'sentada', t: 'Eso que haces con las pajitas… ¿sabes que vas a tempo?' } },
      As('No, no pares. Que Txomin ya le ha cogido el gusto.'),
      { portada: { num: 'Episodio 1', titulo: 'Cua, como un pato', sub: 'Una novela gráfica para aprender batería', fondo: IMG('bar'), foco: '50% 90%' } },
      { cam: 'ane', poses: { ane: 'sentada' } },
      As('Soy Ane. ¿Puedo sentarme? Es que si me quedo de pie Txomin cree que voy a pedir.'),
      { elige: [
        { t: 'Hola… ¿a tempo?', r: As('A tempo: que llevas el pulso sin enterarte. Eso no se enseña. Lo demás, sí.') },
        { t: '¿Qué pasa, Ane?', r: As('Pasa que mi banda se ha quedado sin batería. Y tú tienes manos.') },
        { t: '(Seguir tamborileando)', r: As('Vale, vale. Sigue, que suena bien. Te espero.') },
      ], defecto: 0 },
      As('Te cuento. Tengo una banda: Leire canta, Iker hace ruido con la guitarra, y yo toco el bajo. Nuestro batería, Unai, se ha ido a Berlín. A hacer «sonido para series». Tres días antes de que nos dieran las fiestas.'),
      As('Las fiestas del barrio son en un mes. Txomin nos ha metido en el cartel. Y en el cartel también está Modo Avión.'),
      { elige: [
        { t: '¿Quiénes son Modo Avión?', r: As('Cuatro tíos con una caja de ritmos y mucho flequillo. No fallan una nota porque no tocan ninguna.') },
        { t: '¿Y qué tiene que ver conmigo?', r: As('Que sin batería no hay banda. Y tú llevas diez minutos sin perder el pulso con dos pajitas.') },
      ], defecto: 0, tiempo: 12 },
      As('Yo toco la batería desde pequeña, pero en esta banda hace falta bajo. Así que el bajo lo pongo yo y la batería te la enseño yo. ¿Trato?'),
      { elige: [
        { t: 'Trato.', r: As('Trato. Primero, lo básico: ¿cómo te llamas?', { pose: 'sentada' }) },
        { t: 'No tengo batería.', r: As('Tienes un garaje. Y yo tengo una batería que no cabe en mi casa. Mañana te la llevo. ¿Cómo te llamas?') },
      ], defecto: 0, tiempo: 12 },
      { nombre: true },
      As('Encantada. Buen nombre para un cartel.'),
      As('Antes de nada: ¿chica o chico? Para no liarme con los carteles.'),
      { elige: [
        { t: 'Chica', pon: { genero: 'chica', look: 'chica-1' } },
        { t: 'Chico', pon: { genero: 'chico', look: 'chico-1' } },
      ], defecto: 0, tiempo: 20 },
      As('Y dime cómo eres, que te tengo que reconocer en el local.'),
      { look: true },
      As('Esto va a ser como un cómic, ¿sabes? Txomin colecciona. ¿De qué color quieres las páginas?'),
      { elige: [
        { t: 'Papel viejo', pon: { papel: '#f3ecd8' } },
        { t: 'Blanco', pon: { papel: '#ffffff' } },
        { t: 'Noche', pon: { papel: '#1e1b4b' } },
        { t: 'Rosa chicle', pon: { papel: '#fbcfe8' } },
      ], defecto: 0, tiempo: 20 },
      As('Una cosa más, para hablarte como toca: ¿cuántos años tienes?'),
      { elige: [
        { t: 'Menos de 12', pon: { edad: 'peque' }, r: As('Genial. Clases cortas y mucho juego. Y nada de aburrirse.') },
        { t: 'Entre 12 y 17', pon: { edad: 'joven' }, r: As('Mi edad cuando empecé. Vamos al grano, pero sin prisa.') },
        { t: '18 o más', pon: { edad: 'adulto' }, r: As('Perfecto: te cuento el porqué de las cosas y practicamos con cabeza.') },
      ], defecto: 1, tiempo: 20 },
      As('¿Has tocado la batería alguna vez?'),
      { elige: [
        { t: 'Nunca', pon: { nivel: 'cero' }, r: As('Perfecto: empezamos de cero y bien.') },
        { t: 'Un poco, de oído', pon: { nivel: 'oido' }, r: As('Mejor: el oído ya lo tienes. Falta el resto.') },
        { t: 'Sé leer partituras', pon: { nivel: 'lee' }, r: As('Pues vas a ir rápido. Pero el pulso lo repasamos igual.') },
      ], defecto: 0, tiempo: 20 },
      As('Y la pregunta importante. Si yo fuera un genio de la lámpara y pudiera concederte un deseo con la batería, ¿cuál sería?'),
      { elige: [
        { t: 'Tocar en un concierto', pon: { deseo: 'bolo' }, r: As('Las fiestas del barrio son en un mes. Apuntado.') },
        { t: 'Tocar mis canciones favoritas', pon: { deseo: 'canciones' }, r: As('Pues todo lo que aprendas lo aplicamos a tus canciones. Apuntado.') },
        { t: 'Tocar con mis amigos', pon: { deseo: 'amigos' }, r: As('Para eso está la banda. Apuntado.') },
        { t: 'Ser el mejor de la clase', pon: { deseo: 'mejor' }, r: As('Entonces, cinco minutos todos los días. Apuntado.') },
      ], defecto: 0, tiempo: 20 },
      // --- La teoría, hablando y tamborileando en la mesa
      N('Txomin trae dos refrescos. «Invita la casa, si os calláis con las pajitas». No os calláis.'),
      { reel: 'pulso', p: 'ane', t: 'Vamos con lo primero, que para esto no hace falta batería. Toda la música tiene un latido regular: el pulso. Es lo que te hace mover el pie sin pensar. Toca el corazón en cada latido.' },
      As('Ahora con las pajitas. Yo cuento, tú das un golpe en la mesa en cada número. Un, dos, tres… y cua.'),
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: { mesa: 'xxxx' }, escucha: true, cuenta: true }, pista: 'Escucha y cuenta: un, dos, tres, cua' },
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: { mesa: 'xxxx' }, escalera: [60, 70, 80] }, pista: 'Tamborilea en la mesa en cada número', ok: As('Eso es ir a tempo. Txomin, apunta: ya tenemos batería.'), otraVez: 'Casi. Escucha un compás entero antes de entrar y pega encima del click. Otra vez.' },
      As('¿Has oído que digo «cua» y no «cuatro»? Es a propósito. «Cuatro» tiene dos sílabas y no cabe en un pulso a velocidad normal. «Cua» es una: como un pato.'),
      { elige: [
        { t: '¿Y «un» en vez de «uno»?', r: As('Lo mismo: una sílaba por pulso. Un, dos, tres, cua. Los números se dicen con el click, no después.') },
        { t: 'Cua. Como un pato. Vale.', r: As('Como un pato. No se te va a olvidar en la vida.') },
      ], defecto: 0, tiempo: 12 },
      { reel: 'tempo', p: 'ane', t: 'La velocidad del pulso es el tempo, y se mide en BPM: pulsos por minuto. A sesenta hay uno cada segundo; a ciento veinte, dos por segundo. Toca el metrónomo para cambiarlo.' },
      As('Pregunta de bar: la canción que suena ahora… ¿va rápida o lenta? Cuenta los pulsos.'),
      { elige: [
        { t: 'Unos 70: tranquila', r: As('Más o menos. Ochenta, diría yo. Para empezar vamos a ir entre sesenta y setenta, que es donde se aprende.') },
        { t: 'Unos 140: rápida', r: As('Cuenta otra vez con el pie: va a unos ochenta. Las de bailar van a ciento veinte o más.') },
      ], defecto: 0, tiempo: 12 },
      As('Y esto, el click. Un metrónomo. No es un enemigo: es el compañero que nunca se adelanta ni se atrasa. El batería es el metrónomo de la banda, así que primero tiene que llevarse bien con el de verdad.'),
      { reel: 'adelantar', p: 'ane', t: 'Si pegas antes del click, te adelantas: lo típico de los nervios. Si pegas después, te atrasas. Nadie lo clava siempre; lo que cuenta es caer encima casi siempre. Pruébalo con el dedo.' },
      { reel: 'compas', p: 'ane', t: 'Los pulsos se agrupan en compases. El primero de cada grupo suena más importante: es el uno. Hay compases de dos, de tres, de cuatro, de seis… El vals va en tres. Casi todo el rock y el pop van en cuatro.' },
      As('No es que el cuatro sea «el de verdad». Es el más común. Escucha: Txomin ha puesto un vals para fastidiar. Cuenta: ¿en cuántos va?'),
      { elige: [
        { t: 'En tres', r: As('En tres: un-dos-tres, un-dos-tres. Hoy no lo usamos, pero existe. Txomin, gracias.') },
        { t: 'En cuatro', r: As('Cuenta otra vez: un-dos-tres, un-dos-tres. Son tres. El de cuatro es el nuestro, pero no el único.') },
      ], defecto: 0, tiempo: 12 },
      As('Última de hoy con las pajitas: un golpe en cada número, pero el uno más fuerte. Así se nota dónde empieza cada compás.'),
      { jam: { ...CLICK, bpm: 70, compases: 2, patron: { mesa: 'xxxx' }, escalera: [70, 80] }, pista: 'Mesa en cada pulso; el uno, más fuerte', ok: As('Ya sabes contar como un músico. Y Txomin ya nos odia un poco.'), otraVez: 'Casi. Cuenta en voz alta: un, dos, tres, cua. Otra vez.' },
      As('Mañana a las cinco, en tu garaje. Te llevo la batería. Trae ganas; las baquetas las pongo yo.', { pose: 'sentada' }),
      { pagina: [
        N('Al salir, el cartel de las fiestas en la puerta: «Sábado 6: MODO AVIÓN · TXOMIN BAND (nombre provisional)».', { foco: '80% 40%', zoom: 1.6 }),
        { pj: { ane: { pose: 'senala', x: 50 } }, p: 'ane', t: '«Nombre provisional». Hay que arreglar muchas cosas en un mes.', zoom: 1.2 },
      ] },
      { fin: '/', boton: 'Al garaje' },
    ],
  },

  // ---------- 2 · TU GARAJE CON ANE (largo): tocar ya, sentarse, baquetas, rebote, la caja, leer, el bombo; con ratos a solas ----------
  'ep1-garaje': {
    titulo: 'Episodio 1', sub: 'Tu garaje', ...GARAJE,
    guion: [
      { titulo: 'Episodio 1', sub: 'Tu garaje' },
      { pagina: [
        N('Sábado, cinco de la tarde. Tu garaje. La bici cuelga de la pared desde 2019.', { foco: '20% 40%', zoom: 1.5 }),
        N('Una furgoneta prestada, una batería granate de quinta mano y Ane sudando.', { foco: '50% 55%', ono: '¡CLONC!' }),
        { pj: { ane: { pose: 'saluda', x: 60 } }, p: 'ane', t: 'Es la de Unai. Me la dejó «hasta que vuelva». No va a volver.' },
        { pj: { ane: { pose: 'senala', x: 45, alto: 95 } }, p: 'ane', t: 'Y hoy no hay teoría hasta que toques algo. Palabra.', zoom: 1.2 },
      ] },
      { cam: 'ane', poses: { ane: 'saluda' } },
      // 8/11 (Gorka): se arranca con el ritmo entero, a oído; luego se desmonta pieza a pieza
      A('Siéntate como te sea cómodo y coge las baquetas sin apretar. Lo demás, luego. Escucha esto: es el ritmo que suena en media radio.', 'saluda', { pizarra: { patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2 } }),
      { jam: { ...CLICK, bpm: 76, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, escucha: true, partitura: true }, pista: 'Escucha: el ritmo básico' },
      A('Ahora tú, a oído y sin pensar. La derecha en el charles sin parar, el pie en el uno y el tres, la izquierda en el dos y el cua. Si sale a medias, vale.', 'senala'),
      { jam: { ...CLICK, bpm: 76, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true, minimo: 0.4 }, pista: 'El ritmo entero, a oído', ok: A('¿Ves? Ya suena a batería. Ahora lo desmontamos pieza a pieza y lo tocamos bien, que es lo que cuesta.', 'rie'),
        otraVez: 'Tranqui, es el primer día. Charles sin parar, pie en el uno, mano en el dos. Otra vez.' },
      A('Lo mínimo del ritmo: bombo, caja, bombo, caja. Pie en el uno, mano en el dos.', 'senala'),
      { jam: { ...CLICK, bpm: 76, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' } }, pista: 'Pie, mano, pie, mano', ok: A('Eso que acabas de tocar está debajo de la mitad de las canciones de la radio. Ahora vamos a entender por qué funciona y a tocarlo bien.', 'rie'),
        otraVez: 'Tranqui. Pie en el uno, mano en el dos. Otra vez, a oído.' },
      A('Ahora sí, dos cosas antes de seguir: sentarse bien y coger bien las baquetas. Si esto sale mal el primer día, se arrastra años.'),
      { reel: 'postura', p: 'ane', t: 'El taburete: los muslos horizontales o un poco hacia abajo, la rodilla cerca de noventa grados. Si las rodillas te quedan más altas que la cadera, está bajo. Es el error más común.' },
      A('Espalda recta, hombros sueltos, y una ligera inclinación hacia delante desde la cadera. Primero el taburete; luego los pedales y la caja se ponen donde caen los pies y las manos, no al revés.'),
      { elige: [
        { t: '¿Y la caja a qué altura?', r: A('Entre las rodillas, un poco más alta que ellas, horizontal o inclinada un pelín hacia ti.') },
        { t: 'Vale, ya estoy.', r: A('Perfecto. Ahora, las baquetas.', 'rie') },
      ], defecto: 1, tiempo: 10 },
      { reel: 'baquetas', p: 'ane', t: 'Estas son cinco A: el tamaño de toda la vida. El número va al revés de lo que parece: cuanto más bajo, más gorda. La siete A es fina; la dos B, gorda. Si tienes las manos pequeñas, siete A.' },
      { reel: 'agarre', p: 'ane', t: 'Las dos manos cogen igual. Pulgar e índice pinzan la baqueta a un tercio del final: ese punto es el fulcro, el eje del rebote. Los otros tres dedos la rodean sin apretar: están para controlar, no para sujetar.' },
      A('Error número uno: apretar. Si aprietas, la baqueta no rebota, el sonido se apaga y el brazo se cansa en dos minutos. Palmas un poco hacia el suelo, codos sueltos.', 'senala'),
      { reel: 'rebote', p: 'ane', t: 'Y el secreto de todo: el rebote. Deja caer la baqueta sobre la caja desde veinte centímetros soltando la muñeca. Tiene que botar sola, como un balón.' },
      { toca: 'sd', pista: 'Deja caer la baqueta en el centro de la caja y que rebote', ok: A('¿Ha vuelto sola arriba? Eso es el golpe básico: sube, baja desde la muñeca, pega en el centro y vuelve sola. No se clava en el parche.', 'rie') },
      A('Y ya que estamos: tapones. La caja pasa de cien decibelios. Yo llevo estos desde los catorce y oigo mejor que Iker, que no lleva.', 'senala'),
      A('Caja a negras con el click: un golpe en cada número. Primero cuento un compás y entras en el uno.'),
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxx' }, escalera: ESC }, pista: 'Caja en cada pulso, con el click', ok: A('Eso es ir a tempo. ¿Ves? Lo de las pajitas servía.', 'rie'), otraVez: 'Casi. Escucha un compás entero antes de entrar y pega encima del click. Otra vez.' },
      A('Ahora alternando: derecha, izquierda, derecha, izquierda. Las dos manos tienen que sonar igual. La «mala» suena más floja al principio: normal. Se arregla practicando, no apretando.', 'senala'),
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxx' }, escucha: true }, pista: 'Escucha: caja a negras, D I D I' },
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxx' }, escalera: ESC }, pista: 'Caja a negras, alternando las manos', ok: A('Bien. ¿Las dos manos igual de fuerte? Si no, baja la fuerte, no subas la débil.'), otraVez: 'Casi. Deja que la baqueta rebote y mira el click. Otra vez.' },
      // --- Rato a solas
      A('Voy a por agua y a mirar si la furgoneta sigue donde la dejé. Tú sigue con esto un rato: tres ejercicios, sin prisa.', 'rie'),
      { sale: 'ane', cam: 'todos' }, // Ane se va de verdad: no se la ve y la cuenta la lleva el narrador
      N('Tú solo. Uno: caja a negras, dos compases, subiendo el tempo mientras salga limpio.'),
      { jam: { ...CLICK, bpm: 72, compases: 2, patron: { sd: 'xxxx' }, partitura: true, escalera: [72, 80, 88] }, pista: 'Caja en cada pulso', otraVez: 'Otra vez: escucha el click y pega justo encima.' },
      N('Dos: el desafío de silencio. Tres compases con click y uno sin él. ¿Vuelve el click donde lo esperabas?'),
      { jam: { ...CLICK, compases: 4, patron: { sd: 'xxxx' }, partitura: true, mudo: [3] }, pista: 'Cuatro compases; el último, sin click', otraVez: 'Otra vez. En el compás mudo, sigue contando por dentro.' },
      N('Tres: diez rebotes sueltos con cada mano, mirando que la baqueta vuelva sola. (Esto no lo mide nadie: es para ti.)'),
      { toca: 'sd', pista: 'Rebotes sueltos: pega y deja que vuelva', ok: N('Bien. Se oye la furgoneta. Ane vuelve.') },
      // --- Vuelve Ane: leer
      { pagina: [
        { pj: { ane: { pose: 'saluda', x: 55 } }, p: 'ane', t: 'Sigue donde la dejé. Milagro. ¿Cómo va eso?' },
        { pj: { ane: { pose: 'explica', x: 55 } }, p: 'ane', t: 'Ahora, a leer. Que luego Iker dice que los baterías no sabemos.', zoom: 1.2 },
      ] },
      { cam: 'ane', poses: { ane: 'explica' } },
      { reel: 'pentagrama', p: 'ane', t: 'Esto es un pentagrama: cinco líneas y cuatro espacios. En la batería no hay notas agudas ni graves: cada sitio es una pieza. Toca cada nota para oír su pieza.' },
      A('Y usa la clave de percusión, las dos barras, en vez de la de sol. Mira la pizarra: la caja va en el tercer espacio, con el palo hacia arriba porque es de mano. Cada bolita con palo es una negra: dura un pulso.', 'explica', { pizarra: { patron: { sd: 'xxxx' }, etiquetas: true } }),
      A('Esto es un silencio de negra: un pulso sin tocar. El silencio también se cuenta: sigues diciendo el número, pero no pegas. Lee conmigo.', 'senala', { pizarra: { patron: { sd: 'x.x.' }, etiquetas: true } }),
      { elige: [
        { t: 'Caja en 1 y 3', r: A('Eso es. Las bolitas están en el uno y el tres; en el dos y el cua hay silencio.', 'rie') },
        { t: 'Caja en 2 y 4', r: A('Mira dónde están las bolitas: debajo del uno y del tres. En el dos y el cua, silencio.') },
        { t: 'Caja en todos', r: A('Solo hay dos bolitas: uno y tres. Los otros dos pulsos son silencio.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      { jam: { ...CLICK, compases: 2, patron: { sd: 'x.x.' }, partitura: true, escalera: ESC }, pista: 'Caja en 1 y 3; en 2 y cua, silencio', ok: A('¡Eso! Has leído tu primer silencio.', 'rie'), otraVez: 'Casi. Cuenta los cuatro y pega solo en el uno y el tres.' },
      { reel: 'bordonero', p: 'ane', t: 'Ahora la caja de verdad. Debajo del parche de abajo lleva un bordonero: unos alambres tensados contra el parche. Cuando pegas arriba, el aire empuja el parche de abajo, los alambres saltan y chocan: ese chasquido seco es el «pa» de la caja.' },
      A('Y ahora al revés: caja en el dos y en el cua. Esto es importante: en el rock la caja casi siempre va ahí. Se llama backbeat. Cuando lo oigas en la radio, ya sabes lo que es.', 'senala', { pizarra: { patron: { sd: '.x.x' } } }),
      { jam: { ...CLICK, compases: 2, patron: { sd: '.x.x' }, partitura: true, escalera: ESC }, pista: 'Caja en 2 y cua: el backbeat', ok: A('Eso es el backbeat. Txomin lo baila sin saber que se llama así.', 'animo'), otraVez: 'Casi. Uno (nada), dos (caja), tres (nada), cua (caja). Otra vez.' },
      // --- Rato a solas 2
      A('Me llama Iker. Si no lo cojo, viene. Tú: el backbeat, cuatro compases, subiendo el tempo. Vuelvo en nada.', 'rie'),
      { sale: 'ane', cam: 'todos' }, // Ane se va de verdad: no se la ve y la cuenta la lleva el narrador
      N('Tú solo. El backbeat: caja en el dos y el cua, cuatro compases. Cuenta en voz alta.'),
      { jam: { ...CLICK, compases: 4, patron: { sd: '.x.x' }, partitura: true, escalera: [60, 65, 70, 75, 80] }, pista: 'El backbeat, 4 compases', otraVez: 'Otra vez. Un compás de entrada y pega en dos y cua.' },
      N('Y el desafío de silencio con el backbeat: el tercer compás, sin click.'),
      { jam: { ...CLICK, compases: 4, patron: { sd: '.x.x' }, partitura: true, mudo: [2] }, pista: 'Backbeat; el tercer compás, sin click', otraVez: 'Otra vez. En el mudo, cuenta por dentro: un, dos, tres, cua.' },
      // --- Vuelve: el bombo
      { pagina: [
        { pj: { ane: { pose: 'explica', x: 55 } }, p: 'ane', t: 'Era Iker. Quiere saber si «el nuevo» sabe quién es Bonham. Le he dicho que no te lo pregunte el martes.' },
        { pj: { ane: { pose: 'senala', x: 50 } }, p: 'ane', t: 'Ahora, el pie derecho. El bombo.', zoom: 1.3, ono: '¡PUM!' },
      ] },
      { cam: 'ane', poses: { ane: 'explica' } },
      A('El bombo es el tambor grande del suelo y se toca con un pedal: una maza que golpea el parche.'),
      { reel: 'grave', p: 'ane', t: '¿Por qué suena tan grave? Porque es el tambor más grande. Cuanto mayor es el parche, más despacio vibra, y una vibración lenta es un sonido grave. Toca los dos y compara.' },
      A('El pedal se puede tocar de dos formas. Talón abajo: todo el pie apoyado y el movimiento sale del tobillo. Más control. Talón arriba: el talón levantado y pega toda la pierna. Más potencia; es la del rock.', 'senala'),
      A('Para empezar, talón abajo: para sentir el pedal y no cargar la pierna. Dale una vez y deja que la maza vuelva sola; no la aguantes contra el parche.'),
      { toca: 'bd', pista: 'El bombo: pisa con todo el pie y deja que la maza vuelva', ok: A('¡Pum! Ese es el sonido más grave de la batería. Marca los pulsos fuertes.', 'rie') },
      A('Bombo en cada pulso con el click. El tronco quieto: se mueve solo el pie. Y el pedal tiene un pequeño viaje: empieza a pisar un pelín antes de lo que parece.', 'senala', { pizarra: { patron: { bd: 'xxxx' }, etiquetas: true } }),
      { jam: { ...CLICK, compases: 2, patron: { bd: 'xxxx' }, escucha: true, partitura: true }, pista: 'Escucha: bombo en cada pulso' },
      { jam: { ...CLICK, compases: 2, patron: { bd: 'xxxx' }, partitura: true, escalera: ESC }, pista: 'Bombo en cada pulso, con el click', ok: A('¡Ese pie ya es de batería!', 'rie'), otraVez: 'Casi. Pisa justo con el click, ni antes ni después. Otra vez.' },
      A('Leído: bombo en el uno y en el tres. Bolitas abajo, palo hacia abajo.', 'senala', { pizarra: { patron: { bd: 'x.x.' }, etiquetas: true } }),
      { jam: { ...CLICK, compases: 2, patron: { bd: 'x.x.' }, partitura: true, escalera: ESC }, pista: 'Bombo en 1 y 3', ok: A('Bien. Y ahora lo que tocaste al principio, pero sabiendo lo que es.'), otraVez: 'Casi. Uno (pie), dos (nada), tres (pie), cua (nada).' },
      A('Bombo en el uno y el tres, caja en el dos y el cua. Pie, mano, pie, mano. Primero escúchalo con mi bajo.', 'explica', { pizarra: { patron: { bd: 'x.x.', sd: '.x.x' }, etiquetas: true } }),
      { jam: { bpm: 60, click: true, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' }, escucha: true, partitura: true }, pista: 'Escucha: bombo 1 y 3, caja 2 y cua' },
      { jam: { bpm: 60, click: true, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, escalera: ESC }, pista: 'Bombo en 1 y 3, caja en 2 y cua', ok: A('¡Eso es la base del rock! Con eso ya se puede cantar encima. Y Leire canta encima de cualquier cosa.', 'animo'), otraVez: 'Casi. Pie, mano, pie, mano. Otra vez, sin prisa.' },
      A('Para acabar, un juego. Eco: yo toco un compás, tú lo repites. Sin partitura, a oído.', 'rie'),
      { jam: { ...CLICK, compases: 1, patron: { sd: 'x.xx' }, escucha: true }, pista: 'Escucha el compás de Ane' },
      { jam: { ...CLICK, compases: 1, patron: { sd: 'x.xx' } }, pista: 'Repítelo: caja en 1, 3 y cua', ok: A('¡Eco! Otro.'), otraVez: 'Casi: uno, tres y cua. Otra vez.' },
      { jam: { ...CLICK, compases: 1, patron: { bd: 'x..x', sd: '.x..' }, escucha: true }, pista: 'Escucha el compás de Ane' },
      { jam: { ...CLICK, compases: 1, patron: { bd: 'x..x', sd: '.x..' } }, pista: 'Repítelo: bombo 1 y cua, caja en 2', ok: A('Tienes oído. Deberes: cinco minutos al día. Rebotes, caja a negras y pie-mano a sesenta. Mejor cinco minutos diarios que una hora el domingo.', 'senala'), otraVez: 'Casi: bombo en uno y cua, caja en dos. Otra vez.' },
      // 8/11 (Gorka): el capítulo acaba con lo aprendido, cada vez más rápido, hasta que fallas
      A('Y el último juego. Lo de hoy, pie-mano: bombo en el uno y el tres, caja en el dos y el cua. Empiezo a setenta y cada dos compases subo. Cuando falles dos compases seguidos, paro. A ver hasta dónde llegas.', 'rie'),
      { jam: { bpm: 70, click: true, aguante: true, subida: 5, cada: 2, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true }, pista: 'AGUANTE: pie-mano, cada vez más rápido', ok: A('Ese número es tuyo. El martes me dices si lo has subido.', 'senala') },
      { pagina: [
        { pj: { ane: { pose: 'rie', x: 55 } }, p: 'ane', t: 'El martes, en el local. Y si Iker te pregunta por Bonham: «el de Led Zeppelin, el mejor pie derecho de la historia».' },
        N('Ane se va en la furgoneta. La batería se queda. Tu garaje ya no es solo un garaje.', { foco: '50% 55%', zoom: 1.2 }),
      ] },
      { fin: '/', boton: 'Volver al garaje' },
    ],
  },

  // ---------- 3 · EL LOCAL (largo): llegada, el backbeat con la banda, preguntas y una segunda canción ----------
  'ep1-local': {
    titulo: 'Episodio 1', sub: 'El local: primer ensayo', ...LOCAL, ausentes: ['iker', 'leire'], // 8/11 (Gorka): empiezan Ane y tú; Iker y Leire van llegando
    guion: [
      { titulo: 'Episodio 1', sub: 'Primer ensayo' },
      // --- Ane y tú solos: calentar
      { pagina: [
        N('Martes, siete y media. El local de la banda, debajo de la tienda de Txomin. Huele a cable quemado y a pizza de ayer.', { foco: '50% 60%' }),
        { pj: { ane: { pose: 'saluda', x: 55 } }, p: 'ane', t: 'Los otros llegan tarde. Siempre. Mejor: calentamos tú y yo.' },
      ] },
      { cam: 'ane', poses: { ane: 'explica' } },
      A('Como en tu garaje: rebotes sueltos, y luego la caja a negras con el click. Sin banda, solo tú.', 'explica'),
      { toca: 'sd', pista: 'Rebotes sueltos: pega y deja que vuelva', ok: A('Eso. Ahora con el click.', 'rie') },
      { jam: { ...CLICK, bpm: 80, compases: 2, patron: { sd: 'xxxx' } }, pista: 'Caja a negras, con el click', otraVez: 'Escucha un compás y entra en el uno. Otra vez.' },
      A('Y el backbeat, que es lo que vas a tocar hoy con ellos: caja en el dos y el cua.', 'senala'),
      { jam: { ...CLICK, bpm: 80, compases: 2, patron: { sd: '.x.x' }, partitura: true }, pista: 'Backbeat a 80, con el click', ok: A('Listo. Ya se oye a Iker por las escaleras. Nunca llega, pero se le oye antes.', 'rie'), otraVez: 'Casi. Caja en el dos y el cua. Otra vez.' },
      // --- Llega Iker
      { pagina: [
        { pj: { iker: { pose: 'brazos', x: 50 } }, p: 'iker', t: '¿Este es el batería? Si está sentad{o} como en el dentista.' },
        { pj: { ane: { pose: 'senala', x: 50 } }, p: 'ane', t: 'Y tú llegas veinte minutos tarde. Enchufa, que le vas a enseñar el riff.', zoom: 1.2 },
      ] },
      { entra: 'iker', cam: 'todos', poses: { ane: 'toca', iker: 'toca' } },
      I('Iker. Guitarra. Si tienes dudas sobre música, pregúntame a mí. Si son sobre batería, a Ane. Si son sobre pizza, a Txomin.', 'brazos', { cam: 'iker' }),
      { elige: [
        { t: '¿Quién es Bonham?', r: I('¡Oh! Le ha enseñado. El de Led Zeppelin. El mejor pie derecho de la historia. Vale, puede quedarse.', 'rie') },
        { t: 'Hola. Ane me ha enseñado el backbeat.', r: I('¿El backbeat? ¿Solo? Yo con tu edad ya tenía tres canciones.', 'brazos') },
        { t: '¿Dónde está Unai?', r: A('En Berlín. Haciendo «sonido para series». Nos manda fotos de sus desayunos.', 'rie') },
      ], defecto: 1, tiempo: 12 },
      A('Iker, el riff de la nuestra. Tú, cuenta con el charles a negras, y fíjate en cómo entra mi bajo en el tercer compás.', 'explica', { cam: 'ane', pizarra: { patron: { hh: 'xxxx' } } }),
      { jam: { bpm: 80, compases: 4, cancion: 'ni-la-miras', desde: 1, patron: { hh: 'xxxx' } }, pista: 'La intro de «Ni la miras»: charles a negras', ok: I('Ese es nuestro riff. Mi riff. Bueno, de los dos.', 'rie'), otraVez: 'Solo el charles, uno en cada pulso. Otra vez.' },
      // --- Llega Leire
      { pagina: [
        { pj: { leire: { pose: 'animo', x: 50 } }, p: 'leire', t: '¡Iker! Tu primer día no sabías ni enchufar la guitarra.', zoom: 1.3 },
        { pj: { iker: { pose: 'susto', x: 50 } }, p: 'iker', t: 'Eso es mentira. Fue el segundo día.', zoom: 1.4, ono: '¡JA!' },
      ] },
      { entra: 'leire', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
      { espera: 1.4, cam: 'leire', zoom: 1.08 },
      { p: 'leire', pose: 'animo', t: 'Soy Leire. Canto. Y hago de árbitro entre estos dos. ¡Bienvenid{o} al caos!' },
      A('Presentaciones, hechas. Hoy no hay clase: hoy se toca. Iker, afina. Leire, el micro. Tú, caja en el dos y el cua.', 'explica', { cam: 'ane' }),
      I('Yo siempre estoy afinado.', 'brazos', { cam: 'iker' }),
      L('Eso díselo a la cuerda que rompiste el jueves.', 'rie', { cam: 'leire' }),
      I('Esa cuerda venía floja de fábrica. Y el jueves no cuenta: era jueves.', 'brazos', { cam: 'iker' }),
      L('Tenemos un mes, Iker. Un mes. Y una batería que lleva tocando desde el sábado.', 'base', { cam: 'leire' }),
      I('Pues ya está: si no sale, culpa de la batería. Como siempre.', 'rie', { cam: 'iker' }),
      // --- La canción de la banda, de verdad: «Ni la miras» (la estrofa)
      A('«Ni la miras», la nuestra. Cuatro acordes a ochenta, ocho compases de la estrofa. Yo cuento, entras en el uno. Si te pierdes, busca mi bajo y vuelve a entrar en el dos.', 'explica', { cam: 'ane', pizarra: { patron: { sd: '.x.x' } } }),
      { jam: { bpm: 80, compases: 8, cancion: 'ni-la-miras', desde: 5, patron: { sd: '.x.x' }, partitura: true }, pista: '«Ni la miras», la estrofa: caja en 2 y cua', reac: { leire: 'animo', iker: 'rie', ane: 'rie' },
        ok: L('¡Eso ya suena a banda!', 'animo'), otraVez: 'Casi. Deja que la banda arranque, cuenta y entra en el dos. Otra vez.' },
      // --- El ensayo de verdad (Gorka, 8/11: largo): la canción por partes, y luego entera varias veces
      A('Ahora el estribillo. El acorde cambia cada compás y el bajo salta a la octava. Tú, lo mismo de siempre: bombo en el uno y el tres, caja en el dos y el cua.', 'explica', { cam: 'ane', pizarra: { patron: { bd: 'x.x.', sd: '.x.x' } } }),
      { jam: { bpm: 80, compases: 8, cancion: 'ni-la-miras', desde: 17, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true }, pista: 'El estribillo: bombo 1 y 3, caja 2 y cua', ok: I('El estribillo es mío. Lo demás, de Ane.', 'rie'), otraVez: 'Pie en el uno, mano en el dos. Busca el bajo. Otra vez.' },
      A('El pre-estribillo son cuatro compases a golpes, y el puente otros cuatro, los más lentos de sentir. Los dos, seguidos.', 'explica', { cam: 'ane' }),
      { jam: { bpm: 80, compases: 4, cancion: 'ni-la-miras', desde: 13, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true }, pista: 'El pre-estribillo, 4 compases', otraVez: 'Cuatro compases. Otra vez.' },
      { jam: { bpm: 80, compases: 4, cancion: 'ni-la-miras', desde: 25, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true }, pista: 'El puente, 4 compases', ok: L('Ahí canto yo sola. No me pises.', 'animo'), otraVez: 'El puente va suave. Otra vez.' },
      L('¿Entera? Entera. Que para eso venimos.', 'animo', { cam: 'leire' }),
      A('Entera, a setenta y dos, un poco más lenta que de verdad. Cuarenta y dos compases: intro, estrofa, pre, estribillo, puente, estrofa, estribillo y final. Si te pierdes, no pares: busca el bajo y vuelve a entrar.', 'explica', { cam: 'ane', pizarra: { patron: { bd: 'x.x.', sd: '.x.x' } } }),
      { jam: { bpm: 72, compases: 42, abierto: true, cancion: 'ni-la-miras', desde: 1, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, minimo: 0.5 }, pista: '«Ni la miras» entera, a 72', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: A('Entera. Con fallos, pero entera. Eso es un ensayo.', 'rie'), otraVez: 'Te has perdido en algún sitio: normal. Otra vez entera, sin parar.' },
      I('No está mal. Pero a ver si sabes algo. ¿Qué miden los BPM?', 'brazos', { cam: 'iker' }),
      { elige: [
        { t: 'Pulsos por minuto', r: I('Vale, vale. A sesenta, un pulso por segundo. Esta iba a ochenta.', 'rie') },
        { t: 'Golpes en toda la canción', r: L('Uy, no. BPM son pulsos por minuto. A sesenta, uno por segundo.', 'rie') },
        { t: 'Segundos que dura la canción', r: L('Uy, no. BPM son pulsos por minuto. A sesenta, uno por segundo.', 'rie') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      L('Otra: ¿dónde va la caja en casi todas las canciones de rock?', 'base', { cam: 'leire' }),
      { elige: [
        { t: 'En el 2 y el cua', r: L('¡Eso! El backbeat. Lo acabas de tocar.', 'animo') },
        { t: 'En el 1 y el 3', r: A('En el uno y el tres suele ir el bombo. La caja, en el dos y el cua: el backbeat.') },
        { t: 'En todos los pulsos', r: A('Eso era un ejercicio. En las canciones, la caja va en el dos y el cua.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      I('Y la última: ¿por qué contáis «cua» y no «cuatro»? Que lo dice Ane todo el rato y me pone nervioso.', 'susto', { cam: 'iker' }),
      { elige: [
        { t: 'Porque «cuatro» tiene dos sílabas y no cabe en un pulso', r: A('Exacto. Una sílaba por pulso. Cua, como un pato.', 'rie') },
        { t: 'Porque es más bonito', r: A('No: porque «cuatro» tiene dos sílabas y no cabe en un pulso. Una sílaba por pulso.') },
        { t: 'Porque lo dicen los patos', r: L('Casi: porque «cuatro» tiene dos sílabas y no cabe en un pulso. Lo del pato es para acordarse.', 'rie') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      I('Y ahora a tempo de verdad. Ochenta. Si te adelantas, te miro.', 'brazos', { cam: 'iker' }),
      { jam: { bpm: 80, compases: 42, abierto: true, cancion: 'ni-la-miras', desde: 1, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, minimo: 0.5 }, pista: '«Ni la miras» entera, a 80', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: L('¡Eso ya es un ensayo!', 'animo'), otraVez: 'Otra vez entera. Sin prisa: el tempo lo pone el bajo.' },
      L('¿Hacemos la mía? La lenta. Con bombo y caja, que ya lo tiene.', 'animo', { cam: 'leire' }),
      A('«La lenta», la de Leire. Sol mayor, a sesenta y cinco, treinta y seis compases. Bombo en el uno y el tres, caja en el dos y el cua, y entras en el quinto compás, cuando entro yo.', 'explica', { cam: 'ane', pizarra: { patron: { bd: 'x.x.', sd: '.x.x' } } }),
      { jam: { bpm: 65, compases: 36, abierto: true, cancion: 'la-lenta', desde: 1, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, minimo: 0.5 }, pista: '«La lenta» entera: bombo 1 y 3, caja 2 y cua', reac: { leire: 'animo', ane: 'rie' },
        ok: L('¡Y encima canto mejor con batería! Iker, apunta.', 'animo'), otraVez: 'Casi. Pie en el uno, mano en el dos; busca el bajo. Otra vez.' },
      L('Otra vez la mía. Esta vez sin mirar el papel: mírame a mí, que es lo que vas a hacer en las fiestas.', 'animo', { cam: 'leire' }),
      { jam: { bpm: 65, compases: 36, abierto: true, cancion: 'la-lenta', desde: 1, patron: { bd: 'x.x.', sd: '.x.x' }, guia: false, minimo: 0.5 }, pista: '«La lenta» otra vez, sin partitura', reac: { leire: 'animo', ane: 'rie' }, ok: L('Eso. Ya puedes mirar a la gente.', 'animo'), otraVez: 'Sin papel y sin prisa. Otra vez.' },
      I('Estrofa, pre y estribillo seguidos. Dos veces. Que en la segunda estrofa siempre te relajas y te adelantas.', 'brazos', { cam: 'iker' }),
      { jam: { bpm: 80, compases: 20, abierto: true, cancion: 'ni-la-miras', desde: 5, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, minimo: 0.5 }, pista: 'Estrofa, pre y estribillo, 20 compases', otraVez: 'Otra vez los tres bloques seguidos.' },
      { jam: { bpm: 80, compases: 20, abierto: true, cancion: 'ni-la-miras', desde: 5, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, minimo: 0.5 }, pista: 'Otra vez: estrofa, pre y estribillo', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: A('Mejor la segunda. Siempre es mejor la segunda.', 'rie'), otraVez: 'Otra. Sin adelantarte en la estrofa.' },
      A('La última. «Ni la miras» a ochenta y cuatro, un pelo más rápido que en las fiestas, para que luego a ochenta parezca fácil. Y después, pizza.', 'explica', { cam: 'ane' }),
      { jam: { bpm: 84, compases: 42, abierto: true, cancion: 'ni-la-miras', desde: 1, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, minimo: 0.5 }, pista: '«Ni la miras» entera, a 84', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: I('Vale. Admito que suena a banda.', 'rie'), otraVez: 'Rápido, pero no corras tú. Otra vez.' },
      L('¿Otra? Otra. La última de verdad, y sin papel.', 'animo', { cam: 'leire' }),
      { jam: { bpm: 84, compases: 42, abierto: true, cancion: 'ni-la-miras', desde: 1, patron: { bd: 'x.x.', sd: '.x.x' }, guia: false, minimo: 0.5 }, pista: '«Ni la miras» entera, sin partitura', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: L('¡Ensayo hecho!', 'animo'), otraVez: 'Sin papel. Otra vez entera.' },
      I('Vale. Admito que el pie derecho existe.', 'brazos', { cam: 'iker' }),
      A('El sábado en tu garaje: las corcheas y el charles. Y entonces sí: el ritmo entero.', 'explica', { cam: 'ane' }),
      { pagina: [
        { pj: { iker: { pose: 'rie', x: 40 }, leire: { pose: 'rie', x: 72 } }, p: 'iker', t: 'Y no te adelantes. Que hoy has entrado dos veces antes que yo.' },
        { pj: { leire: { pose: 'animo', x: 50 } }, p: 'leire', t: 'Eso en idioma Iker es «bienvenid{o}».', zoom: 1.3 },
        N('En la pared, el cartel de las fiestas. Alguien ha tachado «nombre provisional» y ha escrito «¿?». Faltan 27 días.', { foco: '50% 30%', zoom: 1.5 }),
      ] },
      { musica: 'suave', cam: 'todos', fin: '/', boton: 'Volver al garaje' },
    ],
  },

  // ---------- 4 · TU GARAJE: corcheas, charles y el ritmo por capas (largo) ----------
  'ep1-garaje2': {
    titulo: 'Episodio 1', sub: 'Tu garaje: el ritmo', ...GARAJE,
    guion: [
      { titulo: 'Episodio 1', sub: 'El ritmo' },
      { pagina: [
        N('Sábado otra vez. Has practicado cinco minutos cada día. Bueno, cuatro días de siete.', { foco: '50% 55%' }),
        { pj: { ane: { pose: 'saluda', x: 55 } }, p: 'ane', t: 'Cuatro de siete. Se nota. Hoy partimos el pulso en dos.' },
      ] },
      { cam: 'ane', poses: { ane: 'explica' } },
      { reel: 'figuras', p: 'ane', t: 'Si partes cada pulso por la mitad tienes corcheas: dos por pulso. Se cuentan «un-y, dos-y, tres-y, cua-y». El número cae con el click; la «y», justo en medio. Toca para partirlo.' },
      A('Truco para sentirlo: andar es a negras; «yo-no-co-rro» es a corcheas. Escucha en la caja.', 'senala', { pizarra: { patron: { sd: 'xxxxxxxx' }, sub: 2, etiquetas: true } }),
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxxxxxx' }, sub: 2, escucha: true, partitura: true }, pista: 'Escucha: corcheas en la caja, «un y dos y…»' },
      A('Tu turno. El número con la derecha, la «y» con la izquierda. Todas iguales, como un reloj. Si se apelotonan, más despacio: la velocidad llega sola.'),
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxxxxxx' }, sub: 2, partitura: true, escalera: ESC }, pista: 'Corcheas en la caja: un y dos y tres y cua y', ok: A('¡Corcheas limpias! Ya tienes dos velocidades.', 'animo'), otraVez: 'Casi. Más suave y todas iguales. Otra vez.' },
      { reel: 'charles', p: 'ane', t: 'Ahora el charles: dos platos pequeños, uno sobre otro, a tu izquierda. Con el pie izquierdo los cierras pisando o los abres soltando. Son platos: vibra el metal, no una piel. Por eso suena a «chic» cerrado y a «tsss» abierto.' },
      A('Hoy, cerrado: pie pisado. Y se toca con la mano derecha, cruzando por encima de la caja. En el pentagrama va con equis, arriba. El charles lleva el ritmo: es lo que suena todo el rato.', 'senala', { pizarra: { patron: { hh: 'xxxxxxxx' }, sub: 2, etiquetas: true } }),
      { toca: 'hh', pista: 'El charles: pie izquierdo pisado, pega con la derecha', ok: A('Chic. Ese es el sonido que lleva el ritmo en casi todas las canciones.', 'rie') },
      { jam: { ...CLICK, compases: 2, patron: { hh: 'xxxxxxxx' }, sub: 2, partitura: true, escalera: ESC }, pista: 'Charles a corcheas, solo mano derecha', ok: A('Bien. Esa mano no se para en toda la canción.'), otraVez: 'Casi. Mano derecha sola, pie izquierdo pisado, corcheas iguales.' },
      // --- Rato a solas
      A('Me voy a la furgoneta a por el ampli del bajo. Tú: charles a corcheas, cuatro compases, subiendo. Que la mano no pare.', 'rie'),
      { sale: 'ane', cam: 'todos' }, // Ane se va de verdad: no se la ve y la cuenta la lleva el narrador
      N('Tú solo. Charles a corcheas, cuatro compases. Mano derecha, pie izquierdo pisado.'),
      { jam: { ...CLICK, compases: 4, patron: { hh: 'xxxxxxxx' }, sub: 2, partitura: true, escalera: [60, 65, 70, 75] }, pista: 'Charles a corcheas, 4 compases', otraVez: 'Otra vez. Corcheas iguales, como un reloj.' },
      N('Y caja a corcheas alternando, cuatro compases. Derecha en el número, izquierda en la «y».'),
      { jam: { ...CLICK, compases: 4, patron: { sd: 'xxxxxxxx' }, sub: 2, partitura: true, escalera: [60, 65, 70] }, pista: 'Corcheas en la caja, D I D I…', otraVez: 'Otra vez, más suave.' },
      // --- Vuelve: el ritmo por capas
      { pagina: [
        { pj: { ane: { pose: 'toca', x: 55 } }, p: 'ane', t: 'Y ahora lo bueno. El ritmo entero, por capas.', ono: '¡AHORA!' },
      ] },
      { cam: 'ane', poses: { ane: 'explica' } },
      A('Capa uno: el charles a corcheas. Capa dos: el bombo en el uno y el tres. Capa tres: la caja en el dos y el cua. Escúchalo entero.', 'senala', { pizarra: { patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, etiquetas: true } }),
      { jam: { bpm: 60, click: true, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, escucha: true, partitura: true }, pista: 'Escucha: el ritmo de rock básico' },
      A('Charles y bombo primero. La mano derecha no se para cuando entra el pie.'),
      { jam: { bpm: 60, click: true, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...' }, sub: 2, partitura: true, escalera: ESC }, pista: 'Charles a corcheas + bombo en 1 y 3', ok: A('Eso es. Ahora la izquierda entra en el dos y el cua, solo en la caja.'), otraVez: 'Casi. Más despacio: la derecha sigue, el pie entra en el uno y el tres.' },
      { jam: { bpm: 60, click: true, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true, escalera: ESC }, pista: 'El ritmo de rock básico', ok: A('¿Sabes qué acabas de tocar? La base de la mitad de las canciones de la radio. Y de las tres de Iker.', 'animo'),
        otraVez: 'Casi. Capa a capa: charles, luego el pie, luego la caja. Otra vez.' },
      { elige: [
        { t: '¿En serio?', r: A('En serio. Charles a corcheas, bombo en el uno y el tres, caja en el dos y el cua. Lo demás son adornos.') },
        { t: '¡Otra vez!', r: A('Esa es la actitud. Cuatro compases, y luego un respiro en el bar.', 'rie') },
      ], defecto: 0 },
      { jam: { bpm: 60, click: true, compases: 4, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true, escalera: [60, 65, 70] }, pista: 'El ritmo, 4 compases, subiendo', ok: A('Ya está. Ahora, un compás tuyo: charles y bombo fijos, y en el cua haz lo que quieras con la izquierda. Sin nota.', 'rie'),
        otraVez: 'Casi. Despacio y por capas. Otra vez.' },
      { otra: 'Otra vez el ritmo' },
      // --- Juegos y las canciones enteras con el ritmo de verdad (8/11, Gorka: sesiones largas y divertidas)
      A('Juego: quita y pon. Tocas el ritmo; cuando diga «fuera caja», sigues solo con charles y bombo; cuando diga «caja», vuelve. Sin perder el pulso.', 'rie'),
      { jam: { bpm: 72, click: true, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true }, pista: 'El ritmo, 2 compases' },
      { jam: { bpm: 72, click: true, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...' }, sub: 2, partitura: true }, pista: '«Fuera caja»: charles y bombo' },
      { jam: { bpm: 72, click: true, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true }, pista: '«Caja»: el ritmo otra vez', ok: A('Eso es independencia: quitar una cosa sin que se caigan las otras.', 'rie') },
      A('Y ahora «Ni la miras» con el ritmo de verdad, el que tocan los baterías. La estrofa, ocho compases, a setenta y dos.', 'explica', { pizarra: { patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2 } }),
      { jam: { bpm: 72, compases: 8, cancion: 'ni-la-miras', desde: 5, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true }, pista: '«Ni la miras», la estrofa con el ritmo entero', ok: A('Ahí está. Eso ya es tocar una canción.', 'rie'), otraVez: 'Capa a capa. Otra vez la estrofa.' },
      { otra: 'Otra vez la estrofa' },
      A('Entera. Cuarenta y dos compases a setenta y cinco, con el ritmo en todo. Donde hay fill, tú sigue con el ritmo: los fills, otro día.', 'explica'),
      { jam: { bpm: 75, compases: 42, abierto: true, cancion: 'ni-la-miras', desde: 1, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true, minimo: 0.5, sucesos: [{ compas: 17, sello: '¡ESTRIBILLO!' }, { compas: 25, sello: 'PUENTE', color: '#60a5fa' }, { compas: 33, sello: '¡ESTRIBILLO!' }, { compas: 41, sello: '¡FINAL!', color: '#f97316' }] }, pista: '«Ni la miras» entera, con el ritmo', ok: A('Entera y con el ritmo de verdad. El sábado pasado no sabías ni sentarte.', 'rie'), otraVez: 'Otra vez entera. Si te pierdes, charles y bombo hasta que vuelvas.' },
      { otra: 'Otra vez entera' },
      A('Una de Iker, para reírnos: «La furgoneta». Bombo en todas las negras y el charles sin parar. A noventa, que para esto hay que correr un poco.', 'rie', { pizarra: { patron: { hh: 'xxxxxxxx', bd: 'x.x.x.x.', sd: '..x...x.' }, sub: 2 } }),
      { jam: { bpm: 90, compases: 36, abierto: true, cancion: 'la-furgoneta', desde: 1, patron: { hh: 'xxxxxxxx', bd: 'x.x.x.x.', sd: '..x...x.' }, sub: 2, partitura: true, minimo: 0.5, sucesos: [{ compas: 13, sello: '¡ESTRIBILLO!' }, { compas: 21, sello: '¡PARADA!', color: '#f97316' }, { compas: 27, sello: '¡ESTRIBILLO!' }, { compas: 35, sello: '¡FINAL!', color: '#f97316' }] }, pista: '«La furgoneta»: bombo en todas, a 90', ok: A('Iker va a decir que la has tocado mal. Iker dice eso de todo.', 'rie'), otraVez: 'Bombo en todas las negras, sin parar el charles. Otra vez.' },
      { otra: 'Otra vez «La furgoneta»' },
      // 8/11 (Gorka): el capítulo acaba con un juego: el ritmo desde lento, acelerando y subiendo de tono, hasta que fallas
      A('Y antes de irme, un juego. El ritmo desde setenta. Cada dos compases subo el tempo, y el bajo sube de tono. Cuando falles dos compases seguidos, paro. A ver hasta dónde llegas.', 'rie'),
      { jam: { bpm: 70, click: true, aguante: true, subida: 4, cada: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true }, pista: 'AGUANTE: el ritmo acelera', ok: A('Apúntate ese número. La semana que viene lo subes. Y si te embalas, no es el tempo: eres tú.', 'senala') },
      { jam: { bpm: 60, click: true, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...' }, sub: 2, libre: true }, pista: 'Charles y bombo; la izquierda, libre', ok: A('Eso es improvisar. Deberes: cinco minutos al día con el ritmo a sesenta. El jueves, la prueba con la banda.', 'senala') },
      { pagina: [
        N('Al salir, Ane mira el garaje desde la furgoneta: la batería granate, las baquetas en el suelo, la bici.', { foco: '50% 55%', zoom: 1.2 }),
        { pj: { ane: { pose: 'rie', x: 55 } }, p: 'ane', t: 'Unai, si vuelves, te la compro.' },
      ] },
      { fin: '/', boton: 'Volver al garaje' },
    ],
  },

  // ---------- RETO DE AGUANTE (juego suelto, repetible: el ritmo acelera y sube de tono hasta que fallas) ----------
  'ep1-aguante': {
    titulo: 'Reto', sub: 'Aguante', ...GARAJE, leccion: 'aguante',
    guion: [
      { titulo: 'Reto', sub: 'Aguante' },
      A('El ritmo desde setenta. Cada dos compases subo el tempo y el bajo sube de tono. Cuando falles dos compases seguidos, paro. A ver hasta dónde llegas.', 'rie'),
      { jam: { bpm: 70, click: true, aguante: true, subida: 4, cada: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true }, pista: 'AGUANTE: el ritmo acelera', ok: A('Apúntate ese número. Mañana lo subes.', 'senala') },
      { otra: 'Otra vez', sigue: 'Ya está' },
      { fin: '/', boton: 'Volver al garaje' },
    ],
  },

  // ---------- 5 · EL BAR (charla de música con preguntas; historia) ----------
  'ep1-bar2': {
    titulo: 'Episodio 1', sub: 'El bar: la charla', ...BAR,
    guion: [
      { titulo: 'Episodio 1', sub: 'La charla' },
      { pagina: [
        N('Miércoles. El bar de Txomin. La misma mesa. Las mismas pajitas.', { foco: '50% 70%' }),
        { pj: { ane: { pose: 'rie', x: 55 } }, p: 'ane', t: 'Un descanso. Escucha lo que suena. Cuenta el pulso.' },
      ] },
      { cam: 'ane', poses: { ane: 'sentada' } },
      As('¿Va en cuatro o en tres?'),
      { elige: [
        { t: 'En cuatro', r: As('En cuatro, sí: un, dos, tres, cua. Casi todo lo que ponen en un bar va en cuatro.') },
        { t: 'En tres', r: As('Cuenta otra vez: un, dos, tres, cua, un, dos, tres, cua. Es cuatro. En tres sería un vals: un-dos-tres, un-dos-tres.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      N('La puerta se abre. Entran cuatro chavales con el mismo flequillo. Modo Avión. Piden cuatro aguas con gas.'),
      As('No mires. Esos son. En las fiestas del año pasado tocaron con la caja de ritmos y la gente bailó. Lo peor es que no sonó mal.'),
      { elige: [
        { t: '¿Y qué tienen de malo?', r: As('Nada. Pero una caja de ritmos no escucha a Leire. Un batería sí. Eso es lo que vamos a demostrar.') },
        { t: '¿Les ganamos?', r: As('No es una competición. Bueno, sí. Pero no se lo digas a Iker, que se pone intenso.') },
      ], defecto: 0, tiempo: 12 },
      As('Pregunta de bar: ¿el cuatro por cuatro es el único compás que existe?'),
      { elige: [
        { t: 'No, hay de 3, de 6… pero el 4 es el más común', r: As('Exacto. El vals va en tres. Muchas baladas van en seis por ocho. Pero el rock y el pop, en cuatro.') },
        { t: 'Sí, todos son de cuatro', r: As('No. El vals va en tres: un-dos-tres. Y hay de seis, de dos… El cuatro es el más común, nada más.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      As('Otra: en una banda, el bajo y la batería somos «la base». ¿Sabes por qué el bombo y mi bajo suelen ir juntos?'),
      { elige: [
        { t: 'Porque los dos marcan los pulsos fuertes y son graves', r: As('Eso. Grave con grave y en los mismos pulsos: así la canción se sostiene sola.') },
        { t: 'Porque suenan igual', r: As('No suenan igual, pero los dos son graves y marcan los pulsos fuertes. Por eso van juntos.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      As('¿Cuánto dura una corchea?'),
      { elige: [
        { t: 'Medio pulso', r: As('Medio pulso: dos corcheas hacen una negra.') },
        { t: 'Un pulso', r: As('Un pulso es la negra. La corchea dura la mitad: dos corcheas, una negra.') },
        { t: 'Dos pulsos', r: As('Al revés: la corchea es medio pulso. Dos corcheas, una negra.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      As('Y la última. Tamborilea con las pajitas el ritmo de hoy, pero solo la caja: corcheas en la mesa, alternando. Que lo oigan los del flequillo.'),
      { jam: { ...CLICK, compases: 2, patron: { mesa: 'xxxxxxxx' }, sub: 2, escalera: [70, 80, 90] }, pista: 'Corcheas en la mesa con las pajitas', ok: As('Txomin acaba de subir la música para taparte. Eso es que sonaba.'), otraVez: 'Otra vez, todas iguales: un-y-dos-y.' },
      { pagina: [
        N('Uno de Modo Avión se gira. Mira las pajitas. Mira a Ane. Vuelve a su agua con gas.', { foco: '70% 45%', zoom: 1.5 }),
        { pj: { ane: { pose: 'rie', x: 55 } }, p: 'ane', t: 'Mañana, la prueba. Con la banda. Y con nombre, que Txomin ya no aguanta más el «provisional».' },
      ] },
      { fin: '/', boton: 'Al garaje' },
    ],
  },

  // ---------- 6 · EL LOCAL: la prueba de la hora (puntúa) y el nombre de la banda ----------
  'ep1-prueba': {
    titulo: 'Episodio 1', sub: 'La prueba', ...LOCAL, leccion: 'garaje-1', mision: ['garaje', 0],
    guion: [
      { titulo: 'Episodio 1', sub: 'La prueba' },
      { pagina: [
        N('Jueves. El local. Hay una pizza entera encima del ampli de Iker.', { foco: '70% 50%', zoom: 1.4 }),
        { pj: { leire: { pose: 'animo', x: 35 }, iker: { pose: 'toca', x: 72 } }, p: 'leire', t: '¡Ya está aquí! Ane dice que tienes el ritmo entero.' },
        { pj: { iker: { pose: 'brazos', x: 50 } }, p: 'iker', t: 'Un ritmo entero. Yo con tu edad ya tenía tres canciones.', zoom: 1.3 },
        { pj: { ane: { pose: 'rie', x: 50 } }, p: 'ane', t: 'Las tres eran la misma, Iker.', zoom: 1.3, ono: '¡ZAS!' },
      ] },
      { cam: 'todos', poses: { ane: 'base', iker: 'base', leire: 'base' } },
      I('Ocho compases. Si aguantas, tocas con nosotros en las fiestas. Si no… también, porque no hay otro batería.', 'brazos', { cam: 'iker' }),
      L('Qué motivador, Iker.', 'rie', { cam: 'leire' }),
      I('Yo motivo con hechos. A Unai le motivé tanto que se fue a Berlín.', 'brazos', { cam: 'iker' }),
      A('La prueba es un concierto. Tres canciones, con nosotros y sin parar: «Ni la miras» a ochenta, «La lenta» y «La furgoneta». Un compás de entrada contando. Si te pierdes, charles y bombo hasta que vuelvas.', 'explica', { cam: 'ane', pizarra: { patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2 } }),
      { jam: { bpm: 80, compases: 42, cancion: 'ni-la-miras', desde: 1, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, examen: true, partitura: true, minimo: 0.5, sucesos: [{ compas: 17, sello: '¡ESTRIBILLO!' }, { compas: 25, sello: 'PUENTE', color: '#60a5fa' }, { compas: 33, sello: '¡ESTRIBILLO!' }, { compas: 41, sello: '¡FINAL!', color: '#f97316' }] }, pista: 'La prueba, 1: «Ni la miras» entera', reac: { leire: 'animo', iker: 'rie', ane: 'rie' },
        ok: L('¡Una! Y se oye a banda.', 'animo'), otraVez: 'Casi. Charles y bombo primero, y la caja entra en el dos. Respira y otra vez.' },
      L('La mía. Despacio, que esta se canta.', 'animo', { cam: 'leire' }),
      { jam: { bpm: 65, compases: 36, abierto: true, cancion: 'la-lenta', desde: 1, patron: { hh: 'x...x...', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true, minimo: 0.5, sucesos: [{ compas: 13, sello: '¡ESTRIBILLO!' }, { compas: 21, sello: 'PUENTE', color: '#60a5fa' }, { compas: 25, sello: '¡ESTRIBILLO!' }, { compas: 33, sello: '¡FINAL!', color: '#f97316' }] }, pista: 'La prueba, 2: «La lenta» entera', reac: { leire: 'animo', ane: 'rie' }, ok: L('¡Dos! Casi lloro. Casi.', 'animo'), otraVez: 'Despacio. Charles a negras, pie en el uno, mano en el dos. Otra vez.' },
      I('Y la mía. A noventa y seis. Si llegas al final, te dejo decir que es tu canción favorita.', 'brazos', { cam: 'iker' }),
      { jam: { bpm: 96, compases: 36, abierto: true, cancion: 'la-furgoneta', desde: 1, patron: { hh: 'xxxxxxxx', bd: 'x.x.x.x.', sd: '..x...x.' }, sub: 2, partitura: true, minimo: 0.5, sucesos: [{ compas: 13, sello: '¡ESTRIBILLO!' }, { compas: 21, sello: '¡PARADA!', color: '#f97316' }, { compas: 27, sello: '¡ESTRIBILLO!' }, { compas: 35, sello: '¡FINAL!', color: '#f97316' }] }, pista: 'La prueba, 3: «La furgoneta» entera', reac: { leire: 'animo', iker: 'rie', ane: 'rie' },
        ok: L('¡Toma ya! Primera hora superada.', 'animo'), otraVez: 'Bombo en todas y el charles sin parar. Otra vez.' },
      { otra: 'Otra vez «La furgoneta»' },
      I('Vale, vale. Pero una pregunta, que te veo muy crecid{o}: ¿por qué el bombo es el tambor más grave?', 'susto', { cam: 'iker' }),
      { elige: [
        { t: 'Porque es el más grande: el parche vibra más despacio', r: A('Eso. Cuanto más grande, más grave. Iker, apunta.', 'rie') },
        { t: 'Porque se toca con el pie', r: A('No: porque es el más grande. El parche vibra más despacio y eso suena grave.') },
        { t: 'Porque está en el suelo', r: L('Ja. Porque es el más grande: el parche vibra más despacio.', 'rie') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      L('¿Y cómo se cuentan las corcheas?', 'base', { cam: 'leire' }),
      { elige: [
        { t: 'Un-y, dos-y, tres-y, cua-y', r: L('¡Esa! La «y» cae en medio del pulso.', 'animo') },
        { t: 'Un, dos, tres, cua', r: A('Eso son las negras. Las corcheas llevan la «y» en medio: un-y, dos-y, tres-y, cua-y.') },
        { t: 'Un, dos, un, dos', r: A('No: un-y, dos-y, tres-y, cua-y. La «y» cae en medio del pulso.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      I('Y el ritmo de rock básico es…', 'brazos', { cam: 'iker' }),
      { elige: [
        { t: 'Charles a corcheas, bombo en 1 y 3, caja en 2 y cua', r: I('Correcto. Está debajo de la mitad de las canciones de la radio. Incluidas las mías.', 'rie') },
        { t: 'Todo a la vez en cada pulso', r: A('No: charles a corcheas, bombo en el uno y el tres, caja en el dos y el cua.') },
        { t: 'Solo caja', r: A('No: charles a corcheas, bombo en el uno y el tres, caja en el dos y el cua.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      L('Y ahora lo importante. Txomin quiere el nombre para el cartel. Hoy. ¿Ideas?', 'animo', { cam: 'leire' }),
      { elige: [
        { t: 'Cua', pon: { bandaNombre: 'CUA', nombreElegido: 'Cua' }, r: A('«Cua». Una sílaba. Cabe en un pulso. Me parece perfecto.', 'rie') },
        { t: 'Los Tutupas', pon: { bandaNombre: 'CUA', nombreElegido: 'Los Tutupas' }, r: I('¿Los Tutupas? … Me gusta. Suena a bombo. Tu-tu-pa.', 'rie') },
        { t: 'Txomin Band', pon: { bandaNombre: 'CUA', nombreElegido: 'Txomin Band' }, r: L('Txomin va a llorar. De alegría, creo.', 'rie') },
      ], defecto: 0, tiempo: 20 },
      // Elijas lo que elijas, en el cartel acaba lo que cabe en un pulso: la serie entera se llama CUA
      N('Txomin, en el cartel, escribe lo único que le cabe en el hueco de «provisional»: CUA. Nadie protesta. Mucho.', { si: { nombreElegido: 'Los Tutupas' } }),
      N('Txomin, en el cartel, escribe lo único que le cabe en el hueco de «provisional»: CUA. Dice que «Txomin Band» ya lo tiene registrado su primo.', { si: { nombreElegido: 'Txomin Band' } }),
      A('Hoy: el pulso, el compás, el pentagrama, la caja, el bombo, las corcheas, el charles y tu primer ritmo. Faltan veintiséis días. Y ya somos una banda.', 'explica', { cam: 'ane' }),
      { pagina: [
        { pj: { iker: { pose: 'rie', x: 50 } }, p: 'iker', t: 'Vale, vale. Igual sí que sirves.', zoom: 1.2 },
        { pj: { leire: { pose: 'animo', x: 35 }, ane: { pose: 'rie', x: 70 } }, p: 'leire', t: 'Eso en idioma Iker es «te quiero».' },
        N('En la pared, el cartel de las fiestas. Alguien ha escrito el nombre de la banda encima de «provisional». Y la pizza del ampli ha desaparecido.', { foco: '50% 30%', zoom: 1.5 }),
        N('Continuará…', { foco: '50% 50%', zoom: 2 }),
      ] },
      { musica: 'suave', cam: 'todos', fin: '/', boton: 'Volver al garaje' },
    ],
  },
};
