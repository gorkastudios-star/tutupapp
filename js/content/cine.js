// ESCENAS DE CINE: la historia como una película corta. Estás sentado a la batería (vista en primera persona),
// la banda está delante y la cámara va a quien habla. Cada personaje tiene su bocadillo, sus posturas y sus gestos,
// y suena música de verdad (la banda ensayando). En algunos momentos tocas tú: la pieza que toca se ilumina.
//
// Líneas del guion:
//   { titulo, sub }                 cartela de capítulo (pantalla negra, letras grandes)
//   { narra }                       cartela del narrador arriba
//   { p, t, pose, cam, zoom }       habla un personaje. pose: postura (si no existe, «base»). cam: a quién mira la cámara
//   { toca: 'sd'|'bd'|'hh', p, t }  tienes que golpear esa pieza para seguir; luego `ok` (línea) y `reac` (posturas de los demás)
//   { jam: { bpm, compases, pieza }, pista, reac, ok, otraVez }  tocas con la banda: un golpe de `pieza` en cada pulso (ver cine.js: patron, sub, click, escucha, examen, partitura)
//   { pizarra: { patron, sub, etiquetas }, p, t }  mientras habla, se ve el pentagrama de ese patrón (pizarra: true = sigue la de antes)
//   { musica: 'jam'|'para'|'suave' } la banda toca, para o suena bajito
//   { espera: s }                   un plano sin texto (s segundos)
//   { elige: [{ t, r }], defecto, bien, tiempo }  respondes tú: botones con tiempo; `r` es lo que te contestan (si no eliges, `defecto`); `bien` = la correcta (pregunta)
//   { saludo: true }                 te saluda uno de la banda (SOFA.saludos), al azar
//   { libre: true }                  el local «de menú»: sin guion; tocas a alguien y le preguntas (SOFA.charla)
//   { nombre: true } / { look: true }  eliges tu nombre o tu look (escena del bar); en `elige`, `pon` guarda cosas en tu estado
//   { fin: ruta, boton }            botón final
// Textos: {banda}, {El}/{el}, {o} (concordancia chica/chico).

import { HORA1 } from './hora1.js';
import { EP1, EP1_SECUENCIA, EP1_TITULOS } from './ep1.js';
import { MARCO, MARCO_TITULOS, MARCO_MEMORIAS } from './marco.js';
import { T1, T1_SECUENCIA, T1_TITULOS } from './t1.js';
import { EP2 } from './ep2.js'; // el episodio 2 en escenas largas: pisa las cuatro cortas de t1.js
import { EP3 } from './ep3.js'; // y el episodio 3
import { EP4 } from './ep4.js'; // y el 4
import { T2, T2_SECUENCIA, T2_TITULOS, T2_MEMORIAS } from './t2.js';
import { T3, T3_SECUENCIA, T3_TITULOS, T3_MEMORIAS } from './t3.js';
import { T4, T4_SECUENCIA, T4_TITULOS, T4_MEMORIAS } from './t4.js';
import { TALLER, TALLER_MENU } from './taller.js';
export { TALLER_MENU };
// El orden de la historia (el botón ¡A TOCAR! del garaje lo sigue): el prólogo, las cuatro temporadas (40 episodios)
// y los seis interludios del bar de París (docs/biblia.md, sección 7). El 6 va entre el 39 y el 40: el bolo se toca en directo.
const tras = (seq, id, ...extra) => { const i = seq.indexOf(id); return [...seq.slice(0, i + 1), ...extra, ...seq.slice(i + 1)]; };
export const SECUENCIA = ['marco', ...EP1_SECUENCIA, ...T1_SECUENCIA, 'marco-1',
  ...tras(T2_SECUENCIA, 'ep14-banda', 'marco-2'), 'marco-3',
  ...tras(T3_SECUENCIA, 'ep24-banda', 'marco-4'), 'marco-5',
  ...tras(T4_SECUENCIA, 'ep39-banda', 'marco-6')];
export const TITULOS = { ...MARCO_TITULOS, ...EP1_TITULOS, ...T1_TITULOS, ...T2_TITULOS, ...T3_TITULOS, ...T4_TITULOS };
// Memorias (el menú): un grupo por episodio o interludio, en el orden de la historia. [id, título, subtítulo]
export const grupoDe = x => x.startsWith('marco') ? x : x.split('-')[0];
const NOMBRES = Object.fromEntries([...Object.values(MARCO_MEMORIAS),
  ['ep1', 'Cua, como un pato', 'Episodio 1'], ['ep2', 'El pedal de 1909', 'Episodio 2'], ['ep3', 'Por dentro', 'Episodio 3'], ['ep4', 'La «y»', 'Episodio 4'],
  ['ep5', 'Cuatro y ocho', 'Episodio 5'], ['ep6', 'Suave y fuerte', 'Episodio 6'], ['ep7', 'Las de verdad', 'Episodio 7'], ['ep8', 'Las fiestas', 'Episodio 8'],
  ...T2_MEMORIAS, ...T3_MEMORIAS, ...T4_MEMORIAS].map(m => [m[0], m]));
export const MEMORIAS = [...new Set(SECUENCIA.map(grupoDe))].map(g => NOMBRES[g] || [g, g, '']);

const IMG = n => `img/cine/${n}.webp`;
const POSES = (p, nombres, base) => Object.fromEntries(nombres.map(n => [n, IMG(`${p}-${n}`)]).concat([['_', base]]));

export const GENTE = {
  ane: { nombre: 'Ane', rol: 'bajo', color: '#60a5fa', poses: { ...POSES('ane', ['base', 'toca', 'saluda', 'explica', 'senala', 'rie', 'sentada', 'mesa', 'paris'], 'img/cuerpo/ane.webp'), animo: IMG('ane-rie') } }, // «animo» no está dibujada: la de reír (antes salía el dibujo viejo de cuerpo entero)
  leire: { nombre: 'Leire', rol: 'voz', color: '#f472b6', poses: POSES('leire', ['base', 'rie', 'animo', 'mesa', 'paris'], 'img/cuerpo/leire.webp') },
  // Maddi (la fan del marco): solo existe sentada a la mesa del bar de París
  maddi: { nombre: 'Maddi', rol: 'fan', color: '#a78bfa', poses: { base: IMG('maddi-mesa'), mesa: IMG('maddi-mesa'), paris: IMG('maddi-mesa'), _: IMG('maddi-mesa') } },
  iker: { nombre: 'Iker', rol: 'guitarra', color: '#f97316', poses: POSES('iker', ['base', 'toca', 'brazos', 'susto', 'rie', 'mesa', 'paris'], 'img/cuerpo/iker.webp') },
  // El narrador no tiene dibujo: cuenta («un, dos, tres, cua») y corrige cuando Ane se ha ido de la escena
  narra: { nombre: 'Narrador', rol: 'narrador', color: '#475569', poses: {} },
};

// Frases sueltas de la escena
export const FRASES = {
  otraVez: 'Casi. Escucha el bombo de la canción y pega con él. ¡Otra vez!',
  cuenta: ['¡Un!', '¡Dos!', '¡Tres!', '¡Cua!'], // la cuenta de Ane: «cua» (una sílaba, como un pato) y no «cuatro»
  sube: 'Eso es. Ha salido limpio: lo repetimos un pelín más rápido.',
};

// Lo que dicen si les tocas mientras no hablan (cada vez una)
export const TOQUES = {
  ane: ['¿Qué pasa? ¿Dudas? Pregunta, que para eso estoy.', 'Tú mira la caja y respira.', 'Ojo con el cable, que es el del bajo.'],
  leire: ['¡Hola, hola! Bienvenid{o} al caos.', '¿A que el local mola?', 'Si Iker se pone pesado, me avisas.'],
  iker: ['Sin autógrafos, por favor.', 'No toques la guitarra. Ni la mires.', '¿Sabes cuál es mi canción favorita? La mía.'],
};

export const CINE = {
  // CAPÍTULO 0: el bar. Conoces a Ane y, hablando, eliges tu nombre, chica/chico, tu look y tu nivel.
  bar: {
    titulo: 'Capítulo 0', sub: 'El bar',
    fondo: IMG('bar'), fondoMal: IMG('local'), kit: null,
    sitio: { ane: { x: 50, pies: 97, alto: 62 } }, sentados: true,
    guion: [
      { titulo: 'Episodio 1', sub: 'Cua, como un pato' },
      { portada: { num: 'Episodio 1', titulo: 'Cua, como un pato', sub: 'Una novela gráfica para aprender batería', fondo: IMG('bar'), foco: '50% 90%' } },
      { pagina: [
        { narra: 'Viernes por la tarde. El bar del barrio. Llevas diez minutos tamborileando en la mesa con dos pajitas.', foco: '50% 70%', zoom: 1.3 },
        { narra: 'El camarero te mira. La señora de la mesa de al lado te mira. Tú sigues.', foco: '40% 45%', zoom: 1.8, ono: '¡TAC TAC!' },
        { pj: { ane: { pose: 'base', x: 55 } }, p: 'ane', t: 'Eso que haces con las pajitas… ¿sabes que vas a tempo?' },
        { pj: { ane: { pose: 'rie', x: 45, alto: 95 } }, p: 'ane', t: 'No, no pares. Que el camarero ya le ha cogido el gusto.', zoom: 1.2 },
      ] },
      { cam: 'ane', poses: { ane: 'sentada' } },
      { p: 'ane', pose: 'sentada', t: 'Soy Ane. ¿Puedo sentarme? Es que si me quedo de pie el camarero cree que voy a pedir.' },
      { elige: [
        { t: 'Hola… ¿a tempo?', r: { p: 'ane', pose: 'rie', t: 'A tempo: que llevas el pulso sin enterarte. Eso no se enseña.' } },
        { t: '¿Qué pasa, Ane?', r: { p: 'ane', pose: 'explica', t: 'Pasa que mi banda se ha quedado sin batería. Y tú tienes manos.' } },
        { t: '(Seguir tamborileando)', r: { p: 'ane', pose: 'rie', t: 'Vale, vale. Sigue, que suena bien.' } },
      ], defecto: 0 },
      { p: 'ane', pose: 'explica', t: 'Tengo una banda. Leire canta, Iker hace ruido con la guitarra, y nuestro batería se ha ido a vivir fuera. Las fiestas del barrio son en un mes.' },
      { p: 'ane', pose: 'senala', t: 'Yo toco la batería desde pequeña, pero en esta banda quiero tocar el bajo. Así que te enseño yo. ¿Cómo te llamas?' },
      { nombre: true },
      { p: 'ane', pose: 'rie', t: 'Encantada. Buen nombre para un cartel.' },
      { p: 'ane', pose: 'explica', t: 'Antes de nada: ¿chica o chico? Para no liarme con los carteles.' },
      { elige: [
        { t: 'Chica', pon: { genero: 'chica', look: 'chica-1' } },
        { t: 'Chico', pon: { genero: 'chico', look: 'chico-1' } },
      ], defecto: 0, tiempo: 20 },
      { p: 'ane', pose: 'base', t: 'Y dime cómo eres, que te tengo que reconocer en el local.' },
      { look: true },
      { p: 'ane', pose: 'sentada', t: 'Esto va a ser como un cómic, ¿sabes? ¿De qué color quieres las páginas?' },
      { elige: [
        { t: 'Papel viejo', pon: { papel: '#f3ecd8' } },
        { t: 'Blanco', pon: { papel: '#ffffff' } },
        { t: 'Noche', pon: { papel: '#1e1b4b' } },
        { t: 'Rosa chicle', pon: { papel: '#fbcfe8' } },
      ], defecto: 0, tiempo: 20 },
      { p: 'ane', pose: 'rie', t: 'Una cosa más, para hablarte como toca: ¿cuántos años tienes?' },
      { elige: [
        { t: 'Menos de 12', pon: { edad: 'peque' }, r: { p: 'ane', pose: 'rie', t: 'Genial. Clases cortas y mucho juego. Y nada de aburrirse.' } },
        { t: 'Entre 12 y 17', pon: { edad: 'joven' }, r: { p: 'ane', pose: 'rie', t: 'Mi edad cuando empecé. Vamos al grano, pero sin prisa.' } },
        { t: '18 o más', pon: { edad: 'adulto' }, r: { p: 'ane', pose: 'explica', t: 'Perfecto: te cuento el porqué de las cosas y practicamos con cabeza.' } },
      ], defecto: 1, tiempo: 20 },
      { p: 'ane', pose: 'explica', t: '¿Has tocado la batería alguna vez?' },
      { elige: [
        { t: 'Nunca', pon: { nivel: 'cero' }, r: { p: 'ane', pose: 'rie', t: 'Perfecto: empezamos de cero y bien.' } },
        { t: 'Un poco, de oído', pon: { nivel: 'oido' }, r: { p: 'ane', pose: 'explica', t: 'Mejor: el oído ya lo tienes. Falta el resto.' } },
        { t: 'Sé leer partituras', pon: { nivel: 'lee' }, r: { p: 'ane', pose: 'senala', t: 'Pues vas a ir rápido. Pero el pulso lo repasamos igual.' } },
      ], defecto: 0, tiempo: 20 },
      { p: 'ane', pose: 'explica', t: 'Y la pregunta importante. Si yo fuera un genio de la lámpara y pudiera concederte un deseo con la batería, ¿cuál sería?' },
      { elige: [
        { t: 'Tocar en un concierto', pon: { deseo: 'bolo' }, r: { p: 'ane', pose: 'animo', t: 'Las fiestas del barrio son en un mes. Apuntado.' } },
        { t: 'Tocar mis canciones favoritas', pon: { deseo: 'canciones' }, r: { p: 'ane', pose: 'rie', t: 'Pues todo lo que aprendas lo aplicamos a tus canciones. Apuntado.' } },
        { t: 'Tocar con mis amigos', pon: { deseo: 'amigos' }, r: { p: 'ane', pose: 'rie', t: 'Para eso está la banda. Apuntado.' } },
        { t: 'Ser el mejor de la clase', pon: { deseo: 'mejor' }, r: { p: 'ane', pose: 'senala', t: 'Entonces, cinco minutos todos los días. Apuntado.' } },
      ], defecto: 0, tiempo: 20 },
      { p: 'ane', pose: 'senala', t: 'Mañana a las cinco, en tu garaje. Trae ganas; las baquetas las pongo yo.' },
      { fin: '/', boton: 'Al garaje' },
    ],
  },

  local: {
    titulo: 'Capítulo 1', sub: 'El local',
    fondo: IMG('local'), fondoMal: 'img/comic/sala-garaje.webp',
    kit: IMG('kit'),
    mision: ['garaje', 0], // al empezar la escena, la primera clase del garaje cuenta para la gira
    // Dónde está cada uno en el local (x: % del ancho, pies: % de la altura, alto: % de la altura)
    sitio: { ane: { x: 22, pies: 88, alto: 64 }, leire: { x: 50, pies: 86, alto: 60 }, iker: { x: 78, pies: 88, alto: 65 } },
    guion: [
      { titulo: 'Capítulo 1', sub: 'El local' },
      { musica: 'jam', cam: 'todos', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
      { narra: 'Martes, siete y media. Tu primer día en un local de ensayo. Nunca has tocado una batería.' },
      { espera: 1.6, cam: 'iker', zoom: 1.08 },
      { musica: 'para', p: 'iker', pose: 'base', t: '¡Eh, eh, eh! Para, Ane. ¿Y tú quién eres?' },
      { p: 'ane', pose: 'saluda', t: '¡Es {el} nuev{o} batería! Viene conmigo.' },
      { p: 'iker', pose: 'brazos', t: '¿Batería? Si está sentad{o} como en el dentista.' },
      { elige: [
        { t: 'Vengo a aprender.', r: { p: 'ane', pose: 'rie', t: '¡Esa es la actitud!' } },
        { t: '¿Y tú desde cuándo tocas?', r: { p: 'iker', pose: 'susto', t: '¿Yo? Desde siempre. Más o menos.' } },
        { t: '(No decir nada)', r: { p: 'leire', pose: 'rie', t: 'Uy, tímid{o}. Me gusta.' } },
      ], defecto: 2 },
      { p: 'leire', pose: 'rie', cam: 'leire', t: '¡Iker, que tu primer día no sabías ni enchufar la guitarra!' },
      { p: 'iker', pose: 'base', cam: 'iker', t: 'Mentira.' },
      { p: 'iker', pose: 'brazos', t: '…Fue el segundo.' },
      { p: 'ane', pose: 'explica', cam: 'ane', zoom: 1.18, t: 'Ni caso. Soy Ane, toco el bajo. Leire canta. E Iker… hace ruido.' },
      { p: 'iker', pose: 'susto', cam: 'iker', t: '¡Oye!' },
      { p: 'ane', pose: 'explica', cam: 'ane', t: 'Tú y yo somos la base. Si vamos juntos, la canción se sostiene sola.' },
      { p: 'ane', pose: 'senala', t: 'Primero, conoce tu batería. El tambor de delante es la caja. ¡Dale!' },
      { toca: 'sd', pista: 'La caja: toca el tambor del centro', ok: { p: 'leire', pose: 'animo', t: '¡Eso suena!' }, reac: { iker: 'susto' } },
      { p: 'ane', pose: 'senala', cam: 'ane', t: '¡Eso es! Ahora el grande de abajo: el bombo. Va con el pie.' },
      { toca: 'bd', pista: 'El bombo: el tambor grande de abajo', ok: { p: 'iker', pose: 'rie', t: 'Vale… eso ha molado un poco.' } },
      { p: 'ane', pose: 'senala', cam: 'ane', t: 'Y a tu izquierda, los dos platillos: el charles.' },
      { toca: 'hh', pista: 'El charles: los platillos de la izquierda', ok: { p: 'leire', pose: 'animo', t: '¡Ya tienes las tres piezas del rock!' }, reac: { ane: 'rie' } },
      { p: 'ane', pose: 'rie', cam: 'ane', t: '¿Te atreves a tocar con nosotros?' },
      { elige: [
        { t: '¡Vamos!', r: { p: 'iker', pose: 'brazos', t: 'Eso ya lo veremos.' } },
        { t: 'Me da un poco de miedo…', r: { p: 'leire', pose: 'animo', t: '¡Tranqui! Nosotros te llevamos.' } },
      ], defecto: 0 },
      { p: 'ane', pose: 'explica', cam: 'ane', t: 'Nosotros tocamos. Tú, un golpe de caja en cada pulso. Yo te cuento.' },
      { jam: { bpm: 88, compases: 2, pieza: 'sd' }, pista: 'Caja en cada pulso: 1, 2, 3, 4',
        reac: { leire: 'animo', iker: 'susto', ane: 'rie' }, ok: { p: 'iker', pose: 'susto', t: 'Vale… igual no toco yo la batería.' } },
      { p: 'leire', pose: 'rie', cam: 'leire', t: '¡Mírale la cara! Le ha encantado.' },
      { p: 'iker', pose: 'brazos', cam: 'iker', t: 'Las fiestas del barrio son en un mes. Como esto vaya lento…' },
      { p: 'leire', pose: 'animo', cam: 'leire', t: '¿Qué? ¿Tocas tú la batería?' },
      { p: 'iker', pose: 'base', cam: 'iker', t: 'Pues igual.' },
      { p: 'ane', pose: 'explica', cam: 'ane', zoom: 1.12, t: 'Tranquilidad. Hoy, lo primero: leer lo que tocas. ¡Al pentagrama!' },
      { musica: 'suave', cam: 'todos', fin: '/cine/garaje-1', boton: 'Empezar el ensayo con Ane' },
    ],
  },

  // ENSAYO 1 = la clase «Cuenta hasta cuatro» (garaje-1), pero hablando con la banda. La prueba final da las estrellas.
  'garaje-1': {
    titulo: 'Ensayo 1', sub: 'Cuenta hasta cua',
    fondo: IMG('local'), fondoMal: 'img/comic/sala-garaje.webp', kit: IMG('kit'), leccion: 'garaje-1',
    sitio: { ane: { x: 22, pies: 88, alto: 64 }, leire: { x: 50, pies: 86, alto: 60 }, iker: { x: 78, pies: 88, alto: 65 } },
    guion: [
      { titulo: 'Ensayo 1', sub: 'Cuenta hasta cua' },
      { cam: 'todos', poses: { ane: 'base', iker: 'base', leire: 'base' } },
      { p: 'ane', pose: 'explica', cam: 'ane', zoom: 1.15, t: 'Toda la música tiene un latido, como tu corazón. Se llama pulso. Todo lo demás se apoya en él.' },
      { p: 'leire', pose: 'rie', cam: 'leire', t: 'Yo lo noto en el pecho cuando canto. ¡Pum, pum, pum!' },
      { p: 'ane', pose: 'explica', cam: 'ane', t: 'El pulso se agrupa en compases. Los hay de tres, de cuatro, de seis… Casi todo el rock y el pop va en cuatro: un, dos, tres, cuatro, y vuelta a empezar.' },
      { p: 'ane', pose: 'base', t: 'Hoy solo vamos a usar el de cuatro. Los demás, otro día.' },
      { p: 'ane', pose: 'senala', t: 'Y ojo: al contar decimos «un, dos, tres, cua». Cua, como un pato. «Cuatro» tiene dos sílabas y no cabe en un pulso.' },
      { p: 'ane', pose: 'senala', t: 'Escucha el click y cuenta conmigo en voz alta. El uno suena más fuerte: ahí empieza cada compás.' },
      { jam: { bpm: 70, compases: 2, patron: { sd: 'xxxx' }, click: true, banda: false, escucha: true, cuenta: true }, pista: 'Escucha el click y cuenta: un, dos, tres, cua' },
      { p: 'iker', pose: 'brazos', cam: 'iker', t: '¿Contar? Yo nunca cuento. Yo siento la música.' },
      { p: 'leire', pose: 'rie', cam: 'leire', t: 'Por eso entras siempre tarde.' },
      { p: 'iker', pose: 'susto', cam: 'iker', t: '¡Eso es mentira!' },
      { p: 'ane', pose: 'explica', cam: 'ane', pizarra: { patron: { sd: 'xxxx' }, etiquetas: true }, t: 'Mira la pizarra. Esto es un pentagrama: cinco líneas y cuatro espacios. En la batería no hay notas agudas ni graves: cada sitio es una pieza.' },
      { p: 'ane', pose: 'senala', pizarra: true, t: 'La caja va en el tercer espacio. Cada bolita con palo es una negra: dura un pulso. Cuatro negras llenan un compás de cuatro.' },
      { p: 'ane', pose: 'explica', pizarra: { patron: { bd: 'xxxx' }, etiquetas: true }, t: 'El bombo va abajo, en el primer espacio, con el palo hacia abajo porque se toca con el pie.' },
      { p: 'ane', pose: 'explica', pizarra: true, t: '¿Y por qué suena tan grave? Porque es el tambor más grande: la piel vibra más despacio y la onda de sonido es más larga. Cuanto más grande, más grave.' },
      { p: 'ane', pose: 'senala', pizarra: { patron: { hh: 'xxxx' }, etiquetas: true }, t: 'Y el charles se escribe con una equis, arriba del todo. Las equis son platos: metal, no piel. Por eso suenan a «chic» y no a «pum».' },
      { p: 'ane', pose: 'explica', cam: 'ane', t: 'Coge las baquetas: cada una entre el pulgar y el índice, a un tercio del final. Los otros dedos la rodean sin apretar.' },
      { p: 'ane', pose: 'senala', t: 'Muñeca suelta. Golpea la caja y deja que la baqueta rebote, como cuando botas un balón.' },
      { toca: 'sd', pista: 'Un golpe de caja, suelto, que rebote', ok: { p: 'leire', pose: 'animo', t: '¡Eso ha rebotado!' }, reac: { ane: 'rie' } },
      { p: 'ane', pose: 'explica', cam: 'ane', pizarra: { patron: { sd: 'xxxx' } }, t: 'Ahora tu turno de verdad: un golpe de caja en cada número, a la vez que el click. Cuento un compás y entras en el uno.' },
      { jam: { bpm: 70, compases: 2, patron: { sd: 'xxxx' }, click: true, partitura: true }, pista: 'Caja en cada pulso, con el click', reac: { leire: 'animo' }, ok: { p: 'ane', pose: 'rie', t: '¡Ahí está! Eso es ir a tempo.' },
        otraVez: 'Casi. Escucha el click y pega justo encima. Otra vez, sin prisa.' },
      { p: 'ane', pose: 'explica', cam: 'ane', t: 'Si tocas antes del click, te adelantas: pasa mucho con los nervios. Si tocas después, te atrasas. El truco: escucha y pega justo encima.' },
      { p: 'ane', pose: 'senala', pizarra: { patron: { bd: 'x.x.' }, etiquetas: true }, t: 'Lee esto: bombo en el uno y en el tres. Donde no hay nota, silencio: no se toca. Primero lo escuchas, luego lo tocas tú.' },
      { jam: { bpm: 70, compases: 2, patron: { bd: 'x.x.' }, click: true, banda: false, escucha: true, partitura: true }, pista: 'Escucha: bombo en el uno y en el tres' },
      { jam: { bpm: 70, compases: 2, patron: { bd: 'x.x.' }, click: true, partitura: true }, pista: 'Bombo en el uno y en el tres', ok: { p: 'leire', pose: 'animo', t: '¡Ya tienes las tres piezas del rock!' }, reac: { iker: 'susto' },
        otraVez: 'Casi. Uno y tres, el pie pisa con el click. Otra vez.' },
      { p: 'leire', pose: 'base', cam: 'leire', t: 'A ver si me entero yo también… ¿qué es un compás de cuatro?' },
      { elige: [
        { t: 'Un grupo de cuatro pulsos', r: { p: 'ane', pose: 'rie', t: 'Eso es: cuatro pulsos que se cuentan un, dos, tres, cuatro, y vuelta a empezar.' } },
        { t: 'Cuatro canciones seguidas', r: { p: 'iker', pose: 'rie', t: 'Ja. No: son cuatro pulsos. Un, dos, tres, cuatro, y vuelta a empezar.' } },
        { t: 'Tocar cuatro veces más rápido', r: { p: 'iker', pose: 'rie', t: 'Ja. No: son cuatro pulsos. Un, dos, tres, cuatro, y vuelta a empezar.' } },
      ], bien: 0, defecto: 0, tiempo: 10 },
      { p: 'iker', pose: 'brazos', cam: 'iker', t: 'En el cartel de las fiestas pone «setenta BPM». ¿Eso qué es?' },
      { elige: [
        { t: 'Setenta pulsos en un minuto', r: { p: 'ane', pose: 'explica', t: 'Exacto. BPM son pulsos por minuto. Sesenta sería uno por segundo; setenta, un poco más rápido.' } },
        { t: 'Setenta golpes en toda la canción', r: { p: 'leire', pose: 'rie', t: 'Uy, no. BPM son pulsos por minuto: a setenta vamos un pelín más rápido que uno por segundo.' } },
        { t: 'Que dura setenta segundos', r: { p: 'leire', pose: 'rie', t: 'Uy, no. BPM son pulsos por minuto: a setenta vamos un pelín más rápido que uno por segundo.' } },
      ], bien: 0, defecto: 0, tiempo: 10 },
      { p: 'ane', pose: 'explica', cam: 'ane', zoom: 1.12, pizarra: { patron: { sd: 'xxxx' } }, t: 'Prueba final: cuatro compases conmigo, sin prisa. Que no se te escape el pulso.' },
      { jam: { bpm: 70, compases: 4, patron: { sd: 'xxxx' }, click: true, examen: true, partitura: true }, pista: 'La prueba: caja en cada pulso, 4 compases', reac: { iker: 'rie', ane: 'rie', leire: 'animo' },
        ok: { p: 'leire', pose: 'animo', t: '¡Toma ya! Primer ensayo superado.' }, otraVez: 'Casi. Respira, escucha el click y entra en el uno. Otra vez.' },
      { p: 'iker', pose: 'rie', cam: 'iker', t: 'Vale, vale. Igual sí que sirves.' },
      { p: 'ane', pose: 'explica', cam: 'ane', t: 'Hoy has aprendido el pulso, el compás y los BPM. Mañana, las piezas de la batería.' },
      { musica: 'suave', cam: 'todos', fin: '/', boton: 'Volver al garaje' },
    ],
  },

  // TU GARAJE como pantalla de inicio: tú a la batería y quien haya venido. Nadie guioniza nada: te saludan,
  // tocas a quien quieras y le preguntas (SOFA), y el botón grande te lleva al siguiente ensayo o bolo.
  // (ahora es TU GARAJE: Ane viene a darte clase; el local de la banda se usa para los ensayos con todos)
  sofa: {
    titulo: 'Tu garaje', sub: 'Tu sitio', menu: true,
    fondo: IMG('garaje'), fondoMal: IMG('local'), kit: IMG('kit'),
    sitio: { ane: { x: 24, pies: 90, alto: 66 } },
    guion: [
      { cam: 'todos', poses: { ane: 'base', iker: 'base', leire: 'base' } },
      { saludo: true },
      { libre: true },
    ],
  },

  // ENSAYO 2 (clase garaje-2): «Manos y pies», en TU GARAJE, a solas con Ane. Bombo, caja, corcheas, charles y tu primer ritmo.
  'garaje-2': {
    titulo: 'Ensayo 2', sub: 'Manos y pies',
    fondo: IMG('garaje'), fondoMal: IMG('local'), kit: IMG('kit'), leccion: 'garaje-2',
    sitio: { ane: { x: 24, pies: 90, alto: 66 } },
    guion: [
      { titulo: 'Ensayo 2', sub: 'Manos y pies' },
      { cam: 'ane', poses: { ane: 'saluda' } },
      { narra: 'Sábado, cinco de la tarde. Tu garaje. Ane llega con un bajo, un cable y una bolsa de baquetas.' },
      { p: 'ane', pose: 'saluda', t: '¡Buenas! Hoy, a solas. Sin Iker haciendo ruido se aprende el doble.' },
      { elige: [
        { t: '¿Qué vamos a hacer?', r: { p: 'ane', pose: 'explica', t: 'Pies y manos. Al final del día tocas tu primer ritmo de verdad. Palabra.' } },
        { t: 'Tengo las manos frías.', r: { p: 'ane', pose: 'rie', t: 'Pues las calentamos tocando. Es lo que hay.' } },
      ], defecto: 0 },
      { p: 'ane', pose: 'senala', t: 'Empezamos por el pie derecho: el bombo. El pedal se pisa con la punta, el talón un poco levantado. Dale una vez.' },
      { toca: 'bd', pista: 'El bombo: el tambor grande, con el pie derecho', ok: { p: 'ane', pose: 'rie', t: '¡Pum! Ese es el sonido más grave de la batería. Marca los pulsos fuertes.' } },
      { p: 'ane', pose: 'explica', t: 'Escucha: bombo en cada pulso, con el click. Cuenta conmigo.' },
      { jam: { bpm: 70, compases: 2, patron: { bd: 'xxxx' }, click: true, banda: false, escucha: true, cuenta: true, partitura: true }, pista: 'Escucha: bombo en cada pulso' },
      { p: 'ane', pose: 'senala', t: 'Tu turno. Bombo en cada número. Sin levantar el pie del pedal del todo.' },
      { jam: { bpm: 70, compases: 2, patron: { bd: 'xxxx' }, click: true, partitura: true }, pista: 'Bombo en cada pulso, con el click', ok: { p: 'ane', pose: 'rie', t: '¡Ese pie ya es de batería!' },
        otraVez: 'Casi. Pisa justo con el click, ni antes ni después. Otra vez.' },
      { p: 'ane', pose: 'explica', t: 'Ahora las manos. La caja a negras, pero alternando: derecha, izquierda, derecha, izquierda. Las dos manos tienen que sonar igual.' },
      { jam: { bpm: 70, compases: 2, patron: { sd: 'xxxx' }, click: true, banda: false, escucha: true, partitura: true }, pista: 'Escucha: caja a negras, D I D I' },
      { jam: { bpm: 70, compases: 2, patron: { sd: 'xxxx' }, click: true, partitura: true }, pista: 'Caja a negras, alternando las manos', ok: { p: 'ane', pose: 'rie', t: 'Bien. ¿A que la izquierda suena más floja? Es normal. Se arregla a base de días.' },
        otraVez: 'Casi. Mira el click y deja que la baqueta rebote. Otra vez.' },
      { p: 'ane', pose: 'explica', pizarra: { patron: { sd: 'xxxxxxxx' }, sub: 2, etiquetas: true }, t: 'Ahora partimos el pulso en dos: corcheas. Dos golpes por pulso. Se cuentan «un y dos y tres y cuatro y».' },
      { p: 'ane', pose: 'senala', t: 'Escucha. El número con la derecha, el «y» con la izquierda.' },
      { jam: { bpm: 70, compases: 2, patron: { sd: 'xxxxxxxx' }, sub: 2, click: true, banda: false, escucha: true, partitura: true }, pista: 'Escucha: corcheas en la caja, «un y dos y…»' },
      { jam: { bpm: 70, compases: 2, patron: { sd: 'xxxxxxxx' }, sub: 2, click: true, partitura: true }, pista: 'Corcheas en la caja: un y dos y tres y cuatro y', ok: { p: 'ane', pose: 'animo', t: '¡Eso! Corcheas limpias. Ya tienes dos velocidades.' },
        otraVez: 'Casi. Las corcheas van todas iguales, como un reloj. Un poco más suave y otra vez.' },
      { p: 'ane', pose: 'explica', t: '¿Y el pie izquierdo? Al charles. Si lo pisas, los platos se cierran: «chic». Si lo sueltas, se abren.' },
      { toca: 'hh', pista: 'El charles: los platillos de la izquierda', ok: { p: 'ane', pose: 'rie', t: 'Chic. Ese es el sonido que lleva el ritmo en casi todas las canciones.' } },
      { p: 'ane', pose: 'explica', pizarra: { patron: { bd: 'x.x.', sd: '.x.x' }, etiquetas: true }, t: 'Y ahora lo bueno. Un ritmo de verdad: bombo en el uno y en el tres, caja en el dos y en el cuatro.' },
      { p: 'ane', pose: 'senala', t: 'Escúchalo primero. Bombo, caja, bombo, caja. Yo pongo el bajo.' },
      { jam: { bpm: 70, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' }, click: true, escucha: true, partitura: true }, pista: 'Escucha: bombo 1 y 3, caja 2 y 4' },
      { p: 'ane', pose: 'explica', t: 'Tu turno. El bombo con el pie, la caja con la mano derecha. Despacio, que es lo que cuenta.' },
      { jam: { bpm: 70, compases: 2, patron: { bd: 'x.x.', sd: '.x.x' }, click: true, partitura: true }, pista: 'Bombo en 1 y 3, caja en 2 y 4', ok: { p: 'ane', pose: 'animo', t: '¡Eso es un ritmo! Con eso ya se puede cantar encima.' },
        otraVez: 'Casi. Piensa «pie, mano, pie, mano». Otra vez, sin prisa.' },
      { p: 'ane', pose: 'rie', t: '¿Sabes qué acabas de tocar? La base de la mitad de las canciones de la radio.' },
      { elige: [
        { t: '¿En serio?', r: { p: 'ane', pose: 'explica', t: 'En serio. Bombo en el uno y el tres, caja en el dos y el cuatro. Lo demás son adornos.' } },
        { t: '¡Otra vez!', r: { p: 'ane', pose: 'rie', t: 'Esa es la actitud. Pero primero, la prueba.' } },
      ], defecto: 0 },
      { p: 'ane', pose: 'explica', t: 'Prueba de hoy: cuatro compases de bombo y caja con el bajo. Sin guía, solo tú y el click.' },
      { jam: { bpm: 70, compases: 4, patron: { bd: 'x.x.', sd: '.x.x' }, click: true, examen: true , partitura: true }, pista: 'La prueba: bombo 1 y 3, caja 2 y 4, cuatro compases', reac: { ane: 'animo' },
        ok: { p: 'ane', pose: 'animo', t: '¡Toma! Primer ritmo superado. Mañana se lo enseñamos a Leire.' }, otraVez: 'Casi. Respira, pie en el uno, mano en el dos. Otra vez.' },
      { p: 'ane', pose: 'explica', t: 'Hoy: el bombo, las dos manos, las corcheas, el charles y tu primer ritmo. Nada mal para un sábado.' },
      { musica: 'suave', fin: '/', boton: 'Volver al garaje' },
    ],
  },
};

// EL LOCAL (la pantalla de inicio): la banda en el sofá. Al entrar te saluda uno; si tocas a alguien, le preguntas algo.
// El menú del garaje no habla: antes aquí vivían los saludos y las preguntas del sofá (7/11, a petición de Gorka). Ane solo habla dentro de las escenas.
export const SOFA = { saludos: {}, charla: {} };
Object.assign(CINE, HORA1, EP1, MARCO, T1, EP2, EP3, EP4, T2, T3, T4, TALLER); // HORA1: reparto antiguo en escenas cortas (queda por URL); EP1: el episodio 1 en escenas largas (el que se usa)

