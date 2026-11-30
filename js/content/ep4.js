// EPISODIO 4 · «La "y"» (faltan 17 días): el bombo entre los números. Cuatro sesiones largas, como los episodios 1-3.
// Sustituye a las cuatro escenas cortas de t1.js con los mismos ids: ep4-bar, ep4-clase, ep4-solo, ep4-local.
// Qué se aprende: los silencios (y el de corchea, el siete tumbado), el bombo a corcheas, el bombo en la «y»,
// el segundo ritmo de la radio (bombo en 1, «y de 2» y 3), el fill de corcheas, y la nueva de Leire con su bombo.
// Pasa: Modo Avión entra en el bar (Mikel y su caja de ritmos, «Cris»); en el local, pared con pared, la máquina se pierde y
// vosotros no; al otro lado de la pared alguien aplaude: Hugo.
import { IMG, N, A, L, I, BAR3, GARAJE, SOLO, LOCAL } from './molde.js';

const CLICK = { bpm: 70, click: true, banda: false };
const RITMO = { hh: 'xxxxxxxx', bd: 'x...x...', sd: '..x...x.' };
const Y2 = { hh: 'xxxxxxxx', bd: 'x..xx...', sd: '..x...x.' };     // bombo en 1, «y de 2» y 3: el segundo ritmo de la radio
const Y23 = { hh: 'xxxxxxxx', bd: 'x..x.x..', sd: '..x...x.' };    // bombo en 1, «y de 2» y «y de 3»: el de «Pizza de ayer»
const PUNK = { hh: 'xxxxxxxx', bd: 'x.x.x.x.', sd: '..x...x.' };
const REAC = { leire: 'animo', iker: 'rie', ane: 'rie' };
const SUC_NLM = [{ compas: 17, sello: '¡ESTRIBILLO!' }, { compas: 25, sello: 'PUENTE', color: '#60a5fa' }, { compas: 33, sello: '¡ESTRIBILLO!' }, { compas: 41, sello: '¡FINAL!', color: '#f97316' }];
const SUC_PIZ = [{ compas: 13, sello: '¡ESTRIBILLO!' }, { compas: 21, sello: 'PUENTE: solo el bajo', color: '#60a5fa' }, { compas: 25, sello: '¡ESTRIBILLO!' }, { compas: 33, sello: '¡FINAL!', color: '#f97316' }];
const M = (t, extra = {}) => N('MIKEL: «' + t + '»', extra); // Mikel, el cantante de Modo Avión, no tiene dibujo

export const EP4 = {
  // ================= 1 · EL BAR (viernes): Modo Avión entra en el bar =================
  'ep4-bar': {
    titulo: 'Episodio 4', sub: 'La «y»', ...BAR3,
    guion: [
      { pagina: [N('Al otro lado de la pared, alguien aplaude. Una sola persona. Despacio.', { foco: '50% 50%', zoom: 1.3 })] },
      { portada: { num: 'Episodio 4', titulo: 'La «y»', sub: 'CUA · Temporada 1', fondo: IMG('bar'), foco: '50% 90%' } },
      N('Anteriormente, en CUA…'),
      A('Repaso: si tensas un parche, ¿cómo suena?', 'mesa'),
      { elige: [
        { t: 'Más agudo.', r: A('Eso: más tenso, más agudo.', 'mesa') },
        { t: 'Más grave.', r: A('Al revés: más tenso, más agudo.', 'mesa') },
        { t: 'Igual.', r: A('No: el tono cambia.', 'mesa') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      { pagina: [
        N('Viernes. El bar. Faltan 17 días.', { foco: '50% 40%', zoom: 1.2 }),
        N('La puerta se abre. Entran cuatro chavales con el mismo flequillo, la misma camisa y cuatro aguas con gas. Modo Avión.', { foco: '10% 60%', zoom: 1.5, ono: '¡CLIC!' }),
        N('Detrás, con los cascos al cuello, Hugo. Saluda con la cabeza. Solo a ti.', { foco: '20% 60%', zoom: 1.7 }),
      ] },
      M('Nos han dicho que sois los de las pajitas.'),
      I('Nos han dicho que sois los de la caja de ritmos.', 'mesa', { cam: 'iker' }),
      M('Se llama Cris.'),
      I('Se llama trampa.', 'mesa', { cam: 'iker' }),
      N('TXOMIN, desde la barra, sin levantar la vista de su libreta: «En mi bar no se pelea. Pegáis menos que mis cómics.»'),
      L('Venga, tranquis. Que Modo Avión se ha venido por algo.', 'mesa', { cam: 'leire' }),
      M('Venimos a decir que somos vecinos de local. Pared con pared. Pasad a vernos. Y que en la castañada tocamos los primeros.'),
      A('Pasaremos. Con los oídos abiertos.', 'mesa', { cam: 'ane' }),
      N('Se van. Hugo, el último, se para en la puerta y mira tus pajitas en el vaso. No dice nada.'),
      // --- En la mesa: lo que se queda y lo que se calla
      A('Olvídalos. Hoy, en la mesa, una cosa nueva: tocar lo que no suena. Escucha: toco cuatro golpes, pero el tercero me lo callo.', 'mesa', { cam: 'ane' }),
      { jam: { ...CLICK, bpm: 70, compases: 2, patron: { mesa: 'xx.x' }, escucha: true, cuenta: true }, pista: 'Escucha: un, dos, (nada), cua' },
      { jam: { ...CLICK, bpm: 70, compases: 2, patron: { mesa: 'xx.x' }, escalera: [70, 80] }, pista: 'Mesa en 1, 2 y cua. El 3, silencio', ok: A('Eso es un silencio. Dura lo mismo que un golpe, pero no suena. Y cuesta el doble.', 'mesa'), otraVez: 'El tres se calla. Cuenta en voz alta. Otra vez.' },
      A('Y ahora el pulso partido en dos, en la mesa: izquierda en el número, derecha en la «y». Un-y, dos-y, tres-y, cua-y.', 'mesa'),
      { jam: { ...CLICK, bpm: 70, compases: 2, patron: { mesa: 'xxxxxxxx' }, sub: 2, escalera: [70, 80, 90] }, pista: 'Corcheas en la mesa: un-y, dos-y…', ok: A('Mañana el pie va a hacer lo mismo. Pero solo en la «y». Ya verás.', 'mesa'), otraVez: 'Izquierda en el número, derecha en la «y». Otra vez.' },
      { otra: 'Otra vez en la mesa' },
      { fin: '/cine/ep4-clase', boton: 'Seguir' },
    ],
  },

  // ================= 2 · LA CLASE (sábado, el garaje): los silencios y el bombo en la «y» =================
  'ep4-clase': {
    titulo: 'Episodio 4', sub: 'La «y»', ...GARAJE,
    guion: [
      { titulo: 'Episodio 4', sub: 'La «y»' },
      { pagina: [
        N('Sábado. Tu garaje. Ane llega con el cartel del concurso, lo desdobla y lo clava en la pared, al lado de la bici.', { foco: '20% 40%', zoom: 1.4 }),
        { pj: { ane: { pose: 'saluda', x: 55 } }, p: 'ane', t: 'Para que lo veas cada día. Diecisiete. Hoy vamos a tocar lo que no suena.' },
      ] },
      { cam: 'ane', poses: { ane: 'explica' } },
      A('Hoy vamos a tocar lo que no suena. Los silencios.', 'saluda'),
      { reel: 'silencio', p: 'ane', t: 'Un silencio dura lo mismo que una nota. El de corchea dura medio pulso y se escribe como un siete tumbado. Toca las casillas: cada una suena o se calla. Quien sabe callarse toca mejor que quien no.' },
      A('La caja con huecos: en el uno y el dos sí, en el tres no, en el cua sí. Como en la mesa, pero con baqueta.', 'senala', { pizarra: { patron: { sd: 'xx.x' }, etiquetas: true } }),
      { jam: { ...CLICK, bpm: 70, compases: 4, patron: { sd: 'xx.x' }, partitura: true, escalera: [70, 80] }, pista: 'Caja en 1, 2 y cua; silencio en el 3', ok: A('El silencio también se cuenta. Si no, se acorta.', 'rie'), otraVez: 'El tres se calla, pero se cuenta. Otra vez.' },
      // --- El bombo a corcheas y en la «y»
      A('El bombo en la «y»: entre los números, en medio del pulso. Primero, el pie a corcheas: en el número y en la «y».', 'explica', { pizarra: { patron: { bd: 'xxxxxxxx' }, sub: 2 } }),
      { jam: { ...CLICK, bpm: 60, compases: 4, patron: { bd: 'xxxxxxxx' }, sub: 2, partitura: true, escalera: [60, 70] }, pista: 'Bombo a corcheas: un-y, dos-y…', ok: A('Ahora, solo en la «y».', 'senala'), otraVez: 'Talón abajo, el pie suelto. Otra vez.' },
      { jam: { ...CLICK, bpm: 60, compases: 4, patron: { bd: '.x.x.x.x' }, sub: 2, partitura: true, escalera: [60, 70] }, pista: 'Bombo solo en la «y»', ok: A('Eso es el pie en la «y». Se nota que lo oyes.', 'rie'), otraVez: 'Casi. Cuenta «un-y, dos-y» y pisa solo en la «y».' },
      { elige: [
        { t: 'Entre los números.', r: A('Eso: la «y» cae entre los números, en medio del pulso.', 'rie') },
        { t: 'Encima del número.', r: A('No: encima del número está el pulso. La «y» va en medio.', 'base') },
        { t: 'Después del cuatro.', r: A('No: después del cuatro empieza otro compás. La «y» está entre medias.', 'base') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      // --- El segundo ritmo de la radio
      A('Y el que importa: bombo en el uno, en la «y» del dos, y en el tres. Charles a corcheas, caja en el dos y el cua. Es el segundo ritmo de la radio. Escúchalo.', 'explica', { pizarra: { patron: Y2, sub: 2 } }),
      { jam: { ...CLICK, bpm: 70, compases: 2, patron: Y2, sub: 2, escucha: true, partitura: true }, pista: 'Escucha: bombo en 1, «y de 2» y 3' },
      A('Capa a capa. Charles y bombo primero.', 'senala'),
      { jam: { ...CLICK, bpm: 70, compases: 4, patron: { hh: 'xxxxxxxx', bd: 'x..xx...' }, sub: 2, partitura: true, escalera: [70, 76] }, pista: 'Charles a corcheas y bombo en 1, «y de 2» y 3', ok: A('El bombo del medio cae justo después de la caja. Ahí está el truco.', 'rie'), otraVez: 'Uno… y-de-dos… tres. El charles no se para. Otra vez.' },
      { jam: { ...CLICK, bpm: 70, compases: 4, patron: Y2, sub: 2, partitura: true, escalera: [70, 76, 82] }, pista: 'El segundo ritmo de la radio', ok: A('Eso suena a radio. A radio de verdad.', 'rie'), otraVez: 'Casi. Caja en el dos, y el bombo justo después. Otra vez.' },
      { otra: 'Otra vez el ritmo' },
      // --- La nueva de Leire, por fin con su bombo
      A('¿Te acuerdas de la nueva de Leire, la que no encajaba? Le faltaba esto: bombo en el uno, y en la «y» del dos y la «y» del tres. Escúchala con la grabación.', 'explica', { pizarra: { patron: Y23, sub: 2 } }),
      { jam: { bpm: 84, compases: 8, cancion: 'pizza-de-ayer', desde: 5, patron: Y23, sub: 2, escucha: true, partitura: true }, pista: 'Escucha: la de Leire con su bombo' },
      { jam: { bpm: 84, compases: 8, cancion: 'pizza-de-ayer', desde: 5, patron: Y23, sub: 2, partitura: true, escalera: [84, 92] }, pista: 'La de Leire, la estrofa: bombo en 1, «y de 2» y «y de 3»', ok: A('Ahora sí encaja. Eso que has sentido se llama groove, y no se explica.', 'rie'), otraVez: 'Uno, y-de-dos, y-de-tres. Sigue el bajo: hace lo mismo. Otra vez.' },
      { otra: 'Otra vez la estrofa' },
      A('Entera, a noventa y dos, la velocidad de verdad. En el puente solo quedáis el bajo y tú con el charles.', 'explica'),
      { jam: { bpm: 92, compases: 34, abierto: true, cancion: 'pizza-de-ayer', desde: 1, patron: Y23, sub: 2, partitura: true, minimo: 0.5, sucesos: SUC_PIZ }, pista: '«Pizza de ayer» entera', ok: A('Entera. El martes se la enseñas a Leire. No le digas que ya te la sabes.', 'rie'), otraVez: 'Otra vez entera. Si te pierdes, charles y bombo en el uno hasta que vuelvas.' },
      { otra: 'Otra vez entera' },
      A('Me voy a pegar carteles de la castañada con Txomin. Tú: la «y», tres cosas, y el juego.', 'rie'),
      { sale: 'ane', cam: 'todos' },
      { fin: '/cine/ep4-solo', boton: 'Seguir' },
    ],
  },

  // ================= 3 · A SOLAS: contar en voz alta, el silencio, el repaso y el aguante =================
  'ep4-solo': {
    titulo: 'Episodio 4', sub: 'A solas', ...SOLO,
    guion: [
      { titulo: 'Episodio 4', sub: 'A solas' },
      N('Tú solo. Contar en voz alta: un-y, dos-y, tres-y, cua-y. Aunque te mires al espejo y te dé vergüenza.'),
      { jam: { ...CLICK, bpm: 70, compases: 4, patron: { hh: 'xxxxxxxx', bd: '.x.x.x.x' }, sub: 2, partitura: true, escalera: [70, 75, 80] }, pista: 'Charles a corcheas y bombo en la «y»', otraVez: 'Otra vez. Cuenta en voz alta.' },
      N('El segundo ritmo de la radio, subiendo mientras salga limpio.'),
      { jam: { ...CLICK, bpm: 70, compases: 4, patron: Y2, sub: 2, partitura: true, escalera: [70, 78, 86, 94] }, pista: 'Bombo en 1, «y de 2» y 3', otraVez: 'Otra vez. El bombo del medio, justo después de la caja.' },
      N('Y el desafío: el tercer compás, sin click.'),
      { jam: { ...CLICK, bpm: 76, compases: 4, patron: Y2, sub: 2, partitura: true, mudo: [2] }, pista: 'El tercer compás, sin click', otraVez: 'Otra vez. En el mudo, sigue contando por dentro.' },
      N('Repaso mezclado, sin parar a pensar: el ritmo básico, el de la «y», y el de Leire. Un compás de cada… no: cuatro de cada.'),
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: RITMO, sub: 2, partitura: true }, pista: 'El ritmo básico', otraVez: 'Otra vez.' },
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: Y2, sub: 2, partitura: true }, pista: 'El de la «y»', otraVez: 'Otra vez.' },
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: Y23, sub: 2, partitura: true }, pista: 'El de Leire', otraVez: 'Otra vez.' },
      N('Las manos, que no se olviden: dobles a corcheas, cuatro compases.'),
      { jam: { ...CLICK, bpm: 80, compases: 4, patron: { sd: 'xxxxxxxx' }, sub: 2, partitura: true, escalera: [80, 90] }, pista: 'Dobles: D D I I', otraVez: 'Otra vez, el segundo golpe que bote.' },
      N('El juego del final. El ritmo de la «y» desde setenta, cada dos compases más rápido, hasta que falles dos seguidos.'),
      { jam: { bpm: 70, click: true, aguante: true, subida: 4, cada: 2, patron: Y2, sub: 2, partitura: true }, pista: 'AGUANTE: el de la «y» acelera', ok: N('Apúntalo. El de la «y» aguanta menos que el básico: es normal.') },
      { otra: 'Otra vez', sigue: 'Ya está' },
      { pagina: [
        N('Al recoger, por la ventana del garaje, ves pasar a Hugo con una bolsa de Don Eusebio. Se para. Mira el cartel de la castañada clavado en tu pared.', { foco: '50% 50%', zoom: 1.4 }),
        N('Levanta la mano. Tú también. Faltan 16 días.', { foco: '50% 50%', zoom: 1.6 }),
      ] },
      { fin: '/cine/ep4-local', boton: 'Seguir' },
    ],
  },

  // ================= 4 · EL ENSAYO (martes, el local): la pared =================
  'ep4-local': {
    titulo: 'Episodio 4', sub: 'La pared', ...LOCAL,
    guion: [
      { titulo: 'Episodio 4', sub: 'La pared' },
      { pagina: [
        N('Martes. El local. Faltan 16 días.', { foco: '50% 60%' }),
        N('A través de la pared se oye una caja de ritmos: perfecta, sin una nota fuera de sitio.', { foco: '10% 40%', zoom: 1.8, ono: 'TSS TSS TSS' }),
        { pj: { iker: { pose: 'susto', x: 50 } }, p: 'iker', t: 'Qué asco. Es como vivir al lado de una batidora.' },
        { pj: { leire: { pose: 'rie', x: 50 } }, p: 'leire', t: 'Una batidora que clava el tempo.', zoom: 1.3 },
      ] },
      { cam: 'ane', poses: { ane: 'toca', iker: 'toca', leire: 'base' } },
      A('Tocad encima. Si nos oyen, que nos oigan. «Ni la miras», el estribillo, con el bombo en la «y». A noventa.', 'senala', { cam: 'ane', pizarra: { patron: Y2, sub: 2 } }),
      { jam: { bpm: 90, compases: 8, cancion: 'ni-la-miras', desde: 17, patron: Y2, sub: 2, partitura: true,
        sucesos: [{ compas: 4, sello: 'LA MÁQUINA SE PIERDE…', color: '#fb923c' }, { compas: 6, poses: { leire: 'animo' }, dice: { p: 'leire', t: '¡Se han perdido! ¡Nosotros no!' } }] },
        pista: 'El estribillo con el bombo en la «y», encima de la pared', reac: REAC, ok: L('¡Esto es otro mundo!', 'animo'), otraVez: 'Casi. Mira el charles y deja que el pie entre en la «y».' },
      A('¿Os habéis dado cuenta? La caja de ritmos de la pared se ha quedado atrás. Y nosotros no.', 'explica', { cam: 'ane' }),
      I('Porque nos oímos entre nosotros.', 'brazos', { cam: 'iker' }),
      L('Un tío con una caja no oye a nadie.', 'rie', { cam: 'leire' }),
      // --- La de Leire, por fin
      L('¿Y la mía? ¿La que no encajaba?', 'base', { cam: 'leire' }),
      A('Tócasela.', 'rie', { cam: 'ane' }),
      { jam: { bpm: 92, compases: 8, cancion: 'pizza-de-ayer', desde: 5, patron: Y23, sub: 2, partitura: true }, pista: 'La de Leire, la estrofa, con su bombo', reac: { leire: 'animo', iker: 'susto' }, ok: L('¡ESO! ¡Eso era! ¿Desde cuándo…? Ane. Desde cuándo.', 'animo'), otraVez: 'Uno, y-de-dos, y-de-tres. Sigue el bajo. Otra vez.' },
      A('Desde el sábado. Entera, que ya se la sabe.', 'rie', { cam: 'ane' }),
      { jam: { bpm: 92, compases: 34, abierto: true, cancion: 'pizza-de-ayer', desde: 1, patron: Y23, sub: 2, partitura: true, minimo: 0.5, sucesos: SUC_PIZ }, pista: '«Pizza de ayer» entera, con la banda', reac: REAC, ok: L('Tiene nombre. «Pizza de ayer». Por el local. Y por Iker.', 'animo'), otraVez: 'Otra vez entera. En el puente, charles y bajo solos.' },
      { otra: 'Otra vez «Pizza de ayer»' },
      I('¿Por Iker? ¿Por qué por Iker?', 'susto', { cam: 'iker' }),
      L('Tú ya lo sabes.', 'rie', { cam: 'leire' }),
      // --- El fill de corcheas y las otras
      A('Un fill de corcheas para cerrar: caja en cada corchea del último compás. Con «Ni la miras», cuatro compases.', 'senala', { cam: 'ane', pizarra: { patron: { sd: 'xxxxxxxx' }, sub: 2 } }),
      { jam: { bpm: 80, compases: 4, cancion: 'ni-la-miras', desde: 13, patron: Y2, sub: 2, ultimo: { hh: 'x.x.x.x.', bd: 'x.......', sd: 'xxxxxxxx' }, partitura: true, sucesos: [{ compas: 4, sello: '¡FILL DE CORCHEAS!', color: '#fde047' }] }, pista: 'Último compás: caja en cada corchea', ok: L('¡Brutal!', 'animo'), otraVez: 'Casi. En el último compás, caja en las ocho corcheas.' },
      A('Y las de la castañada, enteras, que faltan dieciséis días. «Ni la miras» con el bombo en la «y» en todo.', 'explica', { cam: 'ane' }),
      { jam: { bpm: 80, compases: 42, abierto: true, cancion: 'ni-la-miras', desde: 1, patron: Y2, sub: 2, partitura: true, minimo: 0.5, sucesos: SUC_NLM }, pista: '«Ni la miras» entera, bombo en la «y»', reac: REAC, ok: A('Con la «y» suena a canción de verdad. Antes sonaba a ejercicio.', 'rie'), otraVez: 'Otra vez entera. Charles sin parar, y el pie entra en la «y».' },
      { otra: 'Otra vez entera' },
      I('La mía, que la máquina de al lado no sabe tocar punk.', 'brazos', { cam: 'iker' }),
      { jam: { bpm: 96, compases: 36, abierto: true, cancion: 'la-furgoneta', desde: 1, patron: PUNK, sub: 2, partitura: true, minimo: 0.5, sucesos: [{ compas: 13, sello: '¡ESTRIBILLO!' }, { compas: 21, sello: '¡PARADA!', color: '#f97316' }, { compas: 27, sello: '¡ESTRIBILLO!' }, { compas: 35, sello: '¡FINAL!', color: '#f97316' }] }, pista: '«La furgoneta» entera', reac: REAC, ok: I('Que se oiga al otro lado. Que se oiga en Berlín.', 'rie'), otraVez: 'Bombo en los cuatro y el charles sin parar. Otra vez.' },
      { otra: 'Otra vez «La furgoneta»' },
      // --- Preguntas
      L('¿Dónde cae la «y»?', 'base', { cam: 'leire' }),
      { elige: [
        { t: 'En medio del pulso, entre los números', r: L('¡Esa! Entre medias.', 'animo') },
        { t: 'Encima del número', r: A('No: encima del número está el pulso. La «y» va en medio.') },
        { t: 'Al final del compás', r: A('No: hay una «y» en cada pulso, en medio.') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      I('¿Y cuánto dura un silencio de corchea?', 'brazos', { cam: 'iker' }),
      { elige: [
        { t: 'Medio pulso, como una corchea', r: I('Correcto. Y se escribe como un siete tumbado. Lo sé porque Ane me lo dijo tres veces.', 'rie') },
        { t: 'Un pulso entero', r: A('No: medio pulso. El de negra dura el pulso entero.') },
        { t: 'Lo que quieras', r: L('Ojalá. Medio pulso, y se cuenta.', 'rie') },
      ], bien: 0, defecto: 0, tiempo: 12 },
      // --- Hugo
      N('Al otro lado de la pared, la caja de ritmos se ha callado. Y alguien aplaude. Una persona. Despacio.'),
      A('Hugo. Siempre es Hugo.', 'base', { cam: 'ane' }),
      I('¿Quién es Hugo?', 'susto', { cam: 'iker' }),
      A('El batería de Modo Avión. El del click. El único de ellos que escucha.', 'explica', { cam: 'ane' }),
      L('Si escucha, ya nos ha oído. Con la «y» y todo.', 'animo', { cam: 'leire' }),
      N('Faltan 16 días. En la pared, los aplausos paran. Y la caja de ritmos vuelve a empezar, un pelín más rápido.'),
      { musica: 'suave', cam: 'todos', fin: '/', boton: 'Volver al garaje' },
    ],
  },
};
