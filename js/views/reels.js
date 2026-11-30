// REELS: explicaciones animadas e interactivas, en formato vertical (como una story), que acompañan lo que dice Ane.
// Cada reel monta un dibujo (SVG + animación) en un lienzo y puede responder a toques. `montar(lienzo, api)` devuelve { parar }.
// api: { bpm, getCtx, playClick, golpe(k), ahora() } — el audio lo pone cine.js.
import { h } from '../ui.js';
import { pentagrama } from '../audio/pentagrama.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (w, h2, inner) => { const el = document.createElementNS(NS, 'svg'); el.setAttribute('viewBox', `0 0 ${w} ${h2}`); el.innerHTML = inner; return el; };
const $ = (root, sel) => root.querySelector(sel);

export const REELS = {
  // El pulso: un corazón que late al tempo; toca con cada latido
  pulso: {
    titulo: 'El pulso',
    pista: 'Toca el corazón en cada latido',
    montar(lienzo, api) {
      const el = svg(300, 400, `
        <path id="cor" d="M150 330 C 60 260, 30 200, 60 150 C 85 110, 135 115, 150 160 C 165 115, 215 110, 240 150 C 270 200, 240 260, 150 330 Z" fill="#ec4899" stroke="#07051a" stroke-width="6" transform-origin="150 220"/>
        <g id="ondas"></g>
        <text x="150" y="60" text-anchor="middle" font-size="26" font-weight="800" fill="#07051a" font-family="var(--f-ui)">PULSO</text>
        <text id="num" x="150" y="385" text-anchor="middle" font-size="40" fill="#07051a" font-family="var(--f-display)"></text>`);
      lienzo.append(el);
      const c = api.getCtx(), spb = 60 / (api.bpm || 70);
      let t0 = c.currentTime + 0.3, n = 0, vivo = true;
      const cor = $(el, '#cor'), num = $(el, '#num'), ondas = $(el, '#ondas');
      const bucle = () => {
        if (!vivo) return;
        const now = c.currentTime;
        while (t0 < now + 0.4) { api.playClick(t0, n % 4 === 0, 0.8); t0 += spb; n++; }
        const fase = ((now - (t0 - spb * (1 + (t0 - now > spb ? 1 : 0)))) % spb) / spb;
        const k = Math.floor((now - (t0 - n * spb)) / spb);
        const f = ((now - (t0 - n * spb)) % spb) / spb;
        cor.setAttribute('transform', `scale(${1 + 0.18 * Math.max(0, 1 - f * 4)})`);
        num.textContent = ['UN', 'DOS', 'TRES', 'CUA'][((k % 4) + 4) % 4];
        requestAnimationFrame(bucle);
      };
      requestAnimationFrame(bucle);
      el.addEventListener('pointerdown', ev => {
        ev.stopPropagation(); api.golpe('sd');
        const o = document.createElementNS(NS, 'circle'); o.setAttribute('cx', 150); o.setAttribute('cy', 220); o.setAttribute('r', 20); o.setAttribute('fill', 'none'); o.setAttribute('stroke', '#07051a'); o.setAttribute('stroke-width', 5); o.style.animation = 'cnOnda .6s ease-out forwards';
        ondas.append(o); setTimeout(() => o.remove(), 700);
      });
      return { parar: () => { vivo = false; } };
    },
  },
  // Tempo: un metrónomo con dos velocidades
  tempo: {
    titulo: 'Tempo · BPM',
    pista: 'Toca para cambiar entre 60 y 120',
    montar(lienzo, api) {
      const el = svg(300, 400, `
        <rect x="90" y="80" width="120" height="260" rx="14" fill="#fde047" stroke="#07051a" stroke-width="6"/>
        <line id="aguja" x1="150" y1="320" x2="150" y2="120" stroke="#07051a" stroke-width="8" stroke-linecap="round" transform-origin="150 320"/>
        <circle cx="150" cy="320" r="12" fill="#07051a"/>
        <text id="bpm" x="150" y="60" text-anchor="middle" font-size="34" fill="#07051a" font-family="var(--f-display)">60 BPM</text>
        <text id="seg" x="150" y="365" text-anchor="middle" font-size="18" font-weight="700" fill="#07051a" font-family="var(--f-ui)">pulso 1 · 0,0 s</text>
        <text id="exp" x="150" y="390" text-anchor="middle" font-size="15" font-weight="700" fill="#07051a" font-family="var(--f-ui)">60 por minuto: uno cada segundo</text>`);
      lienzo.append(el);
      // La aguja va de un lado al otro en cada pulso, como un metrónomo de verdad: el click suena en cada extremo.
      // Debajo, el reloj: en qué pulso vamos y cuántos segundos han pasado desde el primero (a 60, un segundo por pulso).
      // Para que no se haga lento: a los cuatro pulsos pasa solo a 120 (y a los ocho vuelve), hasta que lo tocas tú
      const c = api.getCtx(); let bpm = 60, base = c.currentTime + 0.3, t0 = base, n = 0, vivo = true, solo = true;
      const aguja = $(el, '#aguja'), seg = $(el, '#seg');
      const cambiar = () => { bpm = bpm === 60 ? 120 : 60; base = t0 = c.currentTime + 0.2; n = 0; $(el, '#bpm').textContent = bpm + ' BPM'; $(el, '#exp').textContent = bpm === 60 ? '60 por minuto: uno cada segundo' : '120 por minuto: dos cada segundo'; };
      const bucle = () => {
        if (!vivo) return;
        const spb = 60 / bpm, now = c.currentTime;
        while (t0 < now + 0.4) { api.playClick(t0, n % 4 === 0, 0.8); t0 += spb; n++; }
        const pasado = Math.max(0, (now - base) / spb), k = Math.floor(pasado);
        aguja.setAttribute('transform', `rotate(${(28 * Math.cos(Math.PI * pasado)).toFixed(1)})`);
        seg.textContent = `pulso ${k + 1} · ${(k * spb).toFixed(1).replace('.', ',')} s`;
        if (solo && k >= (bpm === 60 ? 4 : 8)) cambiar();
        requestAnimationFrame(bucle);
      };
      requestAnimationFrame(bucle);
      el.addEventListener('pointerdown', ev => { ev.stopPropagation(); solo = false; cambiar(); });
      return { parar: () => { vivo = false; } };
    },
  },
  // El compás: cuatro casillas que se encienden; el uno más grande
  compas: {
    titulo: 'El compás de 4',
    pista: 'Un, dos, tres, cua… y vuelta a empezar',
    montar(lienzo, api) {
      const el = svg(300, 400, `
        ${[0, 1, 2, 3].map(i => `<g id="c${i}"><rect x="${30 + i * 65}" y="150" width="55" height="90" rx="10" fill="#fff" stroke="#07051a" stroke-width="5"/><text x="${57 + i * 65}" y="212" text-anchor="middle" font-size="40" fill="#07051a" font-family="var(--f-display)">${['1', '2', '3', '4'][i]}</text></g>`).join('')}
        <text id="sil" x="150" y="320" text-anchor="middle" font-size="44" fill="#ec4899" font-family="var(--f-display)"></text>
        <text x="150" y="70" text-anchor="middle" font-size="22" font-weight="800" fill="#07051a" font-family="var(--f-ui)">UN COMPÁS = 4 PULSOS</text>
        <path d="M 30 255 Q 150 300 290 255" fill="none" stroke="#07051a" stroke-width="3" stroke-dasharray="6 6"/>`);
      lienzo.append(el);
      const c = api.getCtx(), spb = 60 / (api.bpm || 70); let t0 = c.currentTime + 0.3, n = 0, vivo = true;
      const bucle = () => {
        if (!vivo) return;
        const now = c.currentTime;
        while (t0 < now + 0.4) { api.playClick(t0, n % 4 === 0, 0.8); t0 += spb; n++; }
        const k = ((Math.floor((now - (t0 - n * spb)) / spb) % 4) + 4) % 4;
        [0, 1, 2, 3].forEach(i => { const r = $(el, `#c${i} rect`); r.setAttribute('fill', i === k ? (i === 0 ? '#ec4899' : '#fde047') : '#fff'); });
        $(el, '#sil').textContent = ['UN', 'DOS', 'TRES', 'CUA'][k];
        requestAnimationFrame(bucle);
      };
      requestAnimationFrame(bucle);
      return { parar: () => { vivo = false; } };
    },
  },
  // El pentagrama de batería: la batería dibujada encima del pentagrama, cada pieza en su línea o su espacio.
  // Toca una pieza (en el dibujo, en tu batería, con las teclas o por MIDI) y se ilumina donde va escrita.
  pentagrama: {
    titulo: 'Dónde va cada pieza',
    pista: 'Toca una pieza: en el dibujo o en tu batería',
    montar(lienzo, api) {
      // Posiciones del estándar (las mismas que usa la app para escribir): y = 0 es la primera línea, 1 la segunda…
      const PIEZAS = [
        ['cr', 'Crash', 5, true, 'una «x» por encima del todo'], ['hh', 'Charles', 4.5, true, 'una «x» encima de la quinta línea'],
        ['rd', 'Ride', 4, true, 'una «x» en la quinta línea'], ['t1', 'Tom agudo', 3.5, false, 'una nota en el cuarto espacio'],
        ['t2', 'Tom', 3, false, 'una nota en la cuarta línea'], ['sd', 'Caja', 2.5, false, 'una nota en el tercer espacio'],
        ['ft', 'Tom base', 1.5, false, 'una nota en el segundo espacio'], ['bd', 'Bombo', 0.5, false, 'una nota en el primer espacio'],
      ];
      const Y = y => 238 - 22 * y, X = i => 42 + i * 39;
      const lineas = [0, 1, 2, 3, 4].map(k => `<line x1="20" y1="${Y(k)}" x2="340" y2="${Y(k)}" stroke="#07051a" stroke-width="2.5"/>`).join('');
      const piezas = PIEZAS.map(([k, nombre, y, plato], i) => {
        const x = X(i), yy = Y(y);
        const nota = plato
          ? `<line x1="${x - 8}" y1="${yy - 8}" x2="${x + 8}" y2="${yy + 8}" stroke="#07051a" stroke-width="4.5" stroke-linecap="round"/><line x1="${x - 8}" y1="${yy + 8}" x2="${x + 8}" y2="${yy - 8}" stroke="#07051a" stroke-width="4.5" stroke-linecap="round"/>`
          : `<ellipse cx="${x}" cy="${yy}" rx="10" ry="7" fill="#07051a" transform="rotate(-20 ${x} ${yy})"/>`;
        // El dibujo de la pieza, arriba (platos) o abajo (tambores), unido a su nota con una línea fina
        const dib = plato
          ? `<ellipse cx="${x}" cy="${yy - 48}" rx="16" ry="5" fill="#fde047" stroke="#07051a" stroke-width="2.5"/><line x1="${x}" y1="${yy - 43}" x2="${x}" y2="${yy - 12}" stroke="#07051a" stroke-width="1.5" stroke-dasharray="3 3"/>`
          : `<ellipse cx="${x}" cy="${yy + 54}" rx="15" ry="7" fill="#fff" stroke="#07051a" stroke-width="2.5"/><rect x="${x - 15}" y="${yy + 54}" width="30" height="${k === 'bd' ? 26 : 16}" fill="#b91c1c" stroke="#07051a" stroke-width="2.5"/><line x1="${x}" y1="${yy + 10}" x2="${x}" y2="${yy + 46}" stroke="#07051a" stroke-width="1.5" stroke-dasharray="3 3"/>`;
        const ly = plato ? yy - 62 : yy + (k === 'bd' ? 96 : 86);
        return `<g id="p-${k}" style="cursor:pointer"><circle class="luz" cx="${x}" cy="${yy}" r="16" fill="#fde047" opacity="0"/>${nota}${dib}<text x="${x}" y="${ly}" text-anchor="middle" font-size="11" font-weight="700" fill="#07051a" font-family="var(--f-ui)">${nombre}</text></g>`;
      }).join('');
      const el = svg(360, 400, `
        <text x="8" y="${Y(2) + 5}" font-size="22" fill="#07051a" font-family="var(--f-display)">𝄥</text>
        ${lineas}${piezas}
        <text id="dice" x="180" y="380" text-anchor="middle" font-size="16" font-weight="700" fill="#07051a" font-family="var(--f-ui)">Platos: una «x». Tambores: una nota.</text>`);
      lienzo.append(el);
      let t = null;
      const luz = k => {
        const g = $(el, '#p-' + (k === 'hhOpen' ? 'hh' : k === 'ride' ? 'rd' : k));
        if (!g) return;
        const c = $(g, '.luz'); c.setAttribute('opacity', 1); c.setAttribute('r', 24);
        c.animate([{ opacity: 1, r: 14 }, { opacity: 0, r: 26 }], { duration: 450, easing: 'ease-out' }).onfinish = () => c.setAttribute('opacity', 0);
        const P = PIEZAS.find(p => p[0] === g.id.slice(2));
        clearTimeout(t); $(el, '#dice').textContent = `${P[1]}: ${P[4]}`;
        t = setTimeout(() => { $(el, '#dice').textContent = 'Platos: una «x». Tambores: una nota.'; }, 2500);
      };
      PIEZAS.forEach(([k]) => $(el, '#p-' + k).addEventListener('pointerdown', ev => { ev.stopPropagation(); api.golpe(k); luz(k); }));
      api.alGolpe?.(luz);
      return { parar: () => { clearTimeout(t); } };
    },
  },
  // El pedal del bombo: la maza pega y el muelle la devuelve. Toca para cambiar talón abajo / talón arriba; pisa el bombo de verdad y la maza pega.
  pedal: {
    titulo: 'El pedal (1909)',
    pista: 'Toca: talón abajo o arriba · pisa el bombo',
    montar(lienzo, api) {
      const el = svg(300, 400, `
        <circle cx="70" cy="200" r="110" fill="#b91c1c" stroke="#07051a" stroke-width="6"/>
        <circle cx="70" cy="200" r="86" fill="#fff" stroke="#07051a" stroke-width="4"/>
        <text x="70" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#07051a" font-family="var(--f-ui)">BOMBO</text>
        <g id="maza"><line x1="230" y1="330" x2="190" y2="200" stroke="#07051a" stroke-width="7" stroke-linecap="round"/><circle cx="188" cy="194" r="16" fill="#fde047" stroke="#07051a" stroke-width="4"/></g>
        <path id="muelle" d="M232 300 l10 -6 l-10 -6 l10 -6 l-10 -6 l10 -6 l-10 -6" fill="none" stroke="#07051a" stroke-width="3"/>
        <rect x="150" y="330" width="130" height="12" rx="4" fill="#07051a"/>
        <g id="pie"><path id="piePath" d="M160 320 q20 -26 60 -26 q35 0 45 26 z" fill="#60a5fa" stroke="#07051a" stroke-width="4"/><text x="215" y="314" text-anchor="middle" font-size="12" font-weight="700" fill="#07051a" font-family="var(--f-ui)">PIE</text></g>
        <text id="modo" x="150" y="372" text-anchor="middle" font-size="18" font-weight="700" fill="#07051a" font-family="var(--f-ui)">Talón abajo: control</text>
        <text x="150" y="392" text-anchor="middle" font-size="13" fill="#07051a" font-family="var(--f-ui)">William Ludwig, Chicago, 1909</text>`);
      lienzo.append(el);
      let arriba = false, t = null;
      const maza = $(el, '#maza'), pie = $(el, '#piePath'), bombo = el.querySelector('circle');
      const pisar = () => {
        clearTimeout(t);
        maza.setAttribute('transform', 'rotate(-28 230 330)'); pie.setAttribute('transform', arriba ? 'translate(0 6)' : 'translate(0 3)');
        bombo.setAttribute('r', 116);
        t = setTimeout(() => { maza.removeAttribute('transform'); pie.removeAttribute('transform'); bombo.setAttribute('r', 110); }, arriba ? 150 : 220);
      };
      el.addEventListener('pointerdown', ev => {
        ev.stopPropagation();
        arriba = !arriba;
        $(el, '#modo').textContent = arriba ? 'Talón arriba: potencia' : 'Talón abajo: control';
        pie.setAttribute('d', arriba ? 'M160 320 q20 -40 60 -40 q35 0 45 40 z' : 'M160 320 q20 -26 60 -26 q35 0 45 26 z');
        api.golpe('bd'); pisar();
      });
      api.alGolpe?.(k => { if (k === 'bd') pisar(); });
      return { parar: () => clearTimeout(t) };
    },
  },
  // El parche: afinar en cruz. Ocho tornillos; tócalos en el orden de la cruz y el tono sube. Pega en la caja y suena con la afinación que lleves.
  parche: {
    titulo: 'Afinar en cruz',
    pista: 'Aprieta los tornillos en el orden marcado',
    montar(lienzo, api) {
      const ORDEN = [0, 4, 2, 6, 1, 5, 3, 7]; // la cruz: 1, 5, 3, 7, 2, 6, 4, 8
      const pos = i => { const a = -Math.PI / 2 + i * Math.PI / 4; return [150 + 118 * Math.cos(a), 200 + 118 * Math.sin(a)]; };
      const tornillos = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const [x, y] = pos(i); return `<g id="t${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="15" fill="#e5e7eb" stroke="#07051a" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#07051a" font-family="var(--f-ui)">${ORDEN.indexOf(i) + 1}</text></g>`; }).join('');
      const el = svg(300, 400, `
        <circle cx="150" cy="200" r="130" fill="#b91c1c" stroke="#07051a" stroke-width="6"/>
        <circle id="piel" cx="150" cy="200" r="100" fill="#fff7d6" stroke="#07051a" stroke-width="4"/>
        <text id="tono" x="150" y="206" text-anchor="middle" font-size="22" font-weight="700" fill="#07051a" font-family="var(--f-ui)">flojo · a cartón</text>
        ${tornillos}
        <text id="dice" x="150" y="372" text-anchor="middle" font-size="15" font-weight="700" fill="#07051a" font-family="var(--f-ui)">Empieza por el 1, y luego el de enfrente</text>`);
      lienzo.append(el);
      let paso = 0;
      const piel = $(el, '#piel');
      const estado = () => { const n = paso; $(el, '#tono').textContent = n === 0 ? 'flojo · a cartón' : n < 4 ? 'medio · ya suena' : n < 8 ? 'tenso · más agudo' : '¡afinada!'; piel.setAttribute('fill', n === 0 ? '#fff7d6' : n < 8 ? '#fde68a' : '#fde047'); };
      // Al apretar, la piel «vibra» más deprisa: un tono más agudo con cada vuelta (síntesis, para oírlo)
      const sonar = () => { try { const c = api.getCtx(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 160 + paso * 22; g.gain.setValueAtTime(0.4, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.35); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.4); } catch { /* sin audio */ } };
      [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => $(el, '#t' + i).addEventListener('pointerdown', ev => {
        ev.stopPropagation();
        const g = $(el, '#t' + i), c = g.querySelector('circle');
        if (paso >= 8) { paso = 0; [0, 1, 2, 3, 4, 5, 6, 7].forEach(k => $(el, '#t' + k).querySelector('circle').setAttribute('fill', '#e5e7eb')); estado(); $(el, '#dice').textContent = 'Otra vez: empieza por el 1'; return; }
        if (ORDEN[paso] === i) { paso++; c.setAttribute('fill', '#4ade80'); sonar(); estado(); $(el, '#dice').textContent = paso === 8 ? 'Igual por todas partes. Ahora pega y escucha.' : `Ahora el ${paso + 1}, el de enfrente`; }
        else { c.setAttribute('fill', '#fb923c'); setTimeout(() => c.setAttribute('fill', '#e5e7eb'), 350); $(el, '#dice').textContent = 'En cruz: el de enfrente, no el de al lado'; }
      }));
      piel.addEventListener('pointerdown', ev => { ev.stopPropagation(); api.golpe('sd'); sonar(); });
      api.alGolpe?.(k => { if (k === 'sd') sonar(); });
      return { parar: () => {} };
    },
  },
  // Los silencios: un compás de ocho casillas (corcheas). Cada casilla suena o se calla (el siete tumbado). Toca para cambiarlas; suena en bucle con el click.
  silencio: {
    titulo: 'Lo que no suena',
    pista: 'Toca una casilla: nota o silencio',
    montar(lienzo, api) {
      const on = [true, true, false, true, true, false, false, true];
      const cx = i => 33 + i * 34;
      const casillas = on.map((_, i) => `<g id="c${i}" style="cursor:pointer"><rect x="${cx(i) - 15}" y="150" width="30" height="80" rx="6" fill="#fff" stroke="#07051a" stroke-width="3"/><text class="nota" x="${cx(i)}" y="200" text-anchor="middle" font-size="34" fill="#07051a" font-family="var(--f-display)">●</text><text class="sil" x="${cx(i)}" y="198" text-anchor="middle" font-size="30" font-weight="700" fill="#9ca3af" font-family="var(--f-ui)" opacity="0">𝄾</text><text x="${cx(i)}" y="252" text-anchor="middle" font-size="13" font-weight="700" fill="#07051a" font-family="var(--f-ui)">${['1', 'y', '2', 'y', '3', 'y', '4', 'y'][i]}</text></g>`).join('');
      const el = svg(300, 400, `
        <text x="150" y="110" text-anchor="middle" font-size="18" font-weight="700" fill="#07051a" font-family="var(--f-ui)">Un compás, en corcheas</text>
        ${casillas}
        <text id="dice" x="150" y="320" text-anchor="middle" font-size="15" font-weight="700" fill="#07051a" font-family="var(--f-ui)">El silencio dura lo mismo que la nota</text>
        <text x="150" y="350" text-anchor="middle" font-size="13" fill="#07051a" font-family="var(--f-ui)">𝄾 = silencio de corchea (un siete tumbado)</text>`);
      lienzo.append(el);
      const pinta = i => { const g = $(el, '#c' + i); g.querySelector('.nota').setAttribute('opacity', on[i] ? 1 : 0); g.querySelector('.sil').setAttribute('opacity', on[i] ? 0 : 1); };
      on.forEach((_, i) => pinta(i));
      const c = api.getCtx(); let t0 = c.currentTime + 0.3, n = 0, vivo = true; const spb = 60 / (api.bpm || 70), inicio = t0;
      const bucle = () => {
        if (!vivo) return;
        const now = c.currentTime;
        while (t0 < now + 0.4) { api.playClick(t0, n % 4 === 0, 0.7); for (const k of [0, 1]) { const i = (n % 4) * 2 + k; if (on[i]) api.golpeEn('sd', t0 + k * spb / 2); } t0 += spb; n++; }
        const f = Math.max(0, (now - inicio) / spb) % 4, i = Math.floor(f * 2); // la casilla que suena ahora
        on.forEach((_, k) => $(el, '#c' + k).querySelector('rect').setAttribute('fill', k === i ? '#fde047' : '#fff'));
        requestAnimationFrame(bucle);
      };
      requestAnimationFrame(bucle);
      on.forEach((_, i) => $(el, '#c' + i).addEventListener('pointerdown', ev => { ev.stopPropagation(); on[i] = !on[i]; pinta(i); $(el, '#dice').textContent = on.filter(Boolean).length === 8 ? 'Todo suena: ni un hueco. Quita alguna.' : on.filter(Boolean).length === 0 ? 'Todo silencio. Eso también es música, dicen.' : 'El silencio dura lo mismo que la nota'; }));
      return { parar: () => { vivo = false; } };
    },
  },
  // El crash: el cartel luminoso. Se tambalea al pegarle y enseña «¡YA!»
  crash: {
    titulo: 'El crash: el cartel',
    pista: 'Toca el plato, o pégale al crash de verdad',
    montar(lienzo, api) {
      const el = svg(300, 400, `
        <line x1="150" y1="200" x2="150" y2="360" stroke="#07051a" stroke-width="6"/>
        <line x1="110" y1="380" x2="190" y2="380" stroke="#07051a" stroke-width="6" stroke-linecap="round"/>
        <g id="plato"><ellipse cx="150" cy="200" rx="120" ry="30" fill="#fde047" stroke="#07051a" stroke-width="6"/><ellipse cx="150" cy="190" rx="22" ry="8" fill="#eab308" stroke="#07051a" stroke-width="3"/></g>
        <text id="ya" x="150" y="110" text-anchor="middle" font-size="54" fill="#f97316" stroke="#07051a" stroke-width="2" font-family="var(--f-display)" opacity="0">¡YA!</text>
        <text x="150" y="60" text-anchor="middle" font-size="15" font-weight="700" fill="#07051a" font-family="var(--f-ui)">El fill avisa. El crash firma.</text>`);
      lienzo.append(el);
      const plato = $(el, '#plato'), ya = $(el, '#ya');
      let anim = null;
      const pegar = () => {
        anim?.cancel();
        anim = plato.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-out' });
        plato.style.transformOrigin = '150px 200px';
        ya.animate([{ opacity: 1, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1)' }], { duration: 1200 });
        ya.style.transformOrigin = '150px 100px';
      };
      el.addEventListener('pointerdown', ev => { ev.stopPropagation(); api.golpe('cr'); pegar(); });
      api.alGolpe?.(k => { if (k === 'cr') pegar(); });
      return { parar: () => anim?.cancel() };
    },
  },
  // Negra y corchea: una barra que se parte en dos
  figuras: {
    titulo: 'Negra y corcheas',
    pista: 'Toca: un pulso entero, o partido en dos',
    montar(lienzo, api) {
      let partido = false;
      const el = svg(300, 400, `
        <text x="150" y="70" text-anchor="middle" font-size="22" font-weight="800" fill="#07051a" font-family="var(--f-ui)">UN PULSO</text>
        <rect id="b1" x="40" y="120" width="220" height="70" rx="12" fill="#fde047" stroke="#07051a" stroke-width="5"/>
        <text id="t1" x="150" y="168" text-anchor="middle" font-size="34" fill="#07051a" font-family="var(--f-display)">NEGRA · «UN»</text>
        <g id="g2" opacity="0"><rect x="40" y="230" width="105" height="70" rx="12" fill="#60a5fa" stroke="#07051a" stroke-width="5"/><rect x="155" y="230" width="105" height="70" rx="12" fill="#60a5fa" stroke="#07051a" stroke-width="5"/>
        <text x="92" y="278" text-anchor="middle" font-size="30" fill="#07051a" font-family="var(--f-display)">UN</text><text x="207" y="278" text-anchor="middle" font-size="30" fill="#07051a" font-family="var(--f-display)">Y</text>
        <text x="150" y="340" text-anchor="middle" font-size="18" font-weight="700" fill="#07051a" font-family="var(--f-ui)">dos corcheas = una negra</text></g>`);
      lienzo.append(el);
      const c = api.getCtx(); let t0 = c.currentTime + 0.3, n = 0, vivo = true; const spb = 60 / (api.bpm || 70);
      const bucle = () => {
        if (!vivo) return;
        const now = c.currentTime;
        while (t0 < now + 0.4) { api.playClick(t0, n % 4 === 0, 0.8); if (partido) api.golpeEn('sd', t0 + spb / 2); api.golpeEn('sd', t0); t0 += spb; n++; }
        requestAnimationFrame(bucle);
      };
      requestAnimationFrame(bucle);
      el.addEventListener('pointerdown', ev => { ev.stopPropagation(); partido = !partido; $(el, '#g2').setAttribute('opacity', partido ? 1 : 0); });
      return { parar: () => { vivo = false; } };
    },
  },
  // Por qué el bombo es grave: parche pequeño vibra rápido, parche grande vibra lento
  grave: {
    titulo: 'Grande = grave',
    pista: 'Toca cada tambor',
    montar(lienzo, api) {
      const el = svg(300, 400, `
        <text x="150" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#07051a" font-family="var(--f-ui)">CUANTO MÁS GRANDE, MÁS GRAVE</text>
        <g id="p1"><circle cx="90" cy="150" r="42" fill="#fde68a" stroke="#07051a" stroke-width="5"/><text x="90" y="215" text-anchor="middle" font-size="16" font-weight="700" fill="#07051a" font-family="var(--f-ui)">tom · agudo</text></g>
        <g id="p2"><circle cx="200" cy="170" r="80" fill="#fde68a" stroke="#07051a" stroke-width="5"/><text x="200" y="275" text-anchor="middle" font-size="16" font-weight="700" fill="#07051a" font-family="var(--f-ui)">bombo · grave</text></g>
        <path id="o1" d="M30 330 q10 -20 20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#2563eb" stroke-width="4"/>
        <path id="o2" d="M160 330 q30 -40 60 0 t60 0" fill="none" stroke="#dc2626" stroke-width="4"/>
        <text x="80" y="370" text-anchor="middle" font-size="13" font-weight="700" fill="#07051a" font-family="var(--f-ui)">onda corta, rápida</text>
        <text x="220" y="370" text-anchor="middle" font-size="13" font-weight="700" fill="#07051a" font-family="var(--f-ui)">onda larga, lenta</text>`);
      lienzo.append(el);
      const vib = (id, vel, dur) => { const g = $(el, id); g.style.transformOrigin = 'center'; g.style.animation = `cnVibra ${vel}s linear ${Math.round(dur / vel)}`; setTimeout(() => { g.style.animation = ''; }, dur * 1000); };
      el.addEventListener('pointerdown', ev => { ev.stopPropagation(); const r = el.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width; if (x < 0.45) { api.golpe('t1'); vib('#p1', 0.08, 0.5); } else { api.golpe('bd'); vib('#p2', 0.16, 0.9); } });
      return { parar: () => {} };
    },
  },
  // El bordonero: la caja por dentro
  bordonero: {
    titulo: 'La caja por dentro',
    pista: 'Toca el parche de arriba',
    montar(lienzo, api) {
      const el = svg(300, 400, `
        <rect x="60" y="120" width="180" height="150" fill="#b91c1c" stroke="#07051a" stroke-width="5"/>
        <rect id="pa" x="50" y="110" width="200" height="14" rx="4" fill="#fff" stroke="#07051a" stroke-width="4"/>
        <rect id="pb" x="50" y="266" width="200" height="14" rx="4" fill="#fff" stroke="#07051a" stroke-width="4"/>
        <g id="al">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${70 + i * 30} 285 q7 -6 14 0 t14 0" fill="none" stroke="#94a3b8" stroke-width="3"/>`).join('')}</g>
        <text x="150" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#07051a" font-family="var(--f-ui)">EL BORDONERO</text>
        <text x="150" y="330" text-anchor="middle" font-size="15" font-weight="700" fill="#07051a" font-family="var(--f-ui)">alambres bajo el parche de abajo</text>
        <text x="150" y="355" text-anchor="middle" font-size="15" font-weight="700" fill="#07051a" font-family="var(--f-ui)">saltan y chocan: ¡PA!</text>
        <text id="pa2" x="150" y="100" text-anchor="middle" font-size="40" fill="#ec4899" font-family="var(--f-display)" opacity="0">¡PA!</text>`);
      lienzo.append(el);
      el.addEventListener('pointerdown', ev => {
        ev.stopPropagation(); api.golpe('sd');
        const al = $(el, '#al'), pa = $(el, '#pa'), t = $(el, '#pa2');
        al.style.animation = 'cnVibra .05s linear 8'; pa.style.animation = 'cnVibra .06s linear 5'; t.setAttribute('opacity', 1);
        setTimeout(() => { al.style.animation = ''; pa.style.animation = ''; t.setAttribute('opacity', 0); }, 450);
      });
      return { parar: () => {} };
    },
  },
  // El rebote: la baqueta cae y vuelve sola
  rebote: {
    titulo: 'El rebote',
    pista: 'Toca para soltar la baqueta',
    montar(lienzo, api) {
      const el = svg(300, 400, `
        <rect x="40" y="300" width="220" height="16" rx="6" fill="#fff" stroke="#07051a" stroke-width="4"/>
        <g id="bq" transform-origin="70 300"><rect x="60" y="120" width="14" height="180" rx="6" fill="#d6a15a" stroke="#07051a" stroke-width="3" transform="rotate(-35 70 300)"/></g>
        <text x="150" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#07051a" font-family="var(--f-ui)">SUELTA Y REBOTA</text>
        <text x="150" y="360" text-anchor="middle" font-size="15" font-weight="700" fill="#07051a" font-family="var(--f-ui)">como un balón: no la claves</text>`);
      lienzo.append(el);
      el.addEventListener('pointerdown', ev => { ev.stopPropagation(); const b = $(el, '#bq'); b.style.animation = 'none'; void b.getBoundingClientRect(); b.style.animation = 'cnRebote .9s cubic-bezier(.3,0,.5,1)'; setTimeout(() => api.golpe('sd'), 220); });
      return { parar: () => {} };
    },
  },
  // Adelantarse y atrasarse: tus golpes respecto al click
  adelantar: {
    titulo: 'Encima del click',
    pista: 'Toca con el click y mira dónde caes',
    montar(lienzo, api) {
      const el = svg(300, 400, `
        <line x1="20" y1="200" x2="280" y2="200" stroke="#07051a" stroke-width="4"/>
        ${[0, 1, 2, 3].map(i => `<line x1="${50 + i * 66}" y1="170" x2="${50 + i * 66}" y2="230" stroke="#07051a" stroke-width="5"/>`).join('')}
        <text x="150" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#07051a" font-family="var(--f-ui)">ANTES = ADELANTARSE</text>
        <text x="150" y="90" text-anchor="middle" font-size="20" font-weight="800" fill="#07051a" font-family="var(--f-ui)">DESPUÉS = ATRASARSE</text>
        <g id="golpes"></g>
        <text id="msg" x="150" y="330" text-anchor="middle" font-size="24" fill="#07051a" font-family="var(--f-display)"></text>`);
      lienzo.append(el);
      const c = api.getCtx(), spb = 60 / (api.bpm || 70); let t0 = c.currentTime + 0.4, n = 0, vivo = true; const ts = [];
      const bucle = () => { if (!vivo) return; const now = c.currentTime; while (t0 < now + 0.4) { ts.push(t0); api.playClick(t0, n % 4 === 0, 0.8); t0 += spb; n++; } requestAnimationFrame(bucle); };
      requestAnimationFrame(bucle);
      el.addEventListener('pointerdown', ev => {
        ev.stopPropagation(); const t = api.ahora(); api.golpe('sd');
        let mejor = ts[0], d = 9; for (const x of ts) if (Math.abs(t - x) < d) { d = Math.abs(t - x); mejor = x; }
        const err = t - mejor, k = ts.indexOf(mejor) % 4, x = 50 + k * 66 + Math.max(-30, Math.min(30, err / spb * 120));
        const o = document.createElementNS(NS, 'circle'); o.setAttribute('cx', x); o.setAttribute('cy', 200); o.setAttribute('r', 11); o.setAttribute('fill', Math.abs(err) < 0.06 ? '#16a34a' : err < 0 ? '#2563eb' : '#ea580c'); o.setAttribute('stroke', '#07051a'); o.setAttribute('stroke-width', 3);
        $(el, '#golpes').append(o); setTimeout(() => o.remove(), 2500);
        $(el, '#msg').textContent = Math.abs(err) < 0.06 ? 'ENCIMA' : err < 0 ? 'UN POCO ANTES' : 'UN POCO DESPUÉS';
      });
      return { parar: () => { vivo = false; } };
    },
  },
  // El charles: abierto y cerrado con el pie
  charles: {
    titulo: 'El charles',
    pista: 'Toca: pie pisado (chic) o suelto (tsss)',
    montar(lienzo, api) {
      let cerrado = true;
      const el = svg(300, 400, `
        <line x1="150" y1="200" x2="150" y2="360" stroke="#07051a" stroke-width="8"/>
        <ellipse id="pl1" cx="150" cy="200" rx="90" ry="18" fill="#facc15" stroke="#07051a" stroke-width="5"/>
        <ellipse id="pl2" cx="150" cy="180" rx="90" ry="18" fill="#fde68a" stroke="#07051a" stroke-width="5"/>
        <text id="et" x="150" y="80" text-anchor="middle" font-size="36" fill="#07051a" font-family="var(--f-display)">CERRADO · «CHIC»</text>
        <text x="150" y="385" text-anchor="middle" font-size="15" font-weight="700" fill="#07051a" font-family="var(--f-ui)">el pie izquierdo los abre y los cierra</text>`);
      lienzo.append(el);
      el.addEventListener('pointerdown', ev => { ev.stopPropagation(); cerrado = !cerrado; $(el, '#pl2').setAttribute('cy', cerrado ? 180 : 150); $(el, '#et').textContent = cerrado ? 'CERRADO · «CHIC»' : 'ABIERTO · «TSSS»'; api.golpe(cerrado ? 'hh' : 'hhOpen'); });
      return { parar: () => {} };
    },
  },

  // Sentarse: un monigote en el taburete; toca para subir o bajar el taburete y ver dónde quedan las rodillas
  postura: {
    titulo: 'Sentarse bien',
    pista: 'Toca para subir y bajar el taburete',
    montar(lienzo, api) {
      let alto = false;
      const el = svg(300, 400, `
        <line x1="20" y1="330" x2="280" y2="330" stroke="#07051a" stroke-width="4"/>
        <g id="mono" stroke="#07051a" stroke-width="7" stroke-linecap="round" fill="none">
          <ellipse id="tab" cx="150" cy="235" rx="34" ry="9" fill="#d6a15a" stroke-width="4"/>
          <line id="pata" x1="150" y1="240" x2="150" y2="330" stroke-width="5"/>
          <circle id="cab" cx="150" cy="110" r="22" fill="#fde68a"/>
          <line id="esp" x1="150" y1="132" x2="150" y2="232"/>
          <line id="mus" x1="150" y1="232" x2="212" y2="232"/>
          <line id="pie" x1="212" y1="232" x2="212" y2="330"/>
          <line id="br1" x1="150" y1="160" x2="205" y2="200"/>
          <line id="br2" x1="205" y1="200" x2="235" y2="180"/>
        </g>
        <circle id="rod" cx="212" cy="232" r="11" fill="#4ade80" stroke="#07051a" stroke-width="3"/>
        <text id="et" x="150" y="55" text-anchor="middle" font-size="30" fill="#16a34a" font-family="var(--f-display)">RODILLA A 90°</text>
        <text id="sub" x="150" y="375" text-anchor="middle" font-size="15" font-family="var(--f-ui)" font-weight="800" fill="#07051a">muslos horizontales: bien</text>`);
      lienzo.append(el);
      const pon = () => {
        const y = alto ? 232 : 262, ry = alto ? 232 : 262;
        $(el, '#tab').setAttribute('cy', y + 3); $(el, '#pata').setAttribute('y1', y + 8);
        $(el, '#esp').setAttribute('y2', y); $(el, '#cab').setAttribute('cy', y - 122);
        $(el, '#mus').setAttribute('y1', y); $(el, '#mus').setAttribute('y2', alto ? y : y - 34);
        $(el, '#pie').setAttribute('y1', alto ? y : y - 34);
        $(el, '#br1').setAttribute('y1', y - 72); $(el, '#br1').setAttribute('y2', y - 32); $(el, '#br2').setAttribute('y1', y - 32); $(el, '#br2').setAttribute('y2', y - 52);
        $(el, '#rod').setAttribute('cy', alto ? ry : ry - 34); $(el, '#rod').setAttribute('fill', alto ? '#4ade80' : '#ef4444');
        $(el, '#et').textContent = alto ? 'RODILLA A 90°' : 'TABURETE BAJO'; $(el, '#et').setAttribute('fill', alto ? '#16a34a' : '#dc2626');
        $(el, '#sub').textContent = alto ? 'muslos horizontales: bien' : 'rodillas por encima de la cadera: mal';
      };
      alto = true; pon();
      el.addEventListener('pointerdown', ev => { ev.stopPropagation(); alto = !alto; pon(); api.golpe(alto ? 'hh' : 'bd'); });
      return { parar: () => {} };
    },
  },
  // Las baquetas: 7A, 5A y 2B; toca cada una para oírla y ver el grosor
  baquetas: {
    titulo: '7A · 5A · 2B',
    pista: 'Toca cada baqueta',
    montar(lienzo, api) {
      const B = [['7A', 9, 'fina: manos pequeñas, jazz'], ['5A', 13, 'la de toda la vida'], ['2B', 18, 'gorda: rock duro, estudio de fuerza']];
      const el = svg(300, 400, `
        ${B.map(([n, g], i) => `<g class="bq" data-i="${i}" style="cursor:pointer"><rect x="${60 + i * 90 - g / 2}" y="90" width="${g}" height="230" rx="${g / 2}" fill="#d6a15a" stroke="#07051a" stroke-width="3"/><ellipse cx="${60 + i * 90}" cy="88" rx="${g / 2 + 1}" ry="${g / 2 + 3}" fill="#e9c58f" stroke="#07051a" stroke-width="3"/><text x="${60 + i * 90}" y="350" text-anchor="middle" font-size="26" fill="#07051a" font-family="var(--f-display)">${n}</text></g>`).join('')}
        <text x="150" y="50" text-anchor="middle" font-size="18" font-family="var(--f-ui)" font-weight="800" fill="#07051a">NÚMERO BAJO = MÁS GORDA</text>
        <text id="sub" x="150" y="385" text-anchor="middle" font-size="15" font-family="var(--f-ui)" font-weight="800" fill="#07051a">${B[1][2]}</text>`);
      lienzo.append(el);
      el.addEventListener('pointerdown', ev => {
        ev.stopPropagation(); const g = ev.target.closest('.bq'); if (!g) return; const i = +g.dataset.i;
        el.querySelectorAll('.bq').forEach(x => x.style.opacity = x === g ? 1 : .45); $(el, '#sub').textContent = B[i][2];
        g.style.transformOrigin = `${60 + i * 90}px 320px`; g.style.animation = 'none'; void g.getBoundingClientRect(); g.style.animation = 'cnRebote .6s cubic-bezier(.3,0,.5,1)';
        api.golpe('sd');
      });
      return { parar: () => {} };
    },
  },
  // El agarre: pulgar e índice en el fulcro; toca para apretar o soltar y mira si rebota
  agarre: {
    titulo: 'El fulcro',
    pista: 'Toca: mano apretada o mano suelta',
    montar(lienzo, api) {
      let suelto = true;
      const el = svg(300, 400, `
        <rect x="30" y="300" width="240" height="14" rx="6" fill="#fff" stroke="#07051a" stroke-width="4"/>
        <g id="bq" style="transform-origin:200px 215px"><rect x="40" y="208" width="200" height="14" rx="7" fill="#d6a15a" stroke="#07051a" stroke-width="3" transform="rotate(-22 200 215)"/></g>
        <g id="mano" stroke="#07051a" stroke-width="4" fill="#fde68a">
          <ellipse cx="200" cy="245" rx="40" ry="26"/>
          <circle id="pul" cx="186" cy="212" r="12"/><circle id="ind" cx="214" cy="212" r="12"/>
        </g>
        <circle cx="200" cy="215" r="6" fill="#ef4444" stroke="#07051a" stroke-width="2"/>
        <text x="200" y="195" text-anchor="middle" font-size="13" font-family="var(--f-ui)" font-weight="800" fill="#07051a">FULCRO · a un tercio</text>
        <text id="et" x="150" y="60" text-anchor="middle" font-size="24" fill="#16a34a" font-family="var(--f-display)">SUELTA · REBOTA</text>
        <text id="sub" x="150" y="375" text-anchor="middle" font-size="15" font-family="var(--f-ui)" font-weight="800" fill="#07051a">los otros tres dedos solo acompañan</text>`);
      lienzo.append(el);
      el.addEventListener('pointerdown', ev => {
        ev.stopPropagation(); suelto = !suelto;
        $(el, '#et').textContent = suelto ? 'SUELTA · REBOTA' : 'APRETADA · SE CLAVA'; $(el, '#et').setAttribute('fill', suelto ? '#16a34a' : '#dc2626');
        $(el, '#sub').textContent = suelto ? 'los otros tres dedos solo acompañan' : 'sonido apagado, brazo cansado';
        $(el, '#mano').setAttribute('fill', suelto ? '#fde68a' : '#fca5a5');
        const b = $(el, '#bq'); b.style.animation = 'none'; void b.getBoundingClientRect(); b.style.animation = suelto ? 'cnRebote .9s cubic-bezier(.3,0,.5,1)' : 'cnClava .5s ease-out';
        setTimeout(() => api.golpe(suelto ? 'sd' : 'bd'), 200);
      });
      return { parar: () => {} };
    },
  },
};
