// CLASES JUGABLES — cada canción del garaje es una mini clase: te explican una idea, la escuchas, la tocas
// en la batería de la pantalla y al final hay una prueba que da las estrellas.
// Pasos:
//   explica  { quien, t, dibujo?, pieza? }           una idea, con un dibujo que la enseña
//   pieza    { quien, t, voz, dato, sinAyuda? }      toca la pieza que se nombra (aprende su nombre y su sonido)
//   pregunta { quien, t, ops, ok, exp, oir? }        pregunta de 3 opciones; con oir suena una pieza
//   escucha  { quien, t, patron, bpm, compases }     la app lo toca y la batería se ilumina
//   toca     { quien, t, patron, bpm, compases, examen? }  tu turno; con examen, es la prueba que puntúa
//   logro    { aprendido: [...] }                    resumen de lo aprendido
//   zas      { zas: '¡CLIC!', t }                    viñeta de acción con golpe de batería (lo que pasa en la historia)
//   tarjetas { quien, t, cartas: [{ titulo, x, baqueta?, figura? }] }   fichas que hay que abrir todas
//   fulcro   { quien, t, dato }                      toca en la baqueta el punto donde se coge
// Extras: quien: 'npc' + n: 'Mikel' para secundarios. explica/pregunta con dibujo: 'partitura' + masks.
//   pregunta con ritmo: { patron } suena ese ritmo; ops pueden ser máscaras ([8, 10, 8, 0]) y se dibujan en pentagrama.
//   toca/escucha con partitura: true (se lee en el pentagrama) y ciego: true (la pista no enseña los puntos).
// patron: una línea por pieza, cada carácter es una corchea (8 por compás) o una negra si sub = 1. 'x' = golpe.
// Máscaras de pentagrama, una por pulso: 8 = negra, 10 = dos corcheas, 0 = silencio de negra.

export const CLASES = {
  'garaje-1': {
    titulo: 'Cuenta hasta cuatro', sala: 'garaje', kit: ['sd'],
    pasos: [
      { tipo: 'zas', zas: '¡CLONC!', t: 'Tupa le da una patada al bombo para despertarlo. Sale una nube de polvo y una corteza de pizza de 2019.' },
      { tipo: 'explica', quien: 'tupa', dibujo: 'pulso', t: 'Silencio S.A. vende música sin músicos. ¿Sabes lo que no puede vender? Esto. Toda la música tiene un latido, como tu corazón. Se llama PULSO, y todo lo demás se apoya en él.' },
      { tipo: 'explica', quien: 'ane', dibujo: 'compas', t: 'Los músicos cuentan el pulso de 4 en 4: 1, 2, 3, 4. Cada grupo de cuatro es un COMPÁS.' },
      { tipo: 'escucha', quien: 'ane', patron: { sd: 'xxxx' }, sub: 1, bpm: 70, compases: 2, soloClick: true, t: 'Escucha el click y cuenta conmigo en voz alta: 1, 2, 3, 4. El 1 suena más fuerte: así sabes dónde empieza cada compás.' },
      { tipo: 'pieza', quien: 'tupa', voz: 'sd', t: 'Vas a tocar con la CAJA, el tambor del centro. Tócala una vez.', dato: '¡PA! Así suena la caja: seca, por los alambres que lleva debajo.' },
      { tipo: 'explica', quien: 'tupa', dibujo: 'agarre', t: 'Antes de tocar, coge bien las baquetas. Cada una se sujeta entre el PULGAR y el ÍNDICE, a un tercio del final. Ese punto se llama FULCRO.' },
      { tipo: 'fulcro', quien: 'tupa', t: 'A ver: toca en la baqueta el punto por donde la cogerías.', dato: '¡Ahí! En el fulcro la baqueta rebota sola y te cansas mucho menos.' },
      { tipo: 'explica', quien: 'ane', dibujo: 'rebote', t: 'Los otros tres dedos la rodean sin apretar. Muñeca suelta: golpea y deja que rebote, como cuando botas un balón.' },
      { tipo: 'toca', quien: 'ane', patron: { sd: 'xxxx' }, sub: 1, bpm: 70, compases: 2, t: 'Tu turno: un golpe en cada número, a la vez que el click. Primero suena un compás para que cuentes y entres en el 1.' },
      { tipo: 'explica', quien: 'tupa', dibujo: 'ventana', t: 'Si tocas antes que el click, TE ADELANTAS (pasa mucho con los nervios). Si tocas después, TE ATRASAS. El truco: escucha y toca justo encima del click.' },
      { tipo: 'pregunta', quien: 'leire', t: 'A ver si me entero yo también… ¿qué es un compás de 4?', ops: ['Un grupo de 4 pulsos', 'Cuatro canciones seguidas', 'Tocar cuatro veces más rápido'], ok: 0, exp: 'Eso es: 4 pulsos que se cuentan 1, 2, 3, 4 y vuelta a empezar.' },
      { tipo: 'pregunta', quien: 'iker', t: 'En la multa que nos puso KLIK pone «ruido a 70 BPM». ¿Eso qué es?', ops: ['70 pulsos en un minuto', '70 golpes en toda la canción', 'Que dura 70 segundos'], ok: 0, exp: 'BPM son pulsos por minuto. 60 sería uno por segundo; 70, algo más rápido.' },
      { tipo: 'toca', examen: true, quien: 'ane', patron: { sd: 'xxxx' }, sub: 1, bpm: 70, compases: 4, t: 'Prueba final: 4 compases conmigo, sin prisa. Que no se te escape el pulso, que KLIK nos está escuchando.' },
      { tipo: 'logro', aprendido: ['Qué es el pulso', 'Contar 1, 2, 3, 4: un compás', 'Qué significan los BPM', 'Tocar negras a tempo'] },
    ],
  },

  'garaje-2': {
    titulo: 'Conoce a la bestia', sala: 'garaje', kit: ['cr', 'tom', 'hh', 'sd', 'bd'],
    pasos: [
      { tipo: 'explica', quien: 'leire', t: 'Oye, ¿y cada tambor cómo se llama? Yo solo sé que hace «pum». Y que a Platino, el de Los Perfectos, le ponen uno de cartón para la foto.' },
      { tipo: 'explica', quien: 'tupa', dibujo: 'kit', t: 'Una batería tiene tambores y platos. Vamos a conocer las 5 piezas que usarás en casi todas las canciones. Toca cada una cuando la nombre.' },
      { tipo: 'pieza', quien: 'tupa', voz: 'bd', t: 'El BOMBO: el tambor grande del suelo. Se toca con el PIE DERECHO, con un pedal.', dato: '¡PUM! Es el sonido más grave. Marca los pulsos fuertes de la canción.' },
      { tipo: 'pieza', quien: 'tupa', voz: 'sd', t: 'La CAJA: va entre tus rodillas y se toca con las baquetas.', dato: '¡PA! Debajo lleva unos alambres (el bordonero) y por eso suena seca.' },
      { tipo: 'pieza', quien: 'tupa', voz: 'hh', t: 'El CHARLES (o hi-hat): dos platos que se abren y se cierran con el PIE IZQUIERDO.', dato: 'ts, ts, ts… Cerrado suena corto. Lleva el ritmo en muchísimas canciones.' },
      { tipo: 'pieza', quien: 'tupa', voz: 'tom', t: 'Los TOMS: tambores que suenan a… tambor. Sirven para los redobles.', dato: '¡TUM! Hay varios: cuanto más grande, más grave.' },
      { tipo: 'pieza', quien: 'tupa', voz: 'cr', t: 'Y el CRASH: el plato para el golpe fuerte, al empezar o al terminar una parte.', dato: '¡CHASS! Suena largo y explosivo. Úsalo poco y luce más.' },
      { tipo: 'pregunta', quien: 'iker', oir: 'bd', t: 'Escucha… ¿qué ha sonado?', ops: ['El bombo', 'La caja', 'El charles'], ok: 0, exp: 'Grave y profundo: el bombo.' },
      { tipo: 'pregunta', quien: 'iker', oir: 'hh', t: '¿Y esto?', ops: ['El crash', 'El charles', 'El tom'], ok: 1, exp: 'Corto y metálico: el charles cerrado.' },
      { tipo: 'pregunta', quien: 'iker', oir: 'sd', t: 'La última…', ops: ['El tom', 'El bombo', 'La caja'], ok: 2, exp: 'Seco, con ese chasquido de los alambres: la caja.' },
      { tipo: 'pieza', quien: 'leire', voz: 'hh', sinAyuda: true, t: 'Sin ayuda: ¿dónde está el CHARLES?', dato: '¡Esa! Los platos dorados con pie.', pista: 'Busca el plato que se abre con el pie izquierdo.' },
      { tipo: 'pieza', quien: 'leire', voz: 'bd', sinAyuda: true, t: '¿Y el BOMBO?', dato: '¡Bien! El grande, el del pie derecho.', pista: 'El tambor más grande, el del suelo.' },
      { tipo: 'pregunta', quien: 'ane', t: 'Si eres diestro, ¿con qué tocas el bombo?', ops: ['Con el pie derecho', 'Con la mano izquierda', 'Con el pie izquierdo'], ok: 0, exp: 'El pie derecho va al bombo y el izquierdo al charles.' },
      { tipo: 'tarjetas', quien: 'tupa', t: 'Las baquetas también tienen tipos. El número es el grosor y va al revés: cuanto más bajo, ¡más gorda! Toca cada una.', cartas: [
        { titulo: '7A', baqueta: 0.7, x: 'Fina y ligera. Para jazz y para tocar flojito.' },
        { titulo: '5A', baqueta: 1, x: 'La más usada del mundo: la típica para empezar.' },
        { titulo: '5B', baqueta: 1.2, x: 'Algo más gruesa. Más volumen, muy de rock.' },
        { titulo: '2B', baqueta: 1.45, x: 'Gorda y pesada. Para mucha caña o para coger fuerza en casa.' },
        { titulo: 'Escobillas', baqueta: 'escobilla', x: 'Varillas finas en abanico: suenan «shhh». Para baladas y jazz.' },
      ] },
      { tipo: 'pregunta', quien: 'iker', t: 'Pregunta trampa: ¿cuál es la más GRUESA?', ops: ['La 7A', 'La 2B', 'La 5A'], ok: 1, exp: 'La 2B. El número va al revés: más bajo, más gorda.' },
      { tipo: 'pregunta', quien: 'leire', t: 'Mañana me compro mis primeras baquetas. ¿Cuáles cojo?', ops: ['Unas 5A, las más usadas', 'Unas 2B, cuanto más gordas mejor', 'Escobillas'], ok: 0, exp: 'Las 5A: ni finas ni gordas. Y de madera de nogal (hickory), que aguanta mucho.' },
      { tipo: 'explica', quien: 'tupa', dibujo: 'tutupa', t: 'Un secreto: TU-TU-PA es bombo, bombo, caja. ¡Así suena el nombre de esta app! Y así sonaba mi banda en el 98, antes de que llegara el silencio. Escúchalo.' },
      { tipo: 'escucha', quien: 'tupa', patron: { bd: 'xx..', sd: '..x.' }, sub: 1, bpm: 80, compases: 2, t: 'TU (1), TU (2), PA (3) y silencio (4). Mira cómo se iluminan las piezas.' },
      { tipo: 'toca', quien: 'tupa', patron: { bd: 'xx..', sd: '..x.' }, sub: 1, bpm: 80, compases: 2, kit: ['sd', 'bd'], t: 'Ahora tú: TU, TU, PA… y silencio. Bombo abajo, caja arriba. Fuerte, que lo oigan en Silencio S.A.' },
      { tipo: 'logro', aprendido: ['Las 5 piezas básicas de la batería', 'Cómo suena cada una', 'Qué se toca con cada pie', 'El ritmo TU-TU-PA'] },
    ],
  },

  'garaje-3': {
    titulo: 'Primer groove', sala: 'garaje', kit: ['hh', 'sd', 'bd'],
    pasos: [
      { tipo: 'explica', quien: 'iker', t: '¡Ahora sí! El ritmo del rock. Está en miles de canciones, de AC/DC a Estopa. Y es justo lo que Silencio S.A. quiere prohibir.' },
      { tipo: 'tarjetas', quien: 'tupa', t: 'Para tocar un groove con las dos manos y los pies, primero hay que sentarse bien. Repasa estos 4 trucos.', cartas: [
        { titulo: 'El sillín', x: 'A una altura en la que los muslos queden rectos o un poco hacia abajo. Así los pies tienen fuerza.' },
        { titulo: 'Espalda', x: 'Recta y con los hombros sueltos. Todo a mano, sin estirarte ni girarte de más.' },
        { titulo: 'Los pies', x: 'Diestros: pie derecho en el bombo y pie izquierdo en el pedal del charles. Zurdos, al revés.' },
        { titulo: 'Los oídos', x: 'Una batería pasa de 100 decibelios. Usa tapones para músicos: bajan el volumen sin estropear el sonido.' },
      ] },
      { tipo: 'explica', quien: 'tupa', dibujo: 'capas', t: 'Un GROOVE es un ritmo que se repite y hace bailar. Lo vamos a montar por capas, pieza a pieza, como un bocadillo.' },
      { tipo: 'explica', quien: 'tupa', pieza: 'hh', t: 'Capa 1, el CHARLES: 8 golpes por compás. Se cuenta «1 y 2 y 3 y 4 y». Son CORCHEAS: dos por cada pulso.' },
      { tipo: 'escucha', quien: 'tupa', patron: { hh: 'xxxxxxxx' }, bpm: 60, compases: 1, t: 'Escucha y cuenta: 1 y 2 y 3 y 4 y.' },
      { tipo: 'toca', quien: 'tupa', patron: { hh: 'xxxxxxxx' }, bpm: 60, compases: 2, t: 'Tu turno con el charles. Constante, como un reloj.' },
      { tipo: 'explica', quien: 'ane', pieza: 'bd', t: 'Capa 2, el BOMBO: en el 1 y en el 3, los pulsos fuertes. Yo con el bajo voy justo ahí contigo.' },
      { tipo: 'escucha', quien: 'ane', patron: { hh: 'xxxxxxxx', bd: 'x...x...' }, bpm: 60, compases: 1, t: 'Charles y bombo juntos. Fíjate: en el 1 y en el 3 suenan los dos a la vez.' },
      { tipo: 'toca', quien: 'ane', patron: { hh: 'xxxxxxxx', bd: 'x...x...' }, bpm: 60, compases: 2, t: 'Con dos dedos: uno en el charles y otro en el bombo.' },
      { tipo: 'explica', quien: 'leire', pieza: 'sd', t: 'Capa 3, la CAJA: en el 2 y en el 4. Es donde la gente da palmas. Se llama BACKBEAT.' },
      { tipo: 'escucha', quien: 'leire', patron: { hh: 'xxxxxxxx', sd: '..x...x.', bd: 'x...x...' }, bpm: 60, compases: 2, t: 'El groove entero. ¿A que ya suena a rock?' },
      { tipo: 'pregunta', quien: 'iker', t: 'Rápido: en el rock básico, ¿dónde va la caja?', ops: ['En el 1 y en el 3', 'En el 2 y en el 4', 'En todos los pulsos'], ok: 1, exp: 'En el 2 y en el 4 (el backbeat). El bombo, en el 1 y en el 3.' },
      { tipo: 'toca', quien: 'tupa', patron: { hh: 'xxxxxxxx', sd: '..x...x.', bd: 'x...x...' }, bpm: 60, compases: 2, t: 'Todo junto, despacio. Si te lías, mira la línea que avanza.' },
      { tipo: 'toca', examen: true, quien: 'iker', patron: { hh: 'xxxxxxxx', sd: '..x...x.', bd: 'x...x...' }, bpm: 60, compases: 4, t: 'Prueba final: 4 compases de rock. Si te sale, Platino se queda sin trabajo. ¡Hazme sonar bien!' },
      { tipo: 'logro', aprendido: ['Qué es un groove', 'Corcheas: «1 y 2 y 3 y 4 y»', 'Bombo en el 1 y el 3, caja en el 2 y el 4', 'Tu primer ritmo de rock'] },
    ],
  },

  // ---------- BAR EL TXOKO: Operación Bravas ----------
  'txoko-1': {
    titulo: 'Bravas y corcheas', sala: 'txoko', kit: ['cr', 'hh', 'sd', 'bd'], estilo: 'punk',
    pasos: [
      { tipo: 'zas', zas: '¡CLIC!', t: 'Ane tira del cable del altavoz de Silencio S.A. Se muere el jazz de ascensor. Veinte tenedores se quedan en el aire.' },
      { tipo: 'explica', quien: 'tupa', t: 'Ahora te miran veinte personas. Te van a entrar las prisas: es lo que más le pasa a un batería en su primer bolo. Hoy aprendes a no embalarte.' },
      { tipo: 'explica', quien: 'ane', pieza: 'hh', t: 'Primer tema: CORCHEAS en el charles. Dos golpes por pulso: «1 y 2 y 3 y 4 y». El «y» cae justo en medio de cada número.' },
      { tipo: 'escucha', quien: 'ane', patron: { hh: 'xxxxxxxx' }, bpm: 80, compases: 2, t: 'Escucha y cuenta conmigo, con el «y». Mira cómo avanza la cuenta de abajo.' },
      { tipo: 'pregunta', quien: 'ane', t: 'Rápido, antes de que vuelva el jazz: ¿cuántas corcheas caben en un compás de 4?', ops: ['8', '4', '16'], ok: 0, exp: 'Dos por pulso: 4 × 2 = 8.' },
      { tipo: 'toca', quien: 'ane', patron: { hh: 'xxxxxxxx' }, bpm: 80, compases: 2, t: 'Tu turno: charles en corcheas, constante como un reloj. Ni una más rápida que otra.' },
      { tipo: 'tarjetas', quien: 'tupa', t: 'Trucos anti-prisa de quien lleva treinta años tocando en bares. Ábrelos todos.', cartas: [
        { titulo: 'Cuenta en voz alta', x: 'Si dices «1 y 2 y» con la boca, las manos no se escapan. Los profesionales lo hacen bajito.' },
        { titulo: 'Pégate al bajo', x: 'Ane va a tempo. Escúchala a ella, no a tu corazón, que hoy va a 200.' },
        { titulo: 'Respira en el 4', x: 'Coge aire en el último pulso de cada compás. Si no respiras, aceleras.' },
        { titulo: 'Brazos sueltos', x: 'La tensión acelera. Hombros abajo y que la baqueta rebote sola.' },
      ] },
      { tipo: 'pregunta', quien: 'npc', n: 'Mikel', t: 'Oye, una cosa. ¿Por qué los grupos van cada vez más rápido en directo? Los del año pasado acabaron la canción antes de empezarla.', ops: ['Por los nervios y la adrenalina', 'Porque el público lo pide', 'Porque así se acaba antes'], ok: 0, exp: 'La adrenalina acelera el cuerpo… y las manos. Por eso se ensaya con click: para que el tempo sea tuyo y no de los nervios.' },
      { tipo: 'explica', quien: 'ane', pieza: 'bd', t: 'Ahora el BOMBO en el 1 y en el 3, conmigo. Cuando el bombo y el bajo van juntos, el bar entero mueve la cabeza sin darse cuenta.' },
      { tipo: 'toca', quien: 'ane', patron: { hh: 'xxxxxxxx', bd: 'x...x...' }, bpm: 80, compases: 2, t: 'Charles en corcheas y bombo en el 1 y el 3. Sin correr.' },
      { tipo: 'explica', quien: 'tupa', t: 'Truco de bolo: abre cada compás con un golpe de CRASH en el 1. En ese golpe, el crash sustituye al charles. Suena a «¡aquí estamos!».' },
      { tipo: 'escucha', quien: 'tupa', patron: { cr: 'x.......', hh: '.xxxxxxx', sd: '..x...x.', bd: 'x...x...' }, bpm: 80, compases: 2, t: 'Así suena: crash y bombo en el 1, charles en el resto, caja en el 2 y el 4.' },
      { tipo: 'toca', examen: true, quien: 'tupa', patron: { cr: 'x.......', hh: '.xxxxxxx', sd: '..x...x.', bd: 'x...x...' }, bpm: 75, compases: 4, t: 'Prueba final: 4 compases a 75 y sin embalarte. Si aceleras, Mikel vuelve a enchufar el jazz de ascensor.' },
      { tipo: 'logro', aprendido: ['Corcheas en el charles: «1 y 2 y 3 y 4 y»', 'Trucos para no acelerarte en directo', 'Por qué la adrenalina te hace correr', 'Abrir el compás con un golpe de crash'] },
    ],
  },

  'txoko-2': {
    titulo: 'Lluvia de notas', sala: 'txoko', kit: ['sd'],
    pasos: [
      { tipo: 'explica', quien: 'leire', t: '¡Alguien ha sacado el móvil y está grabando! Yo me sé la letra… pero tú no te sabes el ritmo de esta.' },
      { tipo: 'explica', quien: 'ane', dibujo: 'partitura', masks: [8, 10, 8, 0], pie: 'la servilleta de Ane', t: 'Tranqui. Te lo he escrito en una servilleta. Así se escribe la música: con FIGURAS. Si sabes leerlas, puedes tocar una canción que no has oído nunca.' },
      { tipo: 'tarjetas', quien: 'tupa', t: 'Tres figuras para empezar. Con estas se escribe medio rock. Ábrelas todas.', cartas: [
        { titulo: 'Negra', figura: [8, 8, 8, 8], x: 'Una nota por pulso. Se cuenta «1, 2, 3, 4». Es la que tocaste en el garaje.' },
        { titulo: 'Corcheas', figura: [10, 10, 10, 10], x: 'Dos por pulso, unidas por una barra arriba. Se cuentan «1 y 2 y 3 y 4 y».' },
        { titulo: 'Silencio', figura: [8, 0, 8, 0], x: 'El garabato es un silencio de negra: un pulso que se cuenta pero NO se toca. El silencio también es música.' },
      ] },
      { tipo: 'pregunta', quien: 'leire', t: 'Examen sorpresa de la cantante: ¿cuál de estos compases son todo corcheas?', ops: [[8, 8, 8, 8], [10, 10, 10, 10], [8, 0, 8, 0]], ok: 1, exp: 'Las corcheas van de dos en dos, unidas por una barra.' },
      { tipo: 'toca', quien: 'ane', partitura: true, patron: { sd: 'x.x.x.x.' }, bpm: 70, compases: 2, t: 'Empezamos fácil: lee la servilleta y toca. Cuatro negras, una en cada número.' },
      { tipo: 'toca', quien: 'ane', partitura: true, patron: { sd: 'x.xxx.xx' }, bpm: 70, compases: 2, t: 'Ahora mezclamos: negra, corcheas, negra, corcheas. Lee mientras tocas.' },
      { tipo: 'pregunta', quien: 'iker', dibujo: 'partitura', masks: [10, 0, 10, 8], t: 'Cuenta conmigo, que yo soy de letras: ¿cuántos golpes tiene este compás?', ops: ['5', '6', '4'], ok: 0, exp: 'Corcheas (2) + silencio (0) + corcheas (2) + negra (1) = 5. El silencio se cuenta, pero no suena.' },
      { tipo: 'zas', zas: '¡FLASH!', t: 'Alguien ha encendido el flash. Ahora graban veinte móviles. Leire sonríe a cámara como si llevara toda la vida haciendo esto.' },
      { tipo: 'toca', quien: 'leire', partitura: true, ciego: true, patron: { sd: 'xxx.xx..' }, bpm: 70, compases: 2, t: 'Ahora sin pista: solo la partitura. Corcheas, negra, corcheas… y ojo al silencio del final: cuéntalo, pero no lo toques.' },
      { tipo: 'toca', examen: true, quien: 'leire', partitura: true, ciego: true, patron: { sd: 'xxx.xx..' }, bpm: 70, compases: 4, t: 'Prueba final: la misma servilleta, 4 compases sin ayuda. ¡Que el vídeo salga bien!' },
      { tipo: 'logro', aprendido: ['Leer negras, corcheas y silencios', 'Contar los golpes de un compás escrito', 'Tocar leyendo la partitura, sin pista'] },
    ],
  },

  'txoko-3': {
    titulo: '¿Qué ritmo es?', sala: 'txoko', kit: ['hh', 'sd', 'bd'],
    pasos: [
      { tipo: 'explica', quien: 'npc', n: 'Amona Juli', t: 'Soy la abuela de Mikel. Yo bailaba en este bar cuando aquí sonaba música de verdad, antes de los robots. A ver si tienes oído, criatura.' },
      { tipo: 'explica', quien: 'tupa', t: 'Reconocer un ritmo de oído es media vida de batería. Truco: primero busca el pulso, luego escucha qué pasa en cada número. Antes de cada ritmo suenan 4 clicks de cuenta.' },
      { tipo: 'pregunta', quien: 'npc', n: 'Amona Juli', ritmo: { sd: 'xxxx' }, sub: 1, bpm: 72, t: 'Escucha. ¿Cuál de estos he tocado?', ops: [[8, 8, 8, 8], [10, 10, 10, 10], [8, 0, 8, 0]], ok: 0, exp: 'Negras: un golpe en cada pulso, ni más ni menos.' },
      { tipo: 'pregunta', quien: 'npc', n: 'Amona Juli', ritmo: { sd: 'xxxxxxxx' }, bpm: 72, t: '¿Y este? Más rápido, ¿eh?', ops: [[8, 0, 8, 0], [8, 8, 8, 8], [10, 10, 10, 10]], ok: 2, exp: 'Corcheas: dos por pulso. No va más rápido: el pulso es el mismo, solo hay más notas.' },
      { tipo: 'pregunta', quien: 'npc', n: 'Amona Juli', ritmo: { sd: 'x...x...' }, bpm: 72, t: 'Este tiene trampa. Cuenta los huecos.', ops: [[8, 8, 8, 8], [8, 0, 8, 0], [10, 0, 10, 0]], ok: 1, exp: 'Golpe en el 1 y el 3, silencio en el 2 y el 4.' },
      { tipo: 'zas', zas: '¡TOC TOC TOC!', t: 'Alguien llama a la puerta del bar. Todo el mundo se congela. Mikel abre temblando… Es el repartidor de pizzas.' },
      { tipo: 'pregunta', quien: 'npc', n: 'Amona Juli', ritmo: { bd: 'xx..', sd: '..x.' }, sub: 1, bpm: 80, t: 'Ahora con dos tambores. ¿Qué te suena?', ops: ['TU-TU-PA: bombo, bombo, caja', 'PA-PA-TU: caja, caja, bombo', 'Todo con la caja'], ok: 0, exp: 'TU-TU-PA: el nombre de la app. Bombo grave, caja seca.' },
      { tipo: 'pregunta', quien: 'npc', n: 'Amona Juli', ritmo: { hh: 'xxxxxxxx', sd: '..x...x.', bd: 'x...x...' }, bpm: 80, t: 'Esto es un pasodoble. Lo sé porque lo bailé en 1967.', ops: ['No, amona: es rock. Charles en corcheas, bombo en 1 y 3, caja en 2 y 4', 'Sí, es un pasodoble', 'Es un vals'], ok: 0, exp: '¡Es el groove de rock del garaje! La amona dice que en sus tiempos todo era pasodoble.' },
      { tipo: 'escucha', quien: 'npc', n: 'Amona Juli', patron: { hh: 'xxxxxxxx', sd: '..x...x.', bd: 'x...x...' }, bpm: 72, compases: 2, soloClick: false, t: 'Te lo canto otra vez: «chi-chi-PA-chi, chi-chi-PA-chi». Quédatelo en la cabeza.' },
      { tipo: 'toca', examen: true, quien: 'npc', n: 'Amona Juli', ciego: true, patron: { hh: 'xxxxxxxx', sd: '..x...x.', bd: 'x...x...' }, bpm: 72, compases: 4, t: 'Prueba final: tócamelo de oído, sin pista y sin luces. Si fallas, te requiso las baquetas.' },
      { tipo: 'logro', aprendido: ['Distinguir negras, corcheas y silencios de oído', 'Reconocer el bombo y la caja por cómo suenan', 'Reconocer un groove de rock', 'Tocar un ritmo de memoria, sin mirar'] },
    ],
  },
};
