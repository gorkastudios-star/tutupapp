// AUTOPISTA DE NOTAS — el dibujo del bolo: una carretera en perspectiva por la que bajan las notas hasta la línea.
// Solo dibuja (en un canvas): la lógica del juego está en views/bolo.js. Pensado para 60 fps en el móvil.
// El bombo no tiene carril: es una barra que cruza toda la carretera (se toca con la franja de abajo).

export const COLOR = { bd: '#ec4899', sd: '#a78bfa', hh: '#22d3ee', cr: '#facc15', tom: '#f97316', x: '#a78bfa' };
const TINTA = '#07051a', ORO = '#facc15';
const D = 2.3; // cuánta perspectiva: arriba la carretera mide 1/(1+D) de abajo

export function crearAutopista(canvas, { carriles, anticipo = 1.7 }) {
  const g = canvas.getContext('2d');
  let W = 0, H = 0, hitY = 0, y0 = 0, Wb = 0, cx = 0;
  const part = [];             // chispas de los aciertos
  const destellos = {};        // carril → hora (performance.now) del último golpe
  const aciertos = [];         // anillos que se abren en la línea

  function medir() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || 360, hh = canvas.clientHeight || 480;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(hh * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(hh * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    W = w; H = hh; hitY = H - 26; y0 = -H * 0.22; Wb = W * 0.94; cx = W / 2;
  }
  const s = z => 1 / (1 + D * Math.max(-0.3, z));
  const Y = z => y0 + (hitY - y0) * s(z);
  const ancho = z => Wb * s(z);
  const xCarril = (i, z) => cx + ((i + 0.5) / carriles.length - 0.5) * ancho(z);

  function carretera(zA, zB, oro) {
    const a = ancho(zA) / 2, b = ancho(zB) / 2, ya = Y(zA), yb = Y(zB);
    g.beginPath(); g.moveTo(cx - a, ya); g.lineTo(cx + a, ya); g.lineTo(cx + b, yb); g.lineTo(cx - b, yb); g.closePath();
    const gr = g.createLinearGradient(0, yb, 0, ya);
    gr.addColorStop(0, 'rgba(12,8,32,.15)'); gr.addColorStop(0.35, 'rgba(12,8,32,.82)'); gr.addColorStop(1, oro ? 'rgba(66,44,4,.92)' : 'rgba(20,12,48,.92)');
    g.fillStyle = gr; g.fill();
    // Bordes que brillan
    g.lineWidth = 3; g.strokeStyle = oro ? ORO : 'rgba(167,139,250,.85)'; g.shadowColor = oro ? ORO : '#8b5cf6'; g.shadowBlur = 14;
    g.beginPath(); g.moveTo(cx - a, ya); g.lineTo(cx - b, yb); g.moveTo(cx + a, ya); g.lineTo(cx + b, yb); g.stroke();
    g.shadowBlur = 0;
  }

  function separadores(zB) {
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.08)';
    for (let i = 1; i < carriles.length; i++) {
      const f = i / carriles.length - 0.5;
      g.beginPath(); g.moveTo(cx + f * ancho(0), hitY); g.lineTo(cx + f * ancho(zB), Y(zB)); g.stroke();
    }
  }

  function gema(i, z, voz, { oro, alfa = 1, fallada }) {
    const lw = ancho(z) / carriles.length, x = xCarril(i, z), y = Y(z);
    const rx = lw * 0.4, ry = Math.max(4, rx * 0.46);
    g.globalAlpha = alfa;
    const col = fallada ? '#52525b' : oro ? ORO : COLOR[voz];
    // canto del tambor
    g.fillStyle = TINTA; g.beginPath(); g.ellipse(x, y + ry * 0.35, rx + 2, ry + 2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = col; if (!fallada) { g.shadowColor = col; g.shadowBlur = oro ? 22 : 12; }
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
    // parche y brillo
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - rx * 0.18, y - ry * 0.25, rx * 0.5, ry * 0.36, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = 2; g.strokeStyle = TINTA; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.stroke();
    if (oro && !fallada) { g.fillStyle = TINTA; g.font = `900 ${Math.max(8, ry * 1.2)}px "Arial Black", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', x, y + 1); }
    g.globalAlpha = 1;
  }

  function barraBombo(z, { oro, alfa = 1, fallada }) {
    const w = ancho(z) * 0.96, y = Y(z), hh = Math.max(6, 15 * s(z));
    g.globalAlpha = alfa;
    const col = fallada ? '#52525b' : oro ? ORO : COLOR.bd;
    g.fillStyle = TINTA; redondo(cx - w / 2 - 2, y - hh / 2 - 2 + hh * 0.3, w + 4, hh + 4, hh / 2); g.fill();
    g.fillStyle = col; if (!fallada) { g.shadowColor = col; g.shadowBlur = 16; }
    redondo(cx - w / 2, y - hh / 2, w, hh, hh / 2); g.fill(); g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,255,255,.4)'; redondo(cx - w / 2 + hh, y - hh / 2 + 2, w - hh * 2, hh * 0.3, hh * 0.15); g.fill();
    g.globalAlpha = 1;
  }

  function redondo(x, y, w, hh, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r);
    g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  return {
    medir,
    // Dónde cae cada carril en la línea (para colocar los botones de abajo)
    carrilEnX(px) { const f = (px - (cx - Wb / 2)) / Wb; return Math.max(0, Math.min(carriles.length - 1, Math.floor(f * carriles.length))); },

    // Chispas y anillo al acertar. voz 'bd' = en toda la línea
    acierto(voz, perfecto) {
      const i = carriles.indexOf(voz);
      const xs = voz === 'bd' || i < 0 ? [cx - Wb * 0.3, cx, cx + Wb * 0.3] : [xCarril(i, 0)];
      const col = COLOR[voz] || '#fff';
      for (const x of xs) {
        aciertos.push({ x, t: performance.now(), col, ancho: voz === 'bd' ? Wb * 0.32 : Wb / carriles.length * 0.45 });
        for (let k = 0; k < (perfecto ? 14 : 7); k++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 2 + Math.random() * (perfecto ? 6 : 3.5);
          part.push({ x, y: hitY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, col: Math.random() < 0.3 ? '#fff' : col });
        }
      }
    },
    golpe(voz) { destellos[voz] = performance.now(); },

    // now: hora que se OYE (s). notas: [{ t, voz, oro, estado }]. pulsos: [{ t, compas }]
    dibujar({ now = null, notas = [], pulsos = [], aTope = false, temblor = 0 } = {}) {
      medir();
      g.clearRect(0, 0, W, H);
      g.save();
      if (temblor > 0) g.translate((Math.random() - 0.5) * temblor, (Math.random() - 0.5) * temblor);
      const zLejos = 1.06;
      carretera(-0.06, zLejos, aTope);
      separadores(zLejos);
      // Líneas de pulso: se ve venir el compás
      if (now != null) for (const p of pulsos) {
        const z = (p.t - now) / anticipo;
        if (z < -0.05 || z > zLejos) continue;
        const w = ancho(z) / 2, y = Y(z);
        g.strokeStyle = p.compas ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.1)'; g.lineWidth = p.compas ? 2.5 * s(z) + 0.5 : 1;
        g.beginPath(); g.moveTo(cx - w, y); g.lineTo(cx + w, y); g.stroke();
      }
      // Destellos del carril al golpear
      const ahora = performance.now();
      carriles.forEach((v, i) => {
        const b = Math.max(0, 1 - (ahora - (destellos[v] || 0)) / 200);
        if (!b) return;
        const lw = ancho(0) / carriles.length, x = xCarril(i, 0);
        const gr = g.createLinearGradient(0, hitY - 160, 0, hitY);
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, COLOR[v] + Math.round(b * 120).toString(16).padStart(2, '0'));
        g.fillStyle = gr; g.fillRect(x - lw / 2, hitY - 160, lw, 160);
      });
      const bb = Math.max(0, 1 - (ahora - (destellos.bd || 0)) / 180);
      if (bb) { g.fillStyle = `rgba(236,72,153,${bb * 0.35})`; g.fillRect(cx - Wb / 2, hitY - 20, Wb, 40); }
      // Línea de golpe con una diana por carril
      g.fillStyle = 'rgba(255,255,255,.9)'; g.shadowColor = aTope ? ORO : '#fff'; g.shadowBlur = 12;
      g.fillRect(cx - ancho(0) / 2, hitY - 2, ancho(0), 4); g.shadowBlur = 0;
      carriles.forEach((v, i) => {
        const lw = ancho(0) / carriles.length, x = xCarril(i, 0), on = ahora - (destellos[v] || 0) < 110;
        g.lineWidth = 3; g.strokeStyle = COLOR[v]; g.fillStyle = on ? COLOR[v] : 'rgba(7,5,26,.75)';
        g.beginPath(); g.ellipse(x, hitY, lw * 0.36, lw * 0.15, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      });
      // Notas, de lejos a cerca
      if (now != null) {
        for (let k = notas.length - 1; k >= 0; k--) {
          const n = notas[k];
          if (n.estado && n.estado !== 'f') continue;
          const z = (n.t - now) / anticipo;
          if (z > zLejos || z < -0.14) continue;
          const alfa = n.estado === 'f' ? 0.45 : Math.min(1, (zLejos - z) / 0.18);
          const op = { oro: n.oro && !n.rota, alfa, fallada: n.estado === 'f' };
          if (n.voz === 'bd') barraBombo(z, op);
          else gema(Math.max(0, carriles.indexOf(n.voz)), z, n.voz, op);
        }
      }
      // Anillos y chispas
      for (let k = aciertos.length - 1; k >= 0; k--) {
        const a = aciertos[k], f = (ahora - a.t) / 260;
        if (f >= 1) { aciertos.splice(k, 1); continue; }
        g.globalAlpha = 1 - f; g.lineWidth = 4 * (1 - f) + 1; g.strokeStyle = a.col;
        g.beginPath(); g.ellipse(a.x, hitY, a.ancho * (0.7 + f), a.ancho * 0.4 * (0.7 + f), 0, 0, Math.PI * 2); g.stroke();
      }
      g.globalAlpha = 1;
      for (let k = part.length - 1; k >= 0; k--) {
        const p = part[k];
        p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.vida -= 0.035;
        if (p.vida <= 0) { part.splice(k, 1); continue; }
        g.globalAlpha = p.vida; g.fillStyle = p.col; g.fillRect(p.x - 2, p.y - 2, 4, 4);
      }
      g.globalAlpha = 1;
      g.restore();
    },
  };
}
