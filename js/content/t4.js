// TEMPORADA 4 · «Europa» · Burdeos → París · llevar · Nivel 4 «Tu voz» (12 episodios)
// Guion según docs/biblia.md (sección 6). El interludio 6 (marco-6) va entre el 39 y el 40: el relato alcanza el presente y el bolo se toca en directo.
// Tema de tiempo: el tempo eres tú. Giro a mitad: Iker confiesa (ep. 34). Final: Le Fénix.
import { temporada, N, A, L, I, IMG, BAR3, LOCAL, PLAZA, CON_ANE, GARAJE, tirada } from './molde.js';
import { T3_RITMOS } from './t3.js';

const toma = (g, o = {}) => tirada(g, { ...o, jam: { compases: 8, ...(o.jam || {}) } });
const SALA = LOCAL;   // TODO dibujos: las salas de la gira europea (ver herramientas/img/prompts.md)
const PARIS = { ...LOCAL, fondo: IMG('bar-paris') }; // TODO dibujo: Le Fénix por dentro
const ROCK = { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' };
const libre = (pista, compases, sucesos = [], o = {}) => ({ jam: { bpm: 100, compases, patron: { sd: 'x.x.' }, libre: true, sucesos, ...(o.jam || {}) }, pista, ok: o.ok });
const escucha = (g, pista, o = {}) => tirada(g, { pista, jam: { escucha: true, compases: 2, banda: true, ...(o.jam || {}) }, ok: o.ok });

const EPS = [
  // ================= 29 · LATIGAZO · Burdeos =================
  { n: 29, t: 'Latigazo', frioTitulo: 'la sala enorme',
    frio: 'Canción nueve de un bolo de quince. Te arden los antebrazos. Te quedan seis canciones y ya no sientes las muñecas.',
    repaso: ['Repaso: ¿qué estilo «espera», con el uno vacío?', [['El reggae.', 'Eso.'], ['El funk.', 'El funk salta. El que espera es el reggae.'], ['La bossa.', 'La bossa se balancea. El que espera es el reggae.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(SALA), banda: SALA },
    frioGuion: [
      N('Burdeos. Primera noche de la gira europea. Una sala de mil personas con techo de hierro y un público que grita en francés.'),
      I('Mil personas. No sé decir «gracias» en francés.', 'mesa', { cam: 'iker' }),
      L('«Merci». Lo pone en todas las botellas.', 'mesa', { cam: 'leire' }),
      A('Hoy tocamos noventa minutos. En el ensayo, a la canción nueve ya ibas apretando. Si aprietas, te rompes.', 'mesa', { cam: 'ane' }),
      A('Hay una técnica para tocar rápido y fuerte sin cansarte. Se llama Moeller. Es un latigazo.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Charles con acentos Moeller', patron: { hh: 'xgggxgggxgggxggg', bd: 'x.......x.......', sd: '....x.......x...' }, sub: 4, bpm: 95 },
    clase: { titulo: 'El camerino de Burdeos',
      explica: [
        A('El brazo, el antebrazo y la muñeca se mueven como un látigo: primero sube el codo, luego la muñeca suelta, y la baqueta sale disparada. El acento sale solo, sin apretar.'),
        A('Y los golpes de después son rebotes: la baqueta baja sola. Un acento grande y tres pequeñitos, como un látigo que se apaga.', 'senala', { pizarra: { patron: { hh: 'xgggxgggxgggxggg' }, sub: 4 } }),
        A('Lo rápido nace de lo relajado. Si te duele, para: dolor no es cansancio. Y calienta dos minutos antes de cada bolo.', 'base'),
      ],
      pasos: [
        { nombre: 'Moeller: acento y tres rebotes', patron: { sd: 'xgggxgggxgggxggg' }, sub: 4, bpm: 70 },
        { nombre: 'Moeller en tresillos', patron: { sd: 'xggxggxggxgg' }, sub: 3, bpm: 75 },
        { nombre: 'Charles con acentos Moeller', patron: { hh: 'xgggxgggxgggxggg', bd: 'x.......x.......', sd: '....x.......x...' }, sub: 4, bpm: 90 },
      ],
      pregunta: ['¿De dónde sale el acento en la técnica Moeller?', [['Del latigazo del brazo, sin apretar.', 'Eso.'], ['De apretar más la baqueta.', 'Al revés: sin apretar.'], ['De levantar mucho la baqueta.', 'La altura ayuda, pero sale del latigazo.']], 0],
    },
    manos: { nombre: 'Acentos Moeller', patron: { sd: 'xgggxggg' }, sub: 2, bpm: 90 },
    solo: { hilo: [N('A las cuatro de la mañana, Ane sigue despierta en el hotel. Desde la puerta la oyes golpear la almohada con dos bolis. Muy flojito.')] },
    banda: { titulo: 'noventa minutos',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        N('Canción nueve. Los brazos, sueltos. Latigazo. El acento sale solo.'),
        toma({ nombre: 'La canción nueve, con latigazo', patron: { hh: 'xgggxgggxgggxggg', bd: 'x.......x.......', sd: '....x.......x...' }, sub: 4, bpm: 100 }, {
          jam: { sucesos: [{ compas: 3, sello: 'LATIGAZO', color: '#fde047' }, { compas: 6, dice: { p: 'leire', t: '¡Merci, Bordeaux!' } }] },
          pista: 'Acento con latigazo y rebotes', reac: { leire: 'animo', iker: 'rie' }, ok: N('Canción quince. Las muñecas, enteras. Mil personas cantando un estribillo en un idioma que no es el suyo.'), otraVez: 'Otra vez. Suelta: que rebote.' }),
      ],
      preguntas: [['Si notas dolor tocando, ¿qué haces?', [['Paro: dolor no es cansancio.', 'Eso.'], ['Sigo, que se pasa.', 'No: el dolor avisa. Para.'], ['Aprieto más.', 'Al revés: para y suelta.']], 0]],
      gancho: [
        N('Al día siguiente, por la calle, una fanfarria pasa delante del hotel. Tambores, trompetas, una tuba. Iker se une sin preguntar.'),
      ] } },

  // ================= 30 · BANDA DE CALLE · fiestas de Burdeos =================
  { n: 30, t: 'Banda de calle', frioTitulo: 'la fanfarria',
    frio: 'Una fanfarria francesa os rodea en una plaza. El jefe te da un tambor colgado del cuello: «Toi. Avec nous.»',
    repaso: ['Repaso: en Moeller, ¿cómo son los golpes después del acento?', [['Rebotes: la baqueta baja sola.', 'Eso.'], ['Igual de fuertes.', 'No: rebotes pequeños.'], ['Más fuertes.', 'No: rebotes pequeños.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(PLAZA), banda: PLAZA },
    frioGuion: [
      N('Burdeos, la mañana siguiente. Fiestas del barrio. Una fanfarria de doce músicos con camisetas a rayas.'),
      I('¿Habéis visto? ¡Me han dado un sombrero!', 'mesa', { cam: 'iker' }),
      N('EL JEFE DE LA FANFARRIA: «Marcha. Dos por cuatro. Rudimentos de tambor militar. ¿Sabes?»'),
      A('Así nació todo esto. Antes de la batería, los tambores de las bandas militares. Un tambor, una persona. Cada redoble, un mensaje.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Marcha en 2/4', patron: { sd: 'x.xxx.xx', bd: 'x...x...' }, sub: 4, pulsos: 2, compasTxt: '2/4', bpm: 105 },
    clase: { titulo: 'La plaza',
      explica: [
        A('La marcha va en 2/4: dos pulsos, izquierda-derecha, como los pasos. El tambor militar lleva los rudimentos más antiguos.'),
        A('Hoy dos nuevos. El flam tap: un flam y un golpe normal, y cambias de mano. El flam accent: un flam y dos normales, en tresillo.', 'explica', { pizarra: { patron: { sd: 'x.xxx.xx' }, sub: 4, pulsos: 2, compasTxt: '2/4' } }),
        A('Antes de 1900, en el teatro, algunos músicos empezaron a tocar el bombo y la caja a la vez, uno con cada mano: «double drumming». De ahí salió tu batería.', 'explica'),
      ],
      pasos: [
        { nombre: 'Flam tap', patron: { sd: 'xxxxxxxx' }, sub: 4, pulsos: 2, compasTxt: '2/4', bpm: 70 },
        { nombre: 'Flam accent en tresillo', patron: { sd: 'xxxxxx' }, sub: 3, pulsos: 2, compasTxt: '2/4', bpm: 70 },
        { nombre: 'Marcha', patron: { sd: 'x.xxx.xx', bd: 'x...x...' }, sub: 4, pulsos: 2, compasTxt: '2/4', bpm: 100 },
      ],
      pregunta: ['¿De dónde vienen los rudimentos?', [['De los tambores militares.', 'Eso.'], ['Del jazz.', 'El jazz los usó, pero vienen de los tambores militares.'], ['De las cajas de ritmos.', 'Ja. No: de los tambores militares.']], 0],
    },
    manos: { nombre: 'Flam tap', patron: { sd: 'xxxxxxxx' }, sub: 2, bpm: 75 },
    solo: { hilo: [N('En la furgo, de camino a Toulouse, Iker no abre la boca en dos horas. Leire le pregunta si está enfermo. «Estoy pensando», dice. Es la primera vez que lo dice.')] },
    banda: { titulo: 'la fanfarria',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'base', iker: 'toca', leire: 'animo' } },
        N('Desfiláis por todo el barrio. Leire toca la pandereta. Iker, con el sombrero. Tú, con un tambor que pesa como un niño.'),
        toma({ nombre: 'Desfile en 2/4', patron: { sd: 'x.xxx.xx', bd: 'x...x...' }, sub: 4, pulsos: 2, compasTxt: '2/4', bpm: 105 }, {
          jam: { compases: 12, sucesos: [{ compas: 4, sello: 'IZQUIERDA, DERECHA', color: '#fde047' }, { compas: 9, dice: { p: 'iker', t: '¡Me quedo a vivir en esta fanfarria!' } }] },
          pista: 'Marcha en 2/4', reac: { iker: 'rie', leire: 'animo' }, ok: N('El jefe de la fanfarria te da un abrazo que huele a vino y a tuba.') }),
      ],
      preguntas: [['¿Cuántos pulsos tiene un compás de 2/4?', [['Dos.', 'Eso: izquierda, derecha.'], ['Cuatro.', 'Eso es 4/4. El 2/4, dos.'], ['Ocho.', 'No: dos.']], 0]],
      gancho: [
        N('Toulouse. Un bar de motoristas os ha contratado por error: pensaban que erais un grupo de heavy.'),
      ] } },

  // ================= 31 · TALÓN Y PUNTA · bar de motoristas de Toulouse =================
  { n: 31, t: 'Talón y punta', frioTitulo: 'los moteros',
    frio: 'Un motero de dos metros se acerca a la batería: «Plus vite.» Más rápido. No lo pide: lo ordena.',
    repaso: ['Repaso: ¿qué es el flam tap?', [['Un flam y un golpe normal, cambiando de mano.', 'Eso.'], ['Dos flams seguidos.', 'No: un flam y un golpe normal.'], ['Un redoble.', 'No: un flam y un golpe normal.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(SALA), banda: SALA },
    frioGuion: [
      N('Toulouse. Un bar con cuarenta motos en la puerta y una bandera pirata en el techo.'),
      L('Nos han confundido con otro grupo. Uno que se llama «Les Marteaux». Los Martillos.', 'mesa', { cam: 'leire' }),
      I('Podemos ser martillos. Yo puedo ser un martillo.', 'mesa', { cam: 'iker' }),
      A('Para tocar rápido con el pie, hace falta un truco: dos golpes con un solo movimiento. Talón y punta.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Rock rápido con dobles de bombo', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'xx......xx......', sd: '....x.......x...' }, sub: 4, bpm: 95, estilo: 'punk' },
    clase: { titulo: 'El almacén de las motos',
      explica: [
        A('Talón y punta: primero pisa el talón, que hace el primer golpe, y luego la punta del pie, que hace el segundo. Un solo movimiento, dos golpes.'),
        A('El otro truco es deslizar: el pie se resbala por el pedal hacia delante, y pega dos veces.', 'explica'),
        A('Empieza lento. El segundo golpe tiene que sonar igual que el primero.', 'senala', { pizarra: { patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'xx......xx......', sd: '....x.......x...' }, sub: 4 } }),
      ],
      pasos: [
        { nombre: 'Dobles de bombo solo', patron: { bd: 'xx..xx..xx..xx..' }, sub: 4, bpm: 65 },
        { nombre: 'Rock con dobles de bombo', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'xx......xx......', sd: '....x.......x...' }, sub: 4, bpm: 85 },
      ],
      pregunta: ['¿Cómo se hacen dos golpes de bombo con un movimiento?', [['Talón y punta, o deslizando.', 'Eso.'], ['Pisando más fuerte.', 'No: talón y punta, o deslizando.'], ['Con las dos piernas.', 'Eso sería doble pedal. Con una: talón y punta.']], 0],
    },
    manos: { nombre: 'Pie: dobles con talón y punta', patron: { bd: 'xx..xx..xx..xx..' }, sub: 4, bpm: 70 },
    solo: { hilo: [N('El motero de dos metros se sienta a verte practicar. No dice nada. A los diez minutos, te trae un vaso de agua.')] },
    banda: { titulo: 'Les Marteaux',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        toma({ nombre: 'Rápido para los moteros', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'xx......xx......', sd: '....x.......x...' }, sub: 4, bpm: 100, estilo: 'punk' }, {
          jam: { sucesos: [{ compas: 2, sello: 'PLUS VITE', color: '#fb923c' }, { compas: 6, dice: { p: 'iker', t: '¡Somos martillos!' } }] },
          pista: 'Dobles de bombo: talón y punta', reac: { iker: 'rie', leire: 'animo' }, ok: N('Cuarenta moteros golpeando la barra con los puños, a tempo.'), otraVez: 'Otra vez. Que el segundo golpe suene igual.' }),
      ],
      preguntas: [['¿Qué tiene que pasar con el segundo golpe del doble?', [['Que suene igual que el primero.', 'Eso.'], ['Que suene más flojo.', 'No: igual.'], ['Que suene más fuerte.', 'No: igual.']], 0]],
      gancho: [
        N('El dueño del bar: «Mañana, noche de metal. Mi batería tiene doble pedal. ¿Os atrevéis?»'),
        I('Nos atrevemos.', 'brazos', { cam: 'iker' }),
        L('¿Cuándo has decidido tú eso?', 'base', { cam: 'leire' }),
      ] } },

  // ================= 32 · DOBLE PEDAL · la noche del metal =================
  { n: 32, t: 'Doble pedal', frioTitulo: 'el metal',
    frio: 'Dos pedales de bombo. Dos pies. Y un público que quiere metal de verdad.',
    repaso: ['Repaso: ¿qué técnica usas para los dobles de bombo?', [['Talón y punta.', 'Eso, o deslizar.'], ['Moeller.', 'Moeller es para las manos. Para el pie, talón y punta.'], ['Flam.', 'El flam es de manos. Talón y punta.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(SALA), banda: SALA },
    frioGuion: [
      N('La segunda noche en Toulouse. Camisetas negras hasta el techo. Una batería con dos bombos pintados de calaveras.'),
      L('Tengo una canción nueva. No es metal. Es… otra cosa. Os la enseño después.', 'mesa', { cam: 'leire' }),
      A('Esta noche, metal. El doble pedal: dos mazas en el mismo bombo, una para cada pie. Lars Ulrich, Dave Lombardo. Los gigantes.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Metal: bombo a corcheas', patron: { hh: 'x.x.x.x.', bd: 'xxxxxxxx', sd: '..x...x.' }, sub: 2, bpm: 110, estilo: 'metal' },
    clase: { titulo: 'El escenario del metal',
      explica: [
        A('Con doble pedal, los pies hacen lo mismo que las manos: derecha, izquierda, derecha, izquierda. Single stroke con los pies.'),
        A('Hoy, bombo a corcheas: un golpe por cada «un-y». Si no tienes doble pedal, se hace con uno y talón-punta. Igual de bien.', 'senala', { pizarra: { patron: { hh: 'x.x.x.x.', bd: 'xxxxxxxx', sd: '..x...x.' }, sub: 2 } }),
        A('En los setenta y ochenta, las baterías se hicieron enormes: dos bombos, toms por todas partes. El doble pedal llegó después para ahorrar sitio.', 'explica'),
      ],
      pasos: [
        { nombre: 'Bombo a corcheas', patron: { bd: 'xxxxxxxx' }, sub: 2, bpm: 90 },
        { nombre: 'Metal entero', patron: { hh: 'x.x.x.x.', bd: 'xxxxxxxx', sd: '..x...x.' }, sub: 2, bpm: 100 },
      ],
      pregunta: ['¿Qué hacen los pies con doble pedal?', [['Alternan: derecha, izquierda.', 'Eso: un single stroke con los pies.'], ['Los dos a la vez.', 'No: alternan.'], ['Uno toca y el otro descansa.', 'No: alternan.']], 0],
    },
    manos: { nombre: 'Single stroke rápido', patron: { sd: 'xxxxxxxxxxxxxxxx' }, sub: 4, bpm: 85 },
    solo: { hilo: [N('Leire canta bajito en el baño su canción nueva. Se llama «Cua». Cuando sales, hace como que no estaba cantando.')] },
    banda: { titulo: 'la noche del metal',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        toma({ nombre: 'Metal en Toulouse', patron: { hh: 'x.x.x.x.', bd: 'xxxxxxxx', sd: '..x...x.' }, sub: 2, bpm: 115, estilo: 'metal' }, {
          jam: { sucesos: [{ compas: 3, sello: '¡DOBLE PEDAL!', color: '#fb923c' }, { compas: 6, dice: { p: 'iker', t: '¡Están haciendo una pogo!' } }] },
          pista: 'Bombo a corcheas', reac: { iker: 'rie', leire: 'animo', ane: 'rie' }, ok: N('El motero de dos metros llora. De emoción. Dice.'), otraVez: 'Otra vez. Pies sueltos.' }),
      ],
      preguntas: [['¿Qué dos baterías de metal nombra Ane?', [['Lars Ulrich y Dave Lombardo.', 'Eso.'], ['Gene Krupa y Tony Williams.', 'Esos son de jazz.'], ['Clyde Stubblefield y Bernard Purdie.', 'Esos son de funk.']], 0]],
      gancho: [
        L('Vale. Mañana, en Lyon, os enseño mi canción nueva. Y Iker tiene otra. En cinco por cuatro.', 'base', { cam: 'leire' }),
        I('Cinco. Por cuatro. Sí. Me pareció buena idea a las tres de la mañana.', 'brazos', { cam: 'iker' }),
      ] } },

  // ================= 33 · CINCO · Lyon =================
  { n: 33, t: 'Cinco', frioTitulo: 'la canción rara',
    frio: 'Iker cuenta su canción: «Un, dos, tres, cuatro, cinco». Nadie más cuenta igual. Cada uno ha empezado en un sitio distinto.',
    repaso: ['Repaso: con doble pedal, ¿cómo van los pies?', [['Alternando.', 'Eso.'], ['A la vez.', 'No: alternando.'], ['Solo el derecho.', 'No: alternando.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(SALA), banda: SALA },
    frioGuion: [
      N('Lyon. Un teatro antiguo, con palcos y terciopelo rojo. Os han dado dos noches.'),
      I('Es en cinco por cuatro. Como «Take Five», de Dave Brubeck. Pero rock.', 'mesa', { cam: 'iker' }),
      L('Cada vez que la tocamos nos perdemos en un sitio distinto.', 'mesa', { cam: 'leire' }),
      A('Porque cinco no se cuenta de corrido. Se cuenta en grupos.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'La canción de Iker en 5/4 (3+2)', patron: { hh: 'xxxxxxxxxx', bd: 'x.....x...', sd: '....x....x' }, sub: 2, pulsos: 5, compasTxt: '5/4', bpm: 90, estilo: 'medio' },
    clase: { titulo: 'El palco',
      explica: [
        A('Un compás de amalgama: cinco pulsos que se agrupan. En la canción de Iker, tres más dos: UN-dos-tres-UN-dos.'),
        A('El bombo marca el principio de cada grupo, y la caja, el final. Así nadie se pierde.', 'senala', { pizarra: { patron: { hh: 'xxxxxxxxxx', bd: 'x.....x...', sd: '....x....x' }, sub: 2, pulsos: 5, compasTxt: '5/4' } }),
        A('Si cuentas «tres-dos», «tres-dos», el cinco deja de dar miedo.', 'base'),
      ],
      pasos: [
        { nombre: '5/4 contado en 3+2', patron: { hh: 'xxxxx', bd: 'x..x.' }, pulsos: 5, compasTxt: '5/4', bpm: 85 },
        { nombre: 'La canción de Iker', patron: { hh: 'xxxxxxxxxx', bd: 'x.....x...', sd: '....x....x' }, sub: 2, pulsos: 5, compasTxt: '5/4', bpm: 85 },
      ],
      pregunta: ['¿Cómo se agrupa el 5/4 de Iker?', [['Tres más dos.', 'Eso: UN-dos-tres-UN-dos.'], ['Cinco seguidos.', 'Mejor en grupos: tres más dos.'], ['Dos más dos más uno.', 'No: tres más dos.']], 0],
    },
    manos: { nombre: 'Acentos en grupos de 3 y 2', patron: { sd: 'xggxg' }, pulsos: 5, compasTxt: '5/4', bpm: 90 },
    solo: { hilo: [N('Iker te ve practicar su canción. «La escribí pensando en que no saldría nunca. Para que nadie pudiera tocarla bien.» Se ríe. No del todo.')] },
    banda: { titulo: 'la primera noche en Lyon',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        toma({ nombre: 'La canción en 5/4', patron: { hh: 'xxxxxxxxxx', bd: 'x.....x...', sd: '....x....x' }, sub: 2, pulsos: 5, compasTxt: '5/4', bpm: 90, estilo: 'medio' }, {
          jam: { sucesos: [{ compas: 2, sello: 'TRES-DOS', color: '#fde047' }, { compas: 5, dice: { p: 'leire', t: '¡No nos hemos perdido!' } }] },
          pista: '5/4: tres más dos', reac: { iker: 'rie', leire: 'animo' }, ok: I('Sale. Sale bien. Mi canción imposible sale bien.', 'rie'), otraVez: 'Otra vez. Tres-dos, tres-dos.' }),
      ],
      preguntas: [['¿Qué es un compás de amalgama?', [['Un compás cuyos pulsos se agrupan en partes distintas, como 3+2.', 'Eso.'], ['Un compás muy rápido.', 'No: uno que se agrupa en partes distintas.'], ['Dos compases a la vez.', 'No: uno que se agrupa en partes.']], 0]],
      gancho: [
        N('En el camerino, después, Iker tiene la cara rara. «Mañana os tengo que contar una cosa. Y la otra canción es en siete.»'),
      ] } },

  // ================= 34 · SIETE · Lyon, la noche del giro =================
  { n: 34, t: 'Siete', frioTitulo: 'la confesión',
    frio: 'A mitad del ensayo, Iker deja de tocar. «Tengo que deciros una cosa. Dos, en realidad.»',
    repaso: ['Repaso: ¿cómo se cuenta el 5/4 de Iker?', [['Tres-dos.', 'Eso.'], ['Cinco seguidos.', 'Mejor tres-dos.'], ['Dos-tres.', 'En su canción, tres-dos.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(SALA), banda: SALA },
    frioGuion: [
      N('Lyon, segunda noche. El ensayo de la canción en siete por ocho. Iker para.'),
      I('Uno: no tengo diez años tocando. Empecé tres años antes que tú. Lo de «yo con tu edad ya tenía tres canciones» era mentira. Tenía una. Mala.', 'mesa', { cam: 'iker' }),
      I('Dos: a Unai no le eché porque tocara como una máquina. Le eché porque tocaba mejor que yo y me daba miedo que se notara.', 'mesa', { cam: 'iker' }),
      N('Silencio. Leire empieza a reírse. Luego Ane. Luego tú. Luego, Iker.'),
      L('Lo sabíamos todos, Iker. TODOS.', 'mesa', { cam: 'leire' }),
      A('Venga. El siete. Que suena a lo que acabas de hacer: raro, cojo y valiente.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Siete por ocho (2+2+3)', patron: { hh: 'xxxxxxx', bd: 'x...x..', sd: '..x...x' }, pulsos: 7, compasTxt: '7/8', bpm: 150, estilo: 'medio' },
    clase: { titulo: 'El ensayo interrumpido',
      explica: [
        A('El 7/8: siete corcheas. Se agrupan en dos, dos y tres: «UN-dos, UN-dos, UN-dos-tres». El último grupo, más largo, como un tropiezo que se convierte en baile.'),
        A('El bombo en el principio de los grupos que mandan, la caja al final de cada mitad.', 'senala', { pizarra: { patron: { hh: 'xxxxxxx', bd: 'x...x..', sd: '..x...x' }, pulsos: 7, compasTxt: '7/8' } }),
        A('Las amalgamas son el idioma de otras músicas: los Balcanes, la India, el rock progresivo. Aprender el idioma del otro también es escuchar.', 'explica'),
      ],
      pasos: [
        { nombre: '7/8 contado: un-dos, un-dos, un-dos-tres', patron: { hh: 'xxxxxxx', bd: 'x.x.x..' }, pulsos: 7, compasTxt: '7/8', bpm: 130 },
        { nombre: 'La canción en 7/8', patron: { hh: 'xxxxxxx', bd: 'x...x..', sd: '..x...x' }, pulsos: 7, compasTxt: '7/8', bpm: 140 },
      ],
      pregunta: ['¿Cómo se agrupa el 7/8 de Iker?', [['Dos, dos y tres.', 'Eso.'], ['Siete seguidos.', 'Mejor en grupos: 2+2+3.'], ['Cuatro y tres.', 'Podría, pero en la de Iker: 2+2+3.']], 0],
    },
    manos: { nombre: 'Acentos en 2+2+3', patron: { sd: 'xgxgxgg' }, pulsos: 7, compasTxt: '7/8', bpm: 140 },
    solo: { hilo: [N('Iker te manda un mensaje desde la habitación de al lado: «Gracias por reírte. Era lo que necesitaba.»')] },
    banda: { titulo: 'la segunda noche en Lyon',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        toma({ nombre: 'La canción en 7/8', patron: { hh: 'xxxxxxx', bd: 'x...x..', sd: '..x...x' }, pulsos: 7, compasTxt: '7/8', bpm: 150, estilo: 'medio' }, {
          jam: { compases: 12, sucesos: [{ compas: 3, sello: 'UN-DOS, UN-DOS, UN-DOS-TRES', color: '#fde047' }, { compas: 8, dice: { p: 'iker', t: '¡Raro, cojo y valiente!' } }] },
          pista: '7/8: 2+2+3', reac: { iker: 'rie', leire: 'animo', ane: 'rie' }, ok: N('El teatro de terciopelo se pone de pie. Los cuatro os reís en el escenario sin poder parar.'), otraVez: 'Otra vez. Un-dos, un-dos, un-dos-tres.' }),
      ],
      preguntas: [['¿Por qué Ane dice que aprender amalgamas también es escuchar?', [['Porque es aprender el idioma de otras músicas.', 'Eso.'], ['Porque hay que oír el click.', 'No exactamente: es aprender el idioma de otros.'], ['Porque son difíciles.', 'No: es aprender el idioma de otros.']], 0]],
      gancho: [
        N('Siguiente: Berlín. Y en Berlín vive alguien.'),
        { si: { unai: 'se queda' }, ...N('Unai sonríe: «Os presento a mi gente.»') },
        { si: { unai: 'tecnico' }, ...N('Unai sonríe: «Os presento a mi gente.»') },
        { si: { unai: 'todavia no' }, ...N('Un mensaje de Unai: «Venid. Os presento a mi gente.»') },
      ] } },

  // ================= 35 · ESCÚCHATE · albergue de Berlín =================
  { n: 35, t: 'Escúchate', frioTitulo: 'el vídeo',
    frio: 'En el móvil de Leire, el vídeo del bolo de anoche. Te oyes. Y te oyes correr.',
    repaso: ['Repaso: ¿cómo se agrupa el 7/8 de Iker?', [['2+2+3.', 'Eso.'], ['3+4.', 'En la de Iker, 2+2+3.'], ['Siete seguidos.', 'Mejor en grupos: 2+2+3.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(GARAJE), banda: SALA },
    frioGuion: [
      N('Berlín. Un albergue con literas de ocho. Leire grabó el bolo de Lyon con el móvil.'),
      L('Mira, mira el estribillo. Aquí. ¿Lo oyes?', 'mesa', { cam: 'leire' }),
      N('Lo oyes. Cuando sube la emoción, aceleras. Un poco. El mismo defecto del primer día con las pajitas.'),
      A('Te embalas. Como el primer día. La diferencia es que ahora lo oyes tú solo.', 'mesa', { cam: 'ane' }),
      A('Eso es lo que te queda por aprender: no a tocar, sino a no tener prisa.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Rock con el tempo firme en el estribillo', patron: { hh: 'xxxxxxxo', bd: 'x..x..x.', sd: '..x...x.' }, sub: 2, bpm: 110 },
    clase: { titulo: 'La sala común del albergue',
      explica: [
        A('Grábate. Escúchate. Corrige. Y vuelve a grabarte. Es la clase más barata y más dura que existe.'),
        A('Cada ejercicio tiene tu récord: el tempo más alto al que te sale limpio. Hoy vamos a por ellos, pero sin correr dentro de cada toma.', 'explica'),
        A('El truco contra la prisa: en el estribillo, piensa en el pulso más grande. Siente las blancas, no las corcheas. El cuerpo se calma.', 'senala'),
      ],
      pasos: [
        { nombre: 'Estribillo a 100, sin correr', patron: { hh: 'xxxxxxxo', bd: 'x..x..x.', sd: '..x...x.' }, sub: 2, bpm: 100 },
        { nombre: 'Estribillo a 115, sin correr', patron: { hh: 'xxxxxxxo', bd: 'x..x..x.', sd: '..x...x.' }, sub: 2, bpm: 115 },
      ],
      pregunta: ['¿Qué truco sirve para no correr en el estribillo?', [['Sentir el pulso más grande, las blancas.', 'Eso.'], ['Tocar más fuerte.', 'Eso te hace correr más.'], ['Cerrar los ojos.', 'Puede ayudar, pero el truco es sentir el pulso grande.']], 0],
    },
    manos: { nombre: 'Récord de single stroke', patron: { sd: 'xxxxxxxx' }, sub: 2, bpm: 120 },
    solo: { hilo: [N('Te grabas en el móvil, en la sala común del albergue. Lo escuchas. Lo borras. Te grabas otra vez. A la cuarta, no lo borras.')] },
    banda: { titulo: 'el ensayo en Berlín',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        N('Un local de ensayo en Kreuzberg, de alquiler por horas. Leire graba otra vez.'),
        toma({ nombre: 'Sin correr', patron: { hh: 'xxxxxxxo', bd: 'x..x..x.', sd: '..x...x.' }, sub: 2, bpm: 110 }, {
          jam: { click: true, sucesos: [{ compas: 5, sello: 'ESTRIBILLO: NO CORRAS', color: '#fb923c' }] },
          pista: 'El estribillo, sin correr', reac: { leire: 'animo', ane: 'rie' }, ok: L('Escúchate. Ahí. Ya no corres.', 'animo'), otraVez: 'Otra vez. Siente las blancas.' }),
      ],
      preguntas: [['¿Qué es tu récord en un ejercicio?', [['El tempo más alto al que te sale limpio.', 'Eso.'], ['El más rápido aunque salga mal.', 'No: limpio.'], ['El número de veces que lo has tocado.', 'No: el tempo más alto limpio.']], 0]],
      gancho: [
        N('Esa noche, en un sótano de Berlín, hay una jam de baterías. Una batería contra otra. Te han apuntado sin preguntarte.'),
        I('He sido yo. De nada.', 'rie', { cam: 'iker' }),
      ] } },

  // ================= 36 · PREGUNTA Y RESPUESTA · la jam de Berlín =================
  { n: 36, t: 'Pregunta y respuesta', frioTitulo: 'el sótano',
    frio: 'Enfrente, en otra batería, una mujer de sesenta años con las baquetas cruzadas. Toca dos compases. Te mira. Te toca a ti.',
    repaso: ['Repaso: ¿qué haces contra la prisa en el estribillo?', [['Siento el pulso grande.', 'Eso.'], ['Toco más.', 'No: siente el pulso grande.'], ['Paro.', 'No: siente el pulso grande.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(SALA), banda: SALA },
    frioGuion: [
      N('Un sótano en Berlín. Humo, luces rojas, dos baterías enfrentadas. La gente de Unai: músicos de jazz, de techno, de todo.'),
      N('UNAI: «Se llama Helga. Ha tocado con todo el mundo. Va a hacerte preguntas. Con la batería.»'),
      A('Un solo no es tocar muchas notas. Es contestar. Ella pregunta en dos compases; tú contestas en dos.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Groove de la jam', patron: ROCK, sub: 2, bpm: 100 },
    clase: { titulo: 'Antes de la jam',
      explica: [
        A('Pregunta y respuesta: escuchas una frase y respondes con algo parecido, pero tuyo. Si ella acaba arriba, tú puedes acabar abajo. Si ella hace tres golpes, tú haces tres y uno más.'),
        A('Los cambios de cuatro (trading fours): cuatro compases el grupo, cuatro el batería. En el jazz es una conversación.', 'explica'),
        A('Y lo más importante: el pulso no se para. Tu solo vive encima del pulso, nunca sin él.', 'base'),
      ],
      pasos: [
        { nombre: 'El groove antes de la jam', patron: ROCK, sub: 2, bpm: 100 },
      ],
      pregunta: ['En un solo de pregunta y respuesta, ¿qué haces?', [['Contesto con algo parecido pero mío.', 'Eso.'], ['Copio exactamente.', 'Copiar es un eco. Contestar es parecido pero tuyo.'], ['Toco lo más rápido posible.', 'No: contesta.']], 0],
    },
    manos: { nombre: 'Repaso: paradiddle por el set', patron: { sd: 'xgggxggg' }, sub: 2, bpm: 100 },
    solo: { hilo: [N('Helga calienta en un pad, en la escalera. Cuando pasas, te dice en español con acento: «No pienses. Escucha.»')] },
    banda: { titulo: 'la jam',
      guion: [
        { musica: 'jam', cam: 'todos' },
        escucha({ nombre: 'Helga pregunta', patron: { sd: 'x.xx.x..', t1: '......xx', bd: 'x.......' }, sub: 2, bpm: 100 }, 'Helga pregunta: escucha'),
        libre('Contesta tú: dos compases', 2, [{ compas: 1, sello: 'TU RESPUESTA', color: '#fde047' }]),
        escucha({ nombre: 'Helga pregunta otra vez', patron: { sd: 'xxx.xxx.', ft: '...x...x', bd: 'x...x...' }, sub: 2, bpm: 100 }, 'Otra pregunta: escucha'),
        libre('Contesta: dos compases', 2, [{ compas: 1, sello: 'TU RESPUESTA', color: '#fde047' }]),
        N('Helga se ríe. Luego cambia. Ahora el grupo toca cuatro compases y tú, cuatro.'),
        toma({ nombre: 'El groove con el grupo', patron: ROCK, sub: 2, bpm: 100 }, { jam: { compases: 4 } }),
        libre('Tus cuatro compases', 4, [{ compas: 1, sello: 'TRADING FOURS', color: '#fde047' }], { ok: N('El sótano grita tu nombre. Tu nombre. En Berlín.') }),
      ],
      preguntas: [['En un solo, ¿qué pasa con el pulso?', [['Sigue: el solo vive encima del pulso.', 'Eso.'], ['Desaparece.', 'Nunca: el pulso sigue.'], ['Lo lleva el bajo y tú haces lo que quieras.', 'Tú también lo llevas por dentro.']], 0]],
      gancho: [
        N('HELGA, al final: «Tienes voz. Pequeña, pero tuya. En París, tócala.»'),
        L('En París hay un hueco para tu solo. Lo hemos hablado. Ocho compases tuyos.', 'animo', { cam: 'leire' }),
      ] } },

  // ================= 37 · TU SOLO · Berlín, la última noche =================
  { n: 37, t: 'Tu solo', frioTitulo: 'el hueco',
    frio: 'En el repertorio de París, entre la canción siete y la ocho, una línea escrita a boli: «SOLO». Debajo, tu nombre.',
    repaso: ['Repaso: ¿qué son los cambios de cuatro?', [['Cuatro compases el grupo, cuatro el batería.', 'Eso.'], ['Cambiar de baquetas cuatro veces.', 'Ja. No: cuatro compases cada uno.'], ['Cuatro baterías a la vez.', 'No: cuatro compases cada uno.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(SALA), banda: SALA },
    frioGuion: [
      N('Berlín, la última noche. Un club pequeño. Y una servilleta con el repertorio de París.'),
      I('Ocho compases. Tuyos. Lo que quieras.', 'mesa', { cam: 'iker' }),
      A('Un solo bueno tiene forma, como una frase: una idea, la idea que crece, y un final que se ve venir.', 'mesa', { cam: 'ane' }),
      L('Y yo voy a estrenar «Cua» en París. La que escribí sobre nosotros. A medias. Aún le falta el final.', 'mesa', { cam: 'leire' }),
    ],
    ritmo: { nombre: 'El motivo de tu solo', patron: { sd: 'x.x.xx..', bd: 'x.......', t1: '......x.', ft: '.......x' }, sub: 2, bpm: 100 },
    clase: { titulo: 'El club',
      explica: [
        A('Primero, un motivo: una frase corta que se pueda recordar. Dos o tres golpes con una forma. Ese es tu nombre.'),
        A('Luego, desarróllalo: repítelo en otros tambores, más rápido, más fuerte, al revés. Que se reconozca.', 'explica'),
        A('Y cierra: un final claro, un crash en el uno, y la banda entra. El público tiene que saber cuándo aplaudir.', 'senala'),
      ],
      pasos: [
        { nombre: 'Tu motivo', patron: { sd: 'x.x.xx..', bd: 'x.......', t1: '......x.', ft: '.......x' }, sub: 2, bpm: 95 },
      ],
      pregunta: ['¿Cuáles son las tres partes de un solo con forma?', [['Motivo, desarrollo y final.', 'Eso.'], ['Rápido, más rápido y muy rápido.', 'Ja. No: motivo, desarrollo y final.'], ['Bombo, caja y platos.', 'No: motivo, desarrollo y final.']], 0],
    },
    manos: { nombre: 'Redobles cortos para cerrar', patron: { sd: 'xxxxx...xxxxx...' }, sub: 4, bpm: 70 },
    solo: { hilo: [N('Ane te escucha desde la barra del club. Cuando acabas, se acerca: «Tienes un solo. Y yo tengo una canción. En París la toco a la batería.» Esta vez no dice «todavía no».')] },
    banda: { titulo: 'el solo',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        toma({ nombre: 'La canción siete', patron: ROCK, sub: 2, bpm: 100 }, { jam: { compases: 4 } }),
        libre('Tu solo: motivo', 2, [{ compas: 1, sello: 'MOTIVO', color: '#fde047' }]),
        libre('Tu solo: desarrolla', 4, [{ compas: 1, sello: 'DESARROLLA', color: '#fde047' }]),
        libre('Tu solo: cierra', 2, [{ compas: 1, sello: '¡CIERRA!', color: '#fde047' }], { ok: N('Crash en el uno. La banda entra. El club entero salta a la vez.') }),
      ],
      preguntas: [['¿Cómo sabe el público que se acaba tu solo?', [['Por un final claro: crash en el uno y entra la banda.', 'Eso.'], ['Porque paras de golpe.', 'Mejor un final claro.'], ['No lo sabe.', 'Tiene que saberlo: final claro.']], 0]],
      gancho: [
        N('Siguiente parada: Ámsterdam. La sala os manda las condiciones: «Click en los cascos y pistas pregrabadas. Obligatorio.»'),
        I('Pistas. Como Modo Avión.', 'brazos', { cam: 'iker' }),
        A('No. Como profesionales. Hay diferencia.', 'base', { cam: 'ane' }),
      ] } },

  // ================= 38 · CON CLICK · Ámsterdam =================
  { n: 38, t: 'Con click', frioTitulo: 'las pistas',
    frio: 'En los cascos, un click y una pista de teclados que no espera a nadie. Si te despistas un compás, la canción se va sin vosotros.',
    repaso: ['Repaso: ¿qué es un motivo en un solo?', [['Una frase corta que se pueda recordar.', 'Eso.'], ['El final.', 'No: la frase corta del principio.'], ['Un redoble.', 'No: una frase corta que se recuerda.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(SALA), banda: SALA },
    frioGuion: [
      N('Ámsterdam. Una sala moderna junto a un canal. Bicis, muchas bicis. Y una técnica con una tablet que lo controla todo.'),
      N('LA TÉCNICA: «Tú llevas el click y las pistas. Si tú te paras, se para la sala.»'),
      A('Hoy el ensayo lo llevas tú. Yo no cuento. Cuentas tú.', 'mesa', { cam: 'ane' }),
      L('¿Ane no cuenta? ¿Ane?', 'mesa', { cam: 'leire' }),
      A('Le toca. Ya no sigue el tempo: lo lleva.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Disco con click y pistas', patron: { hh: 'xoxoxoxo', bd: 'x.x.x.x.', sd: '..x...x.' }, sub: 2, bpm: 118, estilo: 'disco' },
    clase: { titulo: 'La cabina de la técnica',
      explica: [
        A('Tocar con click en directo: el click va en tus cascos, solo para ti. La banda te sigue a ti. Tú eres el puente entre la máquina y las personas.'),
        A('Hay baterías híbridas: acústica con pads electrónicos al lado, o triggers pegados a los tambores que disparan sonidos. El batería de hoy también es productor.', 'explica'),
        A('El cuatro en el suelo con el charles abierto en la «y»: el disco. Un clásico de pista.', 'senala', { pizarra: { patron: { hh: 'xoxoxoxo', bd: 'x.x.x.x.', sd: '..x...x.' }, sub: 2 } }),
        A('Ser el reloj sin ser un reloj: clavas el click, pero tocas con alma.', 'base'),
      ],
      pasos: [
        { nombre: 'Disco: cuatro en el suelo y charles abierto', patron: { hh: 'xoxoxoxo', bd: 'x.x.x.x.', sd: '..x...x.' }, sub: 2, bpm: 110 },
      ],
      pregunta: ['Tocando con click en directo, ¿a quién sigue la banda?', [['A la batería.', 'Eso: tú eres el puente.'], ['Al click directamente.', 'El click lo oyes tú. La banda te sigue a ti.'], ['Al cantante.', 'La banda sigue a la batería.']], 0],
    },
    manos: { nombre: 'Repaso de récords: dobles', patron: { sd: 'xxxxxxxx' }, sub: 2, bpm: 110 },
    solo: { hilo: [N('Ane te da una baqueta vieja, con la pintura gastada. «Es la de la suerte. La del bolo de las fiestas. Mañana la vas a necesitar más que yo.»')] },
    banda: { titulo: 'Ámsterdam',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        N('Cuentas tú. Un, dos, tres, cua. La sala entera se mueve contigo.'),
        toma({ nombre: 'Llevar el click y la banda', patron: { hh: 'xoxoxoxo', bd: 'x.x.x.x.', sd: '..x...x.' }, sub: 2, bpm: 118, estilo: 'disco' }, {
          jam: { click: true, compases: 12, mudo: [7], sucesos: [{ compas: 4, sello: 'TÚ LLEVAS EL TEMPO', color: '#fde047' }, { compas: 8, sello: 'SIN CLICK: TÚ', color: '#fb923c' }] },
          pista: 'Tú llevas el tempo: con click y sin él', reac: { ane: 'rie', leire: 'animo', iker: 'rie' }, ok: A('¿Ves? Ya no lo sigues. Lo llevas.', 'rie'), otraVez: 'Otra vez. En el compás sin click, el tempo eres tú.' }),
      ],
      preguntas: [['¿Qué es un trigger?', [['Un sensor en un tambor que dispara un sonido.', 'Eso.'], ['Un tipo de baqueta.', 'No: un sensor que dispara sonidos.'], ['Un pedal.', 'No: un sensor que dispara sonidos.']], 0]],
      gancho: [
        N('Siguiente: Londres. Y una noticia: Modo Avión toca allí la misma noche. En la sala de al lado.'),
      ] } },

  // ================= 39 · EL SONIDO · Londres =================
  { n: 39, t: 'El sonido', frioTitulo: 'la sala de al lado',
    frio: 'Desde la sala de al lado, en Londres, llega un sonido de batería. No es una máquina. Es alguien. Y está fallando, y está tocando de verdad.',
    repaso: ['Repaso: con click en directo, ¿quién es el puente entre la máquina y las personas?', [['La batería.', 'Eso.'], ['El técnico.', 'El técnico ayuda, pero el puente es la batería.'], ['El cantante.', 'No: la batería.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(SALA), banda: SALA },
    frioGuion: [
      N('Londres. Camden. Lluvia fina. Dos salas pegadas por una pared. En una, vosotros. En la otra, Modo Avión.'),
      L('Es como en el local, en Galdakao. Pared con pared.', 'mesa', { cam: 'leire' }),
      N('Pero esta vez, a través de la pared no suena «Cris». Suena una batería de verdad. Con fallos. Con alma.'),
      I('¿Quién toca?', 'mesa', { cam: 'iker' }),
      N('Os asomáis. A la batería, sudando, con los ojos cerrados: Hugo.'),
      { si: { perfectos: 'ayudar' }, ...N('HUGO, al veros: «Desde el festival. Desde que tocaste tú con nosotros. Tenía que aprender.»') },
      { si: { perfectos: 'no' }, ...N('HUGO, al veros: «Desde el festival. Desde las palmas. Tenía que aprender.»') },
    ],
    ritmo: { nombre: 'Groove de toms (sonido grande)', patron: { ft: 'x.x.x.x.', bd: 'x...x...', sd: '..x...x.' }, sub: 2, bpm: 85, estilo: 'medio' },
    clase: { titulo: 'La prueba de sonido',
      explica: [
        A('Mañana, París. Hoy, el sonido. Afinar en serio: cada tambor, a un tono que suene con los demás. Como una escala: de agudo a grave.'),
        A('El parche de abajo, el resonante, decide cuánto dura la nota; el de arriba, el batidor, cómo ataca. Afina en cruz, cuarto de vuelta cada vez.', 'explica'),
        A('Y la sala también suena: una sala con piedra devuelve el sonido, una con cortinas se lo come. En una sala grande, menos notas, más espacio.', 'explica'),
        A('Un groove con el tom base: suena enorme si está bien afinado.', 'senala', { pizarra: { patron: { ft: 'x.x.x.x.', bd: 'x...x...', sd: '..x...x.' }, sub: 2 } }),
      ],
      pasos: [
        { nombre: 'Groove de tom base', patron: { ft: 'x.x.x.x.', bd: 'x...x...', sd: '..x...x.' }, sub: 2, bpm: 80 },
      ],
      pregunta: ['¿Qué decide el parche resonante?', [['Cuánto dura la nota.', 'Eso.'], ['Cómo ataca.', 'Eso es el batidor. El resonante, cuánto dura.'], ['Nada.', 'Decide cuánto dura la nota.']], 0],
    },
    manos: { nombre: 'Repaso: flam accent', patron: { sd: 'xxxxxx' }, sub: 3, pulsos: 2, compasTxt: '2/4', bpm: 80 },
    solo: { hilo: [N('Hugo pasa a tu camerino con dos cafés. «¿Me enseñas lo de la «y»? El del bombo. Lo de Galdakao.» Se lo enseñas. Os reís mucho.')] },
    banda: { titulo: 'Londres',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        toma({ nombre: 'El groove grande', patron: { ft: 'x.x.x.x.', bd: 'x...x...', sd: '..x...x.' }, sub: 2, bpm: 85, estilo: 'medio' }, {
          jam: { sucesos: [{ compas: 4, sello: 'SUENA ENORME', color: '#fde047' }] },
          pista: 'Groove de tom base', reac: { iker: 'rie', leire: 'animo' }, ok: N('Al acabar, al fondo de la sala, Modo Avión aplaudiendo. Los cuatro. Despacio. Como Hugo aquella vez.') }),
        N('MIKEL: «Gracias. Por enseñarnos que se puede fallar.»'),
        I('Lo perfecto no escucha. Lo humano, sí. Lo he leído en una servilleta de Ane.', 'rie', { cam: 'iker' }),
      ],
      preguntas: [['En una sala grande, ¿qué conviene?', [['Menos notas, más espacio.', 'Eso.'], ['Más notas.', 'Al revés: menos notas, más espacio.'], ['Tocar más rápido.', 'No: más espacio.']], 0]],
      gancho: [
        N('El tren a París sale a las siete. Esa noche nadie duerme. Mañana es mañana.'),
        N('Y aquí, en el bar de París, es donde estáis ahora mismo. Contándolo.'),
      ] },
    sigue: '/cine/marco-6' },

  // ================= 40 · PARÍS · Le Fénix (examen final) =================
  { n: 40, t: 'París', frioTitulo: 'Le Fénix',
    frio: 'Le Fénix. Cuatrocientas personas. Una antigua cochera de tranvías. Y en la primera fila, una chica con una camiseta dibujada a mano.',
    repaso: ['Repaso: ¿cómo se afina un tambor?', [['En cruz, un cuarto de vuelta cada vez.', 'Eso.'], ['Apretando una varilla a tope.', 'No: en cruz, poco a poco.'], ['No se afina.', 'Sí: en cruz, poco a poco.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(PARIS), banda: PARIS },
    frioGuion: [
      N('París. Sábado, once de la mañana. La prueba de sonido de Le Fénix: el bolo es a mediodía, la matinal del festival. Las paredes, de ladrillo; el techo, de hierro.'),
      L('El repertorio lo elegimos anoche en el bar. Con Maddi delante.', 'mesa', { cam: 'leire' }),
      I('Una de cada cosa que hemos aprendido. Como un examen, pero con cuatrocientas personas.', 'mesa', { cam: 'iker' }),
      A('Y una mía. A la batería.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'El primer ritmo, el de las pajitas', patron: ROCK, sub: 2, bpm: 100 },
    clase: { titulo: 'La prueba de sonido',
      explica: [
        A('No hay nada nuevo que aprender hoy. Hoy se da lo aprendido.'),
        A('Calienta dos minutos, muñecas sueltas, y respira. Y si te embalas, siente las blancas.', 'base'),
      ],
      pasos: [
        { nombre: 'Calentamiento: el ritmo del primer día', patron: ROCK, sub: 2, bpm: 90 },
      ],
      pregunta: ['¿Qué es lo primero que hiciste en esta historia?', [['Tamborilear con pajitas en la mesa del bar.', 'Eso. Y aquí estás.'], ['Comprar una batería.', 'No: tamborilear con pajitas.'], ['Tocar en una sala.', 'No: tamborilear con pajitas, en el bar de Txomin.']], 0],
    },
    manos: { nombre: 'Calentamiento: single stroke', patron: { sd: 'xxxxxxxx' }, sub: 2, bpm: 90 },
    solo: { intro: 'El camerino de Le Fénix. Quince minutos. Las manos, la respiración y el ritmo del primer día.',
      hilo: [N('Por la puerta asoma Maddi, con un pase de backstage que le ha conseguido Txomin II. «¿Puedo veros desde el lateral?»')] },
    banda: { titulo: 'el último bolo',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        L('¡Bonsoir, Paris! ¡Somos {banda} y venimos de Galdakao!', 'animo', { cam: 'leire' }),
        toma({ nombre: 'Rock: «Un mes»', patron: { hh: 'xxxxxxxo', bd: 'x..xx...', sd: '..x...x.' }, sub: 2, bpm: 110 }, { jam: { examen: true }, pista: 'Rock: la canción de la suerte' }),
        toma({ nombre: 'Funk: «Lo que dejas»', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x..x....x.x.....', sd: '....x..g.g..x..g' }, sub: 4, bpm: 95, estilo: 'funk' }, { jam: { examen: true }, pista: 'Funk' }),
        toma({ nombre: 'Bossa', patron: { hh: 'xxxxxxxx', bd: 'x..xx..x', sd: 'x..x..x.' }, sub: 2, bpm: 115, estilo: 'balada' }, { jam: { examen: true }, pista: 'Bossa' }),
        toma({ nombre: 'Swing', patron: { rd: 'x.xxx.xx', hh: '..x...x.' }, sub: 2, swing: true, bpm: 130, estilo: 'balada' }, { jam: { examen: true }, pista: 'Swing' }),
        toma({ nombre: 'Metal', patron: { hh: 'x.x.x.x.', bd: 'xxxxxxxx', sd: '..x...x.' }, sub: 2, bpm: 120, estilo: 'metal' }, { jam: { examen: true }, pista: 'Metal' }),
        { si: { unai: 'se queda' }, ...N('Unai sube con la segunda batería. Dos baterías. La cochera de tranvías tiembla.') },
        { si: { unai: 'tecnico' }, ...N('Unai, desde el lateral, te afina la caja entre canción y canción. Te guiña un ojo.') },
        { si: { unai: 'todavia no' }, ...N('Unai está entre el público. Ha venido desde Berlín. Te ve crecer, como le pediste.') },
        N('Canción siete. Y entonces, el hueco. Tu solo.'),
        libre('Tu solo: motivo', 2, [{ compas: 1, sello: 'MOTIVO', color: '#fde047' }]),
        libre('Tu solo: desarrolla', 4, [{ compas: 1, sello: 'DESARROLLA', color: '#fde047' }]),
        libre('Tu solo: cierra', 2, [{ compas: 1, sello: '¡CIERRA!', color: '#fde047' }], { ok: N('Crash. Cuatrocientas personas gritando un nombre que no es el de la banda. Es el tuyo.') }),
        N('Y la última. Ane deja el bajo en el soporte. Se sienta a la batería. Las manos le tiemblan. Cuatrocientas personas la miran.'),
        A('No puedo contar. No me sale la voz.', 'base', { cam: 'ane' }),
        N('Así que cuentas tú. Como ella contó para ti el primer día.'),
        { toca: 'cr', pista: 'Cuéntale: un golpe de crash y entra Ane', ok: N('Un, dos, tres, cua.') },
        escucha({ nombre: 'Ane a la batería', patron: { hh: 'xxxxxxxx', bd: 'x..xx...', sd: '..x...x.' }, sub: 2, bpm: 96 }, 'Ane toca. Tú escuchas', { jam: { compases: 8 } }),
        { si: { europa: 'cuento' }, ...N('Le dijiste que si se quedaba helada contarías por ella. Lo has hecho.') },
        N('Ane toca la canción entera. No falla. Bueno, falla una vez, en el puente. Y vuelve a entrar en el uno. Como le enseñó a todo el mundo.'),
        { cam: 'todos', poses: { ane: 'rie', leire: 'animo', iker: 'rie' } },
        L('Esta… esta se llama «Cua». Ahora sí tiene final.', 'animo', { cam: 'leire' }),
      ],
      gancho: [
        N('En el lateral, Maddi no aplaude. Tamborilea con dos pajitas en la barandilla. A tempo. Casi.'),
        { pagina: [
          N('Galdakao. Un mes después. El bar de Txomin. Viernes, once de la noche.', { foco: '50% 50%', zoom: 1.2 }),
          N('En la mesa del fondo, alguien tamborilea con dos pajitas. Se embala. Txomin suspira.', { foco: '50% 70%', zoom: 1.6 }),
          N('Y en la puerta, con el bajo a la espalda, alguien que la ha oído.', { foco: '15% 60%', zoom: 1.4 }),
        ] },
        N('FIN DE LA PRIMERA GIRA. Gracias por tocar.'),
      ] } },
];

export const { escenas: T4, secuencia: T4_SECUENCIA, titulos: T4_TITULOS, memorias: T4_MEMORIAS, ritmos: T4_RITMOS } = temporada({ num: 4, nombre: 'Europa', eps: EPS, anteriores: T3_RITMOS.slice(-2), portada: IMG('bar-paris') });
