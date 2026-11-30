// Contenido de teoría (estilo Duolingo): unidades → lecciones → tarjetas de teoría + preguntas.
// Tipos de pregunta:
//   elige: { t:'elige', q, ops:[...], ok: índice, exp }
//   vf:    { t:'vf', q, ok: true|false, exp }
//   pares: { t:'pares', q, pares: [[izq, der], ...] }
//   ver:   { t:'ver', q, masks:[4 máscaras], ops, ok, exp }  → se ve un compás y eliges qué es
//   oir:   { t:'oir', q, masks, nivel }                     → suena un compás y eliges cuál es
// Las máscaras son 4 bits por pulso (semicorcheas): 8 = negra, 10 = corcheas, 15 = semicorcheas, 0 = silencio.

export const UNIDADES = [
  {
    id: 'bateria', titulo: 'La batería', color: 'red', icono: 'drum',
    lecciones: [
      {
        id: 'piezas', titulo: 'Las piezas',
        tarjetas: [
          { t: 'Bombo', x: 'El tambor grande del suelo. Se toca con el pie (el derecho si eres diestro) a través del pedal. Da los graves.' },
          { t: 'Caja', x: 'El tambor del centro, entre tus piernas. Debajo lleva el bordonero: unos alambres que vibran contra el parche de abajo y le dan ese sonido seco y chasqueante.' },
          { t: 'Toms', x: 'Los toms aéreos van montados sobre el bombo o en un soporte. El timbal base (o «goliat») es el tom grande que va de pie en el suelo: el más grave.' },
          { t: 'Platos', x: 'Charles o hi-hat (dos platos que se abren y cierran con el pie izquierdo), crash para los acentos y ride para marcar el ritmo.' },
        ],
        preguntas: [
          { t: 'elige', q: 'Si eres diestro, ¿qué tocas con el pie derecho?', ops: ['El bombo', 'El charles', 'La caja', 'El ride'], ok: 0 },
          { t: 'vf', q: 'La caja lleva bordonero: unos alambres que vibran contra el parche de abajo.', ok: true },
          { t: 'pares', q: 'Une cada pieza con lo suyo', pares: [['Bombo', 'Pedal y graves'], ['Caja', 'Bordonero'], ['Charles', 'Dos platos con pedal'], ['Timbal base', 'Tom grande de pie']] },
          { t: 'elige', q: '¿Qué otro nombre tiene el hi-hat?', ops: ['Charles', 'Splash', 'Goliat', 'Ride'], ok: 0 },
          { t: 'vf', q: 'El timbal base es el tom más agudo de la batería.', ok: false, exp: 'Es el más grave: es el más grande.' },
          { t: 'elige', q: 'Si sueltas el bordonero, la caja suena…', ops: ['Más parecida a un tom', 'Igual', 'Más aguda y metálica', 'No suena'], ok: 0 },
        ],
      },
      {
        id: 'postura', titulo: 'Montaje y postura',
        tarjetas: [
          { t: 'El sillín', x: 'A una altura en la que los muslos queden casi paralelos al suelo o un poco hacia abajo. Así los pies tienen fuerza y no se cansan.' },
          { t: 'Todo a mano', x: 'Espalda recta y hombros sueltos. Coloca caja, toms y platos de forma que llegues sin estirarte ni girar el cuerpo de más.' },
          { t: 'Diestros y zurdos', x: 'Un diestro suele tener el charles a la izquierda (pie izquierdo) y el ride a la derecha. Un zurdo, al revés.' },
          { t: 'Cuida tus oídos', x: 'Una batería acústica supera fácilmente los 100 decibelios. Usa tapones para músicos: bajan el volumen sin estropear el sonido.' },
        ],
        preguntas: [
          { t: 'vf', q: 'Conviene usar tapones para tocar la batería acústica.', ok: true },
          { t: 'elige', q: 'Un batería diestro suele tener el charles…', ops: ['A la izquierda', 'A la derecha', 'Delante del bombo', 'Detrás'], ok: 0 },
          { t: 'elige', q: '¿Qué altura de sillín es buena?', ops: ['Muslos casi paralelos al suelo', 'Rodillas por encima de la cadera', 'Lo más alto posible', 'Lo más bajo posible'], ok: 0 },
          { t: 'vf', q: 'Si tienes que estirarte para llegar a un plato, mejor: así ganas flexibilidad.', ok: false, exp: 'Acércalo. Estirarte te desequilibra y cansa.' },
          { t: 'elige', q: 'Si eres diestro, ¿con qué pie tocas el pedal del charles?', ops: ['Izquierdo', 'Derecho', 'Con los dos', 'No se toca con el pie'], ok: 0 },
        ],
      },
      {
        id: 'tipos', titulo: 'Tipos y medidas',
        tarjetas: [
          { t: 'Acústica, electrónica, híbrida', x: 'La acústica tiene tambores de madera o metal. La electrónica usa pads de goma o malla y un módulo que suena por cascos. La híbrida mezcla las dos: una acústica con algún pad o con triggers.' },
          { t: '4 o 5 piezas', x: 'Se cuentan los tambores. Una de 4 piezas: bombo, caja, un tom y timbal base (muy de jazz y rock clásico). La de 5 piezas, con dos toms aéreos, es la más común para empezar.' },
          { t: 'Medidas en pulgadas', x: 'Caja casi siempre de 14". Bombo de 20" o 22" (en jazz, 18"). Toms de 10" y 12", y timbal base de 14" o 16".' },
          { t: 'Maderas del casco', x: 'Arce (maple): sonido cálido y equilibrado. Abedul (birch): más ataque, muy usado para grabar. Caoba: cálido y grave. Las cajas de metal (acero, latón, bronce) suenan más brillantes.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Qué medida es la más típica en una caja?', ops: ['14"', '10"', '22"', '8"'], ok: 0 },
          { t: 'elige', q: 'Una batería de 5 piezas tiene…', ops: ['Bombo, caja, dos toms aéreos y timbal base', 'Bombo, caja y tres platos', 'Cinco toms', 'Bombo, caja, charles, crash y ride'], ok: 0 },
          { t: 'vf', q: 'Las medidas de los tambores y platos se dan en pulgadas.', ok: true },
          { t: 'vf', q: 'Un bombo de jazz suele ser más grande que uno de rock.', ok: false, exp: 'Al revés: en jazz se usan bombos pequeños (18"); en rock, de 22".' },
          { t: 'elige', q: 'Madera de casco con mucho ataque, muy usada para grabar:', ops: ['Abedul', 'Pino', 'Corcho', 'Bambú'], ok: 0 },
          { t: 'pares', q: 'Une cada tipo con lo suyo', pares: [['Acústica', 'Cascos de madera o metal'], ['Electrónica', 'Pads y módulo'], ['Híbrida', 'Acústica con pads'], ['Caja de metal', 'Sonido brillante']] },
        ],
      },
    ],
  },
  {
    id: 'baquetas', titulo: 'Baquetas', color: 'orange', icono: 'sticks',
    lecciones: [
      {
        id: 'tamanos', titulo: 'Tamaños: 7A, 5A, 5B, 2B',
        tarjetas: [
          { t: 'El número', x: 'Indica el grosor, al revés de lo que parece: cuanto más bajo, más gruesa. Una 2B es más gruesa que una 5B, y una 5A más que una 7A.' },
          { t: 'La letra', x: 'Viene de su uso original: A de orquesta, B de banda y S de calle (street, bandas de desfile). Las B suelen ser algo más gruesas que las A del mismo número.' },
          { t: 'Cuál elegir', x: '7A: fina y ligera, para jazz o poco volumen. 5A: la más usada, la típica para empezar. 5B: algo más gruesa, rock. 2B: gruesa y pesada, mucho volumen o para coger fuerza.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Cuál es la más gruesa?', ops: ['2B', '5B', '5A', '7A'], ok: 0 },
          { t: 'elige', q: '¿Qué baqueta es la más típica para empezar?', ops: ['5A', '2B', '7A', 'Escobillas'], ok: 0 },
          { t: 'vf', q: 'Una 7A es más fina que una 5A.', ok: true },
          { t: 'pares', q: 'Une cada baqueta con su uso', pares: [['7A', 'Fina, jazz'], ['5A', 'Estándar'], ['5B', 'Más gruesa, rock'], ['2B', 'Gruesa y pesada']] },
          { t: 'elige', q: '¿De dónde viene la letra «B»?', ops: ['De banda', 'De batería', 'De bombo', 'De blues'], ok: 0 },
        ],
      },
      {
        id: 'maderas', titulo: 'Maderas y puntas',
        tarjetas: [
          { t: 'Hickory (nogal americano)', x: 'La madera más común. Flexible, resistente y absorbe bien las vibraciones: la mano se cansa menos.' },
          { t: 'Arce (maple)', x: 'Más ligera y rápida. Suena más suave, pero se desgasta antes.' },
          { t: 'Roble (oak)', x: 'Más densa y pesada. Dura mucho y transmite más vibración a la mano.' },
          { t: 'Puntas', x: 'De madera: sonido cálido (oliva, barril, redonda o lágrima cambian el sonido en los platos). De nylon: más brillo en los platos y no se astillan.' },
          { t: 'Otras', x: 'Escobillas para jazz y baladas. Varillas (rods) para tocar con poco volumen. Mazas para redobles en platos y timbales.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Qué madera es la más común en baquetas?', ops: ['Hickory', 'Roble', 'Arce', 'Pino'], ok: 0 },
          { t: 'elige', q: 'Quieres una baqueta muy ligera. ¿Qué madera eliges?', ops: ['Arce', 'Roble', 'Hickory', 'Ébano'], ok: 0 },
          { t: 'elige', q: '¿Cuál es la más densa y pesada?', ops: ['Roble', 'Arce', 'Hickory', 'Bambú'], ok: 0 },
          { t: 'vf', q: 'Las puntas de nylon suenan más brillantes en los platos.', ok: true },
          { t: 'elige', q: 'Concierto acústico en un bar pequeño, con poco volumen. ¿Qué usas?', ops: ['Varillas (rods)', 'Baquetas 2B', 'Mazas', 'Baquetas de roble'], ok: 0 },
          { t: 'pares', q: 'Une cada una con su uso', pares: [['Escobillas', 'Jazz y baladas'], ['Mazas', 'Redobles en platos'], ['Varillas', 'Poco volumen'], ['Punta de nylon', 'No se astilla']] },
        ],
      },
    ],
  },
  {
    id: 'platos', titulo: 'Platos', color: 'yellow', icono: 'disc',
    lecciones: [
      {
        id: 'tipos', titulo: 'Tipos de platos',
        tarjetas: [
          { t: 'Charles (hi-hat)', x: 'Dos platos enfrentados, normalmente de 14". Se tocan cerrados, abiertos o pisando el pedal.' },
          { t: 'Crash', x: 'Para acentos y golpes fuertes, por ejemplo al empezar un estribillo. Suelen medir entre 16" y 18".' },
          { t: 'Ride', x: 'El más grande (20"–22"). Sirve para marcar el ritmo con un sonido definido. Su centro abultado se llama campana.' },
          { t: 'Splash y china', x: 'El splash es pequeño (8"–12"), para efectos cortos. El china tiene el borde vuelto hacia arriba y un sonido sucio y agresivo.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Qué plato usas para marcar el ritmo en un estribillo de rock o en jazz?', ops: ['Ride', 'Splash', 'China', 'Ninguno'], ok: 0 },
          { t: 'elige', q: 'El centro abultado de un plato se llama…', ops: ['Campana', 'Copa', 'Botón', 'Ombligo'], ok: 0 },
          { t: 'elige', q: 'Plato pequeño para efectos cortos:', ops: ['Splash', 'Ride', 'Crash', 'Charles'], ok: 0 },
          { t: 'vf', q: 'El china tiene el borde vuelto hacia arriba y suena agresivo.', ok: true },
          { t: 'elige', q: 'Tamaño más típico de un charles:', ops: ['14"', '8"', '22"', '30"'], ok: 0 },
          { t: 'pares', q: 'Une cada plato con su uso', pares: [['Crash', 'Acentos'], ['Ride', 'Marcar el ritmo'], ['Splash', 'Efecto corto'], ['China', 'Sonido agresivo']] },
        ],
      },
      {
        id: 'aleaciones', titulo: 'De qué están hechos',
        tarjetas: [
          { t: 'B20', x: 'Bronce con 80 % de cobre y 20 % de estaño. Es la aleación de los platos profesionales: sonido rico y complejo.' },
          { t: 'B8', x: '92 % de cobre y 8 % de estaño. Más brillante y más barato: gama de iniciación y media.' },
          { t: 'Latón', x: 'El más básico, el de muchos sets de iniciación. Suena más pobre.' },
          { t: 'Cuídalos', x: 'Golpea el crash de refilón, nunca con el canto de la baqueta en perpendicular al borde: así se rajan. No aprietes la palomilla del todo y usa fieltros para que vibre libre.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Cuánto estaño tiene el bronce B20?', ops: ['20 %', '80 %', '8 %', '50 %'], ok: 0 },
          { t: 'elige', q: 'El bronce B8 lleva…', ops: ['92 % cobre y 8 % estaño', '80 % cobre y 20 % estaño', '8 % cobre', 'Solo latón'], ok: 0 },
          { t: 'vf', q: 'Golpear el crash de frente con el canto, en perpendicular al borde, hace que dure más.', ok: false, exp: 'Al contrario: así se rajan. Golpéalo de refilón.' },
          { t: 'elige', q: 'Para que el plato vibre libre conviene…', ops: ['No apretar la palomilla del todo y usar fieltros', 'Apretarlo al máximo', 'Quitar los fieltros', 'Pegarle cinta'], ok: 0 },
          { t: 'vf', q: 'Los platos de latón son los más básicos.', ok: true },
        ],
      },
      {
        id: 'tecnicas', titulo: 'Cómo se tocan',
        tarjetas: [
          { t: 'Charles cerrado y abierto', x: 'Cerrado suena corto y seco. Si levantas un poco el pie, se abre y suena largo; vuelves a cerrarlo con el pie para cortarlo.' },
          { t: 'Pisar el charles', x: 'Pisando el pedal sin baqueta suena un «chick». En jazz se pisa en el 2 y el 4 mientras las manos tocan el ride.' },
          { t: 'Ride: cuerpo y campana', x: 'En el cuerpo, el sonido es definido y limpio. En la campana, corto, brillante y cortante: muy de funk y latino.' },
          { t: 'Choke', x: 'Golpeas el crash y lo agarras con la mano enseguida para cortarlo en seco. Queda muy bien en finales y cortes de la banda.' },
          { t: 'Punta u hombro', x: 'Con la punta de la baqueta el sonido es definido. Con el hombro (la parte gruesa) en el borde del charles o del crash, sale más volumen y cuerpo.' },
        ],
        preguntas: [
          { t: 'elige', q: 'Agarrar el crash con la mano justo después de golpearlo se llama…', ops: ['Choke', 'Flam', 'Rimshot', 'Splash'], ok: 0 },
          { t: 'elige', q: 'En jazz, el pedal del charles se suele pisar en…', ops: ['El 2 y el 4', 'Solo el 1', 'Cada semicorchea', 'Nunca'], ok: 0 },
          { t: 'vf', q: 'El charles abierto suena más largo que cerrado.', ok: true },
          { t: 'elige', q: 'Quieres un sonido corto y brillante en el ride. ¿Dónde tocas?', ops: ['En la campana', 'En el soporte', 'Por debajo', 'En el fieltro'], ok: 0 },
          { t: 'pares', q: 'Une cada técnica con su sonido', pares: [['Charles cerrado', 'Corto y seco'], ['Charles abierto', 'Largo'], ['Campana', 'Brillante'], ['Choke', 'Corte en seco']] },
        ],
      },
    ],
  },
  {
    id: 'parches', titulo: 'Parches y afinación', color: 'blue', icono: 'target',
    lecciones: [
      {
        id: 'parches', titulo: 'Parches',
        tarjetas: [
          { t: 'Batidor y resonante', x: 'El batidor es el que golpeas. El resonante está al otro lado: abajo en caja y toms, y delante en el bombo (a veces con un agujero).' },
          { t: 'Una o dos capas', x: 'Una capa: sonido abierto, con brillo y armónicos (jazz, pop). Dos capas: más grave, controlado y resistente (rock).' },
          { t: 'Arenado o transparente', x: 'El arenado (coated) es blanco y rugoso: sonido cálido, y es el que necesitas para las escobillas. El transparente (clear) tiene más ataque y brillo.' },
        ],
        preguntas: [
          { t: 'elige', q: 'El parche que golpeas se llama…', ops: ['Batidor', 'Resonante', 'Bordonero', 'Aro'], ok: 0 },
          { t: 'elige', q: 'Para tocar con escobillas necesitas un parche…', ops: ['Arenado', 'Transparente', 'De dos capas', 'Cualquiera'], ok: 0 },
          { t: 'elige', q: 'Un parche de dos capas suena…', ops: ['Más grave y controlado', 'Más agudo y abierto', 'Igual que uno de una capa', 'Metálico'], ok: 0 },
          { t: 'vf', q: 'En el bombo, el parche resonante es el de delante.', ok: true },
          { t: 'pares', q: 'Une cada parche con lo suyo', pares: [['Batidor', 'El que golpeas'], ['Resonante', 'El del otro lado'], ['Arenado', 'Para escobillas'], ['Transparente', 'Más brillo y ataque']] },
        ],
      },
      {
        id: 'afinar', titulo: 'Afinar',
        tarjetas: [
          { t: 'Primero a mano', x: 'Coloca el parche y aprieta todos los tensores con los dedos, por igual, hasta que toquen el aro.' },
          { t: 'En estrella', x: 'Con la llave, aprieta en estrella (cruzando al tensor de enfrente), nunca en círculo. Así el parche baja recto.' },
          { t: 'Poco a poco', x: 'Más o menos un cuarto de vuelta cada vez. Más tensión = más agudo. Golpea suave a 2–3 cm de cada tensor y compara: todos deberían sonar igual.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿En qué orden aprietas los tensores?', ops: ['En estrella, cruzando', 'En círculo', 'Primero uno al máximo', 'Da igual'], ok: 0 },
          { t: 'vf', q: 'Más tensión en el parche = sonido más agudo.', ok: true },
          { t: 'elige', q: '¿Cuánto giras la llave cada vez?', ops: ['Un cuarto de vuelta, más o menos', 'Tres vueltas', 'Hasta que no gire', 'Media vuelta siempre'], ok: 0 },
          { t: 'elige', q: '¿Cómo sabes si el parche está igualado?', ops: ['Golpeando suave junto a cada tensor y comparando', 'Mirándolo', 'Contando las vueltas', 'Apretando con el dedo en el centro'], ok: 0 },
          { t: 'vf', q: 'Se afina apretando un tensor al máximo y luego el siguiente.', ok: false, exp: 'Poco a poco y en estrella, para que el parche quede recto.' },
        ],
      },
      {
        id: 'sordinas', titulo: 'Controlar el sonido',
        tarjetas: [
          { t: 'Armónicos', x: 'Un tambor da una nota principal y muchos armónicos: ese «ring» que sigue sonando después del golpe. A veces queremos menos.' },
          { t: 'Geles y anillos', x: 'Unos geles adhesivos o un aro de plástico encima del parche quitan armónicos sin apagar del todo el tambor.' },
          { t: 'El bombo', x: 'Una almohada o manta dentro, rozando un poco el parche, le da el sonido seco y con pegada del rock y el pop. El agujero del resonante deja salir el aire y sirve para meter un micro.' },
          { t: 'Primero afina', x: 'Mucha sordina tapa un tambor mal afinado, pero lo deja apagado. Afina bien y pon solo la sordina que haga falta.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Para qué sirven los geles en el parche?', ops: ['Para quitar armónicos', 'Para afinar más agudo', 'Para que no se rompa', 'Para decorar'], ok: 0 },
          { t: 'vf', q: 'Una almohada dentro del bombo le da un sonido más seco.', ok: true },
          { t: 'elige', q: 'El agujero del parche resonante del bombo sirve para…', ops: ['Dejar salir aire y meter un micro', 'Que suene más agudo', 'Gastar menos parche', 'Colgarlo'], ok: 0 },
          { t: 'vf', q: 'Si un tambor suena mal, lo mejor es llenarlo de sordina sin afinarlo.', ok: false, exp: 'Primero afina. La sordina es para retocar, no para tapar.' },
          { t: 'elige', q: 'Lo que sigue vibrando después del golpe son…', ops: ['Los armónicos', 'Los acentos', 'Los silencios', 'Las plicas'], ok: 0 },
        ],
      },
    ],
  },
  {
    id: 'lectura', titulo: 'Lectura rítmica', color: 'green', icono: 'music',
    lecciones: [
      {
        id: 'figuras', titulo: 'Las figuras',
        tarjetas: [
          { t: 'El compás de 4/4', x: 'Es el más común: 4 pulsos por compás y cada pulso vale una negra.' },
          { t: 'Cuánto dura cada una', x: 'Redonda: 4 pulsos. Blanca: 2. Negra: 1. Corchea: medio pulso (2 por negra). Semicorchea: un cuarto de pulso (4 por negra).' },
          { t: 'Silencios', x: 'Cada figura tiene su silencio, que dura lo mismo pero no se toca.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Cuántos pulsos dura una blanca en 4/4?', ops: ['2', '1', '4', '½'], ok: 0 },
          { t: 'elige', q: '¿Cuántas corcheas caben en una negra?', ops: ['2', '4', '1', '3'], ok: 0 },
          { t: 'elige', q: '¿Cuántas semicorcheas hay en un compás de 4/4?', ops: ['16', '8', '4', '12'], ok: 0 },
          { t: 'ver', q: '¿Qué hay en este compás?', masks: [8, 8, 8, 8], ops: ['Cuatro negras', 'Ocho corcheas', 'Dieciséis semicorcheas', 'Una redonda'], ok: 0 },
          { t: 'ver', q: '¿Qué hay en este compás?', masks: [10, 10, 10, 10], ops: ['Ocho corcheas', 'Cuatro negras', 'Dieciséis semicorcheas', 'Cuatro blancas'], ok: 0 },
          { t: 'pares', q: 'Une cada figura con lo que dura', pares: [['Redonda', '4 pulsos'], ['Blanca', '2 pulsos'], ['Negra', '1 pulso'], ['Corchea', '½ pulso']] },
          { t: 'oir', q: '¿Cuál suena?', masks: [8, 10, 8, 10], nivel: 1 },
        ],
      },
      {
        id: 'contar', titulo: 'Contar y escuchar',
        tarjetas: [
          { t: 'Contar corcheas', x: '«1 y 2 y 3 y 4 y». Los números caen en el pulso; la «y», justo en medio.' },
          { t: 'Contar semicorcheas', x: 'Muchos profes cuentan «1 e y a, 2 e y a…». La «y» sigue cayendo en medio del pulso.' },
          { t: 'El puntillo', x: 'Añade a la nota la mitad de su valor. Una corchea con puntillo dura 3 semicorcheas.' },
          { t: 'La síncopa', x: 'Un acento o una nota que cae en una parte débil y se alarga sobre la fuerte. Da sensación de empuje.' },
        ],
        preguntas: [
          { t: 'oir', q: '¿Cuál suena?', masks: [10, 8, 10, 8], nivel: 1 },
          { t: 'vf', q: 'El puntillo añade a la nota la mitad de su valor.', ok: true },
          { t: 'ver', q: 'En el primer pulso hay una corchea con puntillo y una semicorchea. ¿Cuánto dura la corchea con puntillo?', masks: [9, 8, 9, 8], ops: ['3 semicorcheas', '2 semicorcheas', '4 semicorcheas', '1 pulso y medio'], ok: 0 },
          { t: 'elige', q: 'Contando «1 e y a», ¿qué sílaba cae justo en medio del pulso?', ops: ['y', 'e', 'a', '1'], ok: 0 },
          { t: 'oir', q: '¿Cuál suena?', masks: [8, 15, 8, 15], nivel: 2 },
          { t: 'oir', q: '¿Cuál suena?', masks: [10, 11, 10, 14], nivel: 2 },
        ],
      },
      {
        id: 'silencios', titulo: 'Silencios y contratiempos',
        tarjetas: [
          { t: 'El silencio también cuenta', x: 'Un silencio dura lo mismo que su figura, pero no se toca. Hay que seguir contando por dentro.' },
          { t: 'Contratiempo', x: 'Tocar en la «y» con silencio en el pulso. Suena a empuje: lo usan el reggae, el ska y muchos charles de disco.' },
          { t: 'Truco', x: 'Cuenta en voz alta «1 y 2 y…» y toca solo donde toque. Si te pierdes, marca el pulso con el pie.' },
        ],
        preguntas: [
          { t: 'vf', q: 'Un silencio dura lo mismo que su figura, pero no se toca.', ok: true },
          { t: 'ver', q: 'En este compás, ¿dónde caen las notas?', masks: [2, 2, 2, 2], ops: ['En las «y» (contratiempo)', 'En los pulsos', 'En todas las semicorcheas', 'Solo en el 1'], ok: 0 },
          { t: 'elige', q: 'Tocar en la «y» con silencio en el pulso se llama…', ops: ['Contratiempo', 'Redoble', 'Flam', 'Puntillo'], ok: 0 },
          { t: 'oir', q: '¿Cuál suena?', masks: [10, 2, 10, 2], nivel: 2 },
          { t: 'oir', q: '¿Cuál suena?', masks: [12, 8, 12, 8], nivel: 2 },
          { t: 'oir', q: '¿Cuál suena?', masks: [9, 9, 8, 8], nivel: 2 },
        ],
      },
    ],
  },
  {
    id: 'compas', titulo: 'Tempo y compás', color: 'cyan', icono: 'clock',
    lecciones: [
      {
        id: 'metronomo', titulo: 'El tempo y el metrónomo',
        tarjetas: [
          { t: 'BPM', x: 'Pulsos por minuto. A 60 BPM suena un pulso cada segundo; a 120, dos por segundo.' },
          { t: 'Palabras italianas', x: 'En las partituras el tempo también se escribe con palabras: Largo (muy lento), Adagio (lento), Andante (al paso), Moderato, Allegro (rápido) y Presto (muy rápido).' },
          { t: 'El metrónomo', x: 'Johann Maelzel lo patentó en 1815, y Beethoven fue de los primeros en poner números de metrónomo en sus obras.' },
          { t: 'Cómo coger velocidad', x: 'Empieza a un tempo en el que salga limpio y sube poco a poco, de 4 en 4 o de 5 en 5. Es lo que hace Speed.' },
        ],
        preguntas: [
          { t: 'elige', q: 'A 60 BPM, ¿cuántos pulsos suenan por segundo?', ops: ['1', '2', '6', '60'], ok: 0 },
          { t: 'elige', q: '120 BPM son…', ops: ['2 pulsos por segundo', '1 pulso por segundo', '12 pulsos por segundo', 'Medio pulso por segundo'], ok: 0 },
          { t: 'elige', q: '¿Cuál de estas indicaciones es la más rápida?', ops: ['Presto', 'Andante', 'Adagio', 'Largo'], ok: 0 },
          { t: 'pares', q: 'Une cada palabra con su tempo', pares: [['Largo', 'Muy lento'], ['Andante', 'Al paso'], ['Allegro', 'Rápido'], ['Presto', 'Muy rápido']] },
          { t: 'vf', q: 'Para coger velocidad conviene empezar lento y subir poco a poco.', ok: true },
          { t: 'elige', q: '¿Quién patentó el metrónomo en 1815?', ops: ['Maelzel', 'Beethoven', 'Mozart', 'Ludwig'], ok: 0 },
        ],
      },
      {
        id: 'compases', titulo: 'Tipos de compás',
        tarjetas: [
          { t: 'Los dos números', x: 'El de arriba dice cuántos pulsos hay en el compás. El de abajo, qué figura vale cada pulso: 4 = negra, 8 = corchea.' },
          { t: '4/4, 3/4 y 2/4', x: '4/4 es el de casi todo el pop y el rock. 3/4 es el del vals. 2/4, el de las marchas y el pasodoble.' },
          { t: '6/8 y 12/8', x: 'Son compases compuestos: las corcheas se agrupan de 3 en 3. El 6/8 se siente en 2 pulsos y el 12/8 en 4 (típico del blues lento).' },
          { t: 'Compases raros', x: '«Take Five», del cuarteto de Dave Brubeck (con Joe Morello a la batería), es famosa por estar en 5/4.' },
        ],
        preguntas: [
          { t: 'elige', q: 'En 3/4, ¿cuántas negras hay en cada compás?', ops: ['3', '4', '6', '2'], ok: 0 },
          { t: 'elige', q: 'El número de abajo del compás indica…', ops: ['Qué figura vale cada pulso', 'Cuántos compases hay', 'El tempo', 'Cuántos instrumentos tocan'], ok: 0 },
          { t: 'elige', q: '¿Qué compás es típico del vals?', ops: ['3/4', '4/4', '2/4', '5/4'], ok: 0 },
          { t: 'vf', q: 'El 6/8 se suele sentir en 2 pulsos, de 3 corcheas cada uno.', ok: true },
          { t: 'elige', q: '«Take Five» es famosa por estar en…', ops: ['5/4', '4/4', '3/4', '7/8'], ok: 0 },
          { t: 'elige', q: '¿Cuántas corcheas hay en un compás de 6/8?', ops: ['6', '8', '3', '12'], ok: 0 },
        ],
      },
      {
        id: 'subdivision', titulo: 'Subdivisiones y swing',
        tarjetas: [
          { t: 'Subdividir', x: 'Pensar en partes pequeñas del pulso te hace más preciso. Corcheas: «1 y 2 y». Semicorcheas: «1 e y a 2 e y a».' },
          { t: 'Tresillos', x: 'Tres notas iguales en el hueco de un pulso. Se escriben con un 3 encima. Prueba a decir «tri-pu-le» en cada pulso.' },
          { t: 'Swing y shuffle', x: 'Las corcheas se tocan «de tresillo»: la primera larga y la segunda corta (la 1.ª y la 3.ª nota del tresillo). Es la base del jazz, el blues y el shuffle.' },
          { t: 'Con el click', x: 'Pon el metrónomo en corcheas o semicorcheas y, cuando vaya bien, quítale subdivisión. El click intermitente de Pulso perfecto va un paso más allá.' },
        ],
        preguntas: [
          { t: 'elige', q: 'Un tresillo son…', ops: ['3 notas iguales en un pulso', '2 notas en un pulso', '4 notas en un pulso', '3 compases'], ok: 0 },
          { t: 'oir', q: '¿Cuál suena?', masks: [15, 15, 8, 8], nivel: 2 },
          { t: 'elige', q: 'En swing, las corcheas se tocan…', ops: ['La primera más larga que la segunda', 'Exactamente iguales', 'La segunda más larga', 'Sin pulso'], ok: 0 },
          { t: 'vf', q: 'Contar «1 e y a» es contar semicorcheas.', ok: true },
          { t: 'oir', q: '¿Cuál suena?', masks: [8, 10, 15, 10], nivel: 2 },
          { t: 'pares', q: 'Une cada figura con su cuenta', pares: [['Negras', '1 2 3 4'], ['Corcheas', '1 y 2 y'], ['Semicorcheas', '1 e y a'], ['Tresillos', '3 por pulso']] },
        ],
      },
    ],
  },
  {
    id: 'partitura', titulo: 'La partitura de batería', color: 'yellow', icono: 'music',
    lecciones: [
      {
        id: 'pentagrama', titulo: 'Dónde va cada pieza',
        tarjetas: [
          { t: 'Clave de percusión', x: 'La batería se escribe en un pentagrama con la clave de percusión (dos barritas). Cada línea o espacio es una pieza, no una nota.' },
          { t: 'Los tambores', x: 'Bombo en el espacio de abajo. Caja en el tercer espacio. Los toms aéreos por encima de la caja y el timbal base por debajo.' },
          { t: 'Los platos, con x', x: 'Los platos llevan la cabeza en forma de x. El charles va encima del pentagrama, el ride en la línea de arriba y el crash más arriba aún. El pedal del charles, con una x debajo del pentagrama.' },
          { t: 'Manos y pies', x: 'Normalmente las manos se escriben con las plicas hacia arriba y los pies hacia abajo. Así se lee cada parte de un vistazo.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Dónde se escribe el bombo?', ops: ['En el espacio de abajo', 'En el tercer espacio', 'Encima del pentagrama', 'En la línea de arriba'], ok: 0 },
          { t: 'elige', q: 'Los platos se escriben con la cabeza en forma de…', ops: ['x', 'Círculo', 'Triángulo', 'Número'], ok: 0 },
          { t: 'elige', q: 'La caja va en…', ops: ['El tercer espacio', 'El espacio de abajo', 'Debajo del pentagrama', 'La primera línea'], ok: 0 },
          { t: 'vf', q: 'En la partitura de batería, cada línea o espacio indica una pieza.', ok: true },
          { t: 'vf', q: 'Los pies se escriben normalmente con las plicas hacia abajo.', ok: true },
          { t: 'pares', q: 'Une cada pieza con su sitio', pares: [['Bombo', 'Espacio de abajo'], ['Caja', 'Tercer espacio'], ['Charles', 'x encima del pentagrama'], ['Pedal de charles', 'x debajo']] },
        ],
      },
      {
        id: 'signos', titulo: 'Signos de la partitura',
        tarjetas: [
          { t: 'Repeticiones', x: 'Dos puntos junto a una doble barra: repite ese trozo. Un signo % dentro de un compás: repite el compás anterior.' },
          { t: 'Casillas 1 y 2', x: 'La primera vez tocas la casilla 1. Al repetir, te la saltas y tocas la casilla 2.' },
          { t: 'Acento y fantasma', x: 'Un > encima de la nota es un acento (más fuerte). Una nota entre paréntesis es una nota fantasma (muy suave).' },
          { t: 'D.C., D.S. y coda', x: 'D.C. (da capo): vuelve al principio. D.S. (dal segno): vuelve al signo 𝄋. Cuando pone «a la coda», saltas a la coda (⊕) para terminar.' },
          { t: 'Flam y redoble', x: 'Una notita pequeña delante de la nota es un flam. Unas rayitas cruzando la plica indican redoble.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Qué significa > encima de una nota?', ops: ['Acento', 'Silencio', 'Repetir', 'Más lento'], ok: 0 },
          { t: 'elige', q: '«D.C.» significa…', ops: ['Volver al principio', 'Ir al final', 'Doble caja', 'Dos compases'], ok: 0 },
          { t: 'elige', q: 'Un % dentro de un compás significa…', ops: ['Repetir el compás anterior', 'Tocar al 50 %', 'Silencio', 'Acelerar'], ok: 0 },
          { t: 'vf', q: 'Con casillas 1 y 2, al repetir te saltas la casilla 1.', ok: true },
          { t: 'elige', q: 'Dos puntos junto a una doble barra indican…', ops: ['Una repetición', 'El final', 'Un cambio de tempo', 'Un silencio'], ok: 0 },
          { t: 'pares', q: 'Une cada signo con lo que significa', pares: [['>', 'Acento'], ['( )', 'Nota fantasma'], ['Notita delante', 'Flam'], ['Rayitas en la plica', 'Redoble']] },
        ],
      },
    ],
  },
  {
    id: 'rudimentos', titulo: 'Rudimentos y técnica', color: 'purple', icono: 'hand',
    lecciones: [
      {
        id: 'basicos', titulo: 'Rudimentos básicos',
        tarjetas: [
          { t: 'Qué son', x: 'Los «ejercicios de base» de las manos. La PAS (Percussive Arts Society) tiene una lista internacional de 40 rudimentos.' },
          { t: 'Golpe simple y doble', x: 'Golpe simple: R L R L (derecha, izquierda). Golpe doble: R R L L.' },
          { t: 'Paradiddle', x: 'R L R R  L R L L. Mezcla simples y dobles, y la mano que empieza cambia en cada grupo.' },
          { t: 'Flam y drag', x: 'El flam es una nota de adorno suave justo antes de la principal (casi a la vez, pero no del todo). El drag lleva dos notas de adorno.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Cuál es el paradiddle?', ops: ['R L R R  L R L L', 'R L R L  R L R L', 'R R L L  R R L L', 'R L L R  L R R L'], ok: 0 },
          { t: 'elige', q: '¿Cuántos rudimentos tiene la lista internacional de la PAS?', ops: ['40', '26', '12', '100'], ok: 0 },
          { t: 'pares', q: 'Une cada rudimento con su forma', pares: [['Golpe simple', 'R L R L'], ['Golpe doble', 'R R L L'], ['Paradiddle', 'R L R R L R L L'], ['Flam', 'Adorno + nota']] },
          { t: 'vf', q: 'En el flam, las dos notas suenan exactamente a la vez.', ok: false, exp: 'El adorno va justo antes, muy cerca pero no a la vez.' },
          { t: 'elige', q: '¿Qué rudimento lleva dos notas de adorno?', ops: ['Drag', 'Flam', 'Paradiddle', 'Golpe simple'], ok: 0 },
        ],
      },
      {
        id: 'agarre', titulo: 'Agarre y técnica',
        tarjetas: [
          { t: 'Agarre paralelo', x: 'Las dos manos cogen la baqueta igual. Alemán: palmas hacia abajo, más potencia. Francés: pulgares hacia arriba, más dedos y control. Americano: a medio camino, el más usado.' },
          { t: 'Agarre tradicional', x: 'La mano izquierda coge la baqueta por debajo. Nació en las bandas militares, con el tambor colgado e inclinado. Es muy típico en jazz.' },
          { t: 'El fulcro', x: 'El punto donde pivota la baqueta, entre el pulgar y el índice (o el corazón), más o menos a un tercio del final. Coge la baqueta suelta y deja que rebote.' },
          { t: 'Moeller', x: 'Técnica de «látigo» con brazo, muñeca y dedos para sacar acentos con poco esfuerzo.' },
        ],
        preguntas: [
          { t: 'elige', q: 'El punto donde pivota la baqueta en la mano se llama…', ops: ['Fulcro', 'Rebote', 'Palanca', 'Eje'], ok: 0 },
          { t: 'elige', q: 'El agarre tradicional nació…', ops: ['En las bandas militares', 'En el heavy metal', 'En la música clásica', 'En el flamenco'], ok: 0 },
          { t: 'elige', q: '¿Qué agarre va con los pulgares hacia arriba?', ops: ['Francés', 'Alemán', 'Americano', 'Tradicional'], ok: 0 },
          { t: 'vf', q: 'Hay que apretar fuerte la baqueta para tener control.', ok: false, exp: 'Suelta y con rebote: apretar cansa y frena.' },
          { t: 'elige', q: '¿Qué técnica usa el «látigo» para los acentos?', ops: ['Moeller', 'Paradiddle', 'Flam', 'Rimshot'], ok: 0 },
        ],
      },
      {
        id: 'adornos', titulo: 'Flam, drag y redobles',
        tarjetas: [
          { t: 'Flam', x: 'Dos golpes casi a la vez: una nota de adorno suave, muy pegada, antes de la principal. Suena más «gordo». Se escribe con una notita pequeña delante.' },
          { t: 'Drag', x: 'Como el flam, pero con dos notas de adorno (un doble suave y rápido) antes de la principal.' },
          { t: 'Redoble presionado', x: 'También «buzz». Cada golpe rebota muchas veces contra el parche y sale un zumbido continuo. Muy de orquesta y de banda de marcha.' },
          { t: 'Seis golpes', x: 'R LL RR L: dos golpes sueltos acentuados con dos dobles en medio. Lo tienes en el juego de Rudimentos.' },
          { t: 'Notas fantasma', x: 'Golpes muy suaves en la caja, casi sin levantar la baqueta, entre los golpes fuertes. Le dan groove al funk. Se escriben entre paréntesis.' },
        ],
        preguntas: [
          { t: 'elige', q: 'Una nota de adorno suave, pegada a la principal, es un…', ops: ['Flam', 'Paradiddle', 'Rimshot', 'Choke'], ok: 0 },
          { t: 'elige', q: '¿Cuántas notas de adorno tiene un drag?', ops: ['Dos', 'Una', 'Ninguna', 'Cuatro'], ok: 0 },
          { t: 'vf', q: 'En el redoble presionado dejas que la baqueta rebote muchas veces.', ok: true },
          { t: 'elige', q: 'Las notas fantasma se escriben…', ops: ['Entre paréntesis', 'Con una x', 'Con un acento', 'Más grandes'], ok: 0 },
          { t: 'elige', q: '¿Cuál es el seis golpes?', ops: ['R LL RR L', 'RLRR LRLL', 'RRLL RRLL', 'RLRL RLRL'], ok: 0 },
          { t: 'pares', q: 'Une cada adorno con lo suyo', pares: [['Flam', '1 nota de adorno'], ['Drag', '2 notas de adorno'], ['Buzz', 'Muchos rebotes'], ['Fantasma', 'Golpe muy suave']] },
        ],
      },
    ],
  },
  {
    id: 'dinamica', titulo: 'Dinámica y musicalidad', color: 'orange', icono: 'volume',
    lecciones: [
      {
        id: 'matices', titulo: 'Fuerte y suave',
        tarjetas: [
          { t: 'Los matices', x: 'pp (pianissimo, muy suave), p (piano), mp, mf (mezzo forte), f (forte) y ff (fortissimo, muy fuerte).' },
          { t: 'Crescendo y decrescendo', x: 'Crescendo (<): ir subiendo de volumen poco a poco. Decrescendo o diminuendo (>): ir bajando.' },
          { t: 'Acentos y fantasmas', x: 'El signo > encima de una nota es un acento: más fuerte que las demás. Una nota entre paréntesis suele ser una nota fantasma, muy suave.' },
          { t: 'Cómo se consigue', x: 'Sobre todo con la altura de la baqueta: alta para fuerte, cerca del parche para suave. Sin apretar más la mano.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Qué significa «f» en una partitura?', ops: ['Forte: fuerte', 'Fin', 'Flam', 'Fácil'], ok: 0 },
          { t: 'elige', q: '¿Cuál es la más suave?', ops: ['pp', 'p', 'mf', 'ff'], ok: 0 },
          { t: 'pares', q: 'Une cada signo con lo que significa', pares: [['pp', 'Muy suave'], ['mf', 'Medio fuerte'], ['ff', 'Muy fuerte'], ['Crescendo', 'Ir subiendo']] },
          { t: 'vf', q: 'Para tocar más suave, levanta menos la baqueta.', ok: true },
          { t: 'elige', q: 'En batería, una nota entre paréntesis suele ser…', ops: ['Una nota fantasma', 'Un acento', 'Un plato', 'Un error de la partitura'], ok: 0 },
          { t: 'elige', q: 'El signo > encima de una nota significa…', ops: ['Acento', 'Más rápido', 'Silencio', 'Repetir'], ok: 0 },
        ],
      },
      {
        id: 'banda', titulo: 'Tocar con la banda',
        tarjetas: [
          { t: 'Bombo y bajo', x: 'El bombo y el bajo son pareja: escucha al bajista e intenta que vuestras notas caigan juntas.' },
          { t: 'Los fills', x: 'Un fill (redoble de paso) no debe acelerar. Lo importante es caer bien en el 1 del compás siguiente, normalmente con un crash.' },
          { t: 'Toca para la canción', x: 'Estrofa más tranquila, estribillo con más energía. Menos es más: un groove sólido vale más que muchos golpes.' },
          { t: 'La cuenta de entrada', x: 'Antes de empezar, el batería cuenta «1, 2, 3, 4» (o con las baquetas) para que todos entren a la vez y al mismo tempo.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Con qué instrumento suele ir más pegado el bombo?', ops: ['El bajo', 'La voz', 'El teclado', 'La guitarra solista'], ok: 0 },
          { t: 'vf', q: 'Un buen fill siempre debe acelerar un poco.', ok: false, exp: 'Al revés: el fill va a tempo y lo importante es caer bien en el 1.' },
          { t: 'elige', q: 'Después de un fill, lo más importante es…', ops: ['Caer bien en el 1', 'Tocar más fuerte', 'Subir el tempo', 'Parar'], ok: 0 },
          { t: 'elige', q: 'Normalmente el estribillo se toca…', ops: ['Con más energía que la estrofa', 'Más suave que la estrofa', 'Sin batería', 'Más lento'], ok: 0 },
          { t: 'elige', q: '¿Para qué sirve la cuenta de entrada?', ops: ['Para que todos entren a la vez y al mismo tempo', 'Para afinar', 'Para calentar', 'Para acabar la canción'], ok: 0 },
        ],
      },
    ],
  },
  {
    id: 'estilos', titulo: 'Estilos y bateristas', color: 'cyan', icono: 'grid',
    lecciones: [
      {
        id: 'grooves', titulo: 'Grooves de cada estilo',
        tarjetas: [
          { t: 'Rock', x: 'Bombo en 1 y 3, caja en 2 y 4 (el «backbeat») y charles en corcheas.' },
          { t: 'Funk', x: 'Semicorcheas y notas fantasma (ghost notes): golpes muy suaves en la caja entre los fuertes.' },
          { t: 'Jazz / swing', x: 'El ride marca el patrón de swing y el charles se pisa en 2 y 4. Las corcheas de swing no son iguales: larga-corta, como un tresillo.' },
          { t: 'Reggae y bossa', x: 'Reggae «one drop»: bombo y caja (a menudo con cross-stick) juntos en el 3. Bossa nova: de Brasil, con un bombo constante y el cross-stick en la clave.' },
        ],
        preguntas: [
          { t: 'elige', q: 'En un ritmo básico de rock, ¿en qué pulsos va la caja?', ops: ['2 y 4', '1 y 3', 'Solo en el 1', 'En todos'], ok: 0 },
          { t: 'elige', q: 'Los golpes muy suaves de caja del funk se llaman…', ops: ['Ghost notes', 'Flams', 'Rimshots', 'Backbeats'], ok: 0 },
          { t: 'elige', q: 'En el reggae «one drop», el bombo cae en…', ops: ['El 3', 'El 1', 'Todos los pulsos', 'El 2 y el 4'], ok: 0 },
          { t: 'elige', q: 'En jazz, el charles con el pie suele ir en…', ops: ['2 y 4', '1 y 3', 'Corcheas', 'No se toca'], ok: 0 },
          { t: 'vf', q: 'Las corcheas de swing se tocan iguales, como en el rock.', ok: false, exp: 'Larga-corta, como un tresillo.' },
          { t: 'pares', q: 'Une cada estilo con lo suyo', pares: [['Rock', 'Caja en 2 y 4'], ['Funk', 'Ghost notes'], ['Reggae', 'One drop'], ['Bossa nova', 'Brasil']] },
        ],
      },
      {
        id: 'bateristas', titulo: 'Bateristas que hay que conocer',
        tarjetas: [
          { t: 'Rock', x: 'John Bonham (Led Zeppelin), Ringo Starr (The Beatles), Dave Grohl (Nirvana, luego fundó Foo Fighters) y Stewart Copeland (The Police, con mucho reggae).' },
          { t: 'Jazz', x: 'Buddy Rich, famoso por su velocidad con las big bands. Tony Williams, que con 17 años ya tocaba con Miles Davis.' },
          { t: 'Punk-pop', x: 'Travis Barker (Blink-182), conocido por mezclar punk con hip hop.' },
        ],
        preguntas: [
          { t: 'pares', q: 'Une cada batería con su grupo', pares: [['John Bonham', 'Led Zeppelin'], ['Ringo Starr', 'The Beatles'], ['Dave Grohl', 'Nirvana'], ['Stewart Copeland', 'The Police']] },
          { t: 'elige', q: '¿Quién es famoso por su velocidad con las big bands de jazz?', ops: ['Buddy Rich', 'Ringo Starr', 'Travis Barker', 'Dave Grohl'], ok: 0 },
          { t: 'elige', q: 'Travis Barker toca en…', ops: ['Blink-182', 'The Police', 'Led Zeppelin', 'Nirvana'], ok: 0 },
          { t: 'vf', q: 'Dave Grohl fue el batería de Nirvana antes de fundar Foo Fighters.', ok: true },
          { t: 'elige', q: 'Tony Williams tocó muy joven con…', ops: ['Miles Davis', 'The Beatles', 'Queen', 'Metallica'], ok: 0 },
        ],
      },
      {
        id: 'latino', titulo: 'Latino, reggae y shuffle',
        tarjetas: [
          { t: 'Bossa nova', x: 'De Brasil. Bombo suave con su patrón de bossa, aro de la caja (cross-stick) haciendo la clave y charles o ride en corcheas. Lo puedes tocar en Coordinación.' },
          { t: 'Samba', x: 'También de Brasil, rápida y en 2/4. El bombo imita al surdo, el gran tambor de la escola de samba.' },
          { t: 'La clave', x: 'En la música cubana (son, salsa) la clave es un patrón de 5 golpes que lo ordena todo: 3-2 o 2-3. El batería la puede tocar con el pie izquierdo en un bloque.' },
          { t: 'Reggae one drop', x: 'De Jamaica. Bombo y aro de la caja solo en el 3; el 1 se queda vacío. Muy relajado. También en Coordinación.' },
          { t: 'Shuffle', x: 'Corcheas de tresillo (swing) en el charles o el ride, con la caja en el 2 y el 4. Es el ritmo del blues y del rock and roll.' },
        ],
        preguntas: [
          { t: 'elige', q: 'En el one drop del reggae, el bombo cae en…', ops: ['El 3', 'El 1', 'Todos los pulsos', 'El 2 y el 4'], ok: 0 },
          { t: 'elige', q: '¿Cuántos golpes tiene la clave?', ops: ['5', '3', '4', '8'], ok: 0 },
          { t: 'elige', q: 'La bossa nova viene de…', ops: ['Brasil', 'Cuba', 'Jamaica', 'Argentina'], ok: 0 },
          { t: 'vf', q: 'El shuffle se toca con corcheas de tresillo (swing).', ok: true },
          { t: 'vf', q: 'En el one drop, el bombo marca fuerte el 1 de cada compás.', ok: false, exp: 'El 1 se deja vacío: el golpe cae en el 3.' },
          { t: 'pares', q: 'Une cada estilo con lo suyo', pares: [['Bossa nova', 'Cross-stick'], ['Reggae', 'One drop'], ['Salsa', 'Clave 3-2 o 2-3'], ['Shuffle', 'Blues']] },
        ],
      },
    ],
  },
  {
    id: 'fills', titulo: 'Fills y solos', color: 'purple', icono: 'zap',
    lecciones: [
      {
        id: 'fill', titulo: 'Qué es un fill',
        tarjetas: [
          { t: 'El fill', x: 'Un adorno corto que rompe el groove para anunciar un cambio: de estrofa a estribillo o al final de una frase de 4 u 8 compases.' },
          { t: 'Vuelve al 1', x: 'Lo más importante de un fill es volver al groove justo en el 1 del compás siguiente, normalmente con crash y bombo.' },
          { t: 'Empieza fácil', x: 'Un fill de un pulso (cuatro semicorcheas en la caja) ya funciona. Luego bájalo por los toms: caja, tom 1, tom 2 y base.' },
          { t: 'Menos es más', x: 'El fill está al servicio de la canción. Si no cabe, no lo metas. Y sobre todo, no aceleres.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Dónde suele ir un fill?', ops: ['Al final de una frase, antes de un cambio', 'En cualquier sitio', 'Solo al empezar la canción', 'Encima de la voz'], ok: 0 },
          { t: 'elige', q: 'Lo más importante al acabar un fill es…', ops: ['Volver al groove en el 1', 'Tocar lo más rápido posible', 'Parar', 'Bajar el volumen'], ok: 0 },
          { t: 'vf', q: 'Durante los fills es normal acelerar.', ok: false, exp: 'El tempo no cambia. Grábate con click para comprobarlo.' },
          { t: 'elige', q: 'Al volver del fill, en el 1 suele sonar…', ops: ['Crash y bombo', 'Solo el charles', 'Nada', 'Un tom'], ok: 0 },
          { t: 'vf', q: 'Un fill de un solo pulso puede funcionar perfectamente.', ok: true },
          { t: 'elige', q: 'Las frases de una canción suelen ser de…', ops: ['4 u 8 compases', '3 compases', '7 compases', '1 compás'], ok: 0 },
        ],
      },
      {
        id: 'solo', titulo: 'Tu primer solo',
        tarjetas: [
          { t: 'Frases', x: 'Un solo se construye con frases, como cuando hablas: una idea, una respuesta y una pausa.' },
          { t: 'Pregunta y respuesta', x: 'Toca una idea en la caja y respóndela en los toms. Repite una idea y cámbiala un poco: así se entiende.' },
          { t: 'Sigue contando', x: 'Aunque la banda pare, el pulso sigue. Cuenta (o canta) la forma para saber cuándo vuelve la banda.' },
          { t: 'Dinámica y silencio', x: 'Un solo con subidas, bajadas y silencios engancha mucho más que uno a tope todo el rato.' },
          { t: 'Cambios de 4', x: 'En jazz los músicos se turnan: 4 compases el solista, 4 compases la batería («trading fours»).' },
        ],
        preguntas: [
          { t: 'vf', q: 'En un solo, el pulso sigue aunque la banda no toque.', ok: true },
          { t: 'elige', q: '«Trading fours» es…', ops: ['Turnarse cada 4 compases con otro músico', 'Tocar con 4 platos', 'Tocar con 4 baquetas', 'Tocar a 4 BPM'], ok: 0 },
          { t: 'elige', q: '¿Qué hace más interesante un solo?', ops: ['Cambios de dinámica y silencios', 'Tocarlo todo a tope', 'Tocar sin pulso', 'Repetir lo mismo igual'], ok: 0 },
          { t: 'elige', q: 'Una buena forma de construir un solo es…', ops: ['Pregunta y respuesta', 'Tocar al azar', 'Solo con platos', 'Sin contar'], ok: 0 },
          { t: 'vf', q: 'Los silencios en un solo son un error.', ok: false, exp: 'Bien usados le dan fuerza al solo.' },
        ],
      },
    ],
  },
  {
    id: 'historia', titulo: 'Historia y ritmos del mundo', color: 'red', icono: 'book',
    lecciones: [
      {
        id: 'origen', titulo: 'De dónde viene la batería',
        tarjetas: [
          { t: 'Nueva Orleans', x: 'A principios del siglo XX, en Nueva Orleans, los percusionistas empezaron a tocar bombo, caja y platos a la vez, una sola persona. Así nació la batería.' },
          { t: 'El pedal', x: 'En 1909 William F. Ludwig empezó a vender un pedal de bombo práctico, que dejó las manos libres para la caja y los platos.' },
          { t: 'El charles', x: 'Al principio era un «low-boy»: dos platos casi a ras de suelo. En los años 20 se subió a la altura actual para poder tocarlo también con baquetas.' },
          { t: 'Gene Krupa', x: 'Con la orquesta de Benny Goodman y su solo en «Sing, Sing, Sing» (1937), convirtió al batería en una estrella.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿En qué ciudad nació la batería moderna?', ops: ['Nueva Orleans', 'Londres', 'Madrid', 'Tokio'], ok: 0 },
          { t: 'elige', q: '¿Quién empezó a vender el pedal de bombo en 1909?', ops: ['William F. Ludwig', 'Gene Krupa', 'Buddy Rich', 'Maelzel'], ok: 0 },
          { t: 'vf', q: 'El primer charles iba casi a ras de suelo (el «low-boy»).', ok: true },
          { t: 'elige', q: '¿Quién se hizo famoso con el solo de «Sing, Sing, Sing»?', ops: ['Gene Krupa', 'Ringo Starr', 'John Bonham', 'Dave Grohl'], ok: 0 },
          { t: 'vf', q: 'La batería nació con varios percusionistas tocando a la vez cada uno su tambor.', ok: false, exp: 'Nació cuando UNA persona empezó a tocar varios a la vez.' },
        ],
      },
      {
        id: 'mundo', titulo: 'Ritmos del mundo',
        tarjetas: [
          { t: 'Brasil', x: 'La samba se toca con una batucada: el surdo es el tambor grave que marca el pulso.' },
          { t: 'Cuba', x: 'La clave (3-2 o 2-3) es el patrón que ordena el son y la salsa. Los timbales tocan la cáscara en el lateral.' },
          { t: 'Perú y el flamenco', x: 'El cajón es peruano. Paco de Lucía lo llevó al flamenco a finales de los 70 y hoy es imprescindible.' },
          { t: 'Nigeria', x: 'Tony Allen, batería de Fela Kuti, creó el afrobeat: grooves largos y muy finos con mucho charles.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Qué instrumento llevó Paco de Lucía al flamenco desde Perú?', ops: ['El cajón', 'El bongó', 'La conga', 'El surdo'], ok: 0 },
          { t: 'elige', q: 'La clave 3-2 viene de la música de…', ops: ['Cuba', 'Brasil', 'Irlanda', 'Japón'], ok: 0 },
          { t: 'pares', q: 'Une cada ritmo o instrumento con su país', pares: [['Samba', 'Brasil'], ['Clave', 'Cuba'], ['Cajón', 'Perú'], ['Afrobeat', 'Nigeria']] },
          { t: 'vf', q: 'El surdo es el tambor grave típico de la samba.', ok: true },
          { t: 'elige', q: 'Tony Allen es famoso por crear el…', ops: ['Afrobeat', 'Bossa nova', 'Heavy metal', 'Flamenco'], ok: 0 },
        ],
      },
    ],
  },
  {
    id: 'electronica', titulo: 'Electrónica y grabación', color: 'blue', icono: 'mic',
    lecciones: [
      {
        id: 'edrum', titulo: 'La batería electrónica',
        tarjetas: [
          { t: 'El módulo', x: 'Es el cerebro: guarda los sonidos y los kits, tiene metrónomo y la salida para los auriculares.' },
          { t: 'Pads', x: 'Los de goma son más baratos. Los de malla (mesh) hacen menos ruido y rebotan más parecido a un parche de verdad.' },
          { t: 'Triggers', x: 'Dentro de cada pad hay un sensor (trigger) que convierte el golpe en una señal. Algunos pads tienen dos zonas: parche y aro.' },
          { t: 'MIDI y USB', x: 'Por MIDI o USB la batería habla con el ordenador y puede disparar sonidos de programas (VST).' },
        ],
        preguntas: [
          { t: 'elige', q: 'El «cerebro» de la batería electrónica se llama…', ops: ['Módulo', 'Trigger', 'Pad', 'Pedal'], ok: 0 },
          { t: 'elige', q: '¿Qué pads se parecen más a un parche real y hacen menos ruido?', ops: ['De malla', 'De goma', 'De madera', 'De metal'], ok: 0 },
          { t: 'vf', q: 'Por USB o MIDI, la batería electrónica puede disparar sonidos del ordenador.', ok: true },
          { t: 'elige', q: 'Un trigger es…', ops: ['Un sensor que convierte el golpe en señal', 'Un tipo de baqueta', 'Un plato pequeño', 'Un parche de dos capas'], ok: 0 },
          { t: 'pares', q: 'Une cada pieza con lo que hace', pares: [['Módulo', 'Sonidos y kits'], ['Malla', 'Rebote natural'], ['Trigger', 'Detecta el golpe'], ['MIDI', 'Habla con el ordenador']] },
        ],
      },
      {
        id: 'microfonos', titulo: 'Micrófonos y directo',
        tarjetas: [
          { t: 'Bombo y caja', x: 'El bombo lleva un micro dinámico para graves, dentro o junto al agujero del parche. En la caja, un dinámico apuntando al parche: el Shure SM57 es un clásico.' },
          { t: 'Overheads', x: 'Dos micros de condensador por encima de la batería. Recogen los platos y el sonido del kit entero.' },
          { t: 'En el escenario', x: 'Los monitores (o los in-ears, auriculares de escenario) sirven para que te oigas a ti y a la banda. Con in-ears puedes tocar con click en directo.' },
        ],
        preguntas: [
          { t: 'elige', q: 'Los micros que van por encima de la batería se llaman…', ops: ['Overheads', 'Monitores', 'Triggers', 'Subwoofers'], ok: 0 },
          { t: 'elige', q: '¿Qué micro es un clásico para la caja?', ops: ['Shure SM57', 'Uno de condensador dentro del bombo', 'Un micro de corbata', 'El del móvil'], ok: 0 },
          { t: 'vf', q: 'Los overheads suelen ser micros de condensador.', ok: true },
          { t: 'elige', q: 'Para tocar con click en directo se usan…', ops: ['In-ears (auriculares de escenario)', 'Los overheads', 'Un pedal doble', 'Tapones normales'], ok: 0 },
          { t: 'elige', q: 'Los monitores del escenario sirven para…', ops: ['Que los músicos se oigan', 'Que se oiga en la calle', 'Grabar', 'Afinar'], ok: 0 },
        ],
      },
    ],
  },
  {
    id: 'directo', titulo: 'Ensayo y directo', color: 'yellow', icono: 'star',
    lecciones: [
      {
        id: 'ensayo', titulo: 'El ensayo',
        tarjetas: [
          { t: 'Llega preparado', x: 'Canciones escuchadas y practicadas en casa, con la estructura apuntada: intro, estrofa, estribillo, puente…' },
          { t: 'Tú eres el reloj', x: 'La banda sigue a la batería. Cuenta la entrada («1, 2, 3, 4») en voz alta o con las baquetas, al tempo de la canción.' },
          { t: 'Escucha al bajo', x: 'Bombo y bajo van juntos. Fíjate en lo que hace el bajista y encaja con él.' },
          { t: 'Volumen', x: 'Si no oyes a los demás, estás tocando muy fuerte. Graba el ensayo con el móvil y escuchadlo juntos.' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Quién suele contar la entrada de la canción?', ops: ['La batería', 'El público', 'Nadie', 'El técnico de sonido'], ok: 0 },
          { t: 'elige', q: 'El bombo va sobre todo junto a…', ops: ['El bajo', 'La voz', 'El teclado', 'El público'], ok: 0 },
          { t: 'vf', q: 'Si no oyes a tus compañeros, probablemente estás tocando muy fuerte.', ok: true },
          { t: 'elige', q: 'Antes del ensayo conviene…', ops: ['Tener la estructura de las canciones apuntada', 'No escuchar los temas', 'Cambiar todos los parches', 'Llegar justo a la hora'], ok: 0 },
          { t: 'vf', q: 'Da igual a qué tempo cuentes la entrada.', ok: false, exp: 'Cuenta al tempo de la canción. Si dudas, míralo antes con el metrónomo.' },
        ],
      },
      {
        id: 'concierto', titulo: 'El concierto',
        tarjetas: [
          { t: 'Prueba de sonido', x: 'Llega pronto y monta. El técnico te pedirá cada pieza por separado (bombo, caja, toms, charles, platos) y luego todo junto.' },
          { t: 'Monitores', x: 'El altavoz que tienes delante, o los cascos in-ear, para oírte a ti y a la banda. Pide lo que necesites: normalmente bajo, voz y el click si lo usáis.' },
          { t: 'Setlist y repuestos', x: 'La lista de canciones a la vista, baquetas de repuesto a mano, llave de afinar y, si puedes, un parche de caja de repuesto.' },
          { t: 'Nervios', x: 'Son normales. Respira y empieza la primera canción a un tempo controlado: con los nervios se acelera. Si fallas, sigue: el público casi nunca lo nota.' },
        ],
        preguntas: [
          { t: 'elige', q: 'En la prueba de sonido, el técnico suele pedirte…', ops: ['Cada pieza por separado y luego todo junto', 'Un solo de diez minutos', 'Que no toques', 'Solo los platos'], ok: 0 },
          { t: 'elige', q: 'Con los nervios, lo típico es…', ops: ['Acelerar', 'Ir más lento', 'Tocar más flojo', 'Olvidarse del bombo'], ok: 0 },
          { t: 'vf', q: 'Si fallas en directo, lo mejor es parar y empezar la canción otra vez.', ok: false, exp: 'Sigue tocando: casi nadie lo nota.' },
          { t: 'elige', q: '¿Qué es un monitor?', ops: ['El altavoz o in-ear para oírte en el escenario', 'El técnico de sonido', 'La pantalla del móvil', 'El público de delante'], ok: 0 },
          { t: 'pares', q: 'Une cada cosa con lo suyo', pares: [['Setlist', 'Lista de canciones'], ['Monitor', 'Oírte en el escenario'], ['Prueba de sonido', 'Antes de tocar'], ['Llave', 'Afinar']] },
        ],
      },
    ],
  },
  {
    id: 'cuidado', titulo: 'Cuidado y estudio', color: 'green', icono: 'check',
    lecciones: [
      {
        id: 'mantenimiento', titulo: 'Cuida tu batería',
        tarjetas: [
          { t: 'Parches', x: 'Cámbialos cuando estén abollados, muy marcados o ya no afinen bien. El batidor se gasta mucho antes que el resonante.' },
          { t: 'Platos', x: 'Límpialos con un paño y un limpiador para platos (o agua con un poco de jabón suave). Nada de estropajos.' },
          { t: 'Soportes', x: 'El tubito de plástico del soporte evita que el metal toque el agujero del plato y lo raje. Usa fieltros y no aprietes del todo.' },
          { t: 'Transporte', x: 'Fundas para moverla, y nada de dejarla en el coche al sol o con mucha humedad: la madera y los parches sufren.' },
        ],
        preguntas: [
          { t: 'vf', q: 'Conviene usar fundas para transportar la batería.', ok: true },
          { t: 'elige', q: '¿Cuándo hay que cambiar un parche?', ops: ['Cuando está abollado o ya no afina bien', 'Cada semana', 'Nunca', 'Solo si se rompe del todo'], ok: 0 },
          { t: 'elige', q: 'Para limpiar los platos usa…', ops: ['Un paño y un limpiador para platos', 'Un estropajo', 'Lejía', 'Papel de lija'], ok: 0 },
          { t: 'vf', q: 'Dejar la batería en el coche al sol en verano no le afecta.', ok: false, exp: 'El calor y la humedad estropean la madera y los parches.' },
          { t: 'elige', q: 'El tubito de plástico del soporte del plato sirve para…', ops: ['Que el metal no toque el agujero del plato', 'Que suene más', 'Decorar', 'Afinar el plato'], ok: 0 },
        ],
      },
      {
        id: 'rutina', titulo: 'Tu rutina de estudio',
        tarjetas: [
          { t: 'Poco y a menudo', x: 'Veinte minutos cada día valen más que dos horas el domingo. La racha de la app te ayuda a no cortar.' },
          { t: 'Calienta', x: 'Empieza con rudimentos lentos y relajados, como en un gimnasio. Luego lo difícil.' },
          { t: 'Lento y limpio', x: 'Si algo no sale a 100 BPM, bájalo hasta que salga perfecto y sube poco a poco. Con metrónomo siempre.' },
          { t: 'Grábate y descansa', x: 'Grabarte con el móvil te enseña fallos que no notas tocando. Y si algo duele, para: el dolor no es «hacerse fuerte».' },
        ],
        preguntas: [
          { t: 'elige', q: '¿Qué es mejor para avanzar?', ops: ['20 minutos cada día', '2 horas solo el domingo', 'Practicar solo antes de clase', 'Tocar sin metrónomo'], ok: 0 },
          { t: 'vf', q: 'Grabarte tocando te ayuda a encontrar fallos.', ok: true },
          { t: 'elige', q: '¿Cómo empiezas la práctica?', ops: ['Calentando con rudimentos lentos', 'Con lo más rápido', 'Con un solo', 'Sin calentar'], ok: 0 },
          { t: 'elige', q: 'Un ejercicio sale mal a 100 BPM. ¿Qué haces?', ops: ['Bajar el tempo y subir poco a poco', 'Tocarlo más fuerte', 'Subir a 120', 'Dejarlo'], ok: 0 },
          { t: 'vf', q: 'Si te duele la muñeca, sigue tocando para hacerte fuerte.', ok: false, exp: 'Para y descansa. Revisa la técnica y la postura con tu profe.' },
        ],
      },
      {
        id: 'salud', titulo: 'Cuerpo y oídos',
        tarjetas: [
          { t: 'Tapones', x: 'Tocar sin protección a más de 100 dB puede dañar el oído para siempre (pitidos o acúfenos). Los tapones para músicos llevan un filtro que baja el volumen por igual, sin tapar el sonido.' },
          { t: 'Calienta', x: 'Muñecas, antebrazos, hombros y tobillos antes de tocar. Luego rudimentos lentos y relajados.' },
          { t: 'Fuera tensión', x: 'Hombros subidos, apretar las baquetas o los dientes… La tensión te frena y te lesiona. Relajado tocas más rápido.' },
          { t: 'Descansa', x: 'Cada 30 o 45 minutos, para un poco y bebe agua. Si te duele la muñeca o el codo, para y coméntalo con tu profe: la tendinitis sale por repetir con tensión.' },
        ],
        preguntas: [
          { t: 'vf', q: 'Los pitidos en los oídos después de tocar son normales y no importan.', ok: false, exp: 'Son un aviso de que el oído ha sufrido. Usa tapones.' },
          { t: 'elige', q: 'Los tapones para músicos…', ops: ['Bajan el volumen por igual sin tapar el sonido', 'Solo quitan los graves', 'Suben el volumen', 'No sirven para batería'], ok: 0 },
          { t: 'elige', q: 'Para tocar rápido conviene…', ops: ['Estar relajado', 'Apretar fuerte las baquetas', 'Subir los hombros', 'Tocar más fuerte'], ok: 0 },
          { t: 'elige', q: '¿Cada cuánto conviene parar un poco?', ops: ['Cada 30–45 minutos', 'Nunca', 'Cada 3 horas', 'Cada 5 minutos'], ok: 0 },
          { t: 'vf', q: 'La tendinitis suele aparecer por repetir movimientos con tensión.', ok: true },
        ],
      },
    ],
  },
];

// Índice rápido por id ('unidad/leccion')
export const LECCIONES = UNIDADES.flatMap((u, ui) => u.lecciones.map((l, li) => ({ ...l, key: `${u.id}/${l.id}`, unidad: u, ui, li })));
export const leccion = key => LECCIONES.find(l => l.key === key) || null;

// XP de cada actividad
export const XP = { leccion: 10, perfecta: 5, examen: 20, metaDiaria: 20 };
