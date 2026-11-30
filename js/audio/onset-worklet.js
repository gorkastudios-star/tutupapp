// AudioWorklet: detecta golpes (onsets) en la señal del micro con precisión de muestra.
// 1) Filtro paso alto (2 biquads, 24 dB/oct) para quitar graves y la mayor parte del click (seno de 750/1000 Hz).
// 2) Golpe = la señal filtrada cruza el umbral, fuera del periodo refractario y tras haberse "rearmado".
// 3) Envía cada golpe con su hora exacta en el reloj del AudioContext y su pico, y niveles para el medidor.

class Biquad {
  constructor() { this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0; this.x1 = 0; this.x2 = 0; this.y1 = 0; this.y2 = 0; }
  highpass(fc, q, fs) {
    const w = 2 * Math.PI * fc / fs, cs = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
    this.b0 = (1 + cs) / 2 / a0; this.b1 = -(1 + cs) / a0; this.b2 = (1 + cs) / 2 / a0;
    this.a1 = -2 * cs / a0; this.a2 = (1 - al) / a0;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}

class OnsetProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.thr = 0.05;
    this.refr = Math.round(0.045 * sampleRate); // 45 ms entre golpes como mínimo
    this.f1 = new Biquad(); this.f2 = new Biquad();
    this.setFc(2500);
    this.env = 0; this.rel = Math.exp(-1 / (0.012 * sampleRate));
    this.armed = true; this.last = -1e9;
    this.pending = null; // golpe detectado esperando a medir su pico
    this.peakWin = Math.round(0.006 * sampleRate);
    this.lvF = []; this.lvA = []; this.lvT0 = 0; this.blocks = 0;
    this.port.onmessage = e => {
      const m = e.data;
      if (m.thr != null) this.thr = m.thr;
      if (m.refrMs != null) this.refr = Math.round(m.refrMs / 1000 * sampleRate);
      if (m.fc != null) this.setFc(m.fc);
    };
  }
  setFc(fc) { this.f1.highpass(fc, 0.707, sampleRate); this.f2.highpass(fc, 0.707, sampleRate); }

  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    let pkF = 0, pkA = 0;
    for (let i = 0; i < ch.length; i++) {
      const frame = currentFrame + i;
      const x = ch[i];
      const y = this.f2.run(this.f1.run(x));
      const ay = y < 0 ? -y : y, ax = x < 0 ? -x : x;
      if (ay > pkF) pkF = ay;
      if (ax > pkA) pkA = ax;
      this.env = ay > this.env ? ay : this.env * this.rel;

      if (this.pending) {
        if (ay > this.pending.peak) this.pending.peak = ay;
        if (frame - this.pending.frame >= this.peakWin) {
          this.port.postMessage({ type: 'on', t: this.pending.frame / sampleRate, peak: this.pending.peak });
          this.pending = null;
        }
      }
      if (!this.armed && this.env < this.thr * 0.45) this.armed = true;
      if (this.armed && ay > this.thr && frame - this.last > this.refr) {
        this.armed = false; this.last = frame;
        this.pending = { frame, peak: ay };
      }
    }
    if (this.blocks === 0) this.lvT0 = currentFrame / sampleRate;
    this.lvF.push(pkF); this.lvA.push(pkA); this.blocks++;
    if (this.blocks >= 8) {
      this.port.postMessage({ type: 'lv', t0: this.lvT0, dt: ch.length / sampleRate, pf: this.lvF, pa: this.lvA });
      this.lvF = []; this.lvA = []; this.blocks = 0;
    }
    return true;
  }
}
registerProcessor('onset-processor', OnsetProcessor);
