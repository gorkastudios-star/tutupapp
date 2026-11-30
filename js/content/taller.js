// EL TALLER · lo que haces en tu garaje (o en el local) fuera de la historia: técnica, práctica y ensayo.
// Son escenas cortas del motor del cine, con fondo dibujado; se desbloquean con la historia (req = escena que hay que haber vivido).
const IMG = n => `img/cine/${n}.webp`;
const GARAJE = { fondo: IMG('garaje'), fondoMal: IMG('local'), kit: IMG('kit') };
const CON_ANE = { ...GARAJE, sitio: { ane: { x: 24, pies: 90, alto: 66 } } };
const SOLO = { ...GARAJE, sitio: {} };
const LOCAL = { fondo: IMG('local'), fondoMal: 'img/comic/sala-garaje.webp', kit: IMG('kit'), sitio: { ane: { x: 22, pies: 88, alto: 64 }, leire: { x: 50, pies: 86, alto: 60 }, iker: { x: 78, pies: 88, alto: 65 } } };
const A = (t, pose = 'explica', extra = {}) => ({ p: 'ane', pose, t, ...extra });
const N = (t, extra = {}) => ({ narra: t, ...extra });
const CLICK = { bpm: 60, click: true, banda: false };
const RITMO = { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' };
const esc = (titulo, sub, base, guion) => ({ titulo, sub, ...base, guion: [{ titulo, sub }, ...guion, { fin: '/', boton: 'Al garaje' }] });

// Lo que sale en el menú del garaje, por pestaña. req: escena de la historia que lo desbloquea.
export const TALLER_MENU = {
  tecnica: [
    { id: 'tec-postura', txt: 'Sentarse y coger las baquetas', sub: 'Taburete, fulcro, 7A/5A/2B', req: 'ep1-garaje' },
    { id: 'tec-rebote', txt: 'El rebote', sub: 'Que la baqueta vuelva sola', req: 'ep1-garaje' },
    { id: 'tec-manos', txt: 'Manos alternas', sub: 'Derecha-izquierda, todas iguales', req: 'ep1-garaje' },
    { id: 'tec-pie', txt: 'El pie derecho', sub: 'Bombo con el click, sin cargar la pierna', req: 'ep1-garaje' },
  ],
  practica: [
    { id: 'pr-caja', txt: 'Caja a negras', sub: 'Subiendo el tempo mientras salga limpio', req: 'ep1-garaje' },
    { id: 'pr-backbeat', txt: 'El backbeat', sub: 'Caja en el 2 y el cua, con silencio', req: 'ep1-garaje' },
    { id: 'pr-ritmo', txt: 'El ritmo de rock', sub: 'Charles, bombo y caja, por capas', req: 'ep1-garaje2' },
    { id: 'pr-libre', txt: 'Compás libre', sub: 'Charles y bombo fijos; la izquierda, tuya', req: 'ep1-garaje2' },
  ],
  ensayo: [
    { id: 'en-riff', txt: 'El riff de Iker', sub: 'Caja en el 2 y el cua, a 80', req: 'ep1-local' },
    { id: 'en-leire', txt: 'La lenta de Leire', sub: 'Bombo y caja, a 65', req: 'ep1-local' },
    { id: 'en-ritmo', txt: 'El ritmo con la banda', sub: 'Ocho compases a 60', req: 'ep1-prueba' },
  ],
};

export const TALLER = {
  'tec-postura': esc('Técnica', 'Sentarse y coger las baquetas', CON_ANE, [
    { cam: 'ane', poses: { ane: 'saluda' } },
    { reel: 'postura', p: 'ane', t: 'El taburete: los muslos horizontales o un poco hacia abajo, la rodilla cerca de noventa grados. Si las rodillas te quedan más altas que la cadera, está bajo. Es el error más común.' },
    { reel: 'baquetas', p: 'ane', t: 'Estas son cinco A: el tamaño de toda la vida. El número va al revés de lo que parece: cuanto más bajo, más gorda. La siete A es fina; la dos B, gorda. Si tienes las manos pequeñas, siete A.' },
    { reel: 'agarre', p: 'ane', t: 'Las dos manos cogen igual. Pulgar e índice pinzan la baqueta a un tercio del final: ese punto es el fulcro, el eje del rebote. Los otros tres dedos la rodean sin apretar: están para controlar, no para sujetar.' },
    A('Error número uno: apretar. Si aprietas, la baqueta no rebota, el sonido se apaga y el brazo se cansa en dos minutos. Palmas un poco hacia el suelo, codos sueltos.', 'senala'),
  ]),
  'tec-rebote': esc('Técnica', 'El rebote', CON_ANE, [
    { cam: 'ane' },
    { reel: 'rebote', p: 'ane', t: 'Y el secreto de todo: el rebote. Deja caer la baqueta sobre la caja desde veinte centímetros soltando la muñeca. Tiene que botar sola, como un balón.' },
    { toca: 'sd', pista: 'Deja caer la baqueta en el centro de la caja y que rebote', ok: A('¿Ha vuelto sola arriba? Eso es el golpe básico: sube, baja desde la muñeca, pega en el centro y vuelve sola. No se clava en el parche.', 'rie') },
    { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxx' }, escalera: [60, 70, 80] }, pista: 'Caja en cada pulso, con el click', ok: A('Eso es. Rebote y click. Lo demás es repetirlo.', 'rie'), otraVez: 'Casi. Deja que la baqueta rebote y mira el click. Otra vez.' },
  ]),
  'tec-manos': esc('Técnica', 'Manos alternas', CON_ANE, [
    { cam: 'ane' },
    A('Alternando: derecha, izquierda, derecha, izquierda. Las dos manos tienen que sonar igual. La «mala» suena más floja al principio: normal. Se arregla practicando, no apretando.'),
    { jam: { ...CLICK, bpm: 60, compases: 2, patron: { sd: 'xxxxxxxx' }, sub: 2, escalera: [60, 70, 80, 90] }, pista: 'Corcheas en la caja, D I D I…', ok: A('Bien. ¿Las dos manos igual de fuerte? Si no, baja la fuerte, no subas la débil.', 'senala'), otraVez: 'Casi. Más suave y todas iguales. Otra vez.' },
  ]),
  'tec-pie': esc('Técnica', 'El pie derecho', CON_ANE, [
    { cam: 'ane' },
    A('Para empezar, talón abajo: para sentir el pedal y no cargar la pierna. Dale una vez y deja que la maza vuelva sola; no la aguantes contra el parche.', 'senala'),
    { toca: 'bd', pista: 'Pisa el pedal una vez', ok: A('Eso. Y la maza vuelve sola.', 'rie') },
    { jam: { ...CLICK, compases: 2, patron: { bd: 'xxxx' }, escalera: [60, 70, 80] }, pista: 'Bombo en cada pulso, con el click', ok: A('El tronco quieto: se mueve solo el pie.', 'rie'), otraVez: 'Casi. Pisa justo con el click, ni antes ni después. Otra vez.' },
    { jam: { ...CLICK, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' }, escalera: [60, 70, 80] }, pista: 'Pie, mano, pie, mano', ok: A('Pie y mano. La base de medio rock.', 'rie'), otraVez: 'Casi. Pie en el uno, mano en el dos. Otra vez.' },
  ]),
  'pr-caja': esc('Práctica', 'Caja a negras', SOLO, [
    N('Tú solo. Caja a negras, dos compases, subiendo el tempo mientras salga limpio.'),
    { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxx' }, escalera: [60, 70, 80, 90, 100] }, pista: 'Caja en cada pulso', ok: N('Limpio. Apunta el tempo al que has llegado.'), otraVez: 'Otra vez: escucha el click y pega justo encima.' },
    N('Y el desafío de silencio: tres compases con click y uno sin él.'),
    { jam: { ...CLICK, bpm: 70, compases: 4, patron: { sd: 'xxxx' }, mudo: [2] }, pista: 'El tercer compás, sin click', ok: N('El click volvió donde lo esperabas. Eso es llevar el pulso por dentro.'), otraVez: 'Otra vez. En el compás mudo, sigue contando por dentro.' },
  ]),
  'pr-backbeat': esc('Práctica', 'El backbeat', SOLO, [
    N('Tú solo. El backbeat: caja en el dos y el cua, cuatro compases. Cuenta en voz alta.'),
    { jam: { ...CLICK, compases: 4, patron: { sd: '.x.x' }, escalera: [60, 70, 80, 90] }, pista: 'Caja en 2 y cua', ok: N('Eso es el backbeat. Media radio va así.'), otraVez: 'Otra vez. Un compás de entrada y pega en dos y cua.' },
    { jam: { ...CLICK, bpm: 70, compases: 4, patron: { sd: '.x.x' }, mudo: [2] }, pista: 'El tercer compás, sin click', ok: N('Silencio superado.'), otraVez: 'Otra vez. En el mudo, cuenta por dentro: un, dos, tres, cua.' },
  ]),
  'pr-ritmo': esc('Práctica', 'El ritmo de rock', SOLO, [
    N('Tú solo. Por capas: charles a corcheas, bombo en el uno y el tres, caja en el dos y el cua.'),
    { jam: { ...CLICK, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...' }, sub: 2 }, pista: 'Charles y bombo', ok: N('La mano no se para cuando entra el pie.'), otraVez: 'Otra vez. Charles seguido; el pie entra en el uno y el tres.' },
    { jam: { ...CLICK, compases: 4, patron: RITMO, sub: 2, escalera: [60, 65, 70, 80, 90] }, pista: 'El ritmo entero, subiendo', ok: N('Ese es el ritmo. Apunta el tempo.'), otraVez: 'Otra vez. Despacio y por capas.' },
  ]),
  'pr-libre': esc('Práctica', 'Compás libre', SOLO, [
    N('Charles y bombo fijos. En el cua, la izquierda hace lo que quiera. Sin nota.'),
    { jam: { ...CLICK, compases: 4, patron: { hh: 'xxxxxxxx', bd: 'x...x...' }, sub: 2, libre: true }, pista: 'Charles y bombo; la izquierda, libre', ok: N('Eso es improvisar.') },
  ]),
  'en-riff': esc('Ensayo', 'El riff de Iker', LOCAL, [
    { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
    { musica: 'para', p: 'ane', pose: 'explica', t: 'Un riff de cuatro acordes a ochenta. Ocho compases. Yo cuento, entras en el uno. Si te pierdes, busca mi bajo y vuelve a entrar en el dos.', cam: 'ane', pizarra: { patron: { sd: '.x.x' } } },
    { jam: { bpm: 80, compases: 8, patron: { sd: '.x.x' }, partitura: true }, pista: 'Caja en 2 y cua, con la banda', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: { p: 'leire', pose: 'animo', t: '¡Eso ya suena a banda!' }, otraVez: 'Casi. Deja que la banda arranque, cuenta y entra en el dos. Otra vez.' },
  ]),
  'en-leire': esc('Ensayo', 'La lenta de Leire', LOCAL, [
    { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
    { musica: 'para', p: 'ane', pose: 'explica', t: 'La de Leire: bombo en el uno y el tres, caja en el dos y el cua, a sesenta y cinco. Ocho compases. Escucha cómo entra la voz en el dos.', cam: 'ane', pizarra: { patron: { bd: 'x.x.', sd: '.x.x' } } },
    { jam: { bpm: 65, compases: 8, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true }, pista: 'Bombo 1 y 3, caja 2 y cua, con la banda', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: { p: 'leire', pose: 'animo', t: '¡Y encima canto mejor con batería! Iker, apunta.' }, otraVez: 'Casi. Pie en el uno, mano en el dos; busca el bajo. Otra vez.' },
  ]),
  'en-ritmo': esc('Ensayo', 'El ritmo con la banda', LOCAL, [
    { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'animo' } },
    { musica: 'para', p: 'ane', pose: 'explica', t: 'Ocho compases del ritmo a sesenta, con el click y con nosotros. Un compás de entrada contando.', cam: 'ane', pizarra: { patron: RITMO, sub: 2 } },
    { jam: { bpm: 60, compases: 8, patron: RITMO, sub: 2, partitura: true, escalera: [60, 70, 80] }, pista: 'El ritmo con la banda, 8 compases', reac: { leire: 'animo', iker: 'rie', ane: 'rie' }, ok: { p: 'iker', pose: 'rie', t: 'Vale. Lo admito: no eres una caja de ritmos. Casi mejor.' }, otraVez: 'Casi. Charles y bombo primero, y la caja entra en el dos. Respira y otra vez.' },
  ]),
};
