// Tiny Web Audio engine-sound synth. Piston engines: a saw/square pair at the real firing frequency
// through a throttle-dependent low-pass, plus intake noise. Jets: filtered roar + core whine + fan buzz.
export class EngineSound {
  constructor() { this.ctx = null; this.on = false; }
  init() {
    if (this.ctx) return;
    const C = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    const g = (v = 0) => { const n = C.createGain(); n.gain.value = v; return n; };
    this.master = g(0); this.master.connect(C.destination);
    // noise source
    const buf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = C.createBufferSource(); this.noise.buffer = buf; this.noise.loop = true;
    // piston voice
    this.lp = C.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = 4;
    this.o1 = C.createOscillator(); this.o1.type = 'sawtooth';
    this.o2 = C.createOscillator(); this.o2.type = 'square';
    this.g1 = g(); this.g2 = g();
    this.o1.connect(this.g1).connect(this.lp); this.o2.connect(this.g2).connect(this.lp);
    this.pGain = g(); this.lp.connect(this.pGain).connect(this.master);
    // noise voice (intake roar / jet roar)
    this.bp = C.createBiquadFilter(); this.bp.type = 'lowpass'; this.bp.Q.value = .7;
    this.nGain = g(); this.noise.connect(this.bp).connect(this.nGain).connect(this.master);
    // whine voice (turbo / HP spool)
    this.o3 = C.createOscillator(); this.o3.type = 'sine'; this.g3 = g(); this.o3.connect(this.g3).connect(this.master);
    this.o4 = C.createOscillator(); this.o4.type = 'sawtooth'; this.g4 = g(); const hp = C.createBiquadFilter(); hp.type = 'bandpass'; hp.Q.value = 6;
    this.o4.connect(hp).connect(this.g4).connect(this.master); this.bp4 = hp;
    [this.o1, this.o2, this.o3, this.o4, this.noise].forEach(o => o.start());
  }
  toggle() {
    this.init();
    this.on = !this.on;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.master.gain.setTargetAtTime(this.on ? .22 : 0, this.ctx.currentTime, .05);
    return this.on;
  }
  update(a) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime, set = (p, v, k = .04) => p.setTargetAtTime(v, t, k);
    if (!a) { set(this.pGain.gain, 0); set(this.nGain.gain, 0); set(this.g3.gain, 0); set(this.g4.gain, 0); return; }
    if (a.kind === 'piston') {
      const f = Math.max(1, a.fire), live = a.rpm > 50 ? 1 : 0;
      set(this.o1.frequency, f); set(this.o2.frequency, a.crossPlane ? f / 2 : f / 3);
      set(this.g1.gain, .5); set(this.g2.gain, a.crossPlane ? .45 : .15);
      set(this.lp.frequency, 250 + f * (1.2 + 2.5 * a.throttle));
      set(this.pGain.gain, live * (.25 + .45 * a.throttle));
      set(this.bp.frequency, 500 + 2500 * a.throttle); set(this.nGain.gain, live * .05 * (.3 + a.throttle));
      const w = a.whine != null ? Math.min(1, a.rpm / 15000) : 0;
      set(this.o3.frequency, 1800 + 5200 * w); set(this.g3.gain, w * .05 * (.3 + .7 * a.throttle));
      set(this.g4.gain, 0);
    } else {
      set(this.pGain.gain, 0);
      set(this.bp.frequency, 250 + 3200 * a.n1); set(this.nGain.gain, Math.min(.9, a.n2 * .35 + a.n1 * .7));
      set(this.o3.frequency, 300 + 3900 * a.n2); set(this.g3.gain, .045 * a.n2);
      set(this.o4.frequency, 30 + 1100 * a.n1); set(this.bp4.frequency, 60 + 1100 * a.n1); set(this.g4.gain, a.lit ? .25 * a.n1 : 0);
    }
  }
}
