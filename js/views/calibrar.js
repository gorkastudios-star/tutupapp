// Calibración del micro (latencia y umbral) y de los toques en pantalla. Se guarda en este dispositivo.
import { h, icon, toast, seg, flash } from '../ui.js';
import { unlock, getCtx, playClick, playTick, eventToCtxTime, Metronome, at, getClickVol, setClickVol } from '../audio/engine.js';
import { mic, getCalib, setCalib, micSupported } from '../audio/mic.js';
import { getInputKind, setInputKind } from '../audio/input.js';

const toPct = v => Math.min(100, Math.sqrt(Math.max(0, v)) * 160);
const fromPct = p => (p / 160) ** 2;
const median = xs => { const a = [...xs].sort((x, y) => x - y); return a.length ? (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2) : null; };
const pct = (xs, q) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(q * a.length))] : 0; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function render(root, _p, app) {
  const wrap = h('div', { class: 'wrap' }, app.header({ back: app.session.rol === 'profe' ? '/profe' : '/' }));
  root.append(wrap);
  let cal = getCalib();
  let offLevel = null, offOnset = null, testMetro = null, busy = false;
  let levels = []; // { t, pf, pa } por bloque

  wrap.append(h('div', { class: 'hero' }, h('div', {}, h('div', { class: 'label' }, 'Ajustes del dispositivo'), h('h1', {}, 'Micro y latencia'))));
  wrap.append(h('p', { class: 'note', style: { margin: 0 } }, 'Cada móvil tarda un poco en sonar y en escuchar. La calibración mide ese retraso y lo fuerte que suenan tus golpes, para que los ms sean de verdad. Se guarda solo en este dispositivo.'));

  wrap.append(h('div', { class: 'field' }, h('span', { class: 'label' }, 'Cómo vas a tocar normalmente'),
    seg([{ value: 'mic', label: '🎙 Pad + micro' }, { value: 'tap', label: 'Dedo en la pantalla' }], getInputKind(), v => setInputKind(v))));

  // ---------- Micro ----------
  const fill = h('div', { class: 'fill' });
  const thrMark = h('div', { class: 'thr' });
  const bleedMark = h('div', { class: 'bleed' });
  const meter = h('div', { class: 'meter', style: { height: '16px' } }, fill, bleedMark, thrMark);
  const status = h('div', { class: 'small', style: { minHeight: '20px', fontWeight: 700 } }, '');
  const latVal = h('b', { class: 'mono' }), thrVal = h('b', { class: 'mono' });
  const latSlider = h('input', { type: 'range', min: 0, max: 250, step: 1 });
  const thrSlider = h('input', { type: 'range', min: 2, max: 100, step: 1 });
  const testOut = h('div', { class: 'mono small', style: { minHeight: '20px' } });
  const btnMic = h('button', { class: 'btn primary block big' }, icon('mic'), 'Activar micro');
  const btnAuto = h('button', { class: 'btn orange block' }, 'Calibración automática (20 s)');
  const btnTest = h('button', { class: 'btn block' }, 'Probar: toca con el click');
  const micTools = h('div', { class: 'col hidden', style: { gap: '12px' } });

  const refresh = () => {
    cal = getCalib();
    latVal.textContent = Math.round(cal.latMic * 1000) + ' ms';
    thrVal.textContent = (cal.thr * 1000).toFixed(0);
    latSlider.value = Math.round(cal.latMic * 1000);
    thrSlider.value = toPct(cal.thr);
    thrMark.style.left = toPct(cal.thr) + '%';
    bleedMark.style.left = toPct(cal.bleed) + '%';
    bleedMark.classList.toggle('hidden', !cal.bleed);
  };
  latSlider.oninput = () => { setCalib({ latMic: latSlider.value / 1000 }); refresh(); };
  thrSlider.oninput = () => { setCalib({ thr: fromPct(+thrSlider.value) }); refresh(); };

  micTools.append(
    h('div', { class: 'col', style: { gap: '6px' } },
      h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Nivel del micro'), h('span', { class: 'tiny dim' }, 'línea blanca = umbral · naranja = click')),
      meter),
    status,
    btnAuto,
    h('div', { class: 'sep' }),
    h('div', { class: 'field' }, h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Latencia (sonido + micro)'), latVal), latSlider),
    h('div', { class: 'field' }, h('div', { class: 'row between' }, h('span', { class: 'label' }, 'Umbral de golpe'), thrVal), thrSlider,
      h('span', { class: 'tiny dim' }, 'Más a la izquierda = más sensible. Si cuenta golpes que no das, súbelo.')),
    h('div', { class: 'field' }, h('span', { class: 'label' }, 'Volumen del click'), h('input', { type: 'range', min: 0.05, max: 1, step: 0.05, value: getClickVol(), oninput: e => setClickVol(+e.target.value) })),
    btnTest, testOut);

  const micPanel = h('div', { class: 'panel col', style: { gap: '12px' } },
    h('h2', {}, 'Pad + micro'),
    micSupported() ? null : h('div', { class: 'warn' }, window.isSecureContext ? 'Este navegador no permite analizar el micro. Usa Safari (iPhone) o Chrome (Android) actualizados.' : 'El micro solo funciona si la página se abre con https://. Abre el enlace seguro que te pasó tu profe.'),
    btnMic, micTools,
  );
  wrap.append(micPanel);
  const calInfo = h('div', { class: 'tiny dim' });
  micPanel.append(calInfo);
  const drawCalInfo = () => { calInfo.textContent = cal.fecha ? `Última calibración: ${new Date(cal.fecha).toLocaleString('es-ES')} (${cal.metodo === 'auto' ? 'automática' : 'con tus golpes'})` : 'Sin calibrar: se usan valores por defecto.'; };
  drawCalInfo();

  btnMic.onclick = async () => {
    try {
      await mic.start();
      btnMic.classList.add('hidden'); micTools.classList.remove('hidden');
      offLevel = mic.on('level', m => {
        const n = m.pf.length;
        for (let i = 0; i < n; i++) levels.push({ t: m.t0 + i * m.dt, pf: m.pf[i], pa: m.pa[i], dt: m.dt });
        if (levels.length > 6000) levels.splice(0, levels.length - 6000);
        fill.style.width = toPct(Math.max(...m.pf)) + '%';
      });
      refresh();
      status.textContent = 'Golpea el pad: la barra debe pasar la línea blanca.';
    } catch (e) {
      console.error(e);
      toast(e.name === 'NotAllowedError' ? 'Sin permiso para el micro. Actívalo en Ajustes > Safari/Chrome > Micrófono.' : (e.message || 'No se pudo abrir el micro'));
    }
  };

  // ---------- Calibración automática ----------
  btnAuto.onclick = async () => {
    if (busy) return; busy = true; stopTest();
    btnAuto.disabled = btnTest.disabled = true;
    const c = getCtx();
    const win = (a, z) => levels.filter(l => l.t >= a && l.t < z);
    try {
      // 1) Silencio
      status.textContent = '1/4 · Silencio total, no toques…'; status.style.color = '#d4d4d8';
      const t1 = c.currentTime; await sleep(1600);
      const quiet = win(t1 + 0.2, c.currentTime - 0.05);
      const noiseF = pct(quiet.map(l => l.pf), 0.95), noiseA = pct(quiet.map(l => l.pa), 0.95);

      // 2) El móvil se escucha a sí mismo: mide la latencia real
      status.textContent = '2/4 · Midiendo el retraso del móvil (no toques)…';
      const t2 = c.currentTime + 0.2, ticks = [];
      for (let i = 0; i < 8; i++) { ticks.push(t2 + i * 0.45); playTick(t2 + i * 0.45, 1); }
      mic.simulateHits(ticks, { missRate: 0 }); // solo en modo simulación (?sim)
      await sleep((0.2 + 8 * 0.45 + 0.4) * 1000);
      const lats = [];
      for (const T of ticks) {
        const w = win(T, T + 0.3);
        const mx = Math.max(0, ...w.map(l => l.pa));
        if (mx < Math.max(noiseA * 4, 0.01)) continue;
        const f = w.find(l => l.pa >= mx * 0.5);
        if (f) lats.push(f.t + f.dt / 2 - T);
      }
      const loopOk = lats.length >= 5 && (pct(lats, 0.8) - pct(lats, 0.2)) < 0.02;
      const latLoop = loopOk ? median(lats) : null;

      // 3) Cuánto se cuela el click en el micro
      status.textContent = '3/4 · Escuchando el click (no toques)…';
      const t3 = c.currentTime + 0.2, clicks = [];
      for (let i = 0; i < 4; i++) { clicks.push(t3 + i * 0.6); playClick(t3 + i * 0.6, i === 0); }
      await sleep((0.2 + 4 * 0.6 + 0.3) * 1000);
      const bleed = Math.max(0, ...clicks.map(T => Math.max(0, ...win(T, T + 0.3).map(l => l.pf))));

      // 4) Tus golpes
      status.textContent = '4/4 · Cuenta 4 clicks y luego da 8 golpes a tempo'; status.style.color = '#4ade80';
      const spb = 0.75, t4 = c.currentTime + 0.3, beats = [];
      for (let i = 0; i < 12; i++) { beats.push(t4 + i * spb); playClick(t4 + i * spb, i % 4 === 0); at(t4 + i * spb, () => { status.textContent = i < 4 ? `4/4 · Prepárate… ${4 - i}` : `4/4 · ¡Golpe! ${i - 3}/8`; }); }
      mic.simulateHits(beats.slice(4), { missRate: 0 });
      await sleep((0.3 + 12 * spb + 0.5) * 1000);
      const peaks = [], offs = [];
      for (const T of beats.slice(4)) {
        const w = win(T - 0.2, T + 0.45);
        const mx = Math.max(0, ...w.map(l => l.pf));
        if (mx < Math.max(noiseF * 3, bleed * 1.2, 0.003)) continue;
        const f = w.find(l => l.pf >= mx * 0.5);
        peaks.push(mx); if (f) offs.push(f.t + f.dt / 2 - T);
      }
      if (peaks.length < 5) throw new Error(`Solo he oído ${peaks.length} de 8 golpes. Acerca el móvil al pad, golpea más fuerte o baja el volumen del click, y repite.`);
      const hitPeak = median(peaks);
      const low = Math.max(noiseF * 3, bleed * 1.5, 0.003);
      const thr = Math.max(low, hitPeak * 0.3);
      const latMic = latLoop ?? median(offs);
      setCalib({ latMic, thr, noise: noiseF, bleed, hitPeak, fecha: new Date().toISOString(), metodo: latLoop != null ? 'auto' : 'golpes' });
      refresh(); drawCalInfo();
      const warn = low > hitPeak * 0.6;
      status.style.color = warn ? '#fb923c' : '#4ade80';
      status.textContent = `✓ Listo. Latencia ${Math.round(latMic * 1000)} ms${latLoop == null ? ' (medida con tus golpes)' : ''}.` + (warn ? ' El click se oye casi tan fuerte como tus golpes: usa cascos o baja el click.' : '');
      flash('green', 2);
    } catch (e) {
      status.style.color = '#f87171'; status.textContent = e.message; flash('red', 2);
    } finally {
      busy = false; btnAuto.disabled = btnTest.disabled = false;
    }
  };

  // ---------- Prueba: toca con el click y mira los ms ----------
  function stopTest() {
    if (testMetro) { testMetro.stop(); testMetro = null; }
    offOnset && offOnset(); offOnset = null;
    btnTest.textContent = 'Probar: toca con el click';
  }
  btnTest.onclick = async () => {
    if (testMetro) { stopTest(); return; }
    await unlock({ record: true });
    const beats = [], errs = [];
    testMetro = new Metronome({ bpm: 80, onBeat: ({ time }) => { beats.push(time); if (beats.length > 16) beats.shift(); } });
    testMetro.start(0.2);
    btnTest.textContent = 'Parar prueba';
    testOut.textContent = 'Toca negras con el click…';
    offOnset = mic.on('onset', m => {
      const t = m.t - getCalib().latMic;
      let best = null;
      for (const b of beats) if (best == null || Math.abs(t - b) < Math.abs(best)) best = t - b;
      if (best == null || Math.abs(best) > 0.3) return;
      errs.push(best); if (errs.length > 8) errs.shift();
      flash(Math.abs(best) < 0.02 ? 'green' : Math.abs(best) < 0.04 ? 'orange' : 'red', 0.8);
      const mean = errs.reduce((a, b) => a + b, 0) / errs.length;
      testOut.innerHTML = '';
      testOut.append(h('div', {}, errs.map(e => `${e >= 0 ? '+' : '−'}${Math.abs(Math.round(e * 1000))}`).join('  ')),
        h('div', { class: 'dim' }, `media ${mean >= 0 ? '+' : '−'}${Math.abs(Math.round(mean * 1000))} ms (${mean > 0 ? 'tarde' : 'pronto'})`),
        errs.length >= 6 ? h('button', { class: 'btn sm', style: { marginTop: '6px' }, onclick: () => { setCalib({ latMic: getCalib().latMic + median(errs), fecha: getCalib().fecha || new Date().toISOString(), metodo: getCalib().metodo || 'golpes' }); refresh(); drawCalInfo(); errs.length = 0; testOut.textContent = 'Latencia ajustada. Sigue tocando para comprobar.'; } }, 'Corregir latencia con estos golpes') : null);
    });
  };

  // ---------- Toques en pantalla ----------
  const tapZone = h('div', { class: 'tapzone' }, 'Toca aquí');
  const tapOut = h('div', { class: 'small', style: { minHeight: '20px' } }, `Latencia de toque: ${Math.round(cal.latTap * 1000)} ms`);
  const btnTap = h('button', { class: 'btn block' }, 'Calibrar toques (8 toques con el click)');
  wrap.append(h('div', { class: 'panel col', style: { gap: '12px' } }, h('h2', {}, 'Dedo en la pantalla'), btnTap, tapZone, tapOut));
  btnTap.onclick = async () => {
    await unlock();
    const c = getCtx(), spb = 0.75, t0 = c.currentTime + 0.3, beats = [], offs = [];
    for (let i = 0; i < 12; i++) { beats.push(t0 + i * spb); playClick(t0 + i * spb, i % 4 === 0); at(t0 + i * spb, () => { tapOut.textContent = i < 4 ? `Prepárate… ${4 - i}` : `¡Toca! ${i - 3}/8`; }); }
    const down = e => {
      e.preventDefault();
      const t = eventToCtxTime(e.timeStamp);
      let best = null;
      for (const b of beats.slice(4)) if (best == null || Math.abs(t - b) < Math.abs(best)) best = t - b;
      if (best != null && Math.abs(best) < 0.3) offs.push(best);
      tapZone.classList.add('hit'); setTimeout(() => tapZone.classList.remove('hit'), 70);
    };
    tapZone.addEventListener('pointerdown', down);
    await sleep((0.3 + 12 * spb + 0.4) * 1000);
    tapZone.removeEventListener('pointerdown', down);
    if (offs.length < 5) { tapOut.textContent = 'Pocos toques. Repite tocando con cada click.'; return; }
    setCalib({ latTap: median(offs) });
    tapOut.textContent = `✓ Latencia de toque: ${Math.round(median(offs) * 1000)} ms`;
    flash('green', 2);
  };

  refresh();
  return () => { stopTest(); offLevel && offLevel(); };
}
