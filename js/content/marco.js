// EL MARCO · el bar de París, la víspera del último bolo de la gira (presente). El juego entero es lo que la banda recuerda esta noche
// (relato enmarcado): aquí empieza todo, se vuelve en los interludios, y al final se descubre que el bolo es ahora. Ver docs/temporada.md.
// Dibujos: bar de París (bar-paris), los cuatro vestidos distinto (pose «paris») y Maddi. Falta Txomin II (sale en la barra, de fondo).
const IMG = n => `img/cine/${n}.webp`;
const A = (t, extra = {}) => ({ p: 'ane', pose: 'paris', t, ...extra });
const L = (t, extra = {}) => ({ p: 'leire', pose: 'paris', t, ...extra });
const I = (t, extra = {}) => ({ p: 'iker', pose: 'paris', t, ...extra });
const M = (t, extra = {}) => ({ p: 'maddi', pose: 'paris', t, ...extra });
const N = (t, extra = {}) => ({ narra: t, ...extra });

export const MARCO_TITULOS = { marco: 'El bar de París: la víspera', 'marco-1': 'El bar de París: la baqueta', 'marco-2': 'El bar de París: la llamada',
  'marco-3': 'El bar de París: la radio', 'marco-4': 'El bar de París: Ane', 'marco-5': 'El bar de París: el cierre', 'marco-6': 'El bar de París: amanece' };
// Memorias del marco: [id, título, subtítulo] (las usa el menú)
export const MARCO_MEMORIAS = { marco: ['marco', 'La víspera', 'París, esta noche'], 'marco-1': ['marco-1', 'La baqueta', 'Interludio 1 · París'],
  'marco-2': ['marco-2', 'La llamada', 'Interludio 2 · París'], 'marco-3': ['marco-3', 'La radio', 'Interludio 3 · París'], 'marco-4': ['marco-4', 'Ane', 'Interludio 4 · París'],
  'marco-5': ['marco-5', 'El cierre', 'Interludio 5 · París'], 'marco-6': ['marco-6', 'Amanece', 'Interludio 6 · París'] };
const CLICK = { click: true, banda: false };

const BAR_PARIS = {
  fondo: IMG('bar-paris'), fondoMal: IMG('bar2'), kit: IMG('mesa'), sentados: 'paris', mesaAncha: 118, ausentes: ['maddi'],
  sitio: { iker: { x: 14, pies: 86, alto: 74 }, ane: { x: 38, pies: 84, alto: 80 }, maddi: { x: 62, pies: 86, alto: 70 }, leire: { x: 86, pies: 86, alto: 74 } },
  piezas: { mesa: { x: 38, y: 72, w: 66, h: 44, nombre: 'La mesa' }, vaso: { x: 80, y: 40, r: 11, nombre: 'El vaso' } },
};

export const MARCO = {
  marco: {
    titulo: 'CUA', sub: 'La víspera', ...BAR_PARIS,
    guion: [
      { titulo: 'CUA', sub: 'La víspera' },
      { pagina: [
        N('Viernes. Once de la noche. Un bar de París. Faltan trece horas para el último bolo de la gira.', { foco: '50% 40%', zoom: 1.2 }),
        N('En la pared, el cartel de Le Fénix: vuestro nombre, en grande. Debajo, pequeñito: MODO AVIÓN.', { foco: '85% 35%', zoom: 2.2 }),
        N('Txomin II ha cerrado la caja y se ha sentado con vosotros. No le dejáis hablar. Como siempre.', { foco: '50% 55%', zoom: 1.4, ono: '¡JA JA JA!' }),
      ] },
      { cam: 'todos' },
      I('…y el tío se gira, me mira, mira el ampli y me dice: «¿esto es la radio?». ¡LA RADIO!', { cam: 'iker' }),
      L('¡Y tú le dijiste que sí y le subiste el volumen!', { cam: 'leire' }),
      A('Y así nos echaron del bar de Sestao. Txomin, tranqui: aquí no, que ya estáis cerrando.', { cam: 'ane' }),
      { elige: [
        { t: '¿Os acordáis del cartel de las primeras fiestas?', r: L('¡«Txomin Band», provisional! Pasamos un mes con «provisional».', { cam: 'leire' }) },
        { t: 'Mañana lo vemos.', r: I('Qué frío. Me gusta. Un batería frío.', { cam: 'iker' }) },
      ], defecto: 0, tiempo: 12 },
      N('La puerta se abre. Entra una chica de unos doce años, con una camiseta dibujada a mano: los dibujos están fatal, el nombre de la banda está perfecto. Se queda en la puerta.', { foco: '10% 60%', zoom: 1.4 }),
      N('TXOMIN II: «¡Pasa, pasa, que no muerden! Bueno, Iker sí.»'),
      { entra: 'maddi', p: 'maddi', pose: 'paris', t: '¿Sois la banda de la camiseta? Quiero saber cómo empezasteis.', cam: 'maddi' },
      A('Eso no lo cuenta ninguno de nosotros. Lo cuentas tú.', { cam: 'ane' }),
      I('Con pajitas. Dos. Txomin quería echarte.', { cam: 'iker' }),
      { toca: 'mesa', pista: 'Tamborilea en la mesa, como aquel día', ok: L('¡Ahí está! ¡Ese es el sonido!', { cam: 'leire' }) },
      M('¿Con pajitas? ¿Y eso suena?', { cam: 'maddi' }),
      A('Desde el principio, entonces. Un viernes, hace dos años, en Galdakao…', { cam: 'ane' }),
      N('Y empiezas a contarlo. Esto es lo que pasó.'),
      { fin: '/cine/ep1-bar', boton: 'Hace dos años…' },
    ],
  },

  // ---------- INTERLUDIO 1 · tras las fiestas: «¿y si se te cae una baqueta?» ----------
  'marco-1': {
    titulo: 'CUA', sub: 'Interludio', ...BAR_PARIS,
    guion: [
      { titulo: 'CUA', sub: 'Interludio' },
      N('París. La una de la madrugada. Faltan once horas para el bolo. Los vasos, medio vacíos. Maddi, sentada en el borde de la silla, no se ha movido.', { foco: '50% 50%', zoom: 1.2 }),
      N('TXOMIN II: «Le Fénix quiere el repertorio de mañana antes de las diez. Ya os lo digo: me da igual lo que toquéis, pero que no sea “Un mes” otra vez.»'),
      L('¡Es nuestra canción de la suerte!', { cam: 'leire' }),
      { entra: 'maddi', p: 'maddi', pose: 'paris', t: '¿Y si se te cae una baqueta?', cam: 'maddi' },
      I('A mí se me cayó una en Sestao y la cogí con los dientes.', { cam: 'iker' }),
      L('No la cogiste con los dientes. La cogió Ane.', { cam: 'leire' }),
      A('A veces se cae. Y sigues.', { cam: 'ane' }),
      N('Ane mira sus propias manos un segundo de más. Cambia de tema.'),
      { elige: [
        { t: 'Sigo con el pie.', r: A('Eso. El pie no se cae.', { cam: 'ane' }) },
        { t: 'La recojo.', r: L('Pues la recoges. Sin pánico.', { cam: 'leire' }) },
        { t: 'Me río.', r: I('Me gusta tu estilo.', { cam: 'iker' }) },
      ], defecto: 0, tiempo: 12 },
      A('Mira, con una baqueta menos también suena a canción. Toca con el pie.', { cam: 'ane' }),
      { toca: 'mesa', pista: 'Seguir sin una baqueta: toca la mesa con una mano', ok: A('¿Ves? No hace falta tener las dos para que suene a canción.', { cam: 'ane' }) },
      M('¿Y si se rompe el bombo?', { cam: 'maddi' }),
      I('Entonces, mesa y vaso.', { cam: 'iker' }),
      { toca: 'vaso', pista: 'El vaso también suena', ok: L('¿Veis? Cualquier cosa suena a música si la escuchas.', { cam: 'leire' }) },
      N('Ane mira la mano de Maddi. Tiene un callo en el índice.'),
      A('¿Tocas?', { cam: 'ane' }),
      M('No. Todavía no.', { cam: 'maddi' }),
      { fin: '/', boton: 'Seguir' },
    ],
  },

  // ---------- INTERLUDIO 2 · tras la boda de Logroño: «¿y si te peleas con tu banda?» ----------
  'marco-2': {
    titulo: 'CUA', sub: 'Interludio 2', ...BAR_PARIS,
    guion: [
      { titulo: 'CUA', sub: 'Interludio 2' },
      N('París. Las tres de la madrugada. Faltan nueve horas. Suena el móvil de Ane: TXOMIN. El de Galdakao. El primero.', { foco: '50% 50%', zoom: 1.2 }),
      A('Dice que en el bar tienen puesto el cartel de mañana. Y que si tocamos «Un mes» otra vez, nos desheredan.', { cam: 'ane' }),
      L('¡Pues la tocamos! ¡Es la de la suerte!', { cam: 'leire' }),
      I('Abrimos con la mía. La de siete. Que vean que sabemos.', { cam: 'iker' }),
      L('¿Abrir un bolo en siete por ocho? ¿Tú estás bien?', { cam: 'leire' }),
      N('Y en dos segundos, como en Logroño, la mesa está en guerra. Maddi mira de uno a otro.'),
      { entra: 'maddi', p: 'maddi', pose: 'paris', t: '¿Y si te peleas con tu banda?', cam: 'maddi' },
      A('Pues tocas. Lo que no se arregla hablando, a veces se arregla tocando. Como en la boda.', { cam: 'ane' }),
      A('Dale. Lo de aquella temporada: el charles que se abre en la «y». La mesa es el charles cerrado; el vaso, el abierto.', { cam: 'ane' }),
      { jam: { ...CLICK, bpm: 80, compases: 2, sub: 2, patron: { mesa: 'x.x.x.x.', vaso: '.x.x.x.x' } }, pista: 'Mesa en el pulso, vaso en la «y»', ok: I('Vale. Así no se puede discutir.', { cam: 'iker' }), otraVez: 'Otra vez: el vaso, justo en la «y».' },
      M('¿Y lo del vals? ¿El tres?', { cam: 'maddi' }),
      L('UN-dos-tres. Fuerte el uno.', { cam: 'leire' }),
      { jam: { ...CLICK, bpm: 90, compases: 2, pulsos: 3, compasTxt: '3/4', patron: { mesa: 'x..', vaso: '.xx' } }, pista: 'Vals: mesa en el uno, vaso en el dos y el tres', ok: N('Iker saca a bailar a Txomin II. Txomin II se deja.') },
      { elige: [
        { t: 'Abrimos con «Un mes».', r: L('¡Gracias! Alguien con sentido común.', { cam: 'leire' }), pon: { abre: 'un mes' } },
        { t: 'Abrimos con la de Iker.', r: I('¡Por fin alguien con criterio!', { cam: 'iker' }), pon: { abre: 'siete' } },
        { t: 'Lo decidimos mañana.', r: A('Diplomático. Me vale.', { cam: 'ane' }), pon: { abre: 'mañana' } },
      ], defecto: 0, tiempo: 14 },
      N('Nadie se ha ido de la mesa. Eso, en esta banda, es una victoria.'),
      { fin: '/', boton: 'Seguir' },
    ],
  },

  // ---------- INTERLUDIO 3 · fin de la temporada 2: «¿quién es Unai?» ----------
  'marco-3': {
    titulo: 'CUA', sub: 'Interludio 3', ...BAR_PARIS,
    guion: [
      { titulo: 'CUA', sub: 'Interludio 3' },
      N('París. Las cinco de la madrugada. Faltan siete horas. Txomin II pone la radio para recoger. Y suena una canción.', { foco: '50% 50%', zoom: 1.2, ono: '♪ ♪' }),
      N('Una batería perfecta. Demasiado perfecta. Modo Avión. El single nuevo.'),
      I('Apágalo. Por favor. Txomin, te lo pido por tu madre.', { cam: 'iker' }),
      L('Pues el estribillo es bueno. Lo siento, pero es bueno.', { cam: 'leire' }),
      { entra: 'maddi', p: 'maddi', pose: 'paris', t: 'En la camiseta pone que hubo otro batería antes. ¿Quién es Unai?', cam: 'maddi' },
      N('Silencio. Iker mira su vaso. Ane mira a Iker.'),
      A('Unai fue el primero. Antes que tú. Tocaba perfecto, como esa radio. Pero no escuchaba.', { cam: 'ane' }),
      I('Y yo le eché. Eso también es verdad. Pero esa parte la cuento luego.', { cam: 'iker' }),
      A('Él tenía el shuffle perfecto en las manos. Tú lo tenías en el cuerpo. Enséñaselo: la mesa, el tresillo con el del medio callado.', { cam: 'ane' }),
      { jam: { ...CLICK, bpm: 80, compases: 2, sub: 3, compasTxt: '12/8', patron: { mesa: 'x.xx.xx.xx.x' } }, pista: 'Shuffle en la mesa: un… -ta, un… -ta', ok: M('Eso no suena a radio. Eso suena a persona.', { cam: 'maddi' }), otraVez: 'Otra vez: largo-corto, largo-corto.' },
      M('¿Y lo de medio compás? Lo del fill corto.', { cam: 'maddi' }),
      L('Medio compás de ritmo, medio de fill, y al uno. Vaso para el ritmo, mesa para el fill.', { cam: 'leire' }),
      { jam: { ...CLICK, bpm: 80, compases: 2, sub: 2, patron: { vaso: 'x.x.....', mesa: '....xxxx' } }, pista: 'Medio compás de vaso, medio de fill en la mesa', ok: I('Unai nunca hacía fills. Decía que eran «ruido».', { cam: 'iker' }) },
      N('La radio se acaba. Txomin II no pone otra.'),
      { fin: '/', boton: 'Seguir' },
    ],
  },

  // ---------- INTERLUDIO 4 · tras Lisboa y Sevilla: «¿por qué no tocas tú, Ane?» ----------
  'marco-4': {
    titulo: 'CUA', sub: 'Interludio 4', ...BAR_PARIS,
    guion: [
      { titulo: 'CUA', sub: 'Interludio 4' },
      N('París. Las siete de la mañana. Faltan cinco horas. Fuera ya se oye el camión de la basura. Nadie se quiere ir.', { foco: '50% 50%', zoom: 1.2 }),
      { entra: 'maddi', p: 'maddi', pose: 'paris', t: 'Ane, tú sabes todo de batería. Todo. ¿Por qué no tocas tú?', cam: 'maddi' },
      N('Ane se levanta de la mesa. Va a la barra. Pide agua. Tarda mucho en volver.'),
      L('Déjala, Maddi. Es…', { cam: 'leire' }),
      A('No, está bien. Tiene doce años y ha hecho la pregunta que nadie me hace.', { cam: 'ane' }),
      A('Toqué. Mucho. Hasta un concurso en Bilbao, con quince años. Me quedé helada en el solo. Delante de todo el mundo. No salió nada.', { cam: 'ane' }),
      A('Desde entonces enseño. Enseñar es más fácil: si se queda helado alguien, no soy yo.', { cam: 'ane' }),
      N('Maddi no dice nada. Coge dos pajitas y se las da a Ane.'),
      M('¿Me enseñas lo del funk? El de las notas que casi no suenan.', { cam: 'maddi' }),
      A('…Vale. La mesa fuerte en el dos y el cuatro; las notas fantasma, flojitas, en el vaso.', { cam: 'ane' }),
      { jam: { ...CLICK, bpm: 85, compases: 2, sub: 4, patron: { mesa: '....x.......x...', vaso: '.g.....g.g.....g' } }, pista: 'Funk: golpe fuerte en la mesa, fantasmas en el vaso', ok: M('Las que casi no suenan son las que más suenan.', { cam: 'maddi' }), otraVez: 'Otra vez: los fantasmas, flojitos.' },
      I('Ahora el tresillo. El de Unai. Tres, tres y dos.', { cam: 'iker' }),
      { jam: { ...CLICK, bpm: 90, compases: 2, sub: 2, patron: { mesa: 'x..x..x.' } }, pista: 'Tresillo en la mesa: tres, tres y dos', ok: L('Eso es Sevilla. Y Lisboa. Y casi todo.', { cam: 'leire' }) },
      N('Ane ha tocado. En la mesa, con pajitas, a las siete de la mañana. Nadie lo dice en voz alta, para no asustarla.'),
      { fin: '/', boton: 'Seguir' },
    ],
  },

  // ---------- INTERLUDIO 5 · fin de la temporada 3: «¿y si mañana sale mal?» ----------
  'marco-5': {
    titulo: 'CUA', sub: 'Interludio 5', ...BAR_PARIS,
    guion: [
      { titulo: 'CUA', sub: 'Interludio 5' },
      N('París. Las nueve de la mañana. Faltan tres horas. Txomin II baja la persiana a medias. Iker se ha dormido encima de la chaqueta. Ane ha salido a llamar.', { foco: '50% 50%', zoom: 1.2 }),
      N('En la mesa quedáis Leire, Maddi y tú.'),
      L('Oye. Tú. ¿Estás nervios{o}?', { cam: 'leire' }),
      { elige: [
        { t: 'Mucho.', r: L('Bien. Si no, sería raro. Yo vomito antes de cada bolo. Desde Sestao.', { cam: 'leire' }) },
        { t: 'Un poco.', r: L('Mentiros{o}. Te tiemblan las pajitas.', { cam: 'leire' }) },
        { t: 'Nada.', r: L('Eso decía yo en las fiestas. Y luego vomité detrás del escenario.', { cam: 'leire' }) },
      ], defecto: 0, tiempo: 12 },
      { entra: 'maddi', p: 'maddi', pose: 'paris', t: '¿Y si mañana sale mal?', cam: 'maddi' },
      L('Saldrá algo mal. Seguro. Siempre sale algo. La pregunta es si vuelves al uno.', { cam: 'leire' }),
      L('Toca lo que quieras. Un compás libre, tuyo, sin nada que copiar. Si te pierdes, vuelve al uno.', { cam: 'leire' }),
      { jam: { bpm: 90, compases: 4, patron: { mesa: 'x.x.' }, libre: true, sucesos: [{ compas: 1, sello: 'LIBRE', color: '#fde047' }, { compas: 4, sello: 'VUELVE AL UNO', color: '#fb923c' }] }, pista: 'Libre en la mesa y el vaso: lo que quieras', ok: M('Eso no lo has copiado de nadie.', { cam: 'maddi' }) },
      L('¿Ves? Si sale mal, sale tuyo.', { cam: 'leire' }),
      N('Leire apunta algo en una servilleta. Es el final de «Cua». Te lo enseña, y lo tapa antes de que lo leas.'),
      { fin: '/', boton: 'Seguir' },
    ],
  },

  // ---------- INTERLUDIO 6 · tras Londres: el relato alcanza el presente ----------
  'marco-6': {
    titulo: 'CUA', sub: 'Amanece', ...BAR_PARIS,
    guion: [
      { titulo: 'CUA', sub: 'Amanece' },
      { pagina: [
        N('París. Las diez de la mañana. El sol entra de lado por la persiana a medias. Faltan dos horas.', { foco: '50% 40%', zoom: 1.2 }),
        N('Ya no queda nada que contar. Lo que falta, hay que tocarlo.', { foco: '50% 60%', zoom: 1.4 }),
      ] },
      { cam: 'todos' },
      I('Y así llegamos aquí. A esta mesa. Con esta chica que no se ha ido a dormir.', { cam: 'iker' }),
      A('Y con el repertorio sin mandar. Txomin, dile a Le Fénix que ya va.', { cam: 'ane' }),
      L('Uno de cada cosa que hemos aprendido. Y la de Ane. A la batería.', { cam: 'leire' }),
      N('Ane no dice que no. Por primera vez en toda la noche, no dice «todavía no».'),
      { si: { abre: 'siete' }, ...I('Y abrimos con la de siete. Lo prometiste.', { cam: 'iker' }) },
      { si: { abre: 'un mes' }, ...L('Y abrimos con «Un mes». Lo prometiste.', { cam: 'leire' }) },
      { entra: 'maddi', p: 'maddi', pose: 'paris', t: 'Una cosa más. ¿Y tú, cómo te llamas?', cam: 'maddi' },
      N('Te das cuenta de que en toda la noche nadie te lo ha preguntado. Todos lo saben. Ella no.'),
      { elige: [
        { t: 'Decírselo.', r: M('Vale. Lo pondré en la camiseta. Bien escrito, esta vez.', { cam: 'maddi' }) },
        { t: 'Mañana lo oirás.', r: M('Vale. Lo gritaré desde la primera fila.', { cam: 'maddi' }) },
      ], defecto: 0, tiempo: 12 },
      N('Maddi coge dos pajitas de la mesa. Y toca. Lo mismo que tocaste tú el primer día en el bar de Txomin. Un, dos, tres, cua.'),
      { jam: { ...CLICK, bpm: 76, compases: 2, patron: { mesa: 'xxxx' }, escucha: true }, pista: 'Maddi toca. Escucha' },
      A('Se embala. Como tú.', { cam: 'ane' }),
      { jam: { ...CLICK, bpm: 76, compases: 2, patron: { mesa: 'xxxx' }, minimo: 0.6 }, pista: 'Tócalo con ella, a tempo', ok: M('¡Ya no me embalo!', { cam: 'maddi' }) },
      N('TXOMIN II: «Hay un pase de backstage a nombre de una tal Maddi. No me preguntéis cómo.»'),
      { fin: '/cine/ep40-frio', boton: 'Al bolo' },
    ],
  },
};
