// High-bypass turbofan for a single-aisle airliner (A320neo / 737 MAX class, LEAP-1A-like layout).
// Axis = x (air enters at −x). Units ≈ 6.5 cm. Two spools: LP (fan + booster + LPT) and HP (HPC + HPT).
import * as THREE from 'three';
import { mat, box, cyl, at, group, tube, labelTex, labeledBox, latheX, shellX, cylX, bladeRow } from './util.js';

const TAU = Math.PI * 2;
const DS = { side: THREE.DoubleSide };

export function buildJet() {
  const stage = new THREE.Group(); stage.name = 'jet-stage';
  const parts = {};
  const reg = (obj, id, info) => { obj.userData.partId = id; parts[id] = { id, obj, ...info }; return obj; };

  // ---------- materials
  const cowlM = mat(0xe9ebee, .42, .15, DS), cowlIn = mat(0xc4c8cd, .5, .3, DS), lipM = mat(0xc9ced4, .25, .9, DS);
  const ti = mat(0x9aa0a6, .32, .85, DS), compM = mat(0xb4b8bd, .3, .9, DS), carbonBlade = mat(0x24272c, .35, .35, DS);
  const hot = mat(0x8a6a52, .4, .85, DS), hotter = mat(0x6e4a3a, .45, .8, DS), nickel = mat(0x7d7f83, .4, .85, DS);
  const caseM = mat(0x8d949c, .4, .75, DS), darkM = mat(0x2c2f34, .55, .4, DS), brass = mat(0xc9a14a, .35, .9);
  const flame = new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff6a00, emissiveIntensity: 0, roughness: .6, side: THREE.DoubleSide, transparent: true, opacity: .85 });

  const ON_WING = 40, ON_CRADLE = 21;
  const eng = new THREE.Group(); eng.position.y = ON_WING; stage.add(eng);
  const lp = [], hp = [];                        // things that spin with each spool

  // ---------- fan frame (stays): OGVs + rings + forward mount
  const frame = group(shellX(15.25, 16.2, -10, -7.5, caseM, 64), shellX(7.9, 8.6, -10, -7.5, caseM, 48));
  frame.add(bladeRow(36, -8.8, 8.5, 15.3, 1.8, .25, ti, .14));
  frame.add(at(box(3, 2.2, 2.4, caseM), -8.8, 17.1, 0));
  frame.add(latheX([[0, -9.6], [6.9, -9.6], [6.9, -8.2], [0, -8.2]], caseM, 40));
  eng.add(reg(frame, 'fanframe', {
    name: 'Fan frame & outlet guide vanes', cat: 'Structure',
    desc: 'The engine\'s backbone. Its ring of outlet guide vanes (OGVs) straightens the swirling air leaving the fan into a clean axial flow — recovering thrust — and they are also struts carrying loads to the forward mount on top.',
    facts: ['The forward engine mount (the lug on top) bolts to the pylon here; the aft mount is at the turbine rear frame.'],
  }));

  // ---------- spinner + fan
  const spinner = latheX([[0, -25.2], [1.6, -24.4], [3, -22.8], [3.9, -20.8], [4.1, -19.4], [0, -19.4]], mat(0xdadde1, .3, .6, DS), 40);
  const spinMark = at(box(.6, .1, .3, darkM), -23.5, 2.3, 0); spinMark.rotation.z = -.6;
  const spinG = group(spinner, spinMark); eng.add(spinG); lp.push(spinG);
  reg(spinG, 'spinner', {
    name: 'Spinner (nose cone)', cat: 'Fan', explode: 0,
    desc: 'A streamlined cone that guides air smoothly into the fan root. The spiral painted on real spinners is there so ground crew can see at a glance that the fan is turning.',
    facts: ['Often rubber-tipped to shed ice.'],
  });
  const fan = group(bladeRow(18, -20.6, 3.8, 15.05, 4.6, -1.15, carbonBlade, .32, .6));
  fan.add(latheX([[0, -21.8], [4.2, -21.8], [4.4, -19.2], [0, -19.2]], ti, 32));
  eng.add(fan); lp.push(fan);
  reg(fan, 'fan', {
    name: 'Fan (18 composite blades)', cat: 'Fan', explode: 0,
    desc: 'The giant fan is really a ducted propeller: it makes most of the thrust. About 11 times more air goes around the core through the bypass duct than through it (bypass ratio ≈ 11 : 1). Moving a lot of air a little is far more fuel-efficient than moving a little air a lot.',
    facts: ['Blades are 3-D woven carbon-fibre composite with titanium leading edges — lighter and tougher than metal.', 'Fan diameter on the real engine ≈ 1.98 m (78 in).', 'Tips run supersonic at take-off, which is what makes the "buzz-saw" sound.'],
  });

  // ---------- booster (LP compressor) + splitter
  const boost = group(latheX([[4.2, -18.8], [4.6, -15], [4.6, -10.6], [3.8, -10.6], [3.6, -18.8]], compM, 40));
  for (const [k, x] of [[0, -16.6], [1, -14.4], [2, -12.2]]) boost.add(bladeRow(44 - k * 4, x, 4.5, 7.8 - k * .1, 1.2, .5, compM, .1));
  boost.add(shellX(8.0, 8.55, -18.2, -10.4, caseM, 48), latheX([[8.0, -18.2], [8.35, -18.7], [8.55, -18.2]], lipM, 48));
  for (const x of [-15.5, -13.3, -11.1]) boost.add(bladeRow(48, x, 4.7, 8.0, .9, -.4, caseM, .08));
  eng.add(boost); lp.push(boost.children[0], boost.children[1], boost.children[2], boost.children[3]);
  reg(boost, 'booster', {
    name: 'Booster (low-pressure compressor)', cat: 'Compressor', explode: 0,
    desc: 'Three stages of small blades right behind the fan, on the same low-pressure shaft. They give the ~8% of air that enters the core a first squeeze before the high-pressure compressor. The sharp ring around it is the splitter that divides core flow from bypass flow.',
    facts: ['Rotors (spinning) alternate with stators (fixed vanes) — the darker vanes here are the stators.'],
  });

  // ---------- fan case + AGB + FADEC
  const fcase = group(shellX(15.25, 16.2, -23.2, -10.1, caseM, 64));
  for (const x of [-22, -16, -11]) fcase.add(shellX(16.15, 16.5, x - .3, x + .3, caseM, 64));
  eng.add(reg(fcase, 'fancase', {
    name: 'Fan case (containment)', cat: 'Structure', explode: 0,
    desc: 'A thick ring around the fan. Besides forming the duct wall, it is designed to contain a fan blade that breaks off at full power — certification tests deliberately fire a blade off with an explosive charge to prove it.',
    facts: ['On modern engines it is also woven carbon composite, saving a lot of weight over metal cases.'],
  }));
  const agb = group(at(box(10, 2.2, 5.2, caseM), -17, -17.5, 0));
  agb.add(at(cylX(1.3, 4, darkM, 20), -22.5, -17.6, 1.4), at(cylX(1.6, 4.4, mat(0x4a6a8a, .4, .5), 20), -11.4, -17.6, -1.2), at(cyl(.9, 2.2, brass, 16), -17, -16.2, 2.2));
  agb.add(at(cylX(.5, 7, ti, 12), -13, -13, 0).rotateZ(1.3));
  eng.add(reg(agb, 'agb', {
    name: 'Accessory gearbox (AGB)', cat: 'Accessories', explode: -1,
    desc: 'A gearbox on the bottom of the fan case, driven by a "tower shaft" from the high-pressure spool. It powers the fuel pump, oil pumps, the hydraulic pump and the electrical generator — and the air starter spins the core through it when starting.',
    facts: ['Placing accessories on the cool fan case (instead of the hot core) makes them easier to reach and keeps them cool.'],
  }));
  const fadec = at(labeledBox(5, 1.2, 3.6, darkM, labelTex(['FADEC', 'CH A | CH B'], { w: 256, h: 160, bg: '#2c2f34', fg: '#9fd3ff', font: 'bold 30px monospace' })), 0, 17.1, 0);
  const fadecG = group(fadec); fadecG.position.x = -16; fadecG.rotation.x = 1.15; eng.add(fadecG);
  reg(fadecG, 'fadec', {
    name: 'FADEC (engine computer)', cat: 'Accessories', explode: 0,
    desc: 'Full Authority Digital Engine Control: a dual-channel computer that runs the engine. The pilot just moves the thrust lever; the FADEC meters fuel, schedules variable vanes and bleed valves and protects against overspeed and overtemperature.',
    facts: ['Two independent channels — if one fails, the other takes over seamlessly.'],
  });

  // ---------- core casing (outer skin of the core)
  const core = group(latheX([[8.6, -7.5], [8.2, -3], [7.9, 1.5], [8.5, 6.5], [9.4, 10], [10.6, 14.5], [11.1, 18.6], [10.6, 18.6], [10.1, 14.5], [8.9, 10], [8.0, 6.5], [7.4, 1.5], [7.7, -3], [8.1, -7.5]], caseM, 56));
  for (const x of [-4, 0, 4.5, 9, 13]) core.add(at(new THREE.Mesh(new THREE.TorusGeometry(x < 2 ? 8.1 : x < 8 ? 8.6 : 10, .18, 6, 56), nickel).rotateY(Math.PI / 2), x, 0, 0));
  eng.add(reg(core, 'corecase', {
    name: 'Core casings', cat: 'Structure', explode: 0,
    desc: 'The pressure vessel around the gas generator: compressor case, combustor case and turbine cases bolted together at flanges. It carries the static vanes and contains pressures of 40+ atmospheres.',
    facts: ['Turbine cases are cooled with air blown on their outside to control blade-tip clearance (active clearance control).'],
  }));

  // ---------- HPC
  const hpc = group(latheX([[4.2, -7.2], [4.8, -3], [5.4, 1.6], [4.6, 1.6], [3.6, -7.2]], compM, 40));
  for (let k = 0; k < 10; k++) {
    const x = -6.6 + k * .85, t = k / 9, hub = 4.2 + 1.2 * t, tip = 7.7 - 1.0 * t;
    hpc.add(bladeRow(38 + k * 4, x, hub, tip, .55, .55, compM, .07));
  }
  eng.add(hpc); hp.push(hpc);
  reg(hpc, 'hpc', {
    name: 'High-pressure compressor (10 stages)', cat: 'Compressor', explode: 0,
    desc: 'Ten rows of ever-smaller blades on the high-pressure spool. Each stage squeezes the air a bit more; together they multiply the pressure about 22 times (≈ 40 : 1 overall with fan and booster). The air leaves hot — around 600 °C — purely from compression.',
    facts: ['The blades shrink towards the back because the air takes up less space as it is compressed.', 'Several front rows of stator vanes swivel (variable stator vanes) to stop the compressor stalling at low speed.'],
  });

  // ---------- combustor + fuel nozzles
  const comb = group(shellX(7.0, 7.3, 2.0, 6.5, nickel, 48), shellX(4.8, 5.1, 2.0, 6.5, nickel, 48), latheX([[5.1, 1.8], [7.0, 1.8], [7.0, 2.2], [5.1, 2.2]], nickel, 48));
  const flameMesh = latheX([[5.4, 2.4], [6.8, 2.4], [6.6, 5.8], [5.6, 5.8]], flame, 48);
  comb.add(flameMesh);
  eng.add(reg(comb, 'combustor', {
    name: 'Combustor (annular)', cat: 'Hot section', explode: 0,
    desc: 'A ring-shaped combustion chamber where fuel burns continuously in the compressed air. Flame temperatures exceed the melting point of the metal walls, which survive only thanks to cooling air films and thermal-barrier coatings.',
    facts: ['This is a lean-burn TAPS design: fuel is pre-mixed with lots of air before burning, cutting NOx emissions.', 'Unlike a piston engine, combustion never stops — it is lit once at start-up.'],
  }));
  const nozz = new THREE.Group();
  nozz.add(at(new THREE.Mesh(new THREE.TorusGeometry(9.4, .3, 8, 72), brass).rotateY(Math.PI / 2), 2.4, 0, 0));
  for (let k = 0; k < 18; k++) {
    const a = k / 18 * TAU, piv = new THREE.Group(); piv.rotation.x = a;
    piv.add(at(cyl(.24, 3.4, nickel, 8), 2.4, 7.7, 0), at(box(.7, .7, .7, brass), 2.4, 9.4, 0));
    nozz.add(piv);
  }
  eng.add(reg(nozz, 'fuelnozzles', {
    name: 'Fuel manifold & nozzles (×18)', cat: 'Hot section', explode: 0,
    desc: 'A brass-coloured fuel manifold rings the outside of the combustor case and feeds 18 fuel nozzles that poke through it into the combustor, each one atomising and swirling the fuel so it mixes evenly with air.',
    facts: ['Fuel also doubles as a coolant for the engine oil on its way to the nozzles.'],
  }));

  // ---------- HPT
  const hpt = group(latheX([[0, 6.7], [5.3, 6.7], [5.3, 9.3], [0, 9.3]], hot, 40));
  hpt.add(bladeRow(60, 7.3, 5.3, 7.4, .9, -.7, hotter, .16), bladeRow(64, 8.6, 5.3, 7.6, .9, -.7, hotter, .16));
  eng.add(hpt); hp.push(hpt);
  reg(hpt, 'hpt', {
    name: 'High-pressure turbine (2 stages)', cat: 'Hot section', explode: 0,
    desc: 'The hottest moving part of the engine. Gas from the combustor — hotter than the blades\' own melting point — blasts through two rows of blades that drive the high-pressure compressor via the HP shaft.',
    facts: ['Each blade is a single crystal of nickel super-alloy, riddled with tiny cooling holes that blow a protective film of air over its surface.', 'One blade at take-off extracts roughly as much power as a family car engine.'],
  });

  // ---------- LPT
  const lpt = group(latheX([[5.6, 9.5], [6.9, 18.3], [6.2, 18.3], [5.0, 9.5]], hot, 40));
  for (let k = 0; k < 7; k++) {
    const t = k / 6, x = 10 + k * 1.22;
    lpt.add(bladeRow(70 + k * 6, x, 5.9 + 1.0 * t, 7.8 + 2.6 * t, .75, -.55, hot, .12));
  }
  eng.add(lpt); lp.push(lpt);
  reg(lpt, 'lpt', {
    name: 'Low-pressure turbine (7 stages)', cat: 'Hot section', explode: 0,
    desc: 'Seven stages that take the remaining energy out of the gas to drive the fan and booster through the long LP shaft. Because the big fan must turn slowly, the LP turbine needs many stages to extract enough power at that speed.',
    facts: ['Blades here are titanium aluminide — about half the density of nickel alloys.'],
  });

  // ---------- LP shaft
  const shaft = group(cylX(.8, 40, ti, 16)); shaft.position.x = -1.2; eng.add(shaft); lp.push(shaft);
  reg(shaft, 'lpshaft', {
    name: 'Low-pressure (LP) shaft', cat: 'Rotating', explode: 0,
    desc: 'A long, slim shaft running through the middle of the hollow high-pressure spool, connecting the LP turbine at the back to the fan at the front. The two spools spin independently at very different speeds — that is what "two-spool" means.',
    facts: ['N1 = LP spool speed, N2 = HP spool speed: the two numbers pilots watch on the engine display.'],
  });

  // ---------- exhaust: nozzle + plug
  const exh = group(latheX([[11.1, 18.5], [10.4, 22], [9.4, 25.5], [8.9, 25.5], [9.9, 22], [10.6, 18.5]], caseM, 56));
  exh.add(latheX([[6.8, 18.2], [6.6, 21], [5.4, 24.5], [3.2, 27.5], [.3, 29.6], [0, 29.6]], nickel, 40));
  eng.add(reg(exh, 'exhaust', {
    name: 'Exhaust nozzle & plug', cat: 'Exhaust', explode: 0,
    desc: 'The core\'s hot exhaust accelerates out of this nozzle, adding the last ~10% of thrust. The centre plug shapes the flow and hides the hot turbine from view.',
    facts: ['The core exhaust leaves at roughly 500 °C; the much bigger bypass stream is only slightly warmer than outside air.'],
  }));

  // ---------- nacelle: inlet, fan cowls (hinged), thrust reverser C-ducts
  const inlet = latheX([[15.4, -23.1], [15.3, -29], [15.6, -33.2], [16.6, -35], [18.2, -35.2], [19.4, -33.5], [19.6, -27], [19.5, -23.1]], cowlM, 72);
  const inletG = group(inlet, shellX(15.25, 15.45, -33, -23.2, cowlIn, 64));
  eng.add(reg(inletG, 'inlet', {
    name: 'Inlet cowl', cat: 'Nacelle', explode: 0,
    desc: 'The smooth round lip slows the incoming air and hands it to the fan evenly, even when the aircraft is pitched up or in a crosswind. Hot bleed air from the compressor is piped into the lip to stop ice forming on it.',
    facts: ['The inner lining is an acoustic panel — a honeycomb sandwich that absorbs fan noise.'],
  }));
  const cowlPivots = [];
  for (const [tag, sg] of [['r', 1], ['l', -1]]) {
    const prof = [[19.5, -23], [19.6, -15], [19.2, -6], [18.6, -6], [18.9, -15], [18.9, -23]];
    const door = latheX(prof, cowlM, 40, sg > 0 ? -Math.PI / 2 + .02 : Math.PI / 2 + .02, Math.PI - .04);
    door.position.y = -19.55;
    const piv = new THREE.Group(); piv.position.set(0, 19.55, 0); piv.add(door); eng.add(piv); cowlPivots.push({ piv, sg });
    reg(door, `cowl-${tag}`, {
      name: `Fan cowl door (${sg > 0 ? 'right' : 'left'})`, cat: 'Nacelle', explode: 0,
      desc: 'Large hinged doors that make up the middle of the nacelle. Mechanics latch them open with hold-open rods to reach the fan case accessories, the FADEC and the gearbox.',
      facts: ['Unlatched fan cowls have come off in flight — modern latches have visual indicators so it is obvious when one is not closed.'],
    });
  }
  for (const [tag, sg] of [['r', 1], ['l', -1]]) {
    const prof = [[15.3, -6], [19.25, -6], [18.6, 2], [16.4, 8.5], [14.3, 8.5], [15.0, 2]];
    const half = latheX(prof, cowlM, 40, sg > 0 ? -Math.PI / 2 + .03 : Math.PI / 2 + .03, Math.PI - .06);
    for (let k = 0; k < 4; k++) half.add(latheX([[15.6, -4.5 + k * 2], [17.9, -4.5 + k * 2], [17.9, -3.9 + k * 2], [15.6, -3.9 + k * 2]], darkM, 24, sg > 0 ? -Math.PI / 2 + .1 : Math.PI / 2 + .1, Math.PI - .2));
    eng.add(reg(half, `rev-${tag}`, {
      name: `Thrust reverser half (${sg > 0 ? 'right' : 'left'})`, cat: 'Nacelle', explode: 0,
      desc: 'Each "C-duct" half forms the outer wall of the bypass duct. After landing, its rear sleeve slides back and blocker doors divert bypass air forward through cascade vanes (the dark slats) to help brake the aircraft.',
      facts: ['Only the bypass air is reversed — the core keeps blowing backwards.'],
    }));
  }

  // ---------- pylon + wing stub (stay fixed above), transport cradle below
  const pyl = new THREE.Shape();
  [[-12.2, ON_WING + 16.6], [-4, ON_WING + 30], [34, ON_WING + 30], [26, ON_WING + 12.5], [15, ON_WING + 11.4], [4, ON_WING + 18.6], [-9.5, ON_WING + 17.6]].forEach(([x, y], i) => (i ? pyl.lineTo(x, y) : pyl.moveTo(x, y)));
  const pylG = new THREE.ExtrudeGeometry(pyl, { depth: 2.8, bevelEnabled: true, bevelSize: .4, bevelThickness: .4 }); pylG.translate(0, 0, -1.4);
  const pylon = new THREE.Mesh(pylG, mat(0xd7dade, .45, .3)); pylon.castShadow = true;
  const wing = at(box(52, 2.6, 26, mat(0xdfe2e6, .4, .3)), 12, ON_WING + 31.3, -2);
  const pylonG = group(pylon, wing); stage.add(pylonG);
  reg(pylonG, 'pylon', {
    name: 'Pylon & wing (aircraft side)', cat: 'Aircraft',
    desc: 'The pylon (or strut) hangs the engine below and ahead of the wing. It carries thrust, weight and gust loads into the wing box, and routes fuel, bleed air, hydraulics and wiring to the engine.',
    facts: ['Only a few bolts in the forward and aft mounts hold the whole engine on — they are designed with redundant "fail-safe" load paths.'],
  });
  const cradleM = mat(0xf2b134, .55, .25);
  stage.add(at(box(40, 1, 3, cradleM), 2, .5, 9), at(box(40, 1, 3, cradleM), 2, .5, -9), at(box(3, 1, 21, cradleM), -9, .5, 0), at(box(3, 1, 21, cradleM), 16, .5, 0));
  stage.add(at(box(2, ON_CRADLE - 16.2 - .2, 10, cradleM), -8.8, (ON_CRADLE - 16.2) / 2, 0), at(box(2, ON_CRADLE - 11.2, 8, cradleM), 16, (ON_CRADLE - 11.2) / 2, 0));
  for (const [x, z] of [[-16, 9], [-16, -9], [20, 9], [20, -9]]) stage.add(at(cyl(1, .8, mat(0x151618, .7, .1), 16).rotateX(Math.PI / 2), x, 1, z));

  // ---------- airflow particles (bypass = blue, core = blue→orange)
  const NP = 900, pos = new Float32Array(NP * 3), col = new Float32Array(NP * 3), P = [];
  for (let k = 0; k < NP; k++) P.push({ core: Math.random() < .16, a: Math.random() * TAU, u: Math.random(), x: -36 + Math.random() * 70 });
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const flow = new THREE.Points(pg, new THREE.PointsMaterial({ size: .55, vertexColors: true, transparent: true, opacity: .9, depthWrite: false }));
  flow.frustumCulled = false; flow.visible = false; eng.add(flow);
  const lerp = (a, b, t) => a + (b - a) * t;
  const coreR = x => x < -18.5 ? [3, 14.5] : x < -10.5 ? [4.6, 7.8] : x < -7 ? [4.4, 7.6] : x < 1.6 ? [lerp(4.4, 5.4, (x + 7) / 8.6), lerp(7.6, 6.7, (x + 7) / 8.6)] : x < 6.5 ? [5.4, 6.9] : x < 18.4 ? [lerp(5.4, 6.8, (x - 6.5) / 12), lerp(7.2, 10.2, (x - 6.5) / 12)] : [lerp(6.6, .5, (x - 18.4) / 14), lerp(10.4, 9.2, (x - 18.4) / 10)];
  const bypR = x => x < -18.5 ? [3, 15] : x < 8.5 ? [lerp(8.8, 11.2, Math.max(0, (x + 7) / 15)), lerp(15.1, 14.4, Math.max(0, (x + 6) / 14))] : [lerp(11.2, 11.4, (x - 8.5) / 20), lerp(14.2, 12.8, (x - 8.5) / 25)];
  const cA = new THREE.Color(0x7cc4ff), cB = new THREE.Color(0xff8a2a), tmp = new THREE.Color();

  // ---------- poses
  const openCowls = t => cowlPivots.forEach(({ piv, sg }) => (piv.rotation.x = -sg * 1.15 * t));
  const lower = t => { eng.position.y = ON_WING + (ON_CRADLE - ON_WING) * t; };

  const S = (title, tool, desc, items) => ({ type: 'parts', title, tool, desc, items });
  const FLAT = [0, 0, Math.PI / 2], U = [0, 0, 0];
  const steps = [
    { type: 'pose', title: 'Open the fan cowl doors', tool: 'Latch tool · hold-open rods', desc: 'Release the latches along the bottom and swing both fan cowls up on their top hinges, propping them with hold-open rods.', fn: openCowls, dur: 2.2 },
    S('Remove the fan cowl doors', 'Overhead hoist', 'Unpin the hinges and hoist both cowl doors away.', [{ id: 'cowl-r', tray: [-95, 58], quat: [-Math.PI / 2, 0, 0], lift: 3 }, { id: 'cowl-l', tray: [-95, -58], quat: [Math.PI / 2, 0, 0], lift: 3 }]),
    S('Remove the thrust reverser halves', 'Hoist · hinge pins', 'Open the C-ducts, disconnect the actuators and lift both thrust-reverser halves off the pylon hinges.', [{ id: 'rev-r', tray: [-70, 58], quat: [-Math.PI / 2, 0, 0], lift: 3 }, { id: 'rev-l', tray: [-70, -58], quat: [Math.PI / 2, 0, 0], lift: 3 }]),
    { type: 'pose', title: 'Lower the engine onto its cradle', tool: 'Bootstrap hoist', desc: 'With fuel, hydraulic, bleed and electrical lines disconnected, the forward and aft mount bolts are removed and the engine is winched down off the pylon onto a transport cradle.', fn: lower, dur: 3 },
    S('Remove the inlet cowl', 'Inlet sling', 'Unbolt the inlet from the front flange of the fan case and lift it away.', [{ id: 'inlet', tray: [-35, 58], quat: FLAT, lift: 4 }]),
    S('Remove the spinner', 'Socket set', 'Unbolt the spinner from the fan disk.', [{ id: 'spinner', tray: [-5, 52], quat: FLAT, lift: 3 }]),
    S('Remove the fan blades', 'Blade removal tool', 'Each blade slides forward out of its dovetail slot in the fan disk. (Here the whole set comes off at once.)', [{ id: 'fan', tray: [25, 58], quat: FLAT, lift: 4 }]),
    S('Remove the FADEC', 'Connector pliers', 'Unplug the harnesses and remove the engine computer from the fan case.', [{ id: 'fadec', tray: [-40, -66], quat: U, lift: 3 }]),
    S('Remove the accessory gearbox', 'Gearbox dolly', 'Disconnect the tower shaft and lower the gearbox with its pumps and generator off the fan case.', [{ id: 'agb', tray: [-40, -50], quat: U, lift: 3 }]),
    S('Remove the fan case', 'Fan case sling', 'Split the fan case from the fan frame and lift it away. This is the "fan module" removal.', [{ id: 'fancase', tray: [100, 56], quat: FLAT, lift: 4 }]),
    S('Remove the booster', 'Spline wrench', 'Unbolt the booster and fan disk from the front of the LP shaft and draw them forward.', [{ id: 'booster', tray: [62, 58], quat: FLAT, lift: 3 }]),
    S('Remove the exhaust nozzle & plug', 'Socket set', 'Unbolt the core nozzle and centre plug from the turbine rear frame.', [{ id: 'exhaust', tray: [15, -58], quat: FLAT, lift: 3 }]),
    S('Remove fuel manifold & nozzles', 'Torque wrench', 'Disconnect the fuel manifold and withdraw the 18 fuel nozzles from the combustor case.', [{ id: 'fuelnozzles', tray: [-12, -58], quat: FLAT, lift: 3 }]),
    S('Remove the core casings', 'Flange spreaders · hoist', 'Split the casings at their flanges and lift the outer shell off the core — the whole gas path is now open.', [{ id: 'corecase', tray: [85, 15], quat: U, lift: 4 }]),
    S('Remove the LP turbine module', 'Module fixture', 'Withdraw the 7-stage LP turbine rearwards off the LP shaft.', [{ id: 'lpt', tray: [45, -58], quat: FLAT, lift: 3 }]),
    S('Remove the HP turbine', 'Module fixture', 'Remove the two-stage HP turbine rotor — the blades are inspected with a borescope and microscope.', [{ id: 'hpt', tray: [70, -58], quat: FLAT, lift: 3 }]),
    S('Remove the combustor', 'Module fixture', 'Slide out the annular combustor liner.', [{ id: 'combustor', tray: [92, -58], quat: FLAT, lift: 3 }]),
    S('Remove the HP compressor', 'Module fixture', 'Withdraw the 10-stage HP compressor rotor.', [{ id: 'hpc', tray: [114, -58], quat: FLAT, lift: 3 }]),
    S('Remove the LP shaft', 'Shaft puller', 'Finally draw the long LP shaft out through the front. Teardown complete — only the fan frame remains on the cradle.', [{ id: 'lpshaft', tray: [85, -18], quat: U, lift: 3 }]),
  ];

  // ---------- running
  const st = { on: false, n1: 0, n2: 0, a1: 0, a2: 0, t: 0, lit: false };
  const model = {
    key: 'jet', title: 'Turbofan', tab: 'Airliner turbofan', stage, parts, steps, explodeScale: 3,
    matSize: { w: 250, h: 160, x: 5, z: 0 },
    camera: { pos: [-74, 50, 78], target: [2, 26, 0] }, wide: { pos: [5, 220, 150], target: [5, 0, 0] },
    intro: {
      cat: 'Airplane · high-bypass turbofan',
      h: 'What\'s inside a jet engine?',
      p: 'A two-spool, high-bypass turbofan like those on an A320neo or 737 MAX. It is really two machines: a gas turbine "core" (compress → burn → expand) whose only job is to spin a huge fan, and the fan itself, which makes most of the thrust.',
    },
    specs: [
      ['Type', 'Two-spool high-bypass turbofan'], ['Fan', '1 stage, 18 composite blades, ≈ 1.98 m'], ['Bypass ratio', '≈ 11 : 1'],
      ['Compressor', '3-stage booster + 10-stage HPC'], ['Pressure ratio', '≈ 40 : 1 overall'], ['Turbines', '2-stage HPT + 7-stage LPT'],
      ['Take-off thrust', 'up to ≈ 143 kN (32,000 lbf)'], ['Control', 'Dual-channel FADEC'],
    ],
    tick(dt, td, r) {
      st.t += dt;
      const want = r.on && !td.busy;
      // start sequence: starter spins N2 → light-off at ~25% N2 → spool up
      const n2T = want ? (st.lit ? .62 + .38 * r.throttle : .3) : 0;
      st.n2 += (n2T - st.n2) * Math.min(1, dt * (want ? .9 : .5));
      if (want && st.n2 > .24) st.lit = true;
      if (!want) st.lit = false;
      const n1T = st.lit ? .2 + .8 * r.throttle : st.n2 * .25;
      st.n1 += (n1T - st.n1) * Math.min(1, dt * (st.n1 < n1T ? .75 : .6));
      st.on = want;
      st.a1 += st.n1 * 7 * dt; st.a2 += st.n2 * 12 * dt;
      for (const o of lp) if (!partOf(o).userData.removed) o.rotation.x = st.a1;
      for (const o of hp) if (!partOf(o).userData.removed) o.rotation.x = st.a2;
      flame.emissiveIntensity = st.lit ? 1.2 + 2.5 * st.n1 + .4 * Math.sin(st.t * 30) : 0;
      flame.opacity = st.lit ? .9 : .35;
      // particles
      const show = st.n1 > .03 && !td.busy;
      flow.visible = show;
      if (show) {
        for (let k = 0; k < NP; k++) {
          const p = P[k];
          p.x += dt * (p.core ? 16 : 24) * st.n1 * 1.6;
          if (p.x > 34) { p.x = -36 - Math.random() * 4; p.u = Math.random(); p.a = Math.random() * TAU; }
          const [r0, r1] = p.core ? coreR(p.x) : bypR(p.x), rr = lerp(r0, r1, p.u);
          pos[k * 3] = p.x; pos[k * 3 + 1] = rr * Math.cos(p.a); pos[k * 3 + 2] = rr * Math.sin(p.a);
          if (p.core) { const h = Math.max(0, Math.min(1, (p.x - 1.8) / 3)) * (st.lit ? 1 : 0) * Math.max(0, 1 - Math.max(0, p.x - 22) / 12); tmp.copy(cA).lerp(cB, h); }
          else tmp.copy(cA).multiplyScalar(.85);
          col[k * 3] = tmp.r; col[k * 3 + 1] = tmp.g; col[k * 3 + 2] = tmp.b;
        }
        pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
      }
    },
    live() {
      const thrust = st.lit ? 143 * Math.pow(Math.max(0, (st.n1 - .18) / .82), 2) + 8 * st.n1 : 0;
      const egt = st.lit ? 420 + 560 * Math.pow(st.n2 - .55, 1) * 2.1 : 20 + st.n2 * 30;
      return {
        on: st.on, rpm: st.n1,
        gauges: [
          ['N1 (fan spool)', (st.n1 * 100).toFixed(1), '%'],
          ['N2 (core spool)', (st.n2 * 100).toFixed(1), '%'],
          ['Thrust', Math.round(thrust), 'kN'],
          ['EGT (approx.)', Math.round(Math.max(20, egt)), '°C'],
          ['Fuel', st.lit ? Math.round(300 + 4200 * st.n1 ** 2.4) : 0, 'kg/h'],
          ['Status', !st.on && st.n2 < .02 ? 'Shut down' : !st.lit ? 'Starter · motoring' : st.n1 < .25 ? 'Ground idle' : st.n1 > .9 ? 'Take-off thrust' : 'Running', ''],
        ],
        audio: { kind: 'jet', n1: st.n1, n2: st.n2, lit: st.lit },
        cycle: {
          strokes: ['Suck', 'Squeeze', 'Bang', 'Blow'],
          active: st.lit ? Math.floor(st.t / 1.4) % 4 : -1,
          desc: ['Intake: the fan draws air in; ~92% goes round the core (bypass), ~8% into it.', 'Compression: booster + 10-stage HPC raise the pressure ~40×.', 'Combustion: fuel burns continuously in the annular combustor.', 'Expansion: the gas spins the HP and LP turbines, then leaves through the nozzle.'][st.lit ? Math.floor(st.t / 1.4) % 4 : 0],
          jet: true,
        },
      };
    },
    runTip: 'Press Start: the starter spins N2 first, fuel lights at ~25% N2, then the fan follows. Blue dots = bypass air, orange = hot core gas.',
  };
  function partOf(o) { while (o && !o.userData.partId) o = o.parent; return o; }
  return model;
}
