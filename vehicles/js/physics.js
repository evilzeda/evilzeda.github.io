// Pure physics for the four simulations (SI units, no three.js). Each sim:
//   controls: UI parameters · init(p) → state · step(s, dt) · gauges(s) · eqs(s) · graph · done(s)
// The models are deliberately simple and transparent so every number on screen can be traced to an equation.

export const G0 = 9.80665, RHO0 = 1.225, P0 = 101325, H_SCALE = 8500, R_E = 6371e3, MU_E = 3.986004418e14;
export const rhoAt = h => RHO0 * Math.exp(-Math.max(0, h) / H_SCALE);
export const pAt = h => P0 * Math.exp(-Math.max(0, h) / H_SCALE);
const kmh = v => v * 3.6, kt = v => v * 1.943844;
const f0 = (x, d = 0) => Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const kN = F => f0(F / 1000, F < 1e5 ? 1 : 0) + ' kN';
const sub = (a, b) => `${a}<sub>${b}</sub>`;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ============================================================ race cars (straight-line launch + brake)
function carSim(def) {
  return {
    controls: def.controls,
    timeScale: 1,
    init(p) {
      return { t: 0, x: 0, v: 0, a: 0, phase: 'launch', p, log: [{ t: 0, text: 'Lights out — full throttle' }], soc: 1, maxV: 0, maxDecel: 0, xmode: false, Fd: 0, Fl: 0, Ftr: 0, Fb: 0, gear: 1, rpm: 0, harvest: 0, deploy: 0, braking: false, flags: {} };
    },
    step(s, dt) {
      const p = s.p, m = def.mass(p), g = G0;
      s.t += dt;
      const braking = s.x >= p.brakeAt && s.v > def.brakeTo;
      if (braking && !s.flags.brake) { s.flags.brake = 1; s.log.push({ t: s.t, text: `Braking at ${f0(p.brakeAt)} m · ${f0(kmh(s.v))} km/h` }); }
      s.braking = braking;
      s.xmode = !braking && def.activeAero && p.xmode && s.v > 150 / 3.6;
      if (s.xmode && !s.flags.x) { s.flags.x = 1; s.log.push({ t: s.t, text: 'Active aero → X-mode (low drag)' }); }
      if (!s.xmode && s.flags.x && braking && !s.flags.z) { s.flags.z = 1; s.log.push({ t: s.t, text: 'Active aero → Z-mode (high downforce)' }); }
      const CdA = s.xmode ? def.CdA_X : def.CdA, ClA = s.xmode ? def.ClA_X : def.ClA;
      const q = .5 * RHO0 * s.v * s.v;
      s.Fd = q * CdA; s.Fl = q * ClA;
      const N = m * g + s.Fl;
      s.Frr = def.Crr * N;
      let F = 0;
      if (!braking && s.x < p.brakeAt) {
        const P = def.power(s, p);
        const Fp = def.eta * P / Math.max(s.v, 2);
        s.Ftr = def.mu * def.driveShare * N;
        F = Math.min(Fp, s.Ftr);
        s.limit = Fp < s.Ftr ? 'power' : 'grip';
        s.Fb = 0;
        s.a = (F - s.Fd - s.Frr) / m;
      } else if (braking) {
        s.Fb = def.muBrake * N;
        s.a = -(s.Fb + s.Fd + s.Frr) / m;
        def.onBrake?.(s, p, dt);
        s.limit = 'brakes';
      } else {
        s.Fb = 0; s.a = -(s.Fd + s.Frr) / m; s.limit = 'coast';
        if (!s.flags.done) { s.flags.done = 1; s.log.push({ t: s.t, text: `Stopped braking at ${f0(kmh(s.v))} km/h after ${f0(s.x)} m` }); }
      }
      s.F = F;
      s.v = Math.max(0, s.v + s.a * dt);
      s.x += s.v * dt;
      s.maxV = Math.max(s.maxV, s.v); if (braking) s.maxDecel = Math.max(s.maxDecel, -s.a / g);
      for (const [mark, lbl] of [[100 / 3.6, '0–100 km/h'], [200 / 3.6, '0–200 km/h'], [300 / 3.6, '0–300 km/h']])
        if (s.v >= mark && !s.flags[lbl]) { s.flags[lbl] = 1; s.log.push({ t: s.t, text: `${lbl} in ${s.t.toFixed(2)} s` }); }
      const G = def.gears, ratio = G.find(r => (s.v / (2 * Math.PI * def.wheelR)) * r * def.final * 60 < def.shiftRpm) ?? G[G.length - 1];
      s.gear = G.indexOf(ratio) + 1; s.rpm = Math.max(def.idle, (s.v / (2 * Math.PI * def.wheelR)) * ratio * def.final * 60);
    },
    done: s => s.flags.done && s.t - (s.log[s.log.length - 1]?.t ?? 0) > 1.5,
    gauges: s => [
      ['Speed', f0(kmh(s.v)), 'km/h'], ['Acceleration', (s.a / G0).toFixed(2), 'g'],
      ['Distance', f0(s.x), 'm'], ['Gear · rpm', `${s.gear} · ${f0(s.rpm)}`, ''],
      ['Downforce', kN(s.Fl), ''], ['Drag', kN(s.Fd), ''],
      ...def.extraGauges(s),
    ],
    eqs(s) {
      const m = def.mass(s.p), CdA = s.xmode ? def.CdA_X : def.CdA, ClA = s.xmode ? def.ClA_X : def.ClA, v = s.v;
      const out = [
        { t: 'Aerodynamic drag', eq: `${sub('F', 'D')} = ½ ρ v² ${sub('C', 'D')}A`, sub: `½ · 1.225 · ${v.toFixed(1)}² · ${CdA}`, val: kN(s.Fd) },
        { t: 'Downforce', eq: `${sub('F', 'L')} = ½ ρ v² ${sub('C', 'L')}A`, sub: `½ · 1.225 · ${v.toFixed(1)}² · ${ClA}`, val: kN(s.Fl) },
        { t: 'Tyre load', eq: `N = mg + ${sub('F', 'L')}`, sub: `${m} · 9.81 + ${f0(s.Fl)}`, val: kN(m * G0 + s.Fl) },
      ];
      if (s.braking) out.push(
        { t: 'Braking force', eq: `${sub('F', 'B')} = ${sub('μ', 'b')} N`, sub: `${def.muBrake} · ${f0(m * G0 + s.Fl)}`, val: kN(s.Fb) },
        { t: 'Deceleration', eq: `a = −(${sub('F', 'B')} + ${sub('F', 'D')} + ${sub('F', 'rr')}) / m`, sub: `−(${f0(s.Fb)} + ${f0(s.Fd)} + ${f0(s.Frr)}) / ${m}`, val: `${s.a.toFixed(1)} m/s² (${(s.a / G0).toFixed(2)} g)` },
      ); else out.push(
        { t: 'Power-limited thrust', eq: `F = η P / v`, sub: `${def.eta} · ${f0(def.power(s, s.p) / 1000)} kW / ${Math.max(v, 2).toFixed(1)}`, val: kN(def.eta * def.power(s, s.p) / Math.max(v, 2)) },
        { t: 'Grip-limited thrust', eq: `${sub('F', 'max')} = μ · share · N`, sub: `${def.mu} · ${def.driveShare} · ${f0(m * G0 + s.Fl)}`, val: kN(def.mu * def.driveShare * (m * G0 + s.Fl)) },
        { t: 'Newton\'s 2nd law', eq: `a = (F − ${sub('F', 'D')} − ${sub('F', 'rr')}) / m`, sub: `(${f0(s.F)} − ${f0(s.Fd)} − ${f0(s.Frr)}) / ${m}`, val: `${s.a.toFixed(1)} m/s² · ${s.limit}-limited` },
      );
      out.push({ t: 'Kinetic energy', eq: `E = ½ m v²`, sub: `½ · ${m} · ${v.toFixed(1)}²`, val: `${(0.5 * m * v * v / 1e6).toFixed(2)} MJ` });
      out.push({ t: 'Top speed (theory)', eq: `${sub('v', 'max')} = ∛(2ηP / ρ${sub('C', 'D')}A)`, sub: `∛(2 · ${def.eta} · ${f0(def.power(s, s.p) / 1000)}k / (1.225 · ${CdA}))`, val: `${f0(kmh(Math.cbrt(2 * def.eta * def.power(s, s.p) / (RHO0 * CdA))))} km/h` });
      return out;
    },
    graph: { y1: { label: 'Speed', unit: 'km/h', get: s => kmh(s.v), max: def.graphMax }, y2: { label: 'Accel', unit: 'g', get: s => s.a / G0, min: -6, max: 2 } },
    summary: s => `Top speed ${f0(kmh(s.maxV))} km/h · peak braking ${s.maxDecel.toFixed(1)} g`,
  };
}

export const f1Sim = carSim({
  mass: () => 800, eta: .92, CdA: 1.30, ClA: 3.6, CdA_X: .95, ClA_X: 1.8, Crr: .012, mu: 1.7, muBrake: 1.9, driveShare: .56,
  activeAero: true, brakeTo: 80 / 3.6, wheelR: .36, final: 3.4, gears: [3.2, 2.5, 2.05, 1.72, 1.48, 1.3, 1.16, 1.05], shiftRpm: 11800, idle: 4500, graphMax: 380,
  power(s, p) { const k = s.soc > 0 ? 350e3 : 0; s.deploy = k; return 400e3 + k; },
  onBrake(s, p, dt) { s.harvest = Math.min(350e3, s.Fb * s.v * .3); s.soc = Math.min(1, s.soc + s.harvest * dt / 4e6); },
  extraGauges: s => [['MGU-K', s.braking ? '−' + f0(s.harvest / 1000) : '+' + f0(s.deploy / 1000), s.braking ? 'kW harvest' : 'kW deploy'], ['Battery', f0(s.soc * 100), '% (4 MJ window)']],
  controls: [
    { id: 'brakeAt', label: 'Brake point', min: 300, max: 2000, step: 50, value: 1000, unit: 'm' },
    { id: 'xmode', label: 'Active aero X-mode on straights', type: 'check', value: 1 },
  ],
});
// battery drain while deploying
const _f1step = f1Sim.step;
f1Sim.step = (s, dt) => { _f1step(s, dt); if (!s.braking && s.deploy) s.soc = Math.max(0, s.soc - s.deploy * dt / 4e6); if (!s.braking) s.harvest = 0; };

export const stockSim = carSim({
  mass: () => 1590, eta: .9, CdA: 1.08, ClA: 1.4, CdA_X: 1.08, ClA_X: 1.4, Crr: .013, mu: 1.25, muBrake: 1.35, driveShare: .5,
  activeAero: false, brakeTo: 90 / 3.6, wheelR: .355, final: 3.9, gears: [2.9, 1.95, 1.45, 1.17, 1.0], shiftRpm: 9000, idle: 1600, graphMax: 340,
  power: (s, p) => p.hp * 745.7,
  extraGauges: s => [['Power used', f0(s.F * s.v / 745.7), 'hp at wheels'], ['Kinetic energy', (0.5 * 1590 * s.v * s.v / 1e6).toFixed(2), 'MJ']],
  controls: [
    { id: 'brakeAt', label: 'Brake point', min: 300, max: 2000, step: 50, value: 1200, unit: 'm' },
    { id: 'hp', label: 'Engine power (tapered spacer)', min: 510, max: 750, step: 10, value: 670, unit: 'hp' },
  ],
});

// ============================================================ airliner take-off
export const planeSim = {
  timeScale: 2,
  controls: [
    { id: 'mass', label: 'Take-off weight', min: 50, max: 79, step: 1, value: 70, unit: 't' },
    { id: 'flaps', label: 'Flap setting (1 = 1+F, 2, 3)', min: 1, max: 3, step: 1, value: 1, unit: '' },
  ],
  S: 122.6, T0: 2 * 120.6e3,
  cfg(p) { return [null, { CL0: .95, CLmax: 2.35, CD0: .042 }, { CL0: 1.1, CLmax: 2.55, CD0: .055 }, { CL0: 1.25, CLmax: 2.7, CD0: .07 }][p.flaps]; },
  init(p) {
    const m = p.mass * 1000, c = this.cfg(p), W = m * G0;
    const Vs = Math.sqrt(2 * W / (RHO0 * this.S * c.CLmax));
    return { t: 0, x: 0, h: 0, v: 0, gamma: 0, theta: 0, alpha: 0, m, W, c, Vs, V1: Vs * 1.05, Vr: Vs * 1.1, V2: Vs * 1.22, phase: 'roll', gear: 1, gearT: 0, p,
      log: [{ t: 0, text: 'TOGA thrust set — brakes released' }], flags: {}, L: 0, D: 0, T: 0, a: 0, CL: c.CL0, groundDist: 0 };
  },
  step(s, dt) {
    const c = s.c, S = this.S, rho = rhoAt(s.h);
    s.t += dt;
    s.T = this.T0 * (1 - .0016 * s.v) * (rho / RHO0) ** .7;
    const CLa = 5.6, k = .045;
    const air = s.phase !== 'roll';
    if (s.phase === 'roll' && s.v >= s.Vr) { s.phase = 'rotate'; s.log.push({ t: s.t, text: `VR ${f0(kt(s.v))} kt — rotate` }); }
    if (s.v >= s.V1 && !s.flags.v1) { s.flags.v1 = 1; s.log.push({ t: s.t, text: `V1 ${f0(kt(s.V1))} kt — committed to take off` }); }
    if (s.phase === 'rotate') s.theta = Math.min(s.theta + 3 * Math.PI / 180 * dt, 15 * Math.PI / 180);
    if (s.phase === 'climb') {      // pitch to hold V2 + 10 kt
      const err = s.v - (s.V2 + 5);
      s.theta = clamp(s.theta + (err * .006 - s.gamma * 0) * dt, 5 * Math.PI / 180, 18 * Math.PI / 180);
    }
    s.alpha = s.theta - s.gamma;
    s.CL = Math.min(c.CLmax, c.CL0 + CLa * s.alpha);
    const q = .5 * rho * s.v * s.v;
    s.L = q * S * s.CL;
    const CD = c.CD0 + (s.gear ? .015 : 0) + k * s.CL * s.CL;
    s.D = q * S * CD; s.CD = CD;
    if (s.phase !== 'climb') {
      const onGround = s.h <= 0 && s.L < s.W;
      if (onGround) {
        s.Fr = .02 * Math.max(0, s.W - s.L);
        s.a = (s.T * Math.cos(s.alpha) - s.D - s.Fr) / s.m;
        s.v += s.a * dt; s.x += s.v * dt; s.groundDist = s.x; s.gamma = 0;
        return;
      }
      if (!s.flags.lo) { s.flags.lo = 1; s.phase = 'climb'; s.log.push({ t: s.t, text: `Lift-off at ${f0(kt(s.v))} kt after ${f0(s.x)} m (L > W)` }); }
    }
    s.Fr = 0;
    s.a = (s.T * Math.cos(s.alpha) - s.D) / s.m - G0 * Math.sin(s.gamma);
    const gdot = (s.L + s.T * Math.sin(s.alpha) - s.W * Math.cos(s.gamma)) / (s.m * Math.max(s.v, 30));
    s.v += s.a * dt; s.gamma += gdot * dt;
    s.x += s.v * Math.cos(s.gamma) * dt; s.h = Math.max(0, s.h + s.v * Math.sin(s.gamma) * dt);
    if (s.h > 10 && !s.flags.gear) { s.flags.gear = 1; s.gear = 0; s.log.push({ t: s.t, text: 'Positive climb — gear up' }); }
    if (!s.gear) s.gearT = Math.min(1, s.gearT + dt / 8);
    if (s.h > 10.7 && !s.flags.screen) { s.flags.screen = 1; s.log.push({ t: s.t, text: `35 ft screen height after ${f0(s.x)} m` }); }
    if (s.h > 457 && !s.flags.done) { s.flags.done = 1; s.log.push({ t: s.t, text: '1,500 ft — thrust reduction altitude' }); }
  },
  done: s => s.flags.done,
  gauges: s => [
    ['Airspeed', f0(kt(s.v)), 'kt'], ['Altitude', f0(s.h * 3.28084), 'ft'],
    ['Lift / Weight', (s.L / s.W).toFixed(2), ''], ['Thrust (2 eng.)', kN(s.T), ''],
    ['Pitch · AoA', `${(s.theta * 57.3).toFixed(1)}° · ${(s.alpha * 57.3).toFixed(1)}°`, ''], ['Climb rate', f0(s.v * Math.sin(s.gamma) * 196.85), 'ft/min'],
  ],
  eqs(s) {
    const rho = rhoAt(s.h), S = this.S;
    const out = [
      { t: 'Lift', eq: `L = ½ ρ v² S ${sub('C', 'L')}`, sub: `½ · ${rho.toFixed(3)} · ${s.v.toFixed(1)}² · ${S} · ${s.CL.toFixed(2)}`, val: kN(s.L) },
      { t: 'Weight', eq: `W = m g`, sub: `${f0(s.m)} · 9.81`, val: kN(s.W) },
      { t: 'Drag polar', eq: `${sub('C', 'D')} = ${sub('C', 'D0')} + k ${sub('C', 'L')}²`, sub: `${(s.c.CD0 + (s.gear ? .015 : 0)).toFixed(3)} + 0.045 · ${s.CL.toFixed(2)}²`, val: s.CD?.toFixed(3) ?? '' },
      { t: 'Drag', eq: `D = ½ ρ v² S ${sub('C', 'D')}`, sub: `½ · ${rho.toFixed(3)} · ${s.v.toFixed(1)}² · ${S} · ${(s.CD ?? 0).toFixed(3)}`, val: kN(s.D) },
      { t: 'Stall speed', eq: `${sub('V', 'S')} = √(2W / ρ S ${sub('C', 'L,max')})`, sub: `√(2 · ${f0(s.W)} / (1.225 · ${S} · ${s.c.CLmax}))`, val: `${f0(kt(s.Vs))} kt → VR = 1.1 VS = ${f0(kt(s.Vr))} kt` },
    ];
    if (s.phase === 'roll' || s.phase === 'rotate') out.push({ t: 'Ground roll', eq: `a = (T − D − μ(W − L)) / m`, sub: `(${f0(s.T)} − ${f0(s.D)} − 0.02·${f0(Math.max(0, s.W - s.L))}) / ${f0(s.m)}`, val: `${s.a.toFixed(2)} m/s²` });
    else out.push({ t: 'Climb (flight path)', eq: `m v γ̇ = L + T sin α − W cos γ`, sub: `γ = ${(s.gamma * 57.3).toFixed(1)}°`, val: `${f0(s.v * Math.sin(s.gamma) * 196.85)} ft/min` });
    return out;
  },
  graph: { y1: { label: 'Airspeed', unit: 'kt', get: s => kt(s.v), max: 200 }, y2: { label: 'Altitude', unit: 'ft', get: s => s.h * 3.28084, min: 0, max: 1600 } },
  summary: s => `Lift-off in ${f0(s.groundDist)} m · VR ${f0(kt(s.Vr))} kt`,
};

// ============================================================ two-stage rocket to orbit
export const rocketSim = {
  timeScale: 10,
  controls: [
    { id: 'payload', label: 'Payload', min: 0, max: 22, step: 1, value: 15, unit: 't' },
    { id: 'reserve', label: 'Keep fuel to land booster', type: 'check', value: 1 },
  ],
  S1: { dry: 25600, prop: 395700, Tsl: 7607e3, Tvac: 8227e3, IspSL: 282, IspV: 311 },
  S2: { dry: 3900, prop: 92670, T: 981e3, Isp: 348 },
  fairing: 1750, A: Math.PI * 1.83 ** 2, Cd: .45, kick: .14, hTarget: 200e3, kh: .008, kv: .02,
  init(p) {
    const pay = p.payload * 1000, res = p.reserve ? 35000 : 0;
    const m = this.S1.dry + this.S1.prop + this.S2.dry + this.S2.prop + this.fairing + pay;
    return { t: 0, h: 0, s: 0, vr: 0, vt: 408, m, pay, res, stage: 1, prop1: this.S1.prop, prop2: this.S2.prop, fairing: true, psi: 0, thr: 1, T: 0, D: 0, q: 0, maxQ: 0,
      a: 0, p, log: [{ t: 0, text: `Lift-off · mass ${f0(m / 1000)} t` }], flags: {}, sepT: -1, engine: 'S1' };
  },
  step(s, dt) {
    const r = R_E + s.h, rho = rhoAt(s.h), pa = pAt(s.h);
    s.t += dt;
    // relative-to-air velocity (atmosphere co-rotates)
    const vtAir = s.vt - 408 * (r / R_E);              // horizontal speed relative to the (co-rotating) air
    const vAir = Math.hypot(s.vr, vtAir);
    s.q = .5 * rho * vAir * vAir; s.D = s.q * this.Cd * this.A;
    if (s.q > s.maxQ) s.maxQ = s.q; else if (!s.flags.maxq && s.t > 30) { s.flags.maxq = 1; s.log.push({ t: s.t, text: `Max-Q: ${f0(s.maxQ / 1000, 1)} kPa at ${f0(s.h / 1000, 1)} km` }); }
    let T = 0, mdot = 0;
    if (s.stage === 1) {
      s.thr = s.t > 52 && s.t < 72 ? .78 : 1;                          // throttle bucket through max-Q
      T = (this.S1.Tvac - (this.S1.Tvac - this.S1.Tsl) * pa / P0) * s.thr;
      mdot = this.S1.Tvac * s.thr / (this.S1.IspV * G0);
      s.prop1 -= mdot * dt; s.m -= mdot * dt;
      if (s.prop1 <= s.res) {
        s.stage = 1.5; s.sepT = s.t;
        s.log.push({ t: s.t, text: `MECO at ${f0(s.h / 1000, 1)} km, ${f0(Math.hypot(s.vr, s.vt))} m/s${s.res ? ' — booster keeps ' + f0(s.res / 1000) + ' t to land' : ''}` });
        s.m -= this.S1.dry + s.prop1; s.prop1 = 0;
        s.log.push({ t: s.t + 3, text: 'Stage separation' });
      }
    } else if (s.stage === 1.5) {
      if (s.t - s.sepT > 7) { s.stage = 2; s.log.push({ t: s.t, text: 'Second-stage ignition (MVac)' }); }
    } else if (s.stage === 2) {
      T = this.S2.T; mdot = T / (this.S2.Isp * G0);
      s.prop2 -= mdot * dt; s.m -= mdot * dt;
      if (s.fairing && s.h > 110e3) { s.fairing = false; s.m -= this.fairing; s.log.push({ t: s.t, text: `Fairing jettison at ${f0(s.h / 1000)} km` }); }
      const vorb = Math.sqrt(MU_E / r);
      if (s.vt >= vorb || s.prop2 <= 0) {
        s.stage = 3;
        s.log.push({ t: s.t, text: s.vt >= vorb ? `SECO — orbit! ${f0(s.vt)} m/s at ${f0(s.h / 1000)} km` : 'Out of propellant before orbit — try less payload' });
        if (s.vt >= vorb) s.log.push({ t: s.t + 1, text: `${f0(s.prop2 / 1000, 1)} t of propellant left in stage 2` });
      }
    }
    s.T = T; s.mdot = mdot;
    // guidance: stage 1 = gravity turn (thrust follows velocity after a pitch kick); stage 2 = hold altitude & build speed
    if (s.stage < 2) {
      if (s.t < 12) s.psi = 0;
      else if (s.t < 22) s.psi = (s.t - 12) / 10 * this.kick;
      else s.psi = Math.max(s.psi, Math.atan2(vtAir, Math.max(1, s.vr)));
    } else if (s.stage === 2) {
      const vorb = Math.sqrt(MU_E / r), hT = this.hTarget;
      const vrDes = clamp(this.kh * (hT - s.h), -400, 1500);
      const arCmd = clamp(this.kv * (vrDes - s.vr), -8, 8);
      const need = (arCmd + MU_E / (r * r) - s.vt * s.vt / r) * s.m / T;
      s.psi = Math.acos(clamp(need, -.3, 1));
      if (s.vt > vorb * .999) s.psi = Math.PI / 2;
    }
    const sp = Math.sin(s.psi), cp = Math.cos(s.psi);
    const dr = vAir > 1 ? s.D * s.vr / vAir : 0, dtn = vAir > 1 ? s.D * vtAir / vAir : 0;
    const ar = (T * cp - dr) / s.m - MU_E / (r * r) + (s.vt * s.vt) / r;
    const at = (T * sp - dtn) / s.m - s.vr * s.vt / r;
    s.a = Math.hypot((T * cp - dr) / s.m, (T * sp - dtn) / s.m);
    if (s.h <= 0 && ar < 0 && s.t < 5) { s.vr = 0; } else s.vr += ar * dt;
    s.vt += at * dt;
    s.h += s.vr * dt; s.s += s.vt * dt * R_E / r;
    if (s.h < 0 && s.t > 5) { s.h = 0; s.stage = 3; s.log.push({ t: s.t, text: 'Vehicle came back down — guidance failed' }); }
  },
  done: s => s.stage === 3,
  gauges: s => [
    ['Altitude', f0(s.h / 1000, 1), 'km'], ['Speed', f0(Math.hypot(s.vr, s.vt)), 'm/s'],
    ['Acceleration', (s.a / G0).toFixed(2), 'g'], ['Mass', f0(s.m / 1000, 1), 't'],
    ['Thrust', f0(s.T / 1000), 'kN'], ['Dyn. pressure q', f0(s.q / 1000, 1), 'kPa'],
  ],
  eqs(s) {
    const st1 = s.stage < 2, ve = st1 ? this.S1.IspV * G0 : this.S2.Isp * G0, pa = pAt(s.h);
    const m0 = st1 ? s.m : s.m, mf = st1 ? s.m - s.prop1 + s.res : s.m - s.prop2;
    const r = R_E + s.h;
    return [
      { t: 'Thrust', eq: `F = ṁ ${sub('v', 'e')} + (${sub('p', 'e')} − ${sub('p', 'a')}) ${sub('A', 'e')}`, sub: st1 ? `${sub('F', 'vac')} − ${sub('p', 'a')}·ΣA<sub>e</sub>, p<sub>a</sub> = ${f0(pa / 1000, 1)} kPa` : 'vacuum: p<sub>a</sub> = 0', val: kN(s.T) },
      { t: 'Mass flow', eq: `ṁ = ${sub('F', 'vac')} / (${sub('I', 'sp')} ${sub('g', '0')})`, sub: `Isp = ${st1 ? this.S1.IspV : this.S2.Isp} s`, val: `${f0(s.mdot ?? 0)} kg/s` },
      { t: 'Rocket equation', eq: `Δv = ${sub('I', 'sp')} ${sub('g', '0')} ln(${sub('m', '0')} / ${sub('m', 'f')})`, sub: `${f0(ve)} · ln(${f0(m0 / 1000, 1)} / ${f0(Math.max(1, mf) / 1000, 1)})`, val: `${f0(ve * Math.log(m0 / Math.max(1, mf)))} m/s left in this stage` },
      { t: 'Thrust-to-weight', eq: `TWR = F / (m g)`, sub: `${f0(s.T / 1000)} / (${f0(s.m / 1000, 1)} · 9.81)`, val: (s.T / (s.m * G0)).toFixed(2) },
      { t: 'Dynamic pressure', eq: `q = ½ ρ v²`, sub: `ρ = 1.225·e<sup>−h/8.5 km</sup> = ${rhoAt(s.h).toFixed(4)}`, val: `${f0(s.q / 1000, 1)} kPa (max ${f0(s.maxQ / 1000, 1)})` },
      { t: 'Orbital speed', eq: `${sub('v', 'orb')} = √(μ / r)`, sub: `√(3.986e14 / ${f0(r / 1000)} km)`, val: `${f0(Math.sqrt(MU_E / r))} m/s (now ${f0(s.vt)})` },
    ];
  },
  graph: { y1: { label: 'Speed', unit: 'm/s', get: s => Math.hypot(s.vr, s.vt), max: 8000 }, y2: { label: 'Altitude', unit: 'km', get: s => s.h / 1000, min: 0, max: 220 } },
  summary: s => `Max-Q ${f0(s.maxQ / 1000, 1)} kPa`,
};
