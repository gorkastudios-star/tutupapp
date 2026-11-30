// EL MOLDE DE UN EPISODIO (docs/biblia.md, sección 4). Cada episodio son cuatro sesiones de 10-15 minutos:
//   1 · el frío: adelanto, portada, «Anteriormente…» con una pregunta de repaso, y el problema que suena
//   2 · la clase: escuchar, imitar sin pensar, la explicación, el pentagrama y los pasos (con escalera de tempo)
//   3 · a solas: las manos, el ritmo nuevo en bloque, mezclado con los dos ritmos anteriores (repaso espaciado) y el desafío del silencio
//   4 · la banda: la complicación y la toma (el clímax), las preguntas y el gancho
// Los guiones de cada temporada están en t2.js, t3.js y t4.js; aquí solo se montan.
export const IMG = n => `img/cine/${n}.webp`;
export const N = (t, extra = {}) => ({ narra: t, ...extra });
export const A = (t, pose = 'explica', extra = {}) => ({ p: 'ane', pose, t, ...extra });
export const L = (t, pose = 'base', extra = {}) => ({ p: 'leire', pose, t, ...extra });
export const I = (t, pose = 'base', extra = {}) => ({ p: 'iker', pose, t, ...extra });

// Fondos (los que hay dibujados; los que faltan están en herramientas/img/prompts.md)
export const BAR3 = { fondo: IMG('bar2'), fondoMal: IMG('bar'), kit: IMG('mesa'), sentados: 'mesa', mesaAncha: 118,
  sitio: { iker: { x: 22, pies: 86, alto: 74 }, ane: { x: 50, pies: 84, alto: 80 }, leire: { x: 78, pies: 86, alto: 74 } },
  piezas: { mesa: { x: 38, y: 72, w: 66, h: 44, nombre: 'La mesa' }, vaso: { x: 80, y: 40, r: 11, nombre: 'El vaso' } } };
export const GARAJE = { fondo: IMG('garaje'), fondoMal: IMG('local'), kit: IMG('kit'), sitio: { ane: { x: 24, pies: 90, alto: 66 } } };
export const SOLO = { fondo: IMG('garaje'), fondoMal: IMG('local'), kit: IMG('kit'), sitio: {} };
export const LOCAL = { fondo: IMG('local'), fondoMal: 'img/comic/sala-garaje.webp', kit: IMG('kit'), sitio: { ane: { x: 22, pies: 88, alto: 64 }, leire: { x: 50, pies: 86, alto: 60 }, iker: { x: 78, pies: 88, alto: 65 } } };
export const PLAZA = { ...LOCAL, fondo: IMG('plaza') };
export const TIENDA_GRANDE = { ...LOCAL, fondo: IMG('tienda-grande') };
export const CON_ANE = base => ({ ...base, sitio: { ane: { x: 24, pies: 90, alto: 66 } } });

// Una tirada: un ritmo (g) convertido en ejercicio. g = { nombre, patron, sub, bpm, pulsos, compasTxt, swing, estilo, ultimo }
export const tirada = (g, o = {}) => ({
  jam: { bpm: g.bpm, compases: 4, patron: g.patron, sub: g.sub || 1, pulsos: g.pulsos, compasTxt: g.compasTxt, swing: g.swing, estilo: g.estilo, ultimo: g.ultimo, partitura: true, ...(o.jam || {}) },
  pista: o.pista || g.nombre, ok: o.ok, otraVez: o.otraVez || g.otraVez, reac: o.reac, sube: o.sube,
});
const CLICK = { click: true, banda: false };
const esc = bpm => [bpm, bpm + 5, bpm + 10];

const minus = t => t.charAt(0).toLowerCase() + t.slice(1);
const escena = (titulo, sub, base, guion, sigue) => ({ titulo, sub, ...base, guion: [{ titulo, sub }, ...guion, { fin: sigue || '/', boton: sigue ? 'Seguir' : 'Al garaje' }] });
const pregunta = ([q, o, bien], quien = A) => [quien(q, 'explica'), { elige: o.map(([t, r]) => ({ t, r: quien(r, 'base') })), bien, defecto: bien, tiempo: 14 }];

// Monta una temporada: eps = [{ n, t, ... }]. anteriores: ritmos de la temporada anterior (para el repaso intercalado del primer episodio).
export function temporada({ num, nombre, portada, eps, anteriores = [] }) {
  const escenas = {}, secuencia = [], titulos = {}, memorias = [];
  const ritmos = [...anteriores];
  for (const e of eps) {
    const id = 'ep' + e.n, T = 'Episodio ' + e.n, prev = ritmos.slice(-2);
    const ids = [`${id}-frio`, `${id}-clase`, `${id}-solo`, `${id}-banda`];
    // 1 · El frío
    escenas[ids[0]] = escena(T, e.t, e.fondos?.frio || BAR3, [
      { pagina: [N(e.frio, { foco: '50% 50%', zoom: 1.3 })] },
      { portada: { num: T, titulo: e.t, sub: `CUA · Temporada ${num} · ${nombre}`, fondo: e.portada || portada || IMG('bar'), foco: '50% 90%' } },
      N('Anteriormente, en CUA…'),
      ...pregunta(e.repaso, (t, p) => A(t, 'mesa')),
      ...e.frioGuion,
    ], '/cine/' + ids[1]);
    // 2 · La clase
    const g = e.ritmo;
    escenas[ids[1]] = escena(T, e.clase?.titulo || 'La clase', e.fondos?.clase || GARAJE, [
      { cam: 'ane', poses: { ane: 'explica' } },
      ...(e.clase.antes || []),
      tirada(g, { jam: { escucha: true, compases: 2, banda: true }, pista: 'Escucha: así suena lo de hoy' }),
      A('Ahora tú. Sin pensar, de oído: imítalo.', 'senala'),
      tirada(g, { jam: { ...CLICK, bpm: Math.max(50, g.bpm - 20), compases: 2, guia: true, minimo: 0.5 }, pista: 'Imítalo de oído', ok: A('Ya lo tienes en el cuerpo. Ahora entendamos por qué funciona.', 'rie'), otraVez: 'Otra vez. Escucha el click y déjate llevar.' }),
      ...e.clase.explica,
      ...e.clase.pasos.map(p => tirada(p, { jam: { ...CLICK, bpm: p.bpm, escalera: esc(p.bpm) }, ok: p.ok ? A(p.ok, 'rie') : undefined, otraVez: p.otraVez })),
      ...pregunta(e.clase.pregunta),
    ], '/cine/' + ids[2]);
    // 3 · A solas
    const m = e.manos;
    escenas[ids[2]] = escena(T, 'A solas', e.fondos?.solo || SOLO, [
      N(e.solo?.intro || 'Tú solo. Primero las manos, luego el ritmo, y luego mezclado con lo de antes: así se queda.'),
      tirada(m, { jam: { ...CLICK, bpm: m.bpm, escalera: esc(m.bpm) }, pista: 'Manos: ' + m.nombre, otraVez: m.otraVez || 'Otra vez. Suelta la muñeca: que rebote.' }),
      tirada(g, { jam: { ...CLICK, bpm: g.bpm, escalera: esc(g.bpm) }, otraVez: 'Otra vez. Cuenta en voz alta.' }),
      ...(prev.length ? [N('Ahora, mezclado con lo de antes. Uno detrás de otro, sin parar a pensar: parece que sale peor, pero se queda mejor.'),
        ...prev.map(p => tirada(p, { jam: { ...CLICK, bpm: p.bpm }, pista: 'Repaso: ' + p.nombre }))] : []),
      N('El desafío del silencio: el tercer compás, sin click. Tú sigues.'),
      tirada(g, { jam: { ...CLICK, bpm: g.bpm, mudo: [2] }, pista: 'El tercer compás, sin click', otraVez: 'Otra vez. En el compás mudo, sigue contando por dentro.' }),
      ...(e.solo?.hilo || []),
    ], '/cine/' + ids[3]);
    // 4 · La banda
    escenas[ids[3]] = escena(T, e.banda.titulo, e.fondos?.banda || LOCAL, [
      ...e.banda.guion,
      ...(e.banda.preguntas || []).flatMap(q => pregunta(q)),
      ...e.banda.gancho,
    ], e.sigue);
    ritmos.push(g);
    secuencia.push(...ids);
    Object.assign(titulos, { [ids[0]]: `${e.t}: ${e.frioTitulo || 'el frío'}`, [ids[1]]: `${e.t}: ${minus(e.clase?.titulo || 'la clase')}`, [ids[2]]: `${e.t}: a solas`, [ids[3]]: `${e.t}: ${e.banda.titulo}` });
    memorias.push([id, e.t, T]);
  }
  return { escenas, secuencia, titulos, memorias, ritmos };
}
