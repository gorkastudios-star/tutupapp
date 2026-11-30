// HORA 1 DEL CURSO, repartida en escenas (docs/hora-1-reparto.md). Texto sacado de docs/curso-hora-1.md.
// Tipos: «con Ane» (tu garaje, clase), «solo» (tu garaje, tarjetas sin voz), «en grupo» (el local: se toca, no se aprende), «bar».
// Las escenas usan el mismo formato que content/cine.js (p, t, pose, pizarra, jam, elige, toca, narra, fin).

const IMG = n => `img/cine/${n}.webp`;
const GARAJE = { fondo: IMG('garaje'), fondoMal: IMG('local'), kit: IMG('kit') };
const LOCAL = { fondo: IMG('local'), fondoMal: 'img/comic/sala-garaje.webp', kit: IMG('kit') };
const ANE = { ane: { x: 24, pies: 90, alto: 66 } };
const BANDA = { ane: { x: 22, pies: 88, alto: 64 }, leire: { x: 50, pies: 86, alto: 60 }, iker: { x: 78, pies: 88, alto: 65 } };
const A = (t, pose = 'explica', extra = {}) => ({ p: 'ane', pose, t, ...extra });
const CLICK = { bpm: 70, click: true, banda: false };

// Orden de la hora 1 (el botón ¡A TOCAR! del garaje sigue este orden)
export const SECUENCIA = ['bar', 'g1-sentarse', 'g1-solo-pulso', 'g1-compas', 'g1-solo-caja', 'l1-backbeat', 'g1-bombo', 'g1-solo-pie', 'g1-ritmo', 'bar-compases', 'l1-prueba'];
export const TITULOS = {
  'g1-sentarse': 'Sentarse y coger las baquetas', 'g1-solo-pulso': 'Practica: el pulso', 'g1-compas': 'El compás y el pentagrama',
  'g1-solo-caja': 'Practica: la caja', 'l1-backbeat': 'Primer ensayo con la banda', 'g1-bombo': 'El bombo', 'g1-solo-pie': 'Practica: pie y mano',
  'g1-ritmo': 'Tu primer ritmo', 'bar-compases': 'Charla en el bar', 'l1-prueba': 'La prueba de la hora', bar: 'El bar',
};

export const HORA1 = {
  // 1 · Con Ane: Bloque 0 + 1
  'g1-sentarse': {
    titulo: 'Clase 1', sub: 'Sentarse y coger las baquetas', ...GARAJE, sitio: ANE,
    guion: [
      { titulo: 'Clase 1', sub: 'Sentarse y coger las baquetas' },
      { pagina: [
        { narra: 'Sábado, cinco de la tarde. Tu garaje. La bici cuelga de la pared desde 2019.', foco: '20% 40%', zoom: 1.5 },
        { pj: { ane: { pose: 'saluda', x: 60 } }, p: 'ane', t: 'Traigo bajo, cable y una bolsa de baquetas.' },
        { pj: { ane: { pose: 'senala', x: 45, alto: 95 } }, p: 'ane', t: 'Y hoy no hay teoría hasta que toques algo. Palabra.', zoom: 1.2 },
      ] },
      { cam: 'ane', poses: { ane: 'saluda' } },
      A('Siéntate como te sea cómodo y coge las baquetas sin apretar. Lo demás, luego. Escucha esto: bombo, caja, bombo, caja.', 'saluda'),
      { jam: { bpm: 60, click: true, banda: false, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' }, escucha: true }, pista: 'Escucha: bombo, caja, bombo, caja' },
      A('Ahora tú, a oído. Pie en el uno, mano en el dos. Sin pensar.', 'senala'),
      { jam: { bpm: 60, click: true, banda: false, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' } }, pista: 'Pie, mano, pie, mano', ok: A('Eso que acabas de tocar está debajo de la mitad de las canciones de la radio. Ahora vamos a entender por qué funciona y a tocarlo bien.', 'rie'),
        otraVez: 'Tranqui. Pie en el uno, mano en el dos. Otra vez, a oído.' },
      A('Ahora sí, dos cosas antes de seguir: sentarse bien y coger bien las baquetas. Si esto sale mal el primer día, se arrastra años.', 'explica'),
      A('El taburete: los muslos horizontales o un poco hacia abajo, la rodilla cerca de noventa grados. Si las rodillas te quedan más altas que la cadera, está bajo. Es el error más común.', 'senala'),
      A('Espalda recta, hombros sueltos, y una ligera inclinación hacia delante desde la cadera, no desde abajo. Primero el taburete; luego los pedales y la caja se ponen donde caen los pies y las manos, no al revés.'),
      { elige: [
        { t: '¿Y la caja a qué altura?', r: A('Entre las rodillas, un poco más alta que ellas, horizontal o inclinada un pelín hacia ti.') },
        { t: 'Vale, ya estoy.', r: A('Perfecto. Ahora, las baquetas.', 'rie') },
      ], defecto: 1, tiempo: 10 },
      A('Estas son cinco A: el tamaño de toda la vida. El número va al revés de lo que parece: cuanto más bajo, más gorda. La siete A es fina; la dos B, gorda.', 'senala'),
      A('Las dos manos cogen igual. Pulgar e índice pinzan la baqueta a un tercio del final: ese punto es el fulcro, el eje del rebote. Los otros tres dedos la rodean sin apretar: están para controlar, no para sujetar.'),
      A('Error número uno: apretar. Si aprietas, la baqueta no rebota, el sonido se apaga y el brazo se cansa en dos minutos. Palmas un poco hacia el suelo, codos sueltos.', 'senala'),
      { reel: 'rebote', p: 'ane', t: 'Y el secreto de todo: el rebote. Deja caer la baqueta sobre la caja desde veinte centímetros soltando la muñeca. Tiene que botar sola, como un balón.' },
      { toca: 'sd', pista: 'Deja caer la baqueta en el centro de la caja y que rebote', ok: A('¿Ha vuelto sola arriba? Eso es el golpe básico: sube, baja desde la muñeca, pega en el centro y vuelve sola. No se clava en el parche.', 'rie') },
      { reel: 'pulso', p: 'ane', t: 'Ahora el pulso. Toda la música tiene un latido regular: lo que te hace mover el pie con una canción sin pensar. Toca el corazón en cada latido.' },
      { reel: 'tempo', p: 'ane', t: 'La velocidad del pulso es el tempo, y se mide en BPM: pulsos por minuto. A sesenta hay uno cada segundo; a ciento veinte, dos por segundo. Toca el metrónomo para cambiarlo.' },
      A('Y este es el click: un metrónomo. No es un enemigo. Es el compañero que nunca se adelanta ni se atrasa. El batería es el metrónomo de la banda, así que primero tiene que llevarse bien con el de verdad.', 'senala'),
      A('Contar en voz alta funciona: la voz obliga al cuerpo a ir a tiempo. Escucha el click y cuenta conmigo: un, dos, tres, cua.'),
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: { sd: 'xxxx' }, escucha: true, cuenta: true }, pista: 'Escucha el click y cuenta: un, dos, tres, cua' },
      A('Ahora tú: un golpe de caja en cada número, encima del click. Primero cuento un compás y entras en el uno.', 'senala'),
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxx' }, escalera: [60, 65, 70] }, pista: 'Caja en cada pulso, con el click', ok: A('Eso es ir a tempo.', 'rie'),
        otraVez: 'Casi. Escucha un compás entero antes de entrar y pega encima del click. Otra vez.' },
      { reel: 'adelantar', p: 'ane', t: 'Si pegas antes del click, te adelantas: lo típico de los nervios. Si pegas después, te atrasas. Nadie lo clava siempre; lo que cuenta es caer encima casi siempre. Pruébalo aquí.' },
      A('Vale. Practica esto tú un rato con el click y luego vuelvo, que tengo que afinar el bajo.', 'rie'),
      { fin: '/cine/g1-solo-pulso', boton: 'Practicar yo' },
    ],
  },

  // 2 · Solo: Bloque 1 (tarjetas sin voz)
  'g1-solo-pulso': {
    titulo: 'Practica', sub: 'El pulso con el click', ...GARAJE, sitio: {},
    guion: [
      { titulo: 'Practica', sub: 'El pulso con el click' },
      { narra: 'Tú solo. Sin prisa. Tres ejercicios cortos con el click.' },
      { narra: 'Uno: escucha el click a sesenta y marca el pulso con el pie. Cuenta en voz alta: un, dos, tres, cua.' },
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: { sd: 'xxxx' }, escucha: true, cuenta: true }, pista: 'Escucha y cuenta: un, dos, tres, cua' },
      { narra: 'Dos: caja en cada pulso, a sesenta. Golpe suelto, que la baqueta rebote.' },
      { jam: { ...CLICK, bpm: 60, compases: 2, patron: { sd: 'xxxx' }, partitura: true, escalera: [60, 65, 70, 75] }, pista: 'Caja en cada pulso', otraVez: 'Otra vez: escucha el click y pega justo encima.' },
      { narra: 'Tres: el desafío de silencio. Tres compases con click y uno sin él. ¿Vuelve el click donde lo esperabas?' },
      { jam: { ...CLICK, compases: 4, patron: { sd: 'xxxx' }, partitura: true, mudo: [3] }, pista: 'Cuatro compases; el último, sin click', otraVez: 'Otra vez. En el compás mudo, sigue contando por dentro.' },
      { narra: 'Bien. Ane vuelve con el bajo afinado.' },
      { fin: '/cine/g1-compas', boton: 'Seguir' },
    ],
  },

  // 3 · Con Ane: Bloque 2 + 3
  'g1-compas': {
    titulo: 'Clase 2', sub: 'El compás y el pentagrama', ...GARAJE, sitio: ANE,
    guion: [
      { titulo: 'Clase 2', sub: 'El compás y el pentagrama' },
      { cam: 'ane', poses: { ane: 'base' } },
      A('Los pulsos se agrupan en compases. El primero de cada grupo suena más importante: es el uno. Esa sensación de «uno» cada pocos pulsos es la que te dice dónde estás en la canción.'),
      { reel: 'compas', p: 'ane', t: 'Hay compases de dos, de tres, de cuatro, de seis… El vals va en tres. Casi todo el rock, el pop, el hip-hop y la electrónica van en cuatro. Por eso empezamos por el cuatro por cuatro. Pero no es el único: es el más común.' },
      A('Y ojo: al contar decimos «un, dos, tres, cua». Cua, como un pato. «Cuatro» tiene dos sílabas y no cabe en un pulso.', 'senala'),
      A('Los dos cuatros del compás: el de arriba dice cuántos pulsos tiene; el de abajo, qué figura vale un pulso. Por ahora: cuatro por cuatro es cuatro negras por compás.'),
      { reel: 'pentagrama', p: 'ane', t: 'Esto es un pentagrama: cinco líneas y cuatro espacios. En la batería no hay notas agudas ni graves: cada sitio es una pieza. Toca cada nota para oír su pieza.' },
      A('Y usa la clave de percusión, las dos barras, en vez de la de sol.', 'explica', { pizarra: { patron: { sd: 'xxxx' }, etiquetas: true } }),
      A('La caja va en el tercer espacio, con el palo hacia arriba porque es de mano. Cada bolita con palo es una negra: dura un pulso. Cuatro negras llenan un compás de cuatro.', 'senala', { pizarra: true }),
      A('El bombo va abajo, en el primer espacio, con el palo hacia abajo porque se toca con el pie.', 'explica', { pizarra: { patron: { bd: 'xxxx' }, etiquetas: true } }),
      A('Y el charles se escribe con una equis, arriba del todo. Las equis son platos: metal. Las bolitas son tambores: piel.', 'senala', { pizarra: { patron: { hh: 'xxxx' }, etiquetas: true } }),
      A('Esto es un silencio de negra: un pulso sin tocar. El silencio también se cuenta: sigues diciendo el número, pero no pegas. Lee conmigo: caja en el uno y en el tres, silencio en el dos y en el cua.', 'senala', { pizarra: { patron: { sd: 'x.x.' }, etiquetas: true } }),
      { elige: [
        { t: 'Caja en 1 y 3', r: A('Eso es. Las bolitas están en el uno y el tres; en el dos y el cua hay silencio.', 'rie') },
        { t: 'Caja en 2 y 4', r: A('Mira dónde están las bolitas: debajo del uno y del tres. En el dos y el cua, silencio.') },
        { t: 'Caja en todos', r: A('Solo hay dos bolitas: uno y tres. Los otros dos pulsos son silencio.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      { reel: 'bordonero', p: 'ane', t: 'Ahora la caja de verdad. Debajo del parche de abajo lleva un bordonero: unos alambres tensados contra el parche. Cuando pegas arriba, el aire empuja el parche de abajo, los alambres saltan y chocan: ese chasquido seco es el «pa» de la caja.' },
      A('Se toca con las dos manos, y las dos tienen que sonar igual. La «mala» suena más floja al principio: normal, se arregla practicando, no apretando. Alternamos: derecha, izquierda, derecha, izquierda. Es el primer rudimento.', 'senala'),
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxx' }, escucha: true, partitura: true }, pista: 'Escucha: caja a negras, D I D I' },
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxx' }, partitura: true, escalera: [60, 65, 70] }, pista: 'Caja a negras, alternando las manos', ok: A('Bien. ¿Las dos manos igual de fuerte? Si no, baja la fuerte, no subas la débil.'),
        otraVez: 'Casi. Deja que la baqueta rebote y mira el click. Otra vez.' },
      A('Ahora leído: caja en el uno y en el tres. Sigue contando en los silencios.', 'senala', { pizarra: { patron: { sd: 'x.x.' } } }),
      { jam: { ...CLICK, compases: 2, patron: { sd: 'x.x.' }, partitura: true }, pista: 'Caja en 1 y 3; en 2 y cua, silencio', ok: A('¡Eso! Has leído tu primer silencio.', 'rie'), otraVez: 'Casi. Cuenta los cuatro y pega solo en el uno y el tres.' },
      A('Y ahora al revés: caja en el dos y en el cua. Esto es importante: en el rock la caja casi siempre va ahí. Se llama backbeat.', 'senala', { pizarra: { patron: { sd: '.x.x' } } }),
      { jam: { ...CLICK, compases: 2, patron: { sd: '.x.x' }, partitura: true, escalera: [60, 65, 70] }, pista: 'Caja en 2 y cua: el backbeat', ok: A('Eso es el backbeat. Cuando lo oigas en la radio, ya sabes lo que es.', 'animo'), otraVez: 'Casi. Uno (nada), dos (caja), tres (nada), cua (caja). Otra vez.' },
      A('Practica el backbeat tú un rato. Luego vamos al local: la banda quiere oírte.', 'rie'),
      { fin: '/cine/g1-solo-caja', boton: 'Practicar yo' },
    ],
  },

  // 4 · Solo: Bloque 3
  'g1-solo-caja': {
    titulo: 'Practica', sub: 'Leer y tocar la caja', ...GARAJE, sitio: {},
    guion: [
      { titulo: 'Practica', sub: 'Leer y tocar la caja' },
      { narra: 'Lee el pentagrama y toca. Click a setenta. Un compás de entrada.' },
      { narra: 'Uno: caja a negras alternando las manos, las dos igual de fuerte.', pizarra: { patron: { sd: 'xxxx' } } },
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxx' }, partitura: true }, pista: 'Caja a negras, D I D I', otraVez: 'Otra vez, con las dos manos iguales.' },
      { narra: 'Dos: caja en el uno y el tres. Cuenta los silencios.', pizarra: { patron: { sd: 'x.x.' } } },
      { jam: { ...CLICK, compases: 2, patron: { sd: 'x.x.' }, partitura: true }, pista: 'Caja en 1 y 3', otraVez: 'Otra vez: cuenta los cuatro, pega en uno y tres.' },
      { narra: 'Tres: el backbeat, cuatro compases. Caja en el dos y el cua.', pizarra: { patron: { sd: '.x.x' } } },
      { jam: { ...CLICK, compases: 4, patron: { sd: '.x.x' }, partitura: true, escalera: [60, 65, 70, 75, 80] }, pista: 'El backbeat: caja en 2 y cua, 4 compases', otraVez: 'Otra vez. Un compás de entrada y pega en dos y cua.' },
      { narra: 'Listo. Al local: la banda te espera.' },
      { fin: '/', boton: 'Al local' },
    ],
  },

  // 5 · En grupo: el backbeat con la banda + preguntas
  'l1-backbeat': {
    titulo: 'Ensayo 1', sub: 'El backbeat con la banda', ...LOCAL, sitio: BANDA,
    guion: [
      { titulo: 'Ensayo 1', sub: 'El backbeat con la banda' },
      { pagina: [
        { narra: 'Martes, siete y media. El local de la banda. Huele a cable quemado y a pizza de ayer.', fondo: IMG('local'), foco: '50% 60%' },
        { fondo: IMG('local'), pj: { iker: { pose: 'brazos', x: 40 }, leire: { pose: 'rie', x: 75 } }, p: 'iker', t: '¿Este es el batería? Si está sentad{o} como en el dentista.' },
        { fondo: IMG('local'), pj: { leire: { pose: 'animo', x: 50 } }, p: 'leire', t: '¡Iker! Tu primer día no sabías ni enchufar la guitarra.', zoom: 1.3 },
        { fondo: IMG('local'), pj: { iker: { pose: 'susto', x: 50 } }, p: 'iker', t: 'Eso es mentira. Fue el segundo día.', zoom: 1.4, ono: '¡JA!' },
      ] },
      { p: 'ane', pose: 'explica', cam: 'ane', t: 'Hoy no hay clase: hoy se toca. Iker, afina. Leire, el micro. Tú, caja en el dos y el cua.' },
      { p: 'iker', pose: 'brazos', cam: 'iker', t: 'Yo siempre estoy afinado.' },
      { p: 'leire', pose: 'rie', cam: 'leire', t: 'Eso díselo a la cuerda que rompiste el jueves.' },
      { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
      { espera: 1.6, cam: 'iker', zoom: 1.08 },
      { musica: 'para', p: 'iker', pose: 'brazos', t: 'A ver, batería. Ane dice que ya sabes el backbeat. Demuéstralo.' },
      { p: 'leire', pose: 'animo', cam: 'leire', t: '¡Sin presión! Es un riff de cuatro acordes. Tú, caja en el dos y en el cua, y nosotros encima.' },
      { p: 'ane', pose: 'explica', cam: 'ane', t: 'Ocho compases. Yo cuento, entras en el uno. Si te pierdes, busca el bombo de mi bajo y vuelve a entrar en el dos.' },
      { jam: { bpm: 80, compases: 8, patron: { sd: '.x.x' }, partitura: true }, pista: 'Caja en 2 y cua, con la banda, 8 compases', reac: { leire: 'animo', iker: 'rie', ane: 'rie' },
        ok: { p: 'leire', pose: 'animo', t: '¡Eso ya suena a banda!' }, otraVez: 'Casi. Deja que la banda arranque, cuenta y entra en el dos. Otra vez.' },
      { p: 'iker', pose: 'brazos', cam: 'iker', t: 'No está mal. Pero a ver si sabes algo. ¿Qué miden los BPM?' },
      { elige: [
        { t: 'Pulsos por minuto', r: { p: 'iker', pose: 'rie', t: 'Vale, vale. A sesenta, un pulso por segundo. Esta iba a ochenta.' } },
        { t: 'Golpes en toda la canción', r: { p: 'leire', pose: 'rie', t: 'Uy, no. BPM son pulsos por minuto. A sesenta, uno por segundo.' } },
        { t: 'Segundos que dura la canción', r: { p: 'leire', pose: 'rie', t: 'Uy, no. BPM son pulsos por minuto. A sesenta, uno por segundo.' } },
      ], bien: 0, defecto: 0, tiempo: 12 },
      { p: 'leire', pose: 'base', cam: 'leire', t: 'Otra: ¿dónde va la caja en casi todas las canciones de rock?' },
      { elige: [
        { t: 'En el 2 y el cua', r: { p: 'leire', pose: 'animo', t: '¡Eso! El backbeat. Lo acabas de tocar.' } },
        { t: 'En el 1 y el 3', r: { p: 'ane', pose: 'explica', t: 'En el uno y el tres suele ir el bombo. La caja, en el dos y el cua: el backbeat.' } },
        { t: 'En todos los pulsos', r: { p: 'ane', pose: 'explica', t: 'Eso era el ejercicio de hoy. En las canciones, la caja va en el dos y el cua.' } },
      ], bien: 0, defecto: 0, tiempo: 12 },
      { p: 'iker', pose: 'susto', cam: 'iker', t: 'Y la última: ¿por qué contáis «cua» y no «cuatro»? Que lo dice Ane todo el rato y me pone nervioso.' },
      { elige: [
        { t: 'Porque «cuatro» tiene dos sílabas y no cabe en un pulso', r: { p: 'ane', pose: 'rie', t: 'Exacto. Una sílaba por pulso. Cua, como un pato.' } },
        { t: 'Porque es más bonito', r: { p: 'ane', pose: 'explica', t: 'No: porque «cuatro» tiene dos sílabas y no cabe en un pulso. Una sílaba por pulso.' } },
        { t: 'Porque lo dicen los patos', r: { p: 'leire', pose: 'rie', t: 'Casi: porque «cuatro» tiene dos sílabas y no cabe en un pulso. Lo del pato es para acordarse.' } },
      ], bien: 0, defecto: 0, tiempo: 12 },
      { p: 'ane', pose: 'explica', cam: 'ane', t: 'Mañana en tu garaje: el bombo. Con el pie derecho.' },
      { p: 'iker', pose: 'rie', cam: 'iker', t: 'Y no te adelantes. Que hoy has entrado dos veces antes que yo.' },
      { musica: 'suave', cam: 'todos', fin: '/', boton: 'Volver al garaje' },
    ],
  },

  // 6 · Con Ane: Bloque 4
  'g1-bombo': {
    titulo: 'Clase 3', sub: 'El bombo', ...GARAJE, sitio: ANE,
    guion: [
      { titulo: 'Clase 3', sub: 'El bombo' },
      { cam: 'ane', poses: { ane: 'saluda' } },
      A('Hoy, el pie derecho. El bombo es el tambor grande del suelo y se toca con un pedal: una maza que golpea el parche.', 'saluda'),
      { reel: 'grave', p: 'ane', t: '¿Por qué suena tan grave? Porque es el tambor más grande. Cuanto mayor es el parche, más despacio vibra, y una vibración lenta es un sonido grave. Toca los dos y compara.' },
      A('El pedal se puede tocar de dos formas. Talón abajo: todo el pie apoyado y el movimiento sale del tobillo. Más control, menos volumen. Talón arriba: el talón levantado y pega toda la pierna. Más potencia; es la del rock.', 'senala'),
      A('Para empezar, talón abajo: para sentir el pedal y no cargar la pierna. En unas semanas pruebas talón arriba. Dale una vez y deja que la maza vuelva sola; no la aguantes contra el parche.'),
      { toca: 'bd', pista: 'El bombo: pisa con todo el pie y deja que la maza vuelva', ok: A('¡Pum! Ese es el sonido más grave de la batería. Marca los pulsos fuertes.', 'rie') },
      A('Escucha: bombo en cada pulso, con el click.', 'senala', { pizarra: { patron: { bd: 'xxxx' }, etiquetas: true } }),
      { jam: { ...CLICK, compases: 2, patron: { bd: 'xxxx' }, escucha: true, partitura: true }, pista: 'Escucha: bombo en cada pulso' },
      A('Tu turno. Bombo en cada número. El tronco quieto: se mueve solo el pie. Y ojo: el pedal tiene un pequeño viaje, así que empieza a pisar un pelín antes de lo que parece.'),
      { jam: { ...CLICK, compases: 2, patron: { bd: 'xxxx' }, partitura: true, escalera: [60, 65, 70] }, pista: 'Bombo en cada pulso, con el click', ok: A('¡Ese pie ya es de batería!', 'rie'), otraVez: 'Casi. Pisa justo con el click, ni antes ni después. Otra vez.' },
      A('Ahora leído: bombo en el uno y en el tres. Mira la pizarra: bolitas abajo, con el palo hacia abajo.', 'senala', { pizarra: { patron: { bd: 'x.x.' }, etiquetas: true } }),
      { jam: { ...CLICK, compases: 2, patron: { bd: 'x.x.' }, partitura: true }, pista: 'Bombo en 1 y 3', ok: A('Bien. Y ahora lo bueno.'), otraVez: 'Casi. Uno (pie), dos (nada), tres (pie), cua (nada).' },
      A('Bombo en el uno y el tres, caja en el dos y el cua. Primero escúchalo: bombo, caja, bombo, caja. Yo pongo el bajo.', 'explica', { pizarra: { patron: { bd: 'x.x.', sd: '.x.x' }, etiquetas: true } }),
      { jam: { bpm: 70, click: true, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' }, escucha: true, partitura: true }, pista: 'Escucha: bombo 1 y 3, caja 2 y cua' },
      A('Tu turno. Piensa «pie, mano, pie, mano». Despacio, que es lo que cuenta.', 'senala'),
      { jam: { bpm: 60, click: true, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, escalera: [60, 65, 70] }, pista: 'Bombo en 1 y 3, caja en 2 y cua', ok: A('¡Eso es la base del rock! Con eso ya se puede cantar encima.', 'animo'),
        otraVez: 'Casi. Pie, mano, pie, mano. Otra vez, sin prisa.' },
      A('Practica el pie y la mano un rato tú. Luego seguimos.', 'rie'),
      { fin: '/cine/g1-solo-pie', boton: 'Practicar yo' },
    ],
  },

  // 7 · Solo: Bloque 4
  'g1-solo-pie': {
    titulo: 'Practica', sub: 'Pie y mano', ...GARAJE, sitio: {},
    guion: [
      { titulo: 'Practica', sub: 'Pie y mano' },
      { narra: 'Bombo en el uno y el tres, caja en el dos y el cua. Click a setenta. Primero dos compases, luego cuatro.', pizarra: { patron: { bd: 'x.x.', sd: '.x.x' }, etiquetas: true } },
      { jam: { bpm: 70, click: true, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true }, pista: 'Pie, mano, pie, mano', otraVez: 'Otra vez: pie en el uno, mano en el dos.' },
      { jam: { bpm: 60, click: true, compases: 4, patron: { bd: 'x.x.', sd: '.x.x' }, partitura: true, escalera: [60, 65, 70, 75] }, pista: 'Lo mismo, 4 compases', otraVez: 'Otra vez, tranquilo. Si te pierdes, vuelve a entrar en el uno con el pie.' },
      { narra: 'Bien. Ane tiene algo nuevo: el charles.' },
      { fin: '/cine/g1-ritmo', boton: 'Seguir' },
    ],
  },

  // 8 · Con Ane: Bloque 5
  'g1-ritmo': {
    titulo: 'Clase 4', sub: 'Corcheas y charles: tu primer ritmo', ...GARAJE, sitio: ANE,
    guion: [
      { titulo: 'Clase 4', sub: 'Tu primer ritmo' },
      { cam: 'ane', poses: { ane: 'base' } },
      { reel: 'figuras', p: 'ane', t: 'Si partes cada pulso por la mitad tienes corcheas: dos por pulso. Se cuentan «un-y, dos-y, tres-y, cua-y». El número cae con el click; la «y», justo en medio. Toca para partirlo.' },
      A('En el pentagrama van con el palo unido por una barra cuando van de dos en dos. Truco para sentirlo: andar es a negras; «yo-no-co-rro» es a corcheas.', 'senala', { pizarra: true }),
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxxxxxx' }, sub: 2, escucha: true, partitura: true }, pista: 'Escucha: corcheas en la caja, «un y dos y…»' },
      A('Tu turno. El número con la derecha, la «y» con la izquierda. Todas iguales, como un reloj. Si se apelotonan, más despacio: la velocidad llega sola.'),
      { jam: { ...CLICK, compases: 2, patron: { sd: 'xxxxxxxx' }, sub: 2, partitura: true }, pista: 'Corcheas en la caja: un y dos y tres y cua y', ok: A('¡Corcheas limpias! Ya tienes dos velocidades.', 'animo'), otraVez: 'Casi. Más suave y todas iguales. Otra vez.' },
      A('Ahora el charles: dos platos pequeños, uno sobre otro, a tu izquierda. Con el pie izquierdo los cierras pisando o los abres soltando. Hoy, cerrado: pie pisado. Y se toca con la mano derecha, cruzando por encima de la caja.', 'senala'),
      { reel: 'charles', p: 'ane', t: 'Son platos: vibra el metal entero, no una piel. Por eso suena a «chic» cerrado y a «tsss» abierto. El charles lleva el ritmo: es lo que suena todo el rato en casi todas las canciones. Toca para abrirlo y cerrarlo.' },
      { toca: 'hh', pista: 'El charles: pie izquierdo pisado, pega con la derecha', ok: A('Chic. Ese es el sonido que lleva el ritmo en casi todas las canciones.', 'rie') },
      { jam: { ...CLICK, compases: 2, patron: { hh: 'xxxxxxxx' }, sub: 2, partitura: true }, pista: 'Charles a corcheas, solo mano derecha', ok: A('Bien. Esa mano no se para en toda la canción.'), otraVez: 'Casi. Mano derecha sola, pie izquierdo pisado, corcheas iguales.' },
      A('Y ahora montamos el ritmo por capas. Capa uno: el charles a corcheas. Capa dos: el bombo en el uno y el tres. Capa tres: la caja en el dos y el cua. Escúchalo entero.', 'senala', { pizarra: { patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, etiquetas: true } }),
      { jam: { bpm: 60, click: true, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, escucha: true, partitura: true }, pista: 'Escucha: el ritmo de rock básico' },
      A('Charles y bombo primero. La mano derecha no se para cuando entra el pie.'),
      { jam: { bpm: 60, click: true, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...' }, sub: 2, partitura: true }, pista: 'Charles a corcheas + bombo en 1 y 3', ok: A('Eso es. Ahora la izquierda entra en el dos y el cua, solo en la caja.'), otraVez: 'Casi. Más despacio: la derecha sigue, el pie entra en el uno y el tres.' },
      { jam: { bpm: 60, click: true, compases: 2, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, partitura: true, escalera: [60, 65, 70] }, pista: 'El ritmo de rock básico, a 60', ok: A('¿Sabes qué acabas de tocar? La base de la mitad de las canciones de la radio.', 'animo'),
        otraVez: 'Casi. Capa a capa: charles, luego el pie, luego la caja. Otra vez.' },
      { elige: [
        { t: '¿En serio?', r: A('En serio. Charles a corcheas, bombo en el uno y el tres, caja en el dos y el cua. Lo demás son adornos.') },
        { t: '¡Otra vez!', r: A('Esa es la actitud. Pero primero, un respiro en el bar.', 'rie') },
      ], defecto: 0 },
      A('Deberes: cinco minutos al día. Rebotes sueltos, el backbeat con click y este ritmo a sesenta. Mejor cinco minutos diarios que una hora el domingo.', 'senala'),
      { fin: '/cine/bar-compases', boton: 'Al bar' },
    ],
  },

  // 9 · Bar: charla de música con preguntas
  'bar-compases': {
    titulo: 'El bar', sub: 'Charla de música', fondo: IMG('bar'), fondoMal: IMG('local'), kit: null, sitio: { ane: { x: 50, pies: 92, alto: 70 } },
    guion: [
      { titulo: 'El bar', sub: 'Charla de música' },
      { pagina: [
        { narra: 'Un descanso. El mismo bar, la misma mesa. Suena algo en los altavoces.', foco: '50% 70%' },
        { pj: { ane: { pose: 'rie', x: 55 } }, p: 'ane', t: 'Escucha lo que suena. Cuenta el pulso.' },
      ] },
      { cam: 'ane', poses: { ane: 'base' } },
      A('Un descanso. Escucha lo que suena en el bar: cuenta el pulso. ¿Va en cuatro o en tres?', 'rie'),
      { elige: [
        { t: 'En cuatro', r: A('En cuatro, sí: un, dos, tres, cua. Casi todo lo que ponen en un bar va en cuatro.') },
        { t: 'En tres', r: A('Cuenta otra vez: un, dos, tres, cua, un, dos, tres, cua. Es cuatro. En tres sería un vals: un-dos-tres, un-dos-tres.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      A('Pregunta de bar: ¿el cuatro por cuatro es el único compás que existe?'),
      { elige: [
        { t: 'No, hay de 3, de 6… pero el 4 es el más común', r: A('Exacto. El vals va en tres. Muchas baladas van en seis por ocho. Pero el rock y el pop, en cuatro.', 'rie') },
        { t: 'Sí, todos son de cuatro', r: A('No. El vals va en tres: un-dos-tres. Y hay de seis, de dos… El cuatro es el más común, nada más.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      A('Otra: en una banda, el bajo y la batería somos «la base». ¿Sabes por qué el bombo y mi bajo suelen ir juntos?', 'senala'),
      { elige: [
        { t: 'Porque los dos marcan los pulsos fuertes y son graves', r: A('Eso. Grave con grave y en los mismos pulsos: así la canción se sostiene sola.', 'rie') },
        { t: 'Porque suenan igual', r: A('No suenan igual, pero los dos son graves y marcan los pulsos fuertes. Por eso van juntos.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      A('Última de hoy, y luego al local a por la prueba. ¿Cuánto dura una corchea?'),
      { elige: [
        { t: 'Medio pulso', r: A('Medio pulso: dos corcheas hacen una negra. Vamos, que la banda espera.', 'animo') },
        { t: 'Un pulso', r: A('Un pulso es la negra. La corchea dura la mitad: dos corcheas, una negra.') },
        { t: 'Dos pulsos', r: A('Al revés: la corchea es medio pulso. Dos corcheas, una negra.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      { fin: '/cine/l1-prueba', boton: 'Al local' },
    ],
  },

  // 10 · En grupo: la prueba de la hora (puntúa) + preguntas
  'l1-prueba': {
    titulo: 'Ensayo 2', sub: 'La prueba de la hora', ...LOCAL, sitio: BANDA, leccion: 'garaje-1', mision: ['garaje', 0],
    guion: [
      { titulo: 'Ensayo 2', sub: 'La prueba de la hora' },
      { cam: 'todos', poses: { ane: 'base', iker: 'base', leire: 'base' } },
      { pagina: [
        { narra: 'Jueves. El local. Hay una pizza entera encima del ampli de Iker.', fondo: IMG('local'), foco: '70% 50%', zoom: 1.4 },
        { fondo: IMG('local'), pj: { leire: { pose: 'animo', x: 35 }, iker: { pose: 'toca', x: 72 } }, p: 'leire', t: '¡Ya está aquí! Ane dice que tienes un ritmo entero.' },
        { fondo: IMG('local'), pj: { iker: { pose: 'brazos', x: 50 } }, p: 'iker', t: 'Un ritmo entero. Yo con tu edad ya tenía tres canciones.', zoom: 1.3 },
        { fondo: IMG('local'), pj: { ane: { pose: 'rie', x: 50 } }, p: 'ane', t: 'Las tres eran la misma, Iker.', zoom: 1.3, ono: '¡ZAS!' },
      ] },
      { p: 'iker', pose: 'brazos', cam: 'iker', t: 'Ocho compases. Si aguantas, tocas con nosotros en las fiestas. Si no… también, porque no hay otro batería.' },
      { p: 'leire', pose: 'rie', cam: 'leire', t: 'Qué motivador, Iker.' },
      { p: 'ane', pose: 'explica', cam: 'ane', pizarra: { patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, etiquetas: true }, t: 'La prueba: ocho compases del ritmo a sesenta, con el click y con nosotros. Un compás de entrada contando. Si no sale, repetimos solo charles y bombo y luego metemos la caja.' },
      { jam: { bpm: 60, click: true, compases: 8, patron: { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' }, sub: 2, examen: true, partitura: true }, pista: 'La prueba: el ritmo básico, 8 compases', reac: { iker: 'rie', ane: 'rie', leire: 'animo' },
        ok: { p: 'leire', pose: 'animo', t: '¡Toma ya! Primera hora superada.' }, otraVez: 'Casi. Charles y bombo primero, y la caja entra en el dos. Respira y otra vez.' },
      { p: 'iker', pose: 'susto', cam: 'iker', t: 'Vale, vale. Pero una pregunta, que te veo muy crecid{o}: ¿por qué el bombo es el tambor más grave?' },
      { elige: [
        { t: 'Porque es el más grande: el parche vibra más despacio', r: { p: 'ane', pose: 'rie', t: 'Eso. Cuanto más grande, más grave. Iker, apunta.' } },
        { t: 'Porque se toca con el pie', r: { p: 'ane', pose: 'explica', t: 'No: porque es el más grande. El parche vibra más despacio y eso suena grave.' } },
        { t: 'Porque está en el suelo', r: { p: 'leire', pose: 'rie', t: 'Ja. Porque es el más grande: el parche vibra más despacio.' } },
      ], bien: 0, defecto: 0, tiempo: 12 },
      { p: 'leire', pose: 'base', cam: 'leire', t: '¿Y cómo se cuentan las corcheas?' },
      { elige: [
        { t: 'Un-y, dos-y, tres-y, cua-y', r: { p: 'leire', pose: 'animo', t: '¡Esa! La «y» cae en medio del pulso.' } },
        { t: 'Un, dos, tres, cua', r: { p: 'ane', pose: 'explica', t: 'Eso son las negras. Las corcheas llevan la «y» en medio: un-y, dos-y, tres-y, cua-y.' } },
        { t: 'Un, dos, un, dos', r: { p: 'ane', pose: 'explica', t: 'No: un-y, dos-y, tres-y, cua-y. La «y» cae en medio del pulso.' } },
      ], bien: 0, defecto: 0, tiempo: 12 },
      { p: 'iker', pose: 'brazos', cam: 'iker', t: 'Y el ritmo de rock básico es…' },
      { elige: [
        { t: 'Charles a corcheas, bombo en 1 y 3, caja en 2 y cua', r: { p: 'iker', pose: 'rie', t: 'Correcto. Está debajo de la mitad de las canciones de la radio. Incluidas las mías.' } },
        { t: 'Todo a la vez en cada pulso', r: { p: 'ane', pose: 'explica', t: 'No: charles a corcheas, bombo en el uno y el tres, caja en el dos y el cua.' } },
        { t: 'Solo caja', r: { p: 'ane', pose: 'explica', t: 'No: charles a corcheas, bombo en el uno y el tres, caja en el dos y el cua.' } },
      ], bien: 0, defecto: 0, tiempo: 12 },
      { p: 'ane', pose: 'explica', cam: 'ane', t: 'Hoy: el pulso, el compás, el pentagrama, la caja, el bombo, las corcheas, el charles y tu primer ritmo. La semana que viene, más.' },
      { pagina: [
        { fondo: IMG('local'), pj: { iker: { pose: 'rie', x: 50 } }, p: 'iker', t: 'Vale, vale. Igual sí que sirves.', zoom: 1.2 },
        { fondo: IMG('local'), pj: { leire: { pose: 'animo', x: 35 }, ane: { pose: 'rie', x: 70 } }, p: 'leire', t: 'Eso en idioma Iker es «te quiero».' },
        { fondo: IMG('local'), narra: 'En la pared, el cartel de las fiestas del barrio. Faltan treinta días. Y la pizza del ampli ha desaparecido.', foco: '50% 30%', zoom: 1.5 },
        { fondo: IMG('local'), narra: 'Continuará…', foco: '50% 50%', zoom: 2 },
      ] },
      { musica: 'suave', cam: 'todos', fin: '/', boton: 'Volver al garaje' },
    ],
  },
};
