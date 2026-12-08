// Two-stage orbital rocket (Falcon 9-class). Built in metres along +x (base at x = 0) inside `root` (scaled by K).
// Workshop: lying on a transporter. Simulation: stands on the pad (root rotated so +x points up).
import * as THREE from 'three';
import { mat, box, cyl, at, group, tube, labelTex, latheX, shellX, cylX } from './util.js';
import { rocketSim } from './physics.js';
import { buildPad } from './sim.js';

const K = 1.5, R = 1.83;

export function buildRocket() {
  const stage = new THREE.Group(), root = new THREE.Group(); root.scale.setScalar(K); stage.add(root);
  const decor = new THREE.Group(); stage.add(decor);
  const parts = {};
  const reg = (obj, id, info) => { obj.userData.partId = id; parts[id] = { id, obj, ...info }; return obj; };
  const T = (x, z) => [x * K, z * K];
  const DS = { side: THREE.DoubleSide };
  const white = mat(0xf3f4f6, .45, .15, DS), black = mat(0x1b1c1f, .55, .3, DS), metal = mat(0x8f959c, .3, .85, DS), dark = mat(0x3a3532, .45, .7, DS), copper = mat(0xb87333, .35, .9);
  const OX = 35;                               // rocket is centred on the mat in the workshop

  // ---------------- first stage
  const rp1 = group(cylX(R, 13.4, white, 48)); rp1.children[0].position.x = 9.3;
  rp1.add(at(cylX(R + .01, .4, black, 48), 2.8, 0, 0));
  root.add(reg(rp1, 's1-rp1', {
    name: 'First stage — RP-1 (kerosene) tank', cat: 'Stage 1',
    desc: 'The lower tank of the booster holds rocket-grade kerosene (RP-1). The tank walls are aluminium-lithium alloy: thin, stiff, and kept rigid by internal pressure. The fuel is chilled to make it denser so more fits in.',
    facts: [],
    phys: [['m = ρ V', 'RP-1 ≈ 810 kg/m³ (denser when chilled). The booster carries roughly 120 t of it.'], ['p = p<sub>ull</sub> + ρ a h', 'Pressure at the tank bottom grows with acceleration a — at 4 g the propellant "weighs" four times more.']],
  }));
  const lox = group(cylX(R, 23, white, 48)); lox.children[0].position.x = 27.5;
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.6), new THREE.MeshStandardMaterial({ map: labelTex(['L A B · 9'], { w: 1024, h: 128, bg: '#f3f4f6', fg: '#1b1c1f', font: 'bold 96px sans-serif' }), roughness: .5 }));
  lbl.position.set(27, 0, R + .01); lox.add(lbl);
  const copv = group();
  for (const a of [0, 2.1, 4.2]) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(.35, 1.2, 6, 12), mat(0x2b2b2b, .5, .3)); c.rotation.z = Math.PI / 2; c.position.set(36, Math.cos(a) * 1.1, Math.sin(a) * 1.1); copv.add(c); }
  lox.add(copv);
  reg(copv, 'copv', {
    name: 'COPVs (helium pressure bottles)', cat: 'Stage 1',
    desc: 'Composite-overwrapped pressure vessels inside the LOX tank store helium at very high pressure. As propellant drains, helium is fed into the tanks to keep them pressurised, so the pumps get a steady feed and the thin walls stay rigid.',
    facts: [], phys: [['p V = n R T', 'Ideal gas law: cold, high-pressure helium expands as it warms, filling the empty tank volume.']],
  });
  root.add(reg(lox, 's1-lox', {
    name: 'First stage — liquid-oxygen tank', cat: 'Stage 1', explode: 0,
    desc: 'The upper (larger) tank holds liquid oxygen at about −207 °C, sub-cooled below its normal boiling point (−183 °C) to make it denser. Oxygen is the heavier part of the propellant: the engines burn about 2.4 kg of LOX for every kg of kerosene.',
    facts: ['The white frost you see at launch is air moisture freezing on the super-cold tank walls.'],
    phys: [['m = ρ V', 'LOX ≈ 1,141 kg/m³ at its boiling point, ~1,200 when sub-cooled.'], [`O/F = ṁ<sub>LOX</sub> / ṁ<sub>RP-1</sub> ≈ 2.36`, 'Mixture ratio — why the LOX tank is the bigger one.']],
  }));
  const ocw = group(shellX(R - .05, R, .9, 2.6, black, 48), latheX([[0, 1.0], [R - .02, 1.0], [R - .02, 1.05], [0, 1.05]], dark, 48));
  root.add(reg(ocw, 'octaweb', {
    name: 'Octaweb (thrust structure) & engine section', cat: 'Stage 1', explode: 0,
    desc: 'An eight-sided aluminium structure that holds nine engines — eight in a ring and one in the middle — and carries their combined 7.6 MN of thrust into the tanks. A heat shield protects it from the exhaust.',
    facts: [],
    phys: [['σ = F / A', 'All the thrust flows through its webs: 7.6 MN on a few hundred cm² of metal.'], ['ΣF = 0, ΣM = 0', 'With an engine out, the others gimbal so total thrust still passes through the centre of mass.']],
  }));
  const merlins = new THREE.Group(), merlinBells = [];
  const merlin = () => { const g = group(latheX([[.46, 0], [.42, .45], [.3, .95], [.2, 1.3], [.27, 1.55], [.27, 1.85], [0, 1.9]], dark, 28)); g.add(at(box(.5, .35, .35, metal), 1.6, .3, 0), tube([[1.4, .3, .1], [1.0, .25, .2], [.6, .2, .1]], .04, copper, 8)); return g; };
  const ring = [[0, 0], ...Array.from({ length: 8 }, (_, k) => [1.22 * Math.cos(k * Math.PI / 4), 1.22 * Math.sin(k * Math.PI / 4)])];
  for (const [y, z] of ring) { const m = merlin(); m.position.set(0, y, z); merlins.add(m); merlinBells.push(m); }
  root.add(reg(merlins, 'merlins', {
    name: 'Nine Merlin 1D engines', cat: 'Stage 1', explode: 0,
    desc: 'Gas-generator-cycle engines burning RP-1 and LOX: a small turbine (driven by burning a little propellant) spins pumps that force propellant into the combustion chamber at high pressure. Hot gas accelerates to supersonic speed through the bell nozzle. Each engine can gimbal for steering, and the centre engine and two others restart to land the booster.',
    facts: ['Nine engines give "engine-out" capability: the rocket can lose one and still reach orbit.', 'Sea-level thrust of the stage ≈ 7,607 kN; specific impulse ≈ 282 s at sea level, 311 s in vacuum.'],
    phys: [[`F = ṁ v<sub>e</sub> + (p<sub>e</sub> − p<sub>a</sub>) A<sub>e</sub>`, 'Thrust: momentum of the exhaust plus a pressure term — which is why thrust rises as the air thins (p_a → 0).'], [`I<sub>sp</sub> = F / (ṁ g<sub>0</sub>)`, 'Specific impulse: seconds of 1 kg-force thrust per kg of propellant.'], [`ε = A<sub>e</sub> / A<sub>t</sub>`, 'Nozzle expansion ratio ≈ 16 for sea-level Merlins.']],
  }));
  const legs = new THREE.Group(), legParts = [];
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2, piv = new THREE.Group(); piv.rotation.x = a;
    piv.add(at(box(9.2, .3, .55, black), 6.2, R + .2, 0), at(box(.6, .2, .9, metal), 1.55, R + .25, 0), at(box(.2, .5, .2, metal), 10.6, R + .05, 0));
    legs.add(piv); legParts.push(piv);
  }
  root.add(reg(legs, 'legs', {
    name: 'Landing legs (×4)', cat: 'Stage 1', explode: 0,
    desc: 'Carbon-fibre and aluminium honeycomb legs folded flat along the booster during launch. A helium-pneumatic system swings them out just before touchdown; crushable cores absorb the landing impact.',
    facts: [],
    phys: [['v = √(2 g h)', 'Touchdown speed if dropped from height h — the engine burn aims for nearly zero.'], ['E = ½ m v²', 'Energy the crush cores absorb: ≈ 30 t booster at 2 m/s ⇒ 60 kJ.']],
  }));

  // ---------------- interstage, grid fins, cold-gas thrusters
  const inter = group(shellX(R - .06, R, 39, 45.6, black, 48));
  root.add(reg(inter, 'interstage', {
    name: 'Interstage', cat: 'Stage 1', explode: 0,
    desc: 'A carbon-composite skirt on top of the booster that covers the second-stage engine nozzle and connects the two stages. Pneumatic pushers separate the stages after the booster shuts down.',
    facts: ['It stays with the booster and comes back with it when it lands.'],
    phys: [[`σ<sub>cr</sub> = E t / (r √(3(1−ν²)))`, 'Classical buckling stress of a thin cylinder — the design load for a skirt in compression.']],
  }));
  const gridTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.clearRect(0, 0, 128, 128); g.strokeStyle = '#9da3a8'; g.lineWidth = 9; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, 128); g.stroke(); g.beginPath(); g.moveTo(0, i * 16); g.lineTo(128, i * 16); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const gmat = new THREE.MeshStandardMaterial({ map: gridTex, transparent: true, alphaTest: .4, metalness: .8, roughness: .35, side: THREE.DoubleSide });
  const grid = new THREE.Group();
  for (let k = 0; k < 4; k++) { const piv = new THREE.Group(); piv.rotation.x = k * Math.PI / 2; piv.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.5, .12, 1.2), gmat), 44.6, R + .1, 0)); grid.add(piv); }
  root.add(reg(grid, 'gridfins', {
    name: 'Grid fins (×4)', cat: 'Stage 1', explode: 0,
    desc: 'Titanium lattice fins folded flat during ascent. After stage separation they deploy and steer the falling booster through the atmosphere like a dart\'s feathers, working even at supersonic speed.',
    facts: [],
    phys: [[`F = ½ ρ v² S C<sub>N</sub>`, 'Aerodynamic control force; at re-entry speeds a small fin makes a large force.'], ['M = F · l', 'Placed at the top of a 40 m booster, they get a long lever arm l for steering.']],
  }));
  const rcs = new THREE.Group();
  for (let k = 0; k < 2; k++) { const piv = new THREE.Group(); piv.rotation.x = Math.PI / 4 + k * Math.PI; piv.add(at(box(.6, .25, .5, metal), 43.4, R + .1, 0)); rcs.add(piv); }
  root.add(reg(rcs, 'rcs', {
    name: 'Cold-gas thrusters (nitrogen RCS)', cat: 'Stage 1', explode: 0,
    desc: 'Small nozzles that puff compressed nitrogen to flip the booster around after separation and point it for its boost-back and entry burns.',
    facts: [],
    phys: [['F = ṁ v<sub>e</sub>', 'Cold-gas thrust: no combustion, so exhaust velocity is low (Isp ≈ 70 s), but simple and reliable.'], ['τ = I α', 'Torque turns the 30-t booster at angular acceleration α set by its moment of inertia I.']],
  }));

  // ---------------- second stage
  const mvac = group(latheX([[1.55, 41.3], [1.25, 42.6], [.75, 43.8], [.38, 44.6], [.3, 44.9], [.36, 45.2], [.36, 45.55], [0, 45.6]], mat(0x3b3632, .35, .75, DS), 40));
  mvac.add(at(box(.6, .5, .5, metal), 45.3, .55, 0), tube([[45.3, .55, .25], [44.8, .5, .4], [44.4, .4, .3]], .05, copper, 8));
  root.add(reg(mvac, 'mvac', {
    name: 'Merlin Vacuum engine (MVac)', cat: 'Stage 2', explode: 0,
    desc: 'A Merlin adapted for space with a huge nozzle extension (the dark bell, which glows cherry-red in flight). In vacuum there is no outside air pressure, so a bigger nozzle can keep expanding the exhaust and squeeze out more velocity.',
    facts: ['Specific impulse ≈ 348 s; it can restart several times to deliver payloads to different orbits.'],
    phys: [[`v<sub>e</sub> = I<sub>sp</sub> g<sub>0</sub>`, '348 s × 9.81 = 3.41 km/s exhaust velocity.'], [`ε = A<sub>e</sub> / A<sub>t</sub> ≈ 165`, 'Much larger expansion ratio than the sea-level engines (≈ 16) — it would be unstable at sea level.']],
  }));
  const s2 = group(cylX(R, 11.3, white, 48)); s2.children[0].position.x = 51.25;
  s2.add(at(cylX(R + .01, .3, black, 48), 52.2, 0, 0));
  root.add(reg(s2, 's2', {
    name: 'Second stage (LOX & RP-1 tanks)', cat: 'Stage 2', explode: 0,
    desc: 'A shorter version of the first-stage tanks with a common dome between LOX (lower) and RP-1 (upper). It does most of the work of reaching orbital speed: about 5.5 km/s of the 7.8 km/s needed.',
    facts: [],
    phys: [[`Δv = I<sub>sp</sub> g<sub>0</sub> ln(m<sub>0</sub> / m<sub>f</sub>)`, 'Tsiolkovsky rocket equation — the reason rockets stage: dropping the empty booster makes m_f much smaller.']],
  }));
  const adapter = group(latheX([[1.6, 56.9], [1.2, 57.4], [.9, 57.6], [0, 57.6]], metal, 36));
  root.add(reg(adapter, 'adapter', {
    name: 'Payload adapter', cat: 'Payload', explode: 0,
    desc: 'A cone that bolts the satellite to the second stage. A clamp band holds it during launch; at separation springs push the payload gently away.',
    facts: [],
    phys: [['v = √(2E / m)', 'Separation speed from spring energy E — typically well under 1 m/s.']],
  }));
  const goldM = mat(0xd8aa45, .3, 1), panelM = mat(0x1d2a4a, .3, .6);
  const pay = group(at(box(4.0, 2.0, 2.0, goldM), 59.8, 0, 0));
  for (const s of [-1, 1]) pay.add(at(box(3.6, .06, 1.6, panelM), 59.8, 0, s * 1.06).rotateX(Math.PI / 2));
  pay.add(at(new THREE.Mesh(new THREE.SphereGeometry(.7, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.5), mat(0xe9ecef, .4, .3, DS)).rotateZ(-Math.PI / 2), 62.1, 0, 0));
  root.add(reg(pay, 'payload', {
    name: 'Payload (satellite)', cat: 'Payload', explode: 0,
    desc: 'The reason for the whole rocket: here a communications satellite with folded solar arrays. The rocket must deliver it at the right altitude and at orbital speed — about 7.8 km/s sideways in low orbit.',
    facts: ['In the simulation, try different payload masses: heavier payloads need the booster to be expended (no landing reserve).'],
    phys: [[`v<sub>orb</sub> = √(μ / r)`, 'Circular orbital speed; μ = GM = 3.986×10¹⁴ m³/s².'], [`T = 2π √(r³ / μ)`, 'Orbital period: ≈ 88 min at 200 km.']],
  }));
  const fairProf = [[R, 56.9], [2.6, 57.7], [2.6, 62.6], [2.45, 64.5], [2.0, 66.5], [1.3, 68.4], [.45, 69.7], [.05, 70], [0, 70]];
  const fairInner = fairProf.slice().reverse().map(([r, x]) => [Math.max(0, r - .06), x]);
  const fairings = [];
  for (const [tag, sg] of [['a', 1], ['b', -1]]) {
    const half = latheX([...fairProf, ...fairInner], white, 40, sg > 0 ? -Math.PI / 2 + .01 : Math.PI / 2 + .01, Math.PI - .02);
    root.add(reg(half, `fairing-${tag}`, {
      name: `Payload fairing half (${tag.toUpperCase()})`, cat: 'Payload', explode: 0,
      desc: 'A carbon-composite clamshell nose cone that protects the satellite from air loads and heating while climbing through the atmosphere. Once above ~100 km there is too little air to matter, and the two halves split apart and fall away.',
      facts: ['Fairing halves have small thrusters and a parafoil so they can be recovered from the ocean and reused.'],
      phys: [['q = ½ ρ v²', 'Dynamic pressure peaks ("Max-Q") about a minute after launch, at roughly 30 kPa in the simulation.'], [`q̇ ∝ ρ v³`, 'Aerodynamic heating rate rises with the cube of speed — jettison waits until the air is thin.']],
    }));
    fairings.push(half);
  }

  // ---------------- plumes (sim only)
  const plumeMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false });
  const plume1 = new THREE.Group(), p1 = new THREE.Mesh(new THREE.ConeGeometry(2.0, 16, 24, 1, true), plumeMat(0xffa040)), p1c = new THREE.Mesh(new THREE.ConeGeometry(1.0, 9, 16, 1, true), plumeMat(0xfff2c0));
  p1.rotation.z = -Math.PI / 2; p1.position.x = -8; p1c.rotation.z = -Math.PI / 2; p1c.position.x = -4.5; plume1.add(p1, p1c); plume1.visible = false; root.add(plume1);
  const plume2 = new THREE.Group(), p2 = new THREE.Mesh(new THREE.ConeGeometry(3.2, 12, 24, 1, true), plumeMat(0x9fc6ff));
  p2.rotation.z = -Math.PI / 2; p2.position.x = 41.3 - 6; plume2.add(p2); plume2.visible = false; root.add(plume2);

  // ---------------- transporter (decor) — rocket lies on it in the workshop
  const tm = mat(0x3c4f63, .6, .4);
  const CRADLE_Y = R + 1.35;
  decor.add(at(box(78 * K, .5 * K, 2.4 * K, tm), 0, .9 * K, 2 * K), at(box(78 * K, .5 * K, 2.4 * K, tm), 0, .9 * K, -2 * K));
  for (const x of [4, 18, 30, 48]) decor.add(at(box(1.2 * K, (CRADLE_Y - R + .3) * K, 4.6 * K, tm), (x - OX) * K, (CRADLE_Y - R + .3) / 2 * K, 0));
  for (let x = -36; x <= 36; x += 8) for (const z of [-2.4, 2.4]) decor.add(at(cyl(.5 * K, .4 * K, mat(0x151618, .8, .1), 16).rotateX(Math.PI / 2), x * K, .5 * K, z * K));
  root.position.set(-OX * K, CRADLE_Y * K, 0);

  const S = (title, tool, desc, items) => ({ type: 'parts', title, tool, desc, items });
  const F = [0, 0, 0];
  const steps = [
    S('Remove the fairing halves', 'Crane · spreader bar', 'Release the fairing\'s pneumatic latches and lift both clamshell halves away from the payload.', [{ id: 'fairing-a', tray: T(20, 12), lift: 3 }, { id: 'fairing-b', tray: T(20, -12), lift: 3 }]),
    S('Remove the payload', 'Payload lifting fixture', 'Release the clamp band and lift the satellite off its adapter.', [{ id: 'payload', tray: T(30, 21), lift: 3 }]),
    S('Remove the payload adapter', 'Torque wrench', 'Unbolt the adapter cone from the top of the second stage.', [{ id: 'adapter', tray: T(38, 21), lift: 3 }]),
    S('Remove the grid fins', 'Hydraulic disconnects', 'Unbolt the four titanium grid fins and their actuators.', [{ id: 'gridfins', tray: T(1, 21), lift: 3 }]),
    S('Remove the cold-gas thrusters', 'Pneumatic fittings', 'Disconnect the nitrogen lines and remove the RCS thruster pods.', [{ id: 'rcs', tray: T(9, 21), lift: 3 }]),
    S('Remove the interstage', 'Crane', 'Unbolt the carbon interstage skirt and slide it off over the MVac nozzle.', [{ id: 'interstage', tray: T(4, 12), lift: 4 }]),
    S('Remove the second stage', 'Crane · stage cradle', 'Lift the second-stage tanks away from the booster.', [{ id: 's2', tray: T(-12, 12), lift: 4 }]),
    S('Remove the MVac engine', 'Engine handling fixture', 'Unbolt the vacuum engine with its big nozzle extension.', [{ id: 'mvac', tray: T(6, -12), lift: 4 }]),
    S('Remove the landing legs', 'Leg handling fixture', 'Unpin the four folded legs from the booster.', [{ id: 'legs', tray: T(-28, -12), lift: 3 }]),
    S('Remove the nine Merlin engines', 'Engine installer', 'Disconnect each engine\'s propellant lines and gimbal actuators and pull all nine engines out of the octaweb.', [{ id: 'merlins', tray: T(-6, -12), lift: 3 }]),
    S('Remove the octaweb', 'Crane', 'Unbolt the thrust structure and heat shield from the bottom of the booster.', [{ id: 'octaweb', tray: T(-15, -12), lift: 3 }]),
    S('Remove the first-stage LOX tank', 'Crane · stage cradle', 'Split the booster at the common bulkhead and lift the LOX tank away. Only the RP-1 tank remains on the transporter.', [{ id: 's1-lox', tray: T(-20, 21), lift: 4, dur: 2.2 }]),
  ];

  // ---------------- simulation hooks
  const env = { obj: null, get: () => env.obj || (env.obj = buildPad(K)) };
  const S1 = ['merlins', 'octaweb', 'legs', 's1-rp1', 's1-lox', 'interstage', 'gridfins', 'rcs'];
  let sep = null, fair = null, last = null;
  const sky = new THREE.Color(), skyA = new THREE.Color(0x9cc8ef), skyB = new THREE.Color(0x02030a);
  const model = {
    key: 'rocket', title: 'Rocket', K, stage, root, parts, steps, explodeScale: 2, decor,
    matSize: { w: 160, h: 95, x: 0, z: 0 },
    camera: { pos: [-45, 45, 75], target: [0, 4, 0] }, wide: { pos: [0, 170, 120], target: [0, 0, 0] },
    intro: { cat: 'Rocket · two-stage orbital launcher (Falcon 9-class)', h: 'What\'s inside an orbital rocket?', p: 'About 549 tonnes at lift-off, and most of that is propellant: liquid oxygen and kerosene in two stacked stages. Take it apart on its transporter, then press ▶ Simulate to stand it on the pad and fly it to orbit — Max-Q, booster separation, fairing jettison and orbital insertion.' },
    specs: [['Height · diameter', '≈ 70 m · 3.66 m'], ['Lift-off mass', '≈ 549 t'], ['Stage 1', '9 × Merlin 1D, 7,607 kN at sea level'], ['Stage 2', '1 × Merlin Vacuum, ≈ 981 kN, Isp 348 s'], ['Propellant', 'LOX / RP-1 (kerosene)'], ['Reusable', 'Booster lands on legs; fairings recovered']],
    sim: rocketSim, env,
    simCam: { pos: [-60, 30, 90], target: [0, 35, 0] },
    simStart() { sep = null; fair = null; last = null; plume1.visible = true; plume2.visible = false; decor.visible = false; },
    apply(s, dt, scene) {
      const tilt = Math.PI / 2 - s.psi;
      root.rotation.set(0, 0, tilt);
      root.position.set(s.s * K, (2 + s.h) * K, 0);
      // plumes
      const thin = Math.min(1, s.h / 40000);
      plume1.visible = s.stage === 1; plume1.scale.set(1 + thin * 1.5, 1 + thin * 3, 1 + thin * 3);
      plume2.visible = s.stage === 2 && parts.mvac.obj.parent === root; plume2.scale.set(1 + thin, 1 + thin * 2.5, 1 + thin * 2.5);
      const flick = .85 + .15 * Math.random(); p1.material.opacity = .7 * flick; p1c.material.opacity = .8 * flick;
      // staging
      const E = env.get();
      if (s.stage >= 1.5 && !sep) {
        const g = new THREE.Group(); E.add(g); for (const id of S1) g.attach(parts[id].obj);
        sep = { g, vx: s.vt - 408, vy: s.vr, t: 0, spin: .04 };
      }
      if (sep) {
        sep.t += dt; sep.vy -= 9.81 * dt;
        sep.g.position.x += sep.vx * dt * K; sep.g.position.y += sep.vy * dt * K;
        sep.g.rotation.z += sep.spin * dt;
        if (sep.t > 2) legParts.forEach(l => (l.children[0].rotation.z = Math.min(.5, (sep.t - 2) * .1)));
        sep.g.visible = sep.t < 45;
      }
      if (!s.fairing && !fair) {
        const vx = s.vt - 408, vy = s.vr, list = fairings.map((f, i) => { const g = new THREE.Group(); E.add(g); g.attach(f); return { g, side: i ? -1 : 1 }; });
        fair = { list, vx, vy, t: 0 };
      }
      if (fair) {
        fair.t += dt;
        for (const f of fair.list) { f.g.position.x += fair.vx * dt * K; f.g.position.y += fair.vy * dt * K; f.g.position.z += f.side * 6 * dt * K; f.g.rotation.x += f.side * .25 * dt; f.g.visible = fair.t < 30; }
      }
      // sky
      const k = Math.min(1, s.h / 55000);
      sky.copy(skyA).lerp(skyB, k); scene.background = sky;
      if (E.userData.stars) E.userData.stars.material.opacity = Math.max(0, (s.h - 20000) / 30000);
      last = s;
    },
    simEnd() { plume1.visible = plume2.visible = false; decor.visible = true; legParts.forEach(l => (l.children[0].rotation.z = 0)); sep?.g.removeFromParent(); fair?.list.forEach(f => f.g.removeFromParent()); sep = fair = null; root.position.set(-OX * K, CRADLE_Y * K, 0); root.rotation.set(0, 0, 0); },
    simRootHome() { root.position.set(0, 2 * K, 0); root.rotation.set(0, 0, Math.PI / 2); },
  };
  return model;
}
