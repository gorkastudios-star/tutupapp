// AJUSTAR EL RETRASO: 12 clicks, tocas con ellos y la app mide cuánto se retrasa TU aparato
// (pantalla, teclado, MIDI o micro). Lo guarda y desde ahí lo descuenta en todos los juegos.
// Se mide «con lo que ya se descuenta» y se suma la diferencia: así se puede repetir para afinar.
import { h } from '../ui.js';
import { unlock, getCtx, playClick, oidoAhora } from '../audio/engine.js';
import { getCalib, setCalib, campoLat, tiempoDe } from '../audio/mic.js';
import { escucharMidi } from '../audio/midi.js';
import { createInput } from '../audio/input.js';

const NOMBRE = { tap: 'la pantalla', tecla: 'el teclado', midi: 'la batería MIDI', mic: 'el micro' };
const mediana = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
export const ms = d => `${Math.abs(Math.round(d * 1000))} ms`;

// entrada: 'tap' (pantalla o teclado, se mira en cada golpe), 'midi' o 'mic'
export function ajustarTiempo({ entrada = 'tap', alAcabar = () => {} } = {}) {
  const hoja = h('div', { class: 'ajuste' });
  const pulso = h('div', { class: 'ajuste-pulso' }, h('i'), h('b', {}, ''));
  const txt = h('p', { class: 'ajuste-txt' }, entrada === 'mic' ? 'Golpea tu batería justo con cada click.' : entrada === 'midi' ? 'Golpea la caja justo con cada click.' : 'Toca el círculo (o la barra espaciadora) justo con cada click.');
  const barra = h('div', { class: 'bolo-tempo ajuste-barra' }, h('span', {}, 'pronto'), h('span', {}, 'tarde'));
  const btns = h('div', { class: 'col', style: { gap: '8px', width: '100%' } });
  hoja.append(h('div', { class: 'ajuste-card' },
    h('small', {}, '⏱ Ajustar el retraso'),
    h('h2', { class: 'comic-tit' }, '¿Tu aparato va tarde?'),
    h('p', { class: 'ajuste-sub' }, 'Cada móvil, cascos o batería tarda un poco en sonar. Toca 8 veces con el click, como en clase, y lo corrijo.'),
    pulso, txt, barra, btns));
  document.body.append(hoja);

  let vivo = false, raf = 0, offs = [], tipos = {}, beats = [], limpiar = [];
  const cerrar = () => { parar(); hoja.remove(); alAcabar(); };
  const parar = () => { vivo = false; cancelAnimationFrame(raf); limpiar.forEach(f => { try { f(); } catch { /* ya */ } }); limpiar = []; };

  function golpe(t, tipo) {
    if (!vivo) return;
    pulso.classList.remove('toca'); void pulso.offsetWidth; pulso.classList.add('toca');
    let best = null;
    for (const b of beats.slice(4)) if (best == null || Math.abs(t - b) < Math.abs(best)) best = t - b;
    if (best == null || Math.abs(best) > 0.25) return;
    offs.push(best); tipos[tipo] = (tipos[tipo] || 0) + 1;
    marca(barra, best, 0.15);
  }

  async function empezar() {
    parar(); offs = []; tipos = {};
    barra.querySelectorAll('i').forEach(x => x.remove());
    btns.innerHTML = '';
    await unlock({ record: entrada === 'mic' });
    // Entradas
    if (entrada === 'midi') {
      try { const m = await escucharMidi((_v, t) => golpe(t, 'midi')); limpiar.push(() => m.parar()); }
      catch (e) { txt.textContent = e.userMessage || 'No puedo usar el MIDI.'; return; }
    } else if (entrada === 'mic') {
      try { const inp = createInput('mic'); await inp.start(); limpiar.push(inp.onHit(x => golpe(x.t, 'mic')), () => inp.stop()); }
      catch (e) { txt.textContent = 'No puedo usar el micro: ' + (e.userMessage || e.message); return; }
    } else {
      const down = e => { e.preventDefault(); golpe(tiempoDe(e), 'tap'); };
      const key = e => { if (e.repeat || e.metaKey || e.ctrlKey) return; if (e.key === 'Escape') { cerrar(); return; } e.preventDefault(); golpe(tiempoDe(e), 'tecla'); };
      pulso.addEventListener('pointerdown', down); window.addEventListener('keydown', key);
      limpiar.push(() => pulso.removeEventListener('pointerdown', down), () => window.removeEventListener('keydown', key));
    }
    // 4 de cuenta + 12 para tocar, a 100 BPM
    const ctx = getCtx(), spb = 0.6, t0 = ctx.currentTime + 0.4;
    beats = Array.from({ length: 16 }, (_, i) => t0 + i * spb);
    beats.forEach((b, i) => playClick(b, i % 4 === 0));
    hoja.beats = beats; // para las pruebas automáticas
    vivo = true;
    const frame = () => {
      if (!vivo) return;
      const now = oidoAhora();
      const k = beats.findIndex(b => b > now - 0.08);
      const f = k < 0 ? 1 : Math.max(0, Math.min(1, (beats[k] - now) / spb)); // 1 → 0 al llegar el click
      pulso.style.setProperty('--f', f.toFixed(3));
      pulso.lastChild.textContent = k < 0 ? '' : k < 4 ? String(4 - k) : '';
      pulso.classList.toggle('cuenta', k >= 0 && k < 4);
      txt.textContent = k < 0 ? '' : k < 4 ? 'Escucha… y prepárate' : `¡Toca! ${Math.min(12, offs.length)}/12`;
      if (now > beats[15] + 0.35) { acabar(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }

  function acabar() {
    parar();
    if (offs.length < 6) {
      txt.textContent = 'Pocos golpes. Prueba otra vez tocando con cada click.';
      btns.append(h('button', { class: 'bolo-go', type: 'button', onclick: empezar }, 'Otra vez'), h('button', { class: 'btn ghost block', type: 'button', onclick: cerrar }, 'Cerrar'));
      return;
    }
    // El tipo con el que más se ha tocado (pantalla o teclado, si es «tap»)
    const tipo = entrada === 'tap' ? Object.entries(tipos).sort((a, b) => b[1] - a[1])[0][0] : entrada;
    const d = mediana(offs), campo = campoLat(tipo);
    const nuevo = Math.max(-0.05, Math.min(0.35, getCalib()[campo] + d));
    setCalib({ [campo]: nuevo });
    txt.innerHTML = '';
    txt.append(Math.abs(d) < 0.012
      ? h('span', {}, '✓ Clavado: ', h('b', {}, NOMBRE[tipo]), ' ya iba a tiempo.')
      : h('span', {}, `✓ Con ${NOMBRE[tipo]} ibas `, h('b', {}, ms(d) + (d > 0 ? ' tarde' : ' pronto')), '. Corregido.'),
      h('br'), h('small', { class: 'dim' }, `Ahora descuento ${ms(nuevo)}. Si lo repites, afino más.`));
    btns.append(h('button', { class: 'bolo-go', type: 'button', onclick: cerrar }, '¡Listo!'), h('button', { class: 'btn ghost block', type: 'button', onclick: empezar }, 'Repetir para afinar'));
  }

  btns.append(h('button', { class: 'bolo-go', type: 'button', onclick: empezar }, 'Empezar'), h('button', { class: 'btn ghost block', type: 'button', onclick: cerrar }, 'Ahora no'));
}

// Una rayita en el «tempómetro»: a la izquierda pronto, a la derecha tarde, en el centro a tiempo
export function marca(barra, d, rango, col) {
  const x = Math.max(-1, Math.min(1, d / rango));
  const i = h('i', { style: { left: (50 + x * 48) + '%', background: col || (Math.abs(d) < rango * 0.3 ? '#4ade80' : Math.abs(d) < rango * 0.6 ? '#facc15' : '#fb923c') } });
  barra.append(i);
  const todas = barra.querySelectorAll('i');
  if (todas.length > 14) todas[0].remove();
}
