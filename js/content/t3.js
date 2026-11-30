// TEMPORADA 3 · «El groove» · España y Portugal · mezclar · Nivel 3 «El groove» (100-150 BPM)
// Guion según docs/biblia.md (sección 6). Tema de tiempo: tocar «detrás» del pulso. Vuelve Unai (ep. 22-23); a Modo Avión se les cae la máquina (ep. 27).
import { temporada, N, A, L, I, IMG, BAR3, LOCAL, PLAZA, TIENDA_GRANDE, CON_ANE, GARAJE, tirada } from './molde.js';
import { T2_RITMOS } from './t2.js';

const toma = (g, o = {}) => tirada(g, { ...o, jam: { compases: 8, ...(o.jam || {}) } });
const FESTIVAL = PLAZA;   // TODO dibujo: el festival (escenario pequeño y escenario grande)
const ROCK = { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' };

const EPS = [
  // ================= 19 · DIECISÉIS · el festival, escenario pequeño =================
  { n: 19, t: 'Dieciséis', frioTitulo: 'la hora de comer',
    frio: 'El escenario pequeño, a las tres de la tarde, con cuarenta grados. Delante, veinte personas comiendo bocadillos. Detrás, el escenario grande. Vacío. Esperando a Modo Avión.',
    repaso: ['Repaso de la maqueta: ¿por qué conviene grabarse?', [['Para oírte como te oyen los demás.', 'Eso.'], ['Para tener vídeos.', 'También, pero sobre todo para oírte.'], ['No sirve de nada.', 'Es la mejor clase que existe.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(FESTIVAL), banda: FESTIVAL },
    frioGuion: [
      N('El Festival del Norte. Caravanas, polvo, cuarenta bandas y pulseras de tela que no se quitan en una semana.'),
      I('Escenario pequeño. A la hora de comer. Nos han puesto de hilo musical del bocadillo.', 'mesa', { cam: 'iker' }),
      L('Pero estamos en el cartel. EN EL CARTEL.', 'mesa', { cam: 'leire' }),
      N('Un chaval con gorra se acerca: «Soy Gorka, rapeo. Mi batería se ha puesto malo. ¿Alguien me hace un ritmo a semicorcheas en el charles para mi tema?»'),
      A('Sí. Él.', 'mesa', { cam: 'ane' }),
      N('Te señala a ti. Tu mano derecha no ha tocado nunca semicorcheas en el charles.'),
    ],
    ritmo: { nombre: 'Semicorcheas en el charles', patron: { hh: 'xxxxxxxxxxxxxxxx', bd: 'x.......x.x.....', sd: '....x.......x...' }, sub: 4, bpm: 80, estilo: 'funk' },
    clase: { titulo: 'Detrás del escenario',
      explica: [
        A('A una mano, las semicorcheas en el charles van rápidas: muñeca suelta y baqueta cerca. A dos manos, más fácil: derecha e izquierda alternas en el charles, y la derecha baja a la caja en el dos y el cuatro.'),
        A('Ta-ka-di-mi en el charles, todo el rato. El bombo y la caja, como siempre.', 'senala', { pizarra: { patron: { hh: 'xxxxxxxxxxxxxxxx', bd: 'x.......x.x.....', sd: '....x.......x...' }, sub: 4 } }),
        A('Y desde hoy, cuatro extremidades: el pie izquierdo también trabaja, cerrando el charles. Es la independencia: cada parte del cuerpo con su propio trabajo.', 'explica'),
        A('El hip-hop nació de pinchar el trozo de batería de los discos de funk, en bucle. Hoy vas a ser tú el bucle.', 'explica'),
      ],
      pasos: [
        { nombre: 'Charles a semicorcheas, a dos manos', patron: { hh: 'xxxxxxxxxxxxxxxx' }, sub: 4, bpm: 65 },
        { nombre: 'Charles a semicorcheas con caja y bombo', patron: { hh: 'xxxxxxxxxxxxxxxx', bd: 'x.......x.x.....', sd: '....x.......x...' }, sub: 4, bpm: 75, otraVez: 'Casi. El charles no para: ta-ka-di-mi.' },
      ],
      pregunta: ['¿Qué es la independencia en la batería?', [['Que cada extremidad haga su trabajo sin arrastrar a las demás.', 'Eso.'], ['Tocar solo.', 'No: que cada parte del cuerpo vaya a lo suyo.'], ['Tocar sin click.', 'No: que cada extremidad haga su trabajo.']], 0],
    },
    manos: { nombre: 'Single stroke a semicorcheas', patron: { sd: 'xxxxxxxxxxxxxxxx' }, sub: 4, bpm: 70 },
    solo: { hilo: [N('Desde el escenario grande llega la prueba de sonido de Modo Avión. La caja de ritmos, «Cris», suena por encima del festival entero. Perfecta.')] },
    banda: { titulo: 'el tema de Gorka',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        N('Gorka coge el micro. Las veinte personas de los bocadillos levantan la cabeza.'),
        toma({ nombre: 'El ritmo para Gorka', patron: { hh: 'xxxxxxxxxxxxxxxx', bd: 'x.......x.x.....', sd: '....x.......x...' }, sub: 4, bpm: 85, estilo: 'funk' }, {
          jam: { sucesos: [{ compas: 2, sello: '¡DIECISÉIS!', color: '#fde047' }, { compas: 6, dice: { p: 'leire', t: '¡Viene gente del escenario grande!' } }] },
          pista: 'Charles a semicorcheas', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: N('GORKA: «Tío. Eso. Eso. ¿Me lo grabas para el disco?»'), otraVez: 'Otra vez. Muñeca suelta.' }),
      ],
      preguntas: [['Para tocar semicorcheas en el charles a dos manos, ¿cómo van las manos?', [['Alternas: derecha, izquierda.', 'Eso. Y la derecha baja a la caja en el dos y el cuatro.'], ['Las dos a la vez.', 'No: alternas.'], ['Solo la izquierda.', 'Alternas las dos.']], 0]],
      gancho: [
        N('Cuando acabáis, hay cien personas. Cien. A la hora de comer.'),
        N('Esa noche, en las caravanas, os habla un batería de estudio de Madrid que estaba entre el público: «Me gusta cómo suenas. Pero tocas todo. Pásate el jueves por mi estudio.»'),
      ] } },

  // ================= 20 · FUNK · un estudio en Madrid =================
  { n: 20, t: 'Funk', frioTitulo: 'el estudio',
    frio: 'El batería de estudio para la grabación, se cruza de brazos y te dice: «Tocas todo. Todo el rato. El groove es lo que dejas.»',
    repaso: ['Repaso: con el charles a semicorcheas, ¿cuántas notas hay por pulso?', [['Cuatro.', 'Eso: ta-ka-di-mi.'], ['Dos.', 'Eso son corcheas. Semicorcheas: cuatro.'], ['Tres.', 'Eso es un tresillo. Semicorcheas: cuatro.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(LOCAL), banda: LOCAL },
    frioGuion: [
      N('Madrid. Un estudio en Lavapiés con discos de vinilo en todas las paredes. El batería se llama Rober y ha grabado para medio país.'),
      N('ROBER: «Tocáis bien. Pero es como un bocadillo con todo: jamón, queso, tortilla, nocilla. Demasiado. El funk es lo contrario.»'),
      I('A mí me gusta el bocadillo con todo.', 'mesa', { cam: 'iker' }),
      N('ROBER: «Ya. Se nota en tu guitarra.»'),
      L('Ay. Ha dolido hasta a mí.', 'mesa', { cam: 'leire' }),
      N('ROBER, de pasada: «Por cierto. Hace años grabé con un tal Unai. Clavaba el click como nadie. No dejaba respirar a nadie, eso sí.»'),
    ],
    ritmo: { nombre: 'Funk: fantasmas y bombo sincopado', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x..x....x.x.....', sd: '....x..g.g..x..g' }, sub: 4, bpm: 85, estilo: 'funk' },
    clase: { titulo: 'La cabina de Rober',
      explica: [
        N('ROBER: «Escucha a Clyde Stubblefield, el batería de James Brown. "Funky Drummer". El trozo de batería más copiado de la historia del hip-hop. ¿Sabes qué tiene? Huecos.»'),
        A('Síncopa: el acento cae donde no lo esperas, fuera del pulso. En el «y», en el «ka», en el «mi». El cuerpo se sorprende y por eso baila.', 'explica'),
        A('Funk: caja en el dos y el cuatro, fuerte. Fantasmas entre medias, casi nada. Y el bombo sincopado, bailando entre los pulsos.', 'senala', { pizarra: { patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x..x....x.x.....', sd: '....x..g.g..x..g' }, sub: 4 } }),
        A('Y el linear: un estilo donde nunca suenan dos piezas a la vez. Charles, caja, bombo, uno detrás de otro, como una conversación.', 'explica'),
      ],
      pasos: [
        { nombre: 'Funk sin fantasmas', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x..x....x.x.....', sd: '....x.......x...' }, sub: 4, bpm: 75 },
        { nombre: 'Funk con fantasmas', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x..x....x.x.....', sd: '....x..g.g..x..g' }, sub: 4, bpm: 75, otraVez: 'Casi. Los fantasmas, casi nada.' },
        { nombre: 'Linear: nunca dos a la vez', patron: { hh: 'x...x...x...x...', sd: '..x.....g.x.....', bd: '.x...x.x...x.x..' }, sub: 4, bpm: 70 },
      ],
      pregunta: ['¿Qué es la síncopa?', [['Un acento fuera del pulso.', 'Eso: donde el cuerpo no lo espera.'], ['Tocar muy rápido.', 'No: es acentuar fuera del pulso.'], ['Tocar sin bombo.', 'No: es un acento fuera del pulso.']], 0],
    },
    manos: { nombre: 'Paradiddle con acento (D I D D · I D I I)', patron: { sd: 'xgggxggg' }, sub: 2, bpm: 80 },
    solo: { hilo: [N('Rober te deja tocar en su cabina mientras desayuna. «Menos. Menos. Eso. Ahora suena.»')] },
    banda: { titulo: 'la sesión',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
        N('ROBER: «Grabamos un tema. Funk. Y tú, Iker: menos. Mucho menos.»'),
        I('Menos. Vale. Menos. Puedo hacer menos.', 'brazos', { cam: 'iker' }),
        toma({ nombre: 'Funk en el estudio de Rober', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x..x....x.x.....', sd: '....x..g.g..x..g' }, sub: 4, bpm: 90, estilo: 'funk' }, {
          jam: { sucesos: [{ compas: 3, sello: 'DEJA HUECO', color: '#fde047' }, { compas: 6, poses: { iker: 'rie' }, dice: { p: 'iker', t: 'He tocado tres notas. TRES. Y suena mejor.' } }] },
          pista: 'Funk: fantasmas y bombo sincopado', reac: { iker: 'rie', leire: 'animo', ane: 'rie' }, ok: N('ROBER: «Eso es groove. Lo has dejado respirar.»'), otraVez: 'Otra vez. Menos. Deja hueco.' }),
      ],
      preguntas: [['¿Qué es tocar «linear»?', [['Que nunca suenan dos piezas a la vez.', 'Eso.'], ['Tocar en línea recta.', 'No: que nunca coinciden dos piezas.'], ['Tocar todo a la vez.', 'Al revés: nunca dos a la vez.']], 0]],
      gancho: [
        N('Al salir, Rober os da una tarjeta. Detrás, apuntado a boli: «Unai. Técnico de escenario. Festival del Norte.»'),
        A('…No.', 'base', { cam: 'ane' }),
        I('Está en el festival. Ha estado allí todo el rato.', 'susto', { cam: 'iker' }),
      ] } },

  // ================= 21 · POR EL SET · ensayo largo =================
  { n: 21, t: 'Por el set', frioTitulo: 'el ensayo largo',
    frio: 'Iker trae una canción nueva. En el puente, el fill tiene que viajar por toda la batería. Los tuyos siempre hacen el mismo camino.',
    repaso: ['Repaso: ¿qué es la síncopa?', [['Un acento fuera del pulso.', 'Eso.'], ['Un fill.', 'No: un acento fuera del pulso.'], ['Un tipo de plato.', 'No: un acento fuera del pulso.']], 0],
    fondos: { frio: BAR3, clase: GARAJE, banda: LOCAL },
    frioGuion: [
      N('Un local alquilado por horas en Madrid. Nadie habla de Unai. Todo el mundo piensa en Unai.'),
      I('Vale. Tengo una canción. Se llama «Lo que dejas». Es por lo de Rober. No os riáis.', 'mesa', { cam: 'iker' }),
      L('Iker escribiendo una canción sobre tocar menos. Esto es un milagro.', 'mesa', { cam: 'leire' }),
      I('En el puente quiero un fill que dé la vuelta a la batería entera. Como si se cayera por una escalera. Bonito, no torpe.', 'mesa', { cam: 'iker' }),
      A('Eso es orquestar: coger un rudimento de las manos y repartirlo por los tambores. Te va a encantar.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Ritmo y fill que viaja por los toms', patron: ROCK, ultimo: { sd: 'xx......', t1: '..xx....', t2: '....xx..', ft: '......xx' }, sub: 2, bpm: 90 },
    clase: { titulo: 'El garaje',
      explica: [
        A('El paradiddle: D I D D · I D I I. Si la derecha se va a un tom y la izquierda se queda en la caja, de repente es un fill que suena a disco.'),
        A('Hoy uno sencillo: dos golpes en cada tambor, de agudo a grave. Caja, tom, tom, tom base. Como una escalera.', 'senala', { pizarra: { patron: { sd: 'xx......', t1: '..xx....', t2: '....xx..', ft: '......xx' }, sub: 2 } }),
        A('Y un ejercicio de independencia: el charles y la caja fijos, y el bombo cambiando de sitio. Como una caja de ritmos, pero tú.', 'explica'),
      ],
      pasos: [
        { nombre: 'Fill por los toms solo', patron: { sd: 'xx......', t1: '..xx....', t2: '....xx..', ft: '......xx' }, sub: 2, bpm: 75 },
        { nombre: 'Independencia: el bombo en el «y» del 2', patron: { hh: 'xxxxxxxx', bd: 'x..x....', sd: '..x...x.' }, sub: 2, bpm: 85 },
        { nombre: 'Independencia: el bombo en el «y» del 3', patron: { hh: 'xxxxxxxx', bd: 'x....x..', sd: '..x...x.' }, sub: 2, bpm: 85 },
      ],
      pregunta: ['¿Qué es orquestar un rudimento?', [['Repartirlo por los tambores y platos.', 'Eso: de las manos al set.'], ['Tocarlo con una orquesta.', 'No: repartirlo por la batería.'], ['Tocarlo más rápido.', 'No: repartirlo por la batería.']], 0],
    },
    manos: { nombre: 'Paradiddle-diddle (D I D D I I)', patron: { sd: 'xggggg' + 'xggggg' }, sub: 3, bpm: 60 },
    solo: { hilo: [N('Ane lleva veinte minutos mirando el móvil sin escribir nada. En la pantalla, un nombre: «Unai». Lo bloquea. Lo desbloquea.')] },
    banda: { titulo: '«Lo que dejas»',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        toma({ nombre: '«Lo que dejas», con el fill por el set', patron: ROCK, ultimo: { sd: 'xx......', t1: '..xx....', t2: '....xx..', ft: '......xx' }, sub: 2, bpm: 95 }, {
          jam: { sucesos: [{ compas: 4, sello: 'PUENTE', color: '#fde047' }, { compas: 8, sello: '¡POR LA ESCALERA!', color: '#fde047' }] },
          pista: 'Último compás: fill por los toms', reac: { iker: 'rie', leire: 'animo' }, ok: I('Eso. Esa escalera. Bonita, no torpe.', 'rie'), otraVez: 'Otra vez. Dos en cada tambor, de agudo a grave.' }),
        I('La técnica libera, ¿eh? Cuando no piensas, suena.', 'base', { cam: 'iker' }),
      ],
      preguntas: [['En el fill de escalera, ¿en qué orden van los tambores?', [['De agudo a grave.', 'Eso: caja, toms, tom base.'], ['De grave a agudo.', 'Puede, pero el de hoy va de agudo a grave.'], ['Da igual.', 'Hoy no: de agudo a grave.']], 0]],
      gancho: [
        A('Mañana volvemos al festival. Tocamos otra vez, en el pequeño.', 'base', { cam: 'ane' }),
        L('¿Y si está?', 'base', { cam: 'leire' }),
        A('Pues estará.', 'base', { cam: 'ane' }),
      ] } },

  // ================= 22 · TRESILLOS · backstage del festival =================
  { n: 22, t: 'Tresillos', frioTitulo: 'el técnico',
    frio: 'Un técnico de escenario está ajustando tu caja cuando llegas. Levanta la cabeza. Es Unai.',
    repaso: ['Repaso: ¿qué es orquestar?', [['Repartir un rudimento por la batería.', 'Eso.'], ['Tocar con violines.', 'Ja. No: repartir por la batería.'], ['Tocar fuerte.', 'No: repartir por la batería.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(FESTIVAL), banda: FESTIVAL },
    frioGuion: [
      N('El festival, el segundo fin de semana. Un técnico con camiseta negra, la cabeza rapada y unas manos que ajustan una caja en diez segundos.'),
      N('UNAI: «Hola, Ane. Hola, Iker. Leire.» Te mira a ti. «Y tú eres el de las pajitas. Me han hablado de ti en tres ciudades.»'),
      I('¿Qué haces aquí?', 'mesa', { cam: 'iker' }),
      N('UNAI: «Trabajo. Monto baterías para otros. Es lo que se me da bien: que todo esté perfecto.»'),
      N('Y entonces, para comprobar la caja, toca un fill de tresillos. Seis segundos. Perfecto. Como un reloj.'),
      A('…Sigue tocando igual.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Balada en 12/8 con fill de tresillos', patron: { hh: 'xxxxxxxxxxxx', bd: 'x.....x.....', sd: '...x.....x..' }, ultimo: { sd: 'xxxxxxxxxxxx' }, sub: 3, compasTxt: '12/8', bpm: 65, estilo: 'balada' },
    clase: { titulo: 'Detrás de las vallas',
      explica: [
        A('El fill de Unai son tresillos: tres notas por pulso, uno-tri-pli. En la caja suenan como un galope.'),
        A('Hay rudimentos hechos de tresillos. El single stroke four: tres rápidas y una que cae en el pulso. El seven: seis rápidas y una. Suenan a final de frase.', 'explica',
          { pizarra: { patron: { sd: 'xxxx..xxxx..' }, sub: 3 } }),
        A('Y el drag: dos golpes de adorno, rebotados, antes del principal. Un flam con dos colas.', 'explica'),
      ],
      pasos: [
        { nombre: 'Tresillos en la caja', patron: { sd: 'xxxxxxxxxxxx' }, sub: 3, bpm: 60 },
        { nombre: 'Balada en 12/8 con fill de tresillos', patron: { hh: 'xxxxxxxxxxxx', bd: 'x.....x.....', sd: '...x.....x..' }, ultimo: { sd: 'xxxxxxxxxxxx' }, sub: 3, compasTxt: '12/8', bpm: 60 },
      ],
      pregunta: ['¿Qué es un single stroke four?', [['Tres golpes rápidos y uno en el pulso.', 'Eso.'], ['Cuatro dobles.', 'No: tres rápidos y uno en el pulso.'], ['Un golpe con cuatro baquetas.', 'Ja. No: tres rápidos y uno.']], 0],
    },
    manos: { nombre: 'Single stroke four', patron: { sd: 'xxxx..xxxx..' }, sub: 3, bpm: 60 },
    solo: { hilo: [N('Desde la caravana, oyes a Iker y a Unai discutiendo. Luego, silencio. Luego, Iker sale y se va andando. Unai se queda sentado en el escalón.')] },
    banda: { titulo: 'el escenario pequeño',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
        N('Unai está en el lateral del escenario. Ha montado él vuestra batería. Te mira las manos todo el bolo.'),
        toma({ nombre: 'La balada con el fill de tresillos', patron: { hh: 'xxxxxxxxxxxx', bd: 'x.....x.....', sd: '...x.....x..' }, ultimo: { sd: 'xxxxxxxxxxxx' }, sub: 3, compasTxt: '12/8', bpm: 65, estilo: 'balada' }, {
          jam: { sucesos: [{ compas: 4, dice: { p: 'leire', t: 'No mires al lateral. Míranos a nosotros.' } }, { compas: 8, sello: '¡GALOPE!', color: '#fde047' }] },
          pista: 'Balada en 12/8 y fill de tresillos al final', reac: { leire: 'animo', ane: 'rie' }, ok: N('Unai no aplaude. Asiente. Una vez.'), otraVez: 'Otra vez. Uno-tri-pli.' }),
      ],
      preguntas: [['¿Qué es un drag?', [['Dos golpes de adorno antes del principal.', 'Eso: un flam con dos colas.'], ['Un golpe arrastrado por el parche.', 'No: dos de adorno antes del principal.'], ['Un redoble largo.', 'No: dos de adorno antes del principal.']], 0]],
      gancho: [
        N('Al acabar, Unai se acerca: «Mañana hay una jam de jazz en la carpa. Una batería para dos. ¿Tocamos?»'),
        N('Iker se da la vuelta y se va. Leire mira a Ane. Ane te mira a ti.'),
      ] } },

  // ================= 23 · SWING DE VERDAD · la jam del festival (decisión) =================
  { n: 23, t: 'Swing de verdad', frioTitulo: 'la carpa',
    frio: 'Una sola batería. Dos baterías. Unai a un lado, tú al otro, y una carpa llena esperando a ver quién cede.',
    repaso: ['Repaso: ¿cuántas notas tiene un tresillo?', [['Tres en un pulso.', 'Eso.'], ['Cuatro.', 'Eso son semicorcheas. Tresillo: tres.'], ['Dos.', 'Dos son corcheas. Tresillo: tres.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(FESTIVAL), banda: FESTIVAL },
    frioGuion: [
      N('La carpa de jazz, a medianoche. Unos músicos mayores, un contrabajo, un saxo. Y una batería.'),
      I('Yo no voy a esa jam. Que quede claro.', 'mesa', { cam: 'iker' }),
      L('¿Nos cuentas qué pasó con Unai? Porque yo no sé nada, y estoy en esta banda.', 'mesa', { cam: 'leire' }),
      I('…Lo eché yo. Hace tres años. Le dije que tocaba como una máquina y que se fuera. Se fue.', 'mesa', { cam: 'iker' }),
      A('Y tenías razón en lo de la máquina. Y te equivocaste en cómo se lo dijiste.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Swing con el pie en 2 y 4 y comping', patron: { rd: 'x.xxx.xx', hh: '..x...x.', sd: '.......g' }, sub: 2, swing: true, bpm: 120, estilo: 'balada' },
    clase: { titulo: 'Antes de la jam',
      explica: [
        A('En el jazz de verdad, el ride lleva el tempo: ting, ti-ting. El pie del charles, en el dos y el cuatro. El bombo, casi nada.'),
        A('Y la caja «comenta»: un golpe suave aquí, otro allá, respondiendo a lo que tocan los demás. Eso se llama comping.', 'senala', { pizarra: { patron: { rd: 'x.xxx.xx', hh: '..x...x.', sd: '.......g' }, sub: 2, swing: true } }),
        A('Los grandes, Tony Williams, Elvin Jones, no tocaban encima del pulso: tocaban un poquito detrás. Como si se apoyaran en él. Eso es el groove: no correr. Esperar.', 'explica'),
        A('Y en la jam, cambios de cuatro: cuatro compases toca uno, cuatro el otro. Es una conversación.', 'explica'),
      ],
      pasos: [
        { nombre: 'Ride de jazz y pie en 2 y 4', patron: { rd: 'x.xxx.xx', hh: '..x...x.' }, sub: 2, swing: true, bpm: 110 },
        { nombre: 'Con comping en la caja', patron: { rd: 'x.xxx.xx', hh: '..x...x.', sd: '.......g' }, sub: 2, swing: true, bpm: 115 },
      ],
      pregunta: ['¿Qué es el comping?', [['La caja comentando lo que tocan los demás.', 'Eso.'], ['Un tipo de ride.', 'No: la caja comentando.'], ['Tocar a la vez que otro batería.', 'No: la caja que responde.']], 0],
    },
    manos: { nombre: 'Five stroke roll', patron: { sd: 'xxxxx...xxxxx...' }, sub: 4, bpm: 60 },
    solo: { hilo: [N('Unai calienta en un pad, al lado. No te habla. Pero cuando te equivocas, él para también, y empieza otra vez contigo.')] },
    banda: { titulo: 'la jam',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'base', leire: 'animo' } },
        N('Ane sube con el bajo. Leire, a cantar un estándar que se sabe de su madre. Unai y tú, una batería para dos.'),
        toma({ nombre: 'La jam con Unai', patron: { rd: 'x.xxx.xx', hh: '..x...x.', sd: '.......g' }, sub: 2, swing: true, bpm: 120, estilo: 'balada' }, {
          jam: { compases: 12, sucesos: [{ compas: 1, sello: 'TÚ' }, { compas: 5, sello: 'UNAI', color: '#93c5fd' }, { compas: 9, sello: 'LOS DOS', color: '#fde047' }, { compas: 10, dice: { p: 'leire', t: 'Mirad quién ha venido.' }, poses: { iker: 'toca' } }] },
          pista: 'Swing: ride, pie en 2 y 4, y comentar', reac: { leire: 'animo', ane: 'rie', iker: 'rie' }, ok: N('En el último cambio, Iker está en la puerta de la carpa. Con la guitarra. Entra. Toca. Nadie dice nada.'), otraVez: 'Otra vez. No corras: apóyate en el pulso.' }),
        N('Después, fuera, Iker y Unai se dan la mano. Luego un abrazo raro, de tíos que no saben abrazarse. «Perdona.» «Perdona tú.»'),
        A('Unai quiere volver. No a sustituirte: a tocar contigo. Dos baterías. Lo decides tú.', 'base', { cam: 'ane' }),
        { elige: [
          { t: 'Que se quede. Dos baterías.', pon: { unai: 'se queda' }, r: L('¡Dos baterías! Vamos a sonar como un terremoto.', 'animo') },
          { t: 'Que sea nuestro técnico, no batería.', pon: { unai: 'tecnico' }, r: A('Es lo que mejor sabe hacer. Y estará cerca.', 'rie') },
          { t: 'Todavía no. Que nos vea crecer.', pon: { unai: 'todavia no' }, r: I('Me parece justo. Para todos.', 'base') },
        ], defecto: 1, tiempo: 20 },
      ],
      gancho: [
        N('UNAI, al irse: «Lo que decidáis, bien. Pero una cosa: tú no tocas como yo. Y eso es lo mejor que te puede pasar.»'),
        L('Siguiente parada: Lisboa. ¡LISBOA!', 'animo', { cam: 'leire' }),
      ] } },

  // ================= 24 · BOSSA Y CUMBIA · Lisboa y Sevilla =================
  { n: 24, t: 'Bossa y cumbia', frioTitulo: 'el fado',
    frio: 'En un bar de fado de Lisboa, tocas tu mejor ritmo de rock. Nadie se mueve. Nadie. Una señora se tapa los oídos.',
    repaso: ['Repaso: en el jazz, ¿quién lleva el tempo?', [['El ride.', 'Eso: ting, ti-ting.'], ['El bombo.', 'En el jazz, el bombo casi no suena. El ride lo lleva.'], ['La caja.', 'La caja comenta. El ride lleva el tempo.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(LOCAL), banda: LOCAL },
    frioGuion: [
      N('Lisboa. Un bar de Alfama con azulejos, guitarras portuguesas y un público que viene a escuchar, no a bailar.'),
      { si: { unai: 'se queda' }, ...N('Unai viaja con vosotros. Monta las dos baterías en cada sitio en veinte minutos. Iker le llama «el mecánico».') },
      { si: { unai: 'tecnico' }, ...N('Unai viaja con vosotros, como técnico. Te afina la caja cada noche sin que se lo pidas.') },
      { si: { unai: 'todavia no' }, ...N('Unai os manda un mensaje desde Berlín: «Lisboa os va a cambiar el pie. Ya veréis.»') },
      N('EL DUEÑO: «El rock aquí no. Aquí, como mucho, una bossa nova. Brasil está más cerca de Lisboa de lo que parece.»'),
      L('Y luego, Sevilla. Me han dicho que allí la cumbia la bailan hasta los porteros.', 'mesa', { cam: 'leire' }),
    ],
    ritmo: { nombre: 'Bossa nova', patron: { hh: 'xxxxxxxx', bd: 'x..xx..x', sd: 'x..x..x.' }, sub: 2, bpm: 110, estilo: 'balada' },
    clase: { titulo: 'El almacén de los azulejos',
      explica: [
        A('La bossa nova: el bombo hace «un… y-dos, tres… y-cua»: un latido que se balancea. La caja, con cross-stick, toca la clave.'),
        A('La clave es un patrón de cinco golpes que manda en la música latina: tres en un compás, dos en el otro. Hoy tocamos la parte de tres.', 'senala', { pizarra: { patron: { hh: 'xxxxxxxx', bd: 'x..xx..x', sd: 'x..x..x.' }, sub: 2 } }),
        A('Y la cumbia: un ritmo que camina. El bombo en el uno y el tres, la caja en el dos y el cuatro, y el charles en el contratiempo, en la «y».', 'explica', { pizarra: { patron: { hh: '.x.x.x.x', bd: 'x...x...', sd: '..x...x.' }, sub: 2 } }),
        A('Lo latino tiene maestros como Alex Acuña, un peruano que tocó con medio mundo. Escúchale cuando puedas.', 'explica'),
      ],
      pasos: [
        { nombre: 'El bombo de la bossa', patron: { bd: 'x..xx..x' }, sub: 2, bpm: 100 },
        { nombre: 'Bossa con clave en el aro', patron: { hh: 'xxxxxxxx', bd: 'x..xx..x', sd: 'x..x..x.' }, sub: 2, bpm: 100 },
        { nombre: 'Cumbia', patron: { hh: '.x.x.x.x', bd: 'x...x...', sd: '..x...x.' }, sub: 2, bpm: 95 },
      ],
      pregunta: ['¿Qué es la clave?', [['Un patrón de golpes que manda en la música latina.', 'Eso.'], ['La nota más grave.', 'No: un patrón de golpes.'], ['El nombre del cross-stick.', 'El cross-stick toca la clave, pero la clave es el patrón.']], 0],
    },
    manos: { nombre: 'Repaso intercalado: paradiddle', patron: { sd: 'xgggxggg' }, sub: 2, bpm: 85 },
    solo: { hilo: [N('Ane se pasa la tarde mirando el puerto. Cuando le preguntas qué le pasa, dice: «Nada. Que aquí nadie corre.»')] },
    banda: { titulo: 'Lisboa y Sevilla',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        N('Lisboa. Bossa nova, bajito. La señora de los oídos tapados se los destapa.'),
        toma({ nombre: 'Bossa en el bar de fado', patron: { hh: 'xxxxxxxx', bd: 'x..xx..x', sd: 'x..x..x.' }, sub: 2, bpm: 110, estilo: 'balada' }, {
          pista: 'Bossa: bombo que se balancea y clave en el aro', reac: { leire: 'animo', ane: 'rie' }, ok: N('La señora se levanta y le da un beso a Leire. En portugués le dice algo que nadie entiende y todos entienden.') }),
        N('Dos días después, Sevilla. Un patio con naranjos. Cumbia. Bailan hasta los porteros.'),
        toma({ nombre: 'Cumbia en el patio', patron: { hh: '.x.x.x.x', bd: 'x...x...', sd: '..x...x.' }, sub: 2, bpm: 100, estilo: 'rock' }, {
          pista: 'Cumbia: charles en la «y»', reac: { iker: 'rie', leire: 'animo' }, ok: I('Lo que yo decía: los porteros.', 'rie') }),
      ],
      preguntas: [['En la cumbia, ¿dónde va el charles?', [['En la «y», a contratiempo.', 'Eso.'], ['En el pulso.', 'No: en la «y».'], ['No hay charles.', 'Sí lo hay: en la «y».']], 0]],
      gancho: [
        N('Esa noche, en el hostal, Leire le pregunta a Ane, sin más: «¿Por qué no tocas tú la batería, Ane? Sabes. Se te nota en las manos.»'),
        N('Ane se levanta. «Voy a por agua.» Y no vuelve en un rato.'),
      ] },
    sigue: '/cine/marco-4' },

  // ================= 25 · REGGAE · la playa de Valencia =================
  { n: 25, t: 'Reggae', frioTitulo: 'el recital',
    frio: 'A las cinco de la mañana, en la playa, Ane empieza a hablar. De un recital. De cuando tenía nueve años.',
    repaso: ['Repaso: ¿cómo suena el bombo de la bossa?', [['Un… y-dos, tres… y-cua.', 'Eso: se balancea.'], ['En todas las negras.', 'Eso es el cuatro en el suelo. La bossa se balancea.'], ['Solo en el uno.', 'No: un… y-dos, tres… y-cua.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(PLAZA), banda: PLAZA },
    frioGuion: [
      N('Valencia. Un chiringuito en la playa, cerrado. Los cuatro, en la arena, después del bolo.'),
      A('Tenía nueve años. Tocaba la batería. Era buena. Muy buena, decían.', 'mesa', { cam: 'ane' }),
      A('En el recital de fin de curso, delante de todo el colegio, me quedé helada en el primer golpe. Las manos no se movían. Nada. Dos minutos. Me bajaron del escenario.', 'mesa', { cam: 'ane' }),
      A('No volví a tocar. Me pasé al bajo, que se toca de lado, que nadie te mira. Y me dediqué a enseñar a otros. Como a ti.', 'mesa', { cam: 'ane' }),
      L('Ane…', 'mesa', { cam: 'leire' }),
      A('Hoy os enseño reggae. Empieza con un uno vacío. Un hueco. Como el que tengo yo.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Reggae: one drop', patron: { hh: 'xxxxxxxx', bd: '....x...', sd: '....x...' }, sub: 2, bpm: 75, estilo: 'balada' },
    clase: { titulo: 'La orilla',
      explica: [
        A('En el rock, el uno es el golpe más fuerte. En el reggae «one drop», el uno está vacío. El bombo y la caja caen juntos en el tres.'),
        A('Es raro. El cuerpo quiere tocar en el uno. Hay que aguantarse. El hueco es lo que hace que balancee.', 'senala', { pizarra: { patron: { hh: 'xxxxxxxx', bd: '....x...', sd: '....x...' }, sub: 2 } }),
        A('El ska es el primo rápido: el charles a contratiempo, en la «y», y todo a toda velocidad. Nació en Jamaica, como el reggae.', 'explica', { pizarra: { patron: { hh: '.x.x.x.x', bd: 'x...x...', sd: '..x...x.' }, sub: 2 } }),
      ],
      pasos: [
        { nombre: 'One drop', patron: { hh: 'xxxxxxxx', bd: '....x...', sd: '....x...' }, sub: 2, bpm: 70, otraVez: 'Casi. En el uno, nada. Aguanta.' },
        { nombre: 'Ska', patron: { hh: '.x.x.x.x', bd: 'x...x...', sd: '..x...x.' }, sub: 2, bpm: 130 },
      ],
      pregunta: ['En el reggae one drop, ¿dónde caen bombo y caja?', [['Juntos en el tres.', 'Eso: el uno, vacío.'], ['En el uno.', 'El uno está vacío. En el tres.'], ['En el dos y el cuatro.', 'Eso es el rock. En el reggae, en el tres.']], 0],
    },
    manos: { nombre: 'Seven stroke roll', patron: { sd: 'xxxxxxx.xxxxxxx.' }, sub: 4, bpm: 60 },
    solo: { hilo: [N('Ane se ha quedado en la orilla. Con dos palos de la playa, golpea un tronco. Muy despacio. Cuando nota que la miras, no para.')] },
    banda: { titulo: 'el chiringuito',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        N('El dueño del chiringuito abre solo para vosotros. Sol de mediodía. Reggae para quince surfistas.'),
        toma({ nombre: 'Reggae en la playa', patron: { hh: 'xxxxxxxx', bd: '....x...', sd: '....x...' }, sub: 2, bpm: 75, estilo: 'balada' }, {
          jam: { sucesos: [{ compas: 2, sello: 'EL UNO, VACÍO', color: '#fde047' }] },
          pista: 'One drop: el uno vacío', reac: { ane: 'rie', leire: 'animo' }, ok: N('Los surfistas bailan con las tablas. Ane sonríe de verdad. Hacía días.'), otraVez: 'Otra vez. Aguanta el uno.' }),
      ],
      preguntas: [['¿Dónde va el charles en el ska?', [['A contratiempo, en la «y».', 'Eso.'], ['En el uno.', 'No: en la «y».'], ['En todas las semicorcheas.', 'No: en la «y».']], 0]],
      gancho: [
        A('Mañana, en el bolo, quiero tocar una. Yo. A la batería.', 'base', { cam: 'ane' }),
        L('¿En serio?', 'animo', { cam: 'leire' }),
        A('No. Todavía no. Pero lo he dicho en voz alta. Eso ya es algo.', 'base', { cam: 'ane' }),
      ] } },

  // ================= 26 · A PRIMERA VISTA · backstage =================
  { n: 26, t: 'A primera vista', frioTitulo: 'la partitura',
    frio: 'Diez minutos antes de salir, una cantante te pone una partitura en la mano: «Mi batería no ha llegado. ¿Sabes leer?»',
    repaso: ['Repaso: ¿qué tiene de especial el uno del reggae?', [['Que está vacío.', 'Eso.'], ['Que es el más fuerte.', 'Eso es el rock. En el reggae, vacío.'], ['Que lleva crash.', 'No: está vacío.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(LOCAL), banda: LOCAL },
    frioGuion: [
      N('Barcelona. Un festival en una fábrica vieja. La cantante se llama Núria y tiene un disco en las listas.'),
      N('NÚRIA: «Una canción. Dos minutos. Te lo he escrito todo. Si te pierdes, mírame.»'),
      I('Diez minutos para aprenderte una partitura que no has visto nunca. Esto es un examen sorpresa con público.', 'mesa', { cam: 'iker' }),
      A('Leer a primera vista se entrena. Y hay trucos. Diez minutos sobran.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'La canción de Núria, a primera vista', patron: { hh: 'xxxxxxxo', bd: 'x..x.x..', sd: '..x..x.x' }, ultimo: { sd: '..x.xxxx', bd: 'x.......', hh: 'xxxx....' }, sub: 2, bpm: 95 },
    clase: { titulo: 'El pasillo de la fábrica',
      explica: [
        A('Antes de tocar, mira la partitura entera. Uno: ¿cuántos compases? Dos: ¿hay barras de repetición? Tres: ¿hay alguna figura rara? Señálala.'),
        A('Las señales de ruta: las casillas de primera y segunda vez, el D.S. (vuelve al signo) y la coda (salta al final). Son el mapa de la canción.', 'explica'),
        A('Y lo más importante: cuenta un compás en voz baja antes de entrar. Si te pierdes, no pares: busca el siguiente uno.', 'senala', { pizarra: { patron: { hh: 'xxxxxxxo', bd: 'x..x.x..', sd: '..x..x.x' }, sub: 2 } }),
      ],
      pasos: [
        { nombre: 'Leer el compás nuevo, sin guía', patron: { hh: 'xxxxxxxo', bd: 'x..x.x..', sd: '..x..x.x' }, sub: 2, bpm: 85 },
      ],
      pregunta: ['¿Qué significa «D.S.»?', [['Vuelve al signo.', 'Eso: dal segno.'], ['Despacio.', 'No: vuelve al signo.'], ['Doble golpe.', 'No: vuelve al signo.']], 0],
    },
    manos: { nombre: 'Repaso intercalado: dobles', patron: { sd: 'xxxxxxxx' }, sub: 2, bpm: 95 },
    solo: { hilo: [N('Núria pasa por el camerino y te ve contando en voz baja con los ojos cerrados. «Así lo hacía yo en el conservatorio. Lo vas a clavar.»')] },
    banda: { titulo: 'con Núria',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'base', iker: 'base', leire: 'base' } },
        N('Tu banda, entre el público. Tú, con la banda de Núria. Una partitura en el atril. Dos mil personas.'),
        toma({ nombre: 'A primera vista, con Núria', patron: { hh: 'xxxxxxxo', bd: 'x..x.x..', sd: '..x..x.x' }, ultimo: { sd: '..x.xxxx', bd: 'x.......', hh: 'xxxx....' }, sub: 2, bpm: 95 }, {
          jam: { guia: false, sucesos: [{ compas: 4, sello: 'CASILLA 2', color: '#93c5fd' }, { compas: 8, sello: 'CODA', color: '#fde047' }] },
          pista: 'Lee: sin guía, sin pararte', reac: { leire: 'animo', iker: 'rie' }, ok: N('Te pierdes en el compás seis. Vuelves en el siete. Núria te guiña un ojo. Nadie más se ha dado cuenta.'), otraVez: 'Otra vez. Si te pierdes, busca el siguiente uno.' }),
        I('Ha salido bien a medias. Y a nadie le ha importado. Es lo más rock que he visto.', 'rie', { cam: 'iker' }),
      ],
      preguntas: [['Si te pierdes leyendo, ¿qué haces?', [['Busco el siguiente uno y vuelvo a entrar.', 'Eso.'], ['Paro.', 'Nunca: busca el siguiente uno.'], ['Toco más bajo hasta que acabe.', 'Mejor buscar el siguiente uno.']], 0]],
      gancho: [
        N('Al día siguiente, vuelta al Festival del Norte para el cierre. En el cartel: Modo Avión, cabeza de cartel. Escenario grande. Cinco mil personas.'),
        L('Y nosotros, justo antes que ellos. En el grande.', 'animo', { cam: 'leire' }),
      ] } },

  // ================= 27 · LAS CAJAS DE RITMOS · el escenario grande (decisión) =================
  { n: 27, t: 'Las cajas de ritmos', frioTitulo: 'el apagón',
    frio: 'Canción tres de Modo Avión. Cinco mil personas. Y de repente, la caja de ritmos se calla. Silencio total. Hugo se gira y te busca con la mirada.',
    repaso: ['Repaso: ¿qué es lo primero que miras al leer una partitura nueva?', [['La estructura: compases, repeticiones y figuras raras.', 'Eso.'], ['La primera nota.', 'Antes, la estructura entera.'], ['Nada, toco directamente.', 'Mejor mirar la estructura primero.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(FESTIVAL), banda: FESTIVAL },
    frioGuion: [
      N('El cierre del festival. Acabáis vuestro bolo en el escenario grande y os quedáis en el lateral para ver a Modo Avión.'),
      N('Por la mañana, en la prueba de sonido, Modo Avión no toca: le da al play. Cris hace todo el trabajo.'),
      L('Mira cómo suenan. Ni una nota fuera. Da un poco de miedo.', 'mesa', { cam: 'leire' }),
      I('Da miedo porque no hay nadie. Es como ver una lavadora tocar.', 'mesa', { cam: 'iker' }),
      A('Antes de reírte, entiende cómo funciona. Algún día te tocará tocar con una.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'El ritmo de la caja de ritmos (hip-hop)', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x......x..x.....', sd: '....x.......x...' }, sub: 4, bpm: 90, estilo: 'funk' },
    clase: { titulo: 'El lateral del escenario',
      explica: [
        A('Una caja de ritmos es un ordenador que toca un patrón, siempre igual. La Roland TR-808, de los ochenta, cambió el pop y el hip-hop. Antes, en los setenta, las baterías electrónicas Simmons.'),
        A('Una máquina toca «cuantizado»: cada golpe en su sitio exacto. Tú puedes tocar así. Pero también puedes tocar con groove: un pelo detrás, respirando con la banda.', 'explica'),
        A('El patrón de Modo Avión es un hip-hop sencillo. Lo has tocado mil veces sin saberlo.', 'senala', { pizarra: { patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x......x..x.....', sd: '....x.......x...' }, sub: 4 } }),
      ],
      pasos: [
        { nombre: 'El patrón de «Cris»', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x......x..x.....', sd: '....x.......x...' }, sub: 4, bpm: 85 },
        { nombre: 'Independencia: el bombo se mueve', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x.....x...x..x..', sd: '....x.......x...' }, sub: 4, bpm: 85 },
      ],
      pregunta: ['¿Qué significa que una máquina toque «cuantizado»?', [['Cada golpe en su sitio exacto, siempre igual.', 'Eso.'], ['Que toca muy fuerte.', 'No: cada golpe en su sitio exacto.'], ['Que improvisa.', 'Al revés: siempre igual.']], 0],
    },
    manos: { nombre: 'Repaso: paradiddle a buen tempo', patron: { sd: 'xgggxggg' }, sub: 2, bpm: 95 },
    solo: { intro: 'La tarde, en la caravana. Pad, click y el patrón de Cris. Tocarlo igual que la máquina… y luego, con groove.' },
    banda: { titulo: 'el escenario grande',
      guion: [
        { cam: 'todos' },
        N('La noche. Acabáis vuestro bolo en el grande y os quedáis en el lateral. Canción tres de Modo Avión. Un chasquido. Cris se apaga. Silencio delante de cinco mil personas.'),
        N('MIKEL, al micro: «Eh… un problema técnico…». HUGO, sin micro, te mira a ti. Mira la batería que todavía está montada.'),
        { elige: [
          { t: 'Subo y toco con ellos.', pon: { perfectos: 'ayudar' }, r: A('Pues sube. Y toca como tú, no como la máquina.', 'senala') },
          { t: 'No. Que aprendan a tocar sin ella.', pon: { perfectos: 'no' }, r: I('Frío. Pero justo. A ver qué hacen.', 'brazos') },
        ], defecto: 0, tiempo: 15 },
        { si: { perfectos: 'ayudar' }, ...N('Subes al escenario grande. Hugo te dice «gracias» sin voz. Mikel cuenta. Cinco mil personas.') },
        { si: { perfectos: 'ayudar' }, musica: 'jam', ...toma({ nombre: 'Tocar con Modo Avión sin máquina', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x......x..x.....', sd: '....x.......x...' }, sub: 4, bpm: 90, estilo: 'funk' }, {
          jam: { sucesos: [{ compas: 2, sello: 'SIN MÁQUINA', color: '#fde047' }, { compas: 6, sello: '¡CINCO MIL!', color: '#fde047' }] },
          pista: 'El patrón de Cris, pero con groove', ok: N('Hugo se ríe tocando. No se ha reído en un escenario en su vida. Mikel no sabe qué cara poner.'), otraVez: 'Otra vez. Con groove: respira con ellos.' }) },
        { si: { perfectos: 'no' }, ...N('Los de Modo Avión se quedan de pie, quietos. Al final, Hugo coge un bombo de una batería del lateral y lo golpea con la mano. Uno, dos. El público empieza a dar palmas. Acaban la canción así, a palmas. No suena perfecto. Suena de verdad.') },
        { si: { perfectos: 'no' }, ...N('Ane te mira: «Ya ves. Sin máquina también suenan. Solo tenían miedo.»') },
      ],
      preguntas: [['¿Qué caja de ritmos de los ochenta cambió el pop y el hip-hop?', [['La Roland TR-808.', 'Eso.'], ['La Simmons.', 'La Simmons era una batería electrónica. La caja de ritmos, la TR-808.'], ['Cris.', 'Ja. Cris es de Modo Avión. La famosa: la TR-808.']], 0]],
      gancho: [
        N('Esa noche, un correo: una promotora francesa. «Os hemos visto. Gira europea en primavera: Burdeos, Toulouse, Lyon, Berlín, Ámsterdam, Londres y París.»'),
        L('Europa. EUROPA.', 'animo', { cam: 'leire' }),
        N('Ane no dice nada.'),
      ] } },

  // ================= 28 · EL GROOVE · el último día del festival (examen del nivel 3, decisión) =================
  { n: 28, t: 'El groove', frioTitulo: 'la pregunta',
    frio: 'Leire dice que sí a Europa. Iker dice que sí. Ane dice que no. Y los tres te miran a ti.',
    repaso: ['Repaso: ¿qué es tocar con groove?', [['Respirar con la banda, un pelo detrás si hace falta.', 'Eso.'], ['Tocar exacto como una máquina.', 'Eso es cuantizado. El groove respira.'], ['Tocar muy rápido.', 'No: respirar con la banda.']], 0],
    fondos: { frio: BAR3, clase: CON_ANE(LOCAL), banda: FESTIVAL },
    frioGuion: [
      N('El último día del festival. Desmontando las caravanas. El correo de Europa, abierto en cuatro móviles.'),
      A('No puedo. Europa son salas de mil personas. Mil personas mirando. Yo me quedé helada delante de un colegio.', 'mesa', { cam: 'ane' }),
      L('No estás sola. Nunca has estado sola. Ni en Santander, cuando me quedé yo.', 'mesa', { cam: 'leire' }),
      I('Sin ti no hay banda. Lo digo yo, que soy el que más fallo.', 'mesa', { cam: 'iker' }),
      A('Antes de decidir nada: el examen. Todos los estilos, uno detrás de otro. Si sale, hablamos.', 'mesa', { cam: 'ane' }),
    ],
    ritmo: { nombre: 'Funk de examen', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x..x....x.x.....', sd: '....x..g.g..x..g' }, sub: 4, bpm: 95, estilo: 'funk' },
    clase: { titulo: 'El repaso de estilos',
      explica: [
        A('Un batería de verdad cambia de idioma sin despeinarse. Hoy: funk, bossa, reggae y swing. Uno detrás de otro.'),
        A('No pienses en las notas: piensa en cómo baila cada uno. El funk salta. La bossa se balancea. El reggae espera. El swing se apoya.', 'senala'),
      ],
      pasos: [
        { nombre: 'Bossa', patron: { hh: 'xxxxxxxx', bd: 'x..xx..x', sd: 'x..x..x.' }, sub: 2, bpm: 110 },
        { nombre: 'Reggae', patron: { hh: 'xxxxxxxx', bd: '....x...', sd: '....x...' }, sub: 2, bpm: 80 },
        { nombre: 'Swing', patron: { rd: 'x.xxx.xx', hh: '..x...x.' }, sub: 2, swing: true, bpm: 125 },
      ],
      pregunta: ['¿Cómo «baila» el reggae?', [['Espera: el uno está vacío.', 'Eso.'], ['Salta.', 'Eso es el funk. El reggae espera.'], ['Se balancea.', 'Eso es la bossa. El reggae espera.']], 0],
    },
    manos: { nombre: 'Examen de manos: single stroke a 140', patron: { sd: 'xxxxxxxx' }, sub: 2, bpm: 130 },
    solo: { intro: 'El examen técnico del nivel 3: las manos, a tempo de verdad.' },
    banda: { titulo: 'el examen de estilos',
      guion: [
        { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
        tirada({ nombre: 'Examen: funk', patron: { hh: 'x.x.x.x.x.x.x.x.', bd: 'x..x....x.x.....', sd: '....x..g.g..x..g' }, sub: 4, bpm: 95, estilo: 'funk' }, { jam: { compases: 8, examen: true } }),
        tirada({ nombre: 'Examen: bossa', patron: { hh: 'xxxxxxxx', bd: 'x..xx..x', sd: 'x..x..x.' }, sub: 2, bpm: 115, estilo: 'balada' }, { jam: { compases: 8, examen: true } }),
        tirada({ nombre: 'Examen: reggae', patron: { hh: 'xxxxxxxx', bd: '....x...', sd: '....x...' }, sub: 2, bpm: 80, estilo: 'balada' }, { jam: { compases: 8, examen: true } }),
        tirada({ nombre: 'Examen: swing', patron: { rd: 'x.xxx.xx', hh: '..x...x.' }, sub: 2, swing: true, bpm: 130, estilo: 'balada' }, { jam: { compases: 8, examen: true }, ok: N('Al acabar, Ane suelta el bajo y se sienta en el borde del escenario.') }),
        A('Vale. Lo has hecho. Ahora te toca decidir a ti. ¿Qué le dices?', 'base', { cam: 'ane' }),
        { elige: [
          { t: '«Vamos todos. Si te quedas helada, yo cuento por ti.»', pon: { europa: 'cuento' }, r: A('…Un, dos, tres, cua. Vale. Vamos.', 'rie') },
          { t: '«Sin ti no voy.»', pon: { europa: 'contigo' }, r: A('Eso es chantaje. Del bueno. Vale. Vamos.', 'rie') },
          { t: '«Decide tú. Lo que digas estará bien.»', pon: { europa: 'tu decides' }, r: A('Pues digo que sí. Que me da miedo y digo que sí.', 'rie') },
        ], defecto: 0, tiempo: 20 },
      ],
      gancho: [
        N('Leire grita. Iker la levanta en brazos y casi se caen los dos del escenario. Otra vez.'),
        N('Europa. En primavera. Y en París, el último bolo.'),
      ] },
    sigue: '/cine/marco-5' },
];

export const { escenas: T3, secuencia: T3_SECUENCIA, titulos: T3_TITULOS, memorias: T3_MEMORIAS, ritmos: T3_RITMOS } = temporada({ num: 3, nombre: 'El groove', eps: EPS, anteriores: T2_RITMOS.slice(-2), portada: IMG('plaza') });
