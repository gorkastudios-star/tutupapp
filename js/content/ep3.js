// EPISODIO 3 · «Por dentro» (faltan 20 días): la batería por dentro. Cuatro sesiones largas, como los episodios 1 y 2.
// Sustituye a las cuatro escenas cortas de t1.js con los mismos ids: ep3-bar, ep3-tienda, ep3-solo, ep3-local.
// Qué se aprende: las piezas y los parches, afinar en cruz, el bordonero, por qué el bombo es grave, el pad de práctica,
// los tapones, y los dobles lentos (D D I I). Pasa: la tienda de Don Eusebio, Hugo («¿Tocas con click? Nosotros, siempre»),
// Iker con «Guitarra desde cero» bajo el brazo (¿te ríes o le guardas el secreto?), Ane arranca el cartel del concurso,
// y la pegatina «CUA» dentro del bombo de Unai.
import { IMG, N, A, L, I, BAR3, SOLO, LOCAL } from './molde.js';

const TIENDA = { fondo: IMG('tienda-eusebio'), fondoMal: IMG('local'), kit: IMG('kit'), sitio: { ane: { x: 24, pies: 90, alto: 66 }, leire: { x: 76, pies: 88, alto: 62 } } };
const CLICK = { bpm: 70, click: true, banda: false };
const PM = { bd: 'x.x.', sd: '.x.x' };
const SUELO = { bd: 'xxxx', sd: '.x.x' };
const RITMO = { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' };
const PUNK = { hh: 'xxxxxxxx', bd: 'x.x.x.x.', sd: '..x...x.' };
const DOBLES = { sd: 'xxxxxxxx' }; // D D I I, a corcheas
const REAC = { leire: 'animo', iker: 'rie', ane: 'rie' };
const SUC_NLM = [{ compas: 17, sello: '¡ESTRIBILLO!' }, { compas: 25, sello: 'PUENTE', color: '#60a5fa' }, { compas: 33, sello: '¡ESTRIBILLO!' }, { compas: 41, sello: '¡FINAL!', color: '#f97316' }];
const SUC_FUR = [{ compas: 13, sello: '¡ESTRIBILLO!' }, { compas: 21, sello: '¡PARADA!', color: '#f97316' }, { compas: 27, sello: '¡ESTRIBILLO!' }, { compas: 35, sello: '¡FINAL!', color: '#f97316' }];
const SUC_LEN = [{ compas: 13, sello: '¡ESTRIBILLO!' }, { compas: 21, sello: 'PUENTE', color: '#60a5fa' }, { compas: 25, sello: '¡ESTRIBILLO!' }, { compas: 33, sello: '¡FINAL!', color: '#f97316' }];
const D = (t, extra = {}) => N('DON EUSEBIO: «' + t + '»', extra); // Don Eusebio no tiene dibujo: habla por el narrador
const H = (t, extra = {}) => N('HUGO: «' + t + '»', extra);

export const EP3 = {
  // ================= 1 · EL BAR (viernes): la lista de Leire y la pregunta =================
  'ep3-bar': {
    titulo: 'Episodio 3', sub: 'Por dentro', ...BAR3,
    guion: [
      { pagina: [N('Una pegatina vieja, con un pato dibujado a boli: «CUA». Ane la mira y no dice nada.', { foco: '50% 50%', zoom: 1.3 })] },
      { portada: { num: 'Episodio 3', titulo: 'Por dentro', sub: 'CUA · Temporada 1', fondo: IMG('bar'), foco: '50% 90%' } },
      N('Anteriormente, en CUA…'),
      A('Repaso: ¿qué liberó el pedal del bombo?', 'mesa'),
      { elige: [
        { t: 'El sonido.', r: A('No: el sonido era el mismo.', 'mesa') },
        { t: 'Las manos.', r: A('Eso: un pie libera dos manos.', 'mesa') },
        { t: 'El bombo.', r: A('No: el bombo sigue siendo enorme.', 'mesa') },
      ], bien: 1, defecto: 1, tiempo: 12 },
      { pagina: [
        N('Viernes. El bar. Faltan 20 días.', { foco: '50% 40%', zoom: 1.2 }),
        N('Leire se sienta con una lista de la compra: cuerdas, púas, un afinador… y una pregunta.', { foco: '80% 60%', zoom: 1.6 }),
      ] },
      L('Esta tarde vienes conmigo a la tienda de Don Eusebio. Tengo cuerdas que comprar y tú tienes un instrumento que no entiendes.', 'mesa', { cam: 'leire' }),
      I('Yo no voy. Me da cosa: Don Eusebio me mira como si le debiera dinero.', 'mesa', { cam: 'iker' }),
      L('Le debes dinero.', 'mesa', { cam: 'leire' }),
      { elige: [
        { t: '¿Cómo se afina una batería?', r: A('Con el oído. Las manos son para la llave de afinar.', 'mesa') },
        { t: '¿Y si no tengo oído?', r: A('Se entrena. Como todo en esta banda, menos el orgullo de Iker.', 'mesa') },
      ], defecto: 0, tiempo: 10 },
      // --- En la mesa: dobles, la cosa de hoy
      A('Mientras llega Txomin con los cafés: dobles en la mesa. Dos con la izquierda, dos con la derecha. Lento, que se oigan los cuatro.', 'mesa', { cam: 'ane' }),
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: { mesa: 'xxxxxxxx' }, sub: 2, escucha: true }, pista: 'Escucha: dos y dos, en la mesa' },
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: { mesa: 'xxxxxxxx' }, sub: 2, escalera: [60, 70, 80] }, pista: 'Dobles en la mesa: I I D D', ok: A('Lo difícil de los dobles es que el segundo suene como el primero. En la mesa se oye todo.', 'mesa'), otraVez: 'Dos y dos, iguales. Otra vez.' },
      A('Y con la grabación: pie-mano en la mesa sobre «La lenta», que es la que menos corre.', 'mesa'),
      { jam: { bpm: 65, compases: 8, cancion: 'la-lenta', desde: 5, patron: { mesa: 'x.x.', vaso: '.x.x' } }, pista: 'Pie-mano en la mesa, con «La lenta»', ok: L('Hasta en una mesa suena a mi canción. Me gusta.', 'mesa'), otraVez: 'Izquierda en el uno, derecha en el dos. Otra vez.' },
      { otra: 'Otra vez en la mesa' },
      A('Me quedo yo de guardia con la batería granate. Id y volved enteros. Luego paso a por cuerdas de bajo.', 'mesa', { cam: 'ane' }),
      { fin: '/cine/ep3-tienda', boton: 'Seguir' },
    ],
  },

  // ================= 2 · LA TIENDA DE DON EUSEBIO: parches, afinar, el bordonero, Hugo, el libro de Iker y el cartel =================
  'ep3-tienda': {
    titulo: 'Episodio 3', sub: 'La tienda de Don Eusebio', ...TIENDA, ausentes: ['ane'],
    guion: [
      { titulo: 'Episodio 3', sub: 'La tienda de Don Eusebio' },
      { pagina: [
        N('La tienda de música de Don Eusebio. Guitarras colgadas hasta el techo, cajas de ritmos en una vitrina, olor a madera y a barniz.', { foco: '50% 40%', zoom: 1.3 }),
        D('Así que tú eres el de la batería granate. Esa batería… suena distinto a otras.', { foco: '70% 50%', zoom: 1.6 }),
        { pj: { leire: { pose: 'rie', x: 55 } }, p: 'leire', t: 'Suena a cartón, Don Eusebio. Por eso venimos.' },
      ] },
      { cam: 'leire', poses: { leire: 'base' } },
      D('A cartón suena porque los parches están muertos. Un parche es un trampolín. Más tenso, más agudo. Más flojo, más grave. Mira.'),
      { reel: 'parche', p: 'leire', t: 'Un parche es una piel tensada, como un trampolín. Si lo tensas más, vibra más deprisa y suena más agudo. Si lo aflojas, más grave. Y se aprieta en cruz, nunca en círculo, para que quede igual por todas partes.' },
      D('Pega en cada tornillo y escucha el tono. Tiene que sonar igual en los ocho. Si uno suena distinto, ese es el que está flojo.'),
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: { sd: 'xxxx' }, escucha: true }, pista: 'Escucha el tono: el mismo en cada golpe' },
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: { sd: 'xxxx' } }, pista: 'Caja en cada pulso: escucha el tono', ok: L('Suena redondo. Don Eusebio te está mirando raro. Es buena señal.', 'rie'), otraVez: 'Casi. Escucha el tono y pega siempre en el mismo sitio.' },
      { reel: 'bordonero', p: 'leire', t: 'Y lo que hace que la caja sea una caja: el bordonero, los alambres de abajo. Con la palanca los sueltas y suena a tom. Con ellos puestos, chasca.' },
      { reel: 'grave', p: 'leire', t: 'Y el bombo es el más grave por una razón tonta: es el más grande. Un parche grande vibra despacio, y despacio suena grave.' },
      D('¿Lo veis? El tamaño manda. Por eso el tom pequeño suena agudo y el de suelo, grave. Nadie lo decide: lo decide el aire.'),
      // --- Hugo
      { pagina: [
        N('Entra un chico de tu edad, con cascos al cuello y una bolsa de cables. Pide dos jacks de tres metros y los paga con tarjeta. Exacto. Educado.', { foco: '30% 50%', zoom: 1.4 }),
        H('¿Eres el nuevo de la banda de Ane? Yo toco en Modo Avión. Somos los del local de al lado.', { foco: '40% 50%', zoom: 1.5 }),
        H('¿Tocas con click? Nosotros, siempre.', { foco: '40% 50%', zoom: 1.8 }),
      ] },
      { elige: [
        { t: 'Siempre.', r: L('Mentiroso. Desde hace una semana.', 'rie') },
        { t: 'Desde hace una semana.', r: L('Honesto. A Hugo le ha hecho gracia. Creo.', 'animo') },
        { t: '¿Qué es un click?', r: L('Le has dado el día a Hugo. Se va sonriendo.', 'rie') },
      ], defecto: 1, tiempo: 12 },
      N('HUGO se va con sus cables. Don Eusebio lo mira irse: «Ese chico toca como un reloj. Un reloj no baila».'),
      // --- El pad y los dobles
      D('Esto es un pad. Goma sobre madera. Para las manos, en cualquier sitio, sin despertar a nadie. Lo que no se practica en un pad, no sale en la batería.'),
      L('Dobles. Dos con cada mano. Lo mismo que en la mesa del bar, pero aquí se oye si el segundo golpe está vivo o muerto.', 'base', { pizarra: { patron: DOBLES, sub: 2 } }),
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: DOBLES, sub: 2, escucha: true, partitura: true }, pista: 'Escucha: D D I I' },
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: DOBLES, sub: 2, partitura: true, escalera: [60, 70, 80] }, pista: 'Dobles lentos: D D I I', ok: L('El segundo golpe no se empuja: se deja botar. Don Eusebio ha asentido. Eso no lo hace nunca.', 'animo'), otraVez: 'Dos y dos. El segundo, dejándolo botar. Otra vez.' },
      // --- Iker y el libro
      { pagina: [
        N('De la trastienda sale Iker. Con un libro bajo la chaqueta. Se le ve el título: «Guitarra desde cero».', { foco: '60% 50%', zoom: 1.4, ono: '¡EH!' }),
        { pj: { leire: { pose: 'rie', x: 55 } }, p: 'leire', t: '¿Iker? ¿Tú no decías que no venías?' },
        N('Don Eusebio le da clases a escondidas. Los martes, antes del ensayo. Iker te mira a ti. No a Leire: a ti.', { foco: '60% 50%', zoom: 1.5 }),
      ] },
      N('¿Qué haces?'),
      { elige: [
        { t: 'Reírte. Un poco.', pon: { secretoIker: 'risa' }, r: L('Iker se pone rojo. «Es para mi primo». Nadie se lo cree.', 'rie') },
        { t: 'Guardarle el secreto.', pon: { secretoIker: 'guardado' }, r: L('No dices nada. Iker tampoco. Leire mira al techo. Esto, un día, vale mucho.', 'base') },
      ], defecto: 1, tiempo: 14 },
      N('IKER, con el libro bajo la chaqueta, hacia la puerta: «Es para mi primo».'),
      // --- Los tapones y el cartel
      L('Una cosa más, que Ane se enfada si no te lo digo: el oído. ¿Cuánto suena una caja?', 'animo'),
      { elige: [
        { t: 'Como una conversación.', r: L('Si fuera una conversación, no hacían falta tapones.', 'rie') },
        { t: 'Más de cien: como un taladro.', r: L('Eso. Más de cien decibelios. Por eso los baterías llevan tapones desde los catorce.', 'animo') },
        { t: 'Como un susurro.', r: L('Si fuera un susurro, Iker no se quejaría.', 'rie') },
      ], bien: 1, defecto: 1, tiempo: 12 },
      D('Los baterías que llevan tapones oyen a los ochenta. Los que no, a los cincuenta. Elige.'),
      { pagina: [
        N('Entra Ane, a por cuerdas de bajo. Se para en el escaparate. Un cartel nuevo: «CONCURSO DE BANDAS · SAN JUAN · Prueba de acceso: la castañada».', { foco: '50% 40%', zoom: 1.3 }),
        { pj: { ane: { pose: 'senala', x: 50 } }, p: 'ane', t: 'Don Eusebio, ¿me deja el cartel?' },
        N('Lo arranca, lo dobla en cuatro y se lo guarda en el bolsillo. No dice nada más. Faltan 20 días para la castañada.', { foco: '50% 50%', zoom: 1.5, ono: '¡RAS!' }),
      ] },
      { entra: 'ane', cam: 'todos', poses: { ane: 'base', leire: 'base' } },
      A('Nada. Un cartel. Vámonos, que la batería granate está sola.', 'base', { cam: 'ane' }),
      L('Ane. ¿Qué pone en el cartel?', 'base', { cam: 'leire' }),
      A('Pone que el sábado, en tu garaje, dobles y el ritmo. Vámonos.', 'rie', { cam: 'ane' }),
      N('Los tapones, en el bolsillo. El cartel, en el de Ane. Y una pregunta en la cabeza: ¿de quién era esta batería?'),
      { fin: '/cine/ep3-solo', boton: 'Seguir' },
    ],
  },

  // ================= 3 · A SOLAS (sábado, el garaje): dobles, tapones, afinar la granate y el aguante =================
  'ep3-solo': {
    titulo: 'Episodio 3', sub: 'A solas', ...SOLO,
    guion: [
      { titulo: 'Episodio 3', sub: 'A solas' },
      N('Sábado. Tú solo, con los tapones puestos. Todo suena distinto: más seco, más claro, más tuyo.'),
      N('Uno: dobles lentos. Derecha, derecha, izquierda, izquierda. Subiendo mientras los cuatro suenen iguales.'),
      { jam: { ...CLICK, bpm: 60, compases: 4, patron: DOBLES, sub: 2, partitura: true, escalera: [60, 70, 80, 90] }, pista: 'Dobles lentos: D D I I', otraVez: 'Otra vez. Las dos manos igual de fuertes.' },
      N('Dos: singles y dobles, alternando compases. Un compás D I D I, un compás D D I I. Sin parar.'),
      { jam: { ...CLICK, bpm: 70, compases: 4, patron: DOBLES, sub: 2, partitura: true }, pista: 'Singles, dobles, singles, dobles', otraVez: 'Otra vez. Cambia de manos sin cambiar de tempo.' },
      N('Tres: el desafío de silencio con dobles. El tercer compás, sin click.'),
      { jam: { ...CLICK, bpm: 70, compases: 4, patron: DOBLES, sub: 2, partitura: true, mudo: [2] }, pista: 'Dobles; el tercer compás, sin click', otraVez: 'Otra vez. En el compás mudo, sigue contando por dentro.' },
      // --- Afinar la granate
      { pagina: [
        N('Con la llave de Don Eusebio, aprietas el parche de la caja en cruz. Media vuelta cada tornillo. Pegas al lado de cada uno y escuchas.', { foco: '50% 60%', zoom: 1.3 }),
        N('Al quinto tornillo, la caja deja de sonar a cartón. Suena a caja. Qué cosa.', { foco: '50% 60%', zoom: 1.5, ono: '¡PAM!' }),
      ] },
      { toca: 'sd', pista: 'Pega en el centro y escucha el tono', ok: N('La caja afinada suena a caja. Y la batería granate, por primera vez, suena a batería.') },
      N('El ritmo básico con la caja nueva, cuatro compases. Fíjate en cómo chasca.'),
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: RITMO, sub: 2, partitura: true, escalera: [80, 88] }, pista: 'El ritmo básico, con la caja afinada', otraVez: 'Charles sin parar, pie en el uno y el tres, caja en el dos y el cua. Otra vez.' },
      N('Y las variaciones del bombo, de la semana pasada, sin parar entre una y otra.'),
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: PM, partitura: true }, pista: 'Pie-mano', otraVez: 'Otra vez.' },
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: SUELO, partitura: true }, pista: 'Cuatro en el suelo', otraVez: 'Otra vez. El pie en los cuatro.' },
      // --- El aguante
      N('El juego del final. El ritmo básico desde setenta, cada dos compases más rápido, hasta que falles dos seguidos.'),
      { jam: { bpm: 70, click: true, aguante: true, subida: 4, cada: 2, patron: RITMO, sub: 2, partitura: true }, pista: 'AGUANTE: el ritmo acelera', ok: N('Apúntalo. Con la caja afinada se aguanta más. O eso dice Don Eusebio.') },
      { otra: 'Otra vez', sigue: 'Ya está' },
      { pagina: [
        N('Al recoger, levantas el parche delantero del bombo para mirar dentro. Hay algo pegado con cinta.', { foco: '50% 60%', zoom: 1.4 }),
        N('Una pegatina vieja, escrita a mano, con un pato dibujado a boli: «CUA».', { foco: '50% 60%', zoom: 1.8 }),
        N('La dejas donde estaba. El jueves, en el local, preguntas.', { foco: '50% 55%', zoom: 1.3 }),
      ] },
      { fin: '/cine/ep3-local', boton: 'Seguir' },
    ],
  },

  // ================= 4 · EL ENSAYO (jueves, el local): la caja seca, las canciones para la castañada y la pegatina =================
  'ep3-local': {
    titulo: 'Episodio 3', sub: 'El ensayo', ...LOCAL,
    guion: [
      { titulo: 'Episodio 3', sub: 'El ensayo' },
      { pagina: [
        N('Jueves. El local. Faltan 20 días. Encima del ampli de Iker, el cartel del concurso, desdoblado.', { foco: '50% 60%' }),
        { pj: { iker: { pose: 'brazos', x: 50 } }, p: 'iker', t: '¿Por qué suena tan seca la caja?' },
      ] },
      { cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
      { espera: 1.2 },
      A('Porque la afinó alguien que sabía. Tú.', 'rie', { cam: 'ane' }),
      I('¿Tú? ¿Con tus manos?', 'susto', { cam: 'iker' }),
      L('Con las orejas, Iker. Con las orejas.', 'animo', { cam: 'leire' }),
      A('Y porque hay un cartel. La castañada es la prueba para entrar en el concurso de San Juan. Faltan veinte días. Desde hoy, cada ensayo es para eso.', 'explica', { cam: 'ane' }),
      I('¿San Juan? ¿El de la hoguera? ¿El de dos mil personas?', 'susto', { cam: 'iker' }),
      A('El de la hoguera. Primero la castañada. Calentamos: pie-mano con la banda, ocho compases.', 'explica', { cam: 'ane', pizarra: { patron: PM } }),
      { jam: { bpm: 80, compases: 8, cancion: 'ni-la-miras', desde: 5, patron: PM, partitura: true }, pista: 'Pie y mano con la banda', reac: REAC, ok: L('¡Eso suena a canción!', 'animo'), otraVez: 'Casi. Pie en el uno, mano en el dos; con la banda.' },
      // --- Las canciones de la castañada, con el ritmo de verdad
      A('Y ahora en serio. «Ni la miras» entera, con el ritmo de verdad: charles a corcheas, bombo en el uno y el tres, caja en el dos y el cua. A ochenta.', 'explica', { cam: 'ane', pizarra: { patron: RITMO, sub: 2 } }),
      { jam: { bpm: 80, compases: 42, abierto: true, cancion: 'ni-la-miras', desde: 1, patron: RITMO, sub: 2, partitura: true, minimo: 0.5, sucesos: SUC_NLM }, pista: '«Ni la miras» entera, el ritmo de verdad', reac: REAC, ok: A('Esa es la que vamos a tocar en la castañada. Así.', 'rie'), otraVez: 'Otra vez entera. Si te pierdes, charles y bombo hasta que vuelvas.' },
      { otra: 'Otra vez entera' },
      I('La mía. Con el charles a corcheas y el bombo en todas. Si no aguantas, no pasa nada: Unai tampoco aguantaba.', 'brazos', { cam: 'iker' }),
      A('Iker.', 'base', { cam: 'ane' }),
      { jam: { bpm: 96, compases: 36, abierto: true, cancion: 'la-furgoneta', desde: 1, patron: PUNK, sub: 2, partitura: true, minimo: 0.5, sucesos: SUC_FUR }, pista: '«La furgoneta» entera: cuatro en el suelo y charles', reac: REAC, ok: I('Vale. Aguantas más que Unai. Eso no lo repitas.', 'rie'), otraVez: 'Bombo en los cuatro y el charles sin parar. Otra vez.' },
      { otra: 'Otra vez «La furgoneta»' },
      L('La mía, para respirar.', 'animo', { cam: 'leire' }),
      { jam: { bpm: 65, compases: 36, abierto: true, cancion: 'la-lenta', desde: 1, patron: { hh: 'x...x...', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true, minimo: 0.5, sucesos: SUC_LEN }, pista: '«La lenta» entera', reac: { leire: 'animo', ane: 'rie' }, ok: L('Con la caja afinada hasta la lenta suena mejor.', 'animo'), otraVez: 'Despacio. Charles a negras, pie en el uno, mano en el dos. Otra vez.' },
      { otra: 'Otra vez «La lenta»' },
      // --- Una nueva: la semilla del episodio 4
      L('Tengo una nueva. No tiene batería todavía. Tócale el ritmo básico, a ver qué pasa.', 'animo', { cam: 'leire' }),
      { jam: { bpm: 92, compases: 8, cancion: 'pizza-de-ayer', desde: 5, patron: RITMO, sub: 2, partitura: true, minimo: 0.4 }, pista: 'La nueva de Leire, con el ritmo básico', reac: { leire: 'base', iker: 'brazos' }, ok: L('No. No es eso. Le falta algo en el bombo. Algo que va… entre medias.', 'base'), otraVez: 'Da igual que no encaje: sigue el bajo. Otra vez.' },
      A('El bombo en el «y». La semana que viene. Hoy, no.', 'explica', { cam: 'ane' }),
      I('¿Lo veis? La canción es buena. Lo que falla es la batería.', 'rie', { cam: 'iker' }),
      // --- Preguntas
      L('Pregunta de la tienda: ¿por qué el bombo es el más grave?', 'base', { cam: 'leire' }),
      { elige: [
        { t: 'Porque es el más grande: vibra más despacio', r: L('Eso. Lo decide el aire, decía Don Eusebio.', 'animo') },
        { t: 'Porque se toca con el pie', r: A('No: porque es el más grande. El parche vibra más despacio y eso suena grave.') },
        { t: 'Porque está afinado grave', r: A('Se afina, sí, pero sobre todo es el tamaño: grande, despacio, grave.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      I('¿Y cómo se aprieta un parche?', 'brazos', { cam: 'iker' }),
      { elige: [
        { t: 'En cruz, media vuelta cada vez', r: I('Correcto. En cruz. Como las ruedas de la furgoneta del tío de Ane.', 'rie') },
        { t: 'En círculo, hasta que no gire', r: A('No: en cruz, poco a poco, para que quede igual por todas partes.') },
        { t: 'Con un martillo', r: L('Iker lo intentó una vez. En cruz, media vuelta.', 'rie') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      // --- La pegatina
      A('Ven, que te enseño algo. Ayúdame a quitar el parche del bombo.', 'senala', { cam: 'ane' }),
      { pagina: [
        N('Quitáis el parche. Dentro, pegada con cinta, la pegatina. Escrita a mano, con un pato dibujado: «CUA».', { foco: '50% 60%', zoom: 1.5 }),
        { pj: { ane: { pose: 'base', x: 50 } }, p: 'ane', t: 'Dobla el parche, que se arruga.' },
        N('Ane no te mira. Iker y Leire sí. Se miran entre ellos.', { foco: '50% 50%', zoom: 1.3 }),
      ] },
      { cam: 'iker' },
      I('Eso era de Unai.', 'susto'),
      A('Cambiemos de tema.', 'base', { cam: 'ane' }),
      N('Nadie cambia de tema. Pero nadie dice nada. Faltan 19 días.'),
      { musica: 'suave', cam: 'todos', fin: '/', boton: 'Volver al garaje' },
    ],
  },
};
