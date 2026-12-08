// Single-aisle airliner (A320neo class). Built in metres inside `ac` (root scaled by K). Nose = +x, +z = right wing.
// Root origin = main-gear ground contact, so the aircraft rotates about its main wheels on take-off.
import * as THREE from 'three';
import { mat, box, cyl, at, group, tube, labelTex, taperBox, latheX, wing, wheelZ, cylX, bladeRow, mergeGeos } from './util.js';
import { planeSim } from './physics.js';
import { buildRunway } from './sim.js';

const K = 2.5;

export function buildAirliner() {
  const stage = new THREE.Group(), root = new THREE.Group(); root.scale.setScalar(K); stage.add(root);
  const ac = new THREE.Group(); ac.position.x = .6; root.add(ac);           // main gear at x = −0.6 → root origin
  const parts = {};
  const reg = (obj, id, info) => { obj.userData.partId = id; parts[id] = { id, obj, ...info }; return obj; };
  const T = (x, z) => [x * K, z * K];
  const DS = { side: THREE.DoubleSide };

  const skin = mat(0xf1f3f6, .4, .25, DS), belly = mat(0xc9ced6, .45, .3, DS), blue = mat(0x1d4f91, .4, .3, DS), dark = mat(0x23262b, .5, .3);
  const win = mat(0x1a2230, .2, .5), metal = mat(0x9aa0a6, .35, .85), rubber = mat(0x18191b, .85, 0), rimM = mat(0xb7bcc2, .35, .8), wingM = mat(0xd9dde2, .45, .3, DS), flapM = mat(0xc4c9cf, .5, .3, DS);
  const CY = 3.6, R = 1.975;

  // ---------------- fuselage sections (lathe along x)
  const barrel = (x0, x1, m = skin) => latheX([[R, x0], [R, x1]], m, 48);
  const windows = (x0, x1) => { const g = new THREE.BoxGeometry(.25, .34, .05), list = []; for (let x = x0; x <= x1; x += .53) for (const s of [-1, 1]) list.push({ g, m: new THREE.Matrix4().makeTranslation(x, CY + .45, s * (R - .005)) }); return new THREE.Mesh(mergeGeos(list), win); };
  const stripe = (x0, x1) => latheX([[R + .006, x0], [R + .006, x1]], blue, 48, Math.PI * .5 - .32, .1);
  const section = (x0, x1, extra = []) => { const g = group(barrel(x0, x1), windows(x0 + .3, x1 - .3), ...extra); g.position.y = CY; g.children.forEach(c => { if (c.geometry?.type !== 'LatheGeometry') c.position.y -= CY; }); return g; };

  const center = group(barrel(-3, 3.5)); center.position.y = CY;
  center.add(at(windows(-2.6, 3.2), 0, -CY, 0));
  center.add(at(box(6.3, .9, 4.0, belly), .25, -1.7, 0));                                         // wing box fairing
  center.add(at(box(6.5, .08, 3.6, dark), .25, -.4, 0));                                          // cabin floor
  ac.add(reg(center, 'fus-center', {
    name: 'Centre fuselage & wing box', cat: 'Structure',
    desc: 'The strongest part of the aircraft: the centre wing box passes straight through the fuselage here, joining both wings, and the main landing gear loads go into it. The centre fuel tank sits inside the wing box.',
    facts: ['The fuselage is a pressure vessel: at cruise, cabin air at ~0.75 bar pushes outwards on every square metre with ~5 tonnes of force.'],
    phys: [[`σ<sub>hoop</sub> = Δp r / t`, 'Hoop stress in a pressurised cylinder: with Δp ≈ 0.58 bar, r = 1.98 m and t ≈ 1.6 mm skin, σ ≈ 72 MPa.'], ['M = L · b / 4', 'Wing bending moment at the root — carried by the wing box spars.']],
  }));

  const fwd = section(3.5, 13.5); ac.add(reg(fwd, 'fus-fwd', {
    name: 'Forward fuselage', cat: 'Structure', explode: 0,
    desc: 'Aluminium-alloy barrel sections made of skin, stringers (lengthwise) and frames (hoops). It holds the forward cabin, the forward cargo hold and the front passenger doors.',
    facts: [],
    phys: [[`σ<sub>hoop</sub> = Δp r / t`, 'Pressure loads the skin twice as hard around the hoop as along the length (σ_axial = Δp r / 2t).']],
  }));
  const aft = section(-12, -3); ac.add(reg(aft, 'fus-aft', {
    name: 'Aft fuselage', cat: 'Structure', explode: 0,
    desc: 'The rear cabin barrel, aft cargo hold and rear doors. It ends at the rear pressure bulkhead, a dome that seals the pressurised cabin.',
    facts: [],
    phys: [['F = Δp · A', 'Rear pressure bulkhead: 58 kPa × 12 m² ≈ 700 kN pushing aft at cruise.']],
  }));
  // cockpit section (nose taper) + radome
  const ckp = latheX([[R, 13.5], [R, 14.6], [1.9, 15.6], [1.65, 16.6], [1.25, 17.4], [1.2, 17.45]], skin, 48);
  const cockpit = group(ckp); cockpit.position.y = CY;
  for (const s of [-1, 1]) cockpit.add(at(box(.9, .35, .05, win), 16.0, .75, s * 1.45).rotateY(s * .5), at(box(.6, .3, .05, win), 16.7, .6, s * .95).rotateY(s * .9));
  cockpit.add(at(box(1.0, .12, .3, dark), 15.6, -.6, 0));
  ac.add(reg(cockpit, 'cockpit', {
    name: 'Cockpit section (flight deck)', cat: 'Structure', explode: 0,
    desc: 'The nose section holds the flight deck, avionics bay and nose-gear bay. Sidesticks replace control columns: the A320 was the first airliner with digital fly-by-wire controls.',
    facts: ['Fly-by-wire: pilot inputs go to computers, which move the control surfaces within a protected flight envelope.'],
    phys: [['p<sub>0</sub> = p + ½ ρ v²', 'Pitot probes on the nose measure total pressure; subtracting static pressure gives airspeed: v = √(2(p₀ − p)/ρ).']],
  }));
  const radome = latheX([[1.2, 17.4], [1.0, 17.9], [.6, 18.5], [0, 18.85]], dark, 40); radome.position.y = CY;
  ac.add(reg(radome, 'radome', {
    name: 'Radome (weather radar)', cat: 'Avionics', explode: 0,
    desc: 'A radio-transparent composite cone covering the weather radar antenna, which scans ahead for storms and windshear.',
    facts: [],
    phys: [['d = c t / 2', 'Radar range: half the echo\'s round-trip time × speed of light.']],
  }));
  // tail cone (upswept)
  const tc = latheX([[R, -12], [1.9, -14], [1.5, -16], [.9, -17.8], [.35, -18.8]], skin, 40);
  const pp = tc.geometry.attributes.position;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), t = Math.max(0, (-12 - x) / 6.8); pp.setY(i, y + t * 1.05 * (1 - y / R) / 2 + t * .5); }
  tc.geometry.computeVertexNormals();
  const tailcone = group(tc); tailcone.position.y = CY;
  const apu = group(at(cylX(.35, 1.4, metal, 20), -16.6, .45, 0), at(cylX(.2, .6, dark, 16), -17.6, .5, 0));
  tailcone.add(apu);
  reg(apu, 'apu', {
    name: 'APU (auxiliary power unit)', cat: 'Systems',
    desc: 'A small gas-turbine engine in the tail cone. On the ground it supplies electricity and compressed air for air-conditioning and to start the main engines, so the aircraft does not need ground power.',
    facts: ['The little exhaust at the very tip of the tail is the APU\'s.'],
    phys: [['P = ṁ c<sub>p</sub> ΔT', 'It runs on the same Brayton cycle as the main engines, just tiny (~ 100 kW-class electrical output).']],
  });
  ac.add(reg(tailcone, 'tailcone', {
    name: 'Tail cone', cat: 'Structure', explode: 0,
    desc: 'The tapering, upswept rear of the fuselage. The upsweep gives the aircraft room to rotate on take-off without scraping its tail. It houses the APU.',
    facts: [],
    phys: [['θ<sub>max</sub> = atan(h / d)', 'Tail-strike angle: tail clearance h over its distance d behind the main wheels.']],
  }));

  // ---------------- wings (+ flaps, slats, ailerons/spoilers, sharklets)
  const W = { root: { le: 4.2, y: 2.35, z: 1.9, c: 6.3 }, kink: { le: 2.2, y: 2.75, z: 6.4, c: 4.0 }, tip: { le: -3.2, y: 3.85, z: 16.9, c: 1.5 } };
  const lerpW = (z, k) => { const a = z < W.kink.z ? W.root : W.kink, b = z < W.kink.z ? W.kink : W.tip, t = (z - a.z) / (b.z - a.z); return a[k] + (b[k] - a[k]) * t; };
  const at3 = z => ({ le: lerpW(z, 'le'), y: lerpW(z, 'y'), c: lerpW(z, 'c') });
  const flapsRef = [];
  for (const [tag, sg] of [['l', -1], ['r', 1]]) {
    const side = sg < 0 ? 'left' : 'right';
    const wg = new THREE.Group();
    wg.add(wing([W.root, W.kink, W.tip].map(w => ({ le: [w.le, w.y, sg * w.z], chord: w.c, t: w.c > 5 ? .14 : .11, c: .025 })), wingM));
    wg.add(wing([{ le: [W.tip.le - .05, W.tip.y, sg * W.tip.z], chord: 1.5, t: .1, axis: 'y' }, { le: [W.tip.le - 1.3, W.tip.y + 2.3, sg * (W.tip.z + .9)], chord: .6, t: .1, axis: 'y' }], blue));
    wg.add(at(box(.5, .05, .4, mat(0x2a8f3a, .4, .2, { emissive: 0x18ff40, emissiveIntensity: .5 })), W.tip.le - .5, W.tip.y + .1, sg * (W.tip.z - .3)));
    const tank = group(); reg(tank, `tank-${tag}`, {
      name: `Wing fuel tanks (${side})`, cat: 'Fuel',
      desc: 'The wing box between the front and rear spars is sealed and used as the fuel tank — most of the 26,730 litres the aircraft carries is in the wings. Fuel weight in the wings also relieves wing-root bending in flight.',
      facts: [], phys: [['m = ρ V', 'Jet-A: 0.8 kg/L → a full A320neo carries about 21 t of fuel.'], ['ΔW = m g', 'Weight shrinks as fuel burns, so the aircraft can climb higher later in the flight.']],
    });
    wg.add(tank);
    ac.add(reg(wg, `wing-${tag}`, {
      name: `Wing (${side}) with sharklet`, cat: 'Wings', explode: 0,
      desc: 'Swept-back (~25°) wing that makes the lift. Its box of spars and ribs carries the whole aircraft\'s weight, doubles as the fuel tank and holds the engine, landing gear and control surfaces. The upturned tip ("sharklet") reduces induced drag from the wing-tip vortex.',
      facts: ['Sharklets cut fuel burn by roughly 3–4% on long sectors.', 'Sweep delays the shock waves that form as the airflow approaches the speed of sound at cruise (Mach 0.78).'],
      phys: [[`L = ½ ρ v² S C<sub>L</sub>`, 'Lift with wing area S = 122.6 m².'], [`C<sub>D,i</sub> = C<sub>L</sub>² / (π e AR)`, 'Induced drag falls with aspect ratio AR = b²/S ≈ 10.5 and with span efficiency e (raised by the sharklets).'], ['M<sub>⊥</sub> = M cos Λ', 'Sweep Λ: the wing only "feels" the Mach-number component normal to its leading edge.']],
    }));
    // flaps (trailing edge, inboard 2.2–12 m)
    const fl = new THREE.Group();
    for (const [z0, z1] of [[2.2, 6.3], [6.6, 12.4]]) {
      const a = at3(z0), b = at3(z1);
      fl.add(wing([{ le: [a.le - a.c + .55, a.y - .05, sg * z0], chord: 1.15, t: .1, c: .04 }, { le: [b.le - b.c + .45, b.y - .05, sg * z1], chord: .85, t: .1, c: .04 }], flapM));
    }
    ac.add(reg(fl, `flaps-${tag}`, {
      name: `Trailing-edge flaps (${side})`, cat: 'High-lift', explode: 0,
      desc: 'Fowler flaps slide back and down on tracks, increasing both wing area and camber. That raises the maximum lift coefficient so the aircraft can fly slowly enough to take off and land on normal runways.',
      facts: ['In the take-off simulation, try flap setting 3: lift-off speed drops by ~20 kt.'],
      phys: [[`V<sub>S</sub> = √(2W / ρ S C<sub>L,max</sub>)`, 'Stall speed falls as C_L,max rises: from ≈ 1.5 clean to ≈ 2.5+ with flaps & slats.']],
    }));
    flapsRef.push(fl);
    const sl = new THREE.Group();
    { const a = at3(6.8), b = at3(16.2); sl.add(wing([{ le: [a.le + .35, a.y + .02, sg * 6.8], chord: .7, t: .1, c: .1 }, { le: [b.le + .25, b.y + .02, sg * 16.2], chord: .45, t: .1, c: .1 }], flapM)); }
    ac.add(reg(sl, `slats-${tag}`, {
      name: `Leading-edge slats (${side})`, cat: 'High-lift', explode: 0,
      desc: 'Slats move forward and down from the leading edge, opening a slot that lets high-energy air from below flow over the top of the wing. This keeps the flow attached at high angles of attack and delays the stall.',
      facts: [],
      phys: [[`C<sub>L,max</sub>↑`, 'Slats raise the stalling angle of attack by several degrees.']],
    }));
    const ctl = new THREE.Group();
    { const a = at3(12.7), b = at3(16.4); ctl.add(wing([{ le: [a.le - a.c + .55, a.y, sg * 12.7], chord: .8, t: .09 }, { le: [b.le - b.c + .4, b.y, sg * 16.4], chord: .55, t: .09 }], mat(0x8fa9c6, .5, .3, DS))); }
    for (let k = 0; k < 5; k++) { const z = 3 + k * 1.9, a = at3(z); ctl.add(at(box(.7, .04, 1.6, flapM), a.le - a.c * .72, a.y + a.c * .07, sg * z)); }
    ac.add(reg(ctl, `controls-${tag}`, {
      name: `Aileron & spoilers (${side})`, cat: 'Flight controls', explode: 0,
      desc: 'The outboard aileron and five spoiler panels roll the aircraft: raising one wing\'s spoilers and aileron dumps lift on that side. All spoilers pop up together after touchdown as lift dumpers, putting weight on the wheels for braking.',
      facts: [],
      phys: [['L = ΔL · y', 'Rolling moment = lift change × its distance y from the centreline — which is why ailerons sit far out.']],
    }));

    // engine + pylon
    const zc = sg * 5.75;
    const eng = new THREE.Group();
    eng.add(latheX([[1.12, 7.1], [1.2, 6.8], [1.22, 5.6], [1.12, 4.0], [.95, 2.5], [.92, 2.3], [.85, 2.3], [1.0, 4], [1.08, 6.6], [1.02, 7.05], [1.12, 7.1]], skin, 40));
    eng.add(latheX([[.7, 2.4], [.62, 1.6], [.55, 1.6]], metal, 32), latheX([[.5, 1.9], [.3, 1.2], [0, .9]], dark, 24));
    const fan = new THREE.Group(); fan.add(bladeRow(18, 6.25, .32, 1.0, .5, -1.1, mat(0x24272c, .35, .35, DS), .08), latheX([[0, 6.9], [.3, 6.6], [.34, 6.2], [0, 6.2]], mat(0xdadde1, .3, .6, DS), 24));
    eng.add(fan);
    eng.position.set(0, 1.65, zc);
    ac.add(reg(eng, `eng-${tag}`, {
      name: `Engine (${side}) — turbofan in its nacelle`, cat: 'Propulsion', explode: 0,
      desc: 'A high-bypass turbofan (LEAP-1A class) of up to ~32,000 lbf thrust. The nacelle around it holds the inlet, fan cowls and thrust reverser.',
      facts: ['On take-off both engines together push with roughly 240 kN — about a third of the aircraft\'s weight.'],
      link: { href: '../engines/#jet', label: 'Take this engine apart in the Engine Lab →' },
      phys: [[`F = ṁ (v<sub>e</sub> − v<sub>0</sub>)`, 'Thrust = mass flow × how much the engine speeds the air up.'], [`η<sub>p</sub> = 2 / (1 + v<sub>e</sub>/v<sub>0</sub>)`, 'Propulsive efficiency: accelerating lots of air a little (high bypass) beats a little air a lot.']],
    }));
    const pyl = group(taperBox(1.0, 5.6, .42, .55, .4, .4, wingM, 2.82, 2.88)); pyl.position.z = zc;
    ac.add(reg(pyl, `pylon-${tag}`, {
      name: `Pylon (${side})`, cat: 'Propulsion', explode: 0,
      desc: 'Hangs the engine below and ahead of the wing, carrying thrust and weight through fuse pins designed to break cleanly in an extreme event so the engine falls away rather than tearing the wing.',
      facts: [],
      phys: [['M = F<sub>T</sub> · h', 'Thrust acting below the wing creates a nose-up pitching moment the tail has to balance.']],
    }));
  }

  // ---------------- tails
  const ht = new THREE.Group();
  for (const sg of [-1, 1]) ht.add(wing([{ le: [-13.4, CY + .9, sg * 1.0], chord: 3.7, t: .1, c: 0 }, { le: [-16.9, CY + 1.4, sg * 6.2], chord: 1.4, t: .1, c: 0 }], wingM));
  ac.add(reg(ht, 'htail', {
    name: 'Horizontal stabiliser & elevators', cat: 'Tail', explode: 0,
    desc: 'The tailplane balances the aircraft in pitch, usually pushing down slightly to counter the nose-down moment of the wing. The whole stabiliser trims (moves) for different loading; the hinged elevators at its back control pitch — they are what the pilot uses to rotate on take-off.',
    facts: ['On the A320 the trimmable stabiliser is also a fuel-free, all-moving surface driven by a jackscrew.'],
    phys: [['ΣM = 0', 'Trim: the moments of wing lift, tail force and weight about the centre of gravity must balance.'], [`M = L<sub>t</sub> · l<sub>t</sub>`, 'A small tail force acting on a long lever arm l_t gives a large pitching moment.']],
  }));
  const vt = group(wing([{ le: [-12.3, CY + 1.6, 0], chord: 5.6, t: .11, c: 0, axis: 'y' }, { le: [-17.0, 11.76, 0], chord: 2.2, t: .11, c: 0, axis: 'y' }], blue));
  vt.add(at(box(2.6, .9, .08, new THREE.MeshStandardMaterial({ map: labelTex(['LAB'], { w: 256, h: 96, bg: '#1d4f91', fg: '#ffffff', font: 'bold 64px sans-serif' }) })), -15.2, 8.3, .12));
  ac.add(reg(vt, 'vtail', {
    name: 'Vertical fin & rudder', cat: 'Tail', explode: 0,
    desc: 'Gives directional (yaw) stability, like the feathers on an arrow. The rudder on its trailing edge yaws the nose — essential if an engine fails on take-off and the thrust becomes lopsided.',
    facts: ['The fin is a carbon-fibre composite structure.'],
    phys: [[`N = T · y<sub>e</sub>`, 'Yawing moment from one engine failing at distance y_e from the centreline; the rudder must cancel it (this sets the minimum control speed).']],
  }));

  // ---------------- landing gear (pivot groups so they can retract)
  const gearWheel = (r, w) => wheelZ(r, w, rubber, rimM, 6);
  const nlg = new THREE.Group(); nlg.position.set(11.6, 1.75, 0);
  nlg.add(at(cyl(.1, 1.0, metal, 12), 0, -.6, 0), at(cyl(.07, .5, metal, 10), .1, -1.15, 0));
  for (const s of [-1, 1]) nlg.add(at(gearWheel(.37, .25), 0, -1.38, s * .22));
  ac.add(reg(nlg, 'nlg', {
    name: 'Nose landing gear', cat: 'Landing gear', explode: 0,
    desc: 'Two small wheels on a steerable oleo-pneumatic strut. It steers the aircraft on the ground and retracts forwards into the nose.',
    facts: [],
    phys: [['F = p A', 'Oleo strut: compressed nitrogen (pressure p) on the piston area A carries the load and cushions landing.']],
  }));
  const mlgs = [];
  for (const [tag, sg] of [['l', -1], ['r', 1]]) {
    const g = new THREE.Group(); g.position.set(-.6, 2.4, sg * 3.8);
    g.add(at(cyl(.15, 1.6, metal, 12), 0, -.9, 0), at(tube([[0, -.4, 0], [0, 0, -sg * 1.2]], .06, metal, 4), 0, 0, 0));
    for (const dz of [-.26, .26]) g.add(at(gearWheel(.58, .38), 0, -1.82, dz));
    ac.add(reg(g, `mlg-${tag}`, {
      name: `Main landing gear (${sg < 0 ? 'left' : 'right'})`, cat: 'Landing gear', explode: 0,
      desc: 'Carries ~90% of the aircraft\'s weight on two wheels with carbon brakes. It retracts sideways into the belly. Tyres are inflated with nitrogen to about 14 bar.',
      facts: ['Each main-gear tyre can be rated for well over 200 mph.'],
      phys: [['E = ½ m v²', 'A rejected take-off at 140 kt (72 m/s) and 79 t means ≈ 200 MJ for the brakes to absorb.'], ['P = F / A', 'Tyre pressure × contact area = load: ~14 bar spreads ~18 t per tyre.']],
    }));
    mlgs.push({ g, sg });
  }

  // ---------------- cabin & cargo
  const seatG = new THREE.BoxGeometry(.48, .55, .48), back = new THREE.BoxGeometry(.1, .7, .48), list = [], list2 = [];
  for (let r = 0; r < 30; r++) for (const z of [-1.4, -.92, -.44, .44, .92, 1.4]) {
    const x = 12.2 - r * .8;
    if (x < -11.5) continue;
    list.push({ g: seatG, m: new THREE.Matrix4().makeTranslation(x, CY - .1, z) }); list2.push({ g: back, m: new THREE.Matrix4().makeTranslation(x - .22, CY + .2, z) });
  }
  const seats = group(new THREE.Mesh(mergeGeos(list), mat(0x2f4f7a, .8, .05)), new THREE.Mesh(mergeGeos(list2), mat(0x2f4f7a, .8, .05)));
  ac.add(reg(seats, 'seats', {
    name: 'Cabin seats (180)', cat: 'Cabin', explode: 0,
    desc: 'Thirty rows of six seats either side of a single aisle — the cabin is 3.7 m wide inside. Seats are certified to survive a 16 g forward crash load.',
    facts: [],
    phys: [['F = m a', '16 g × (77 kg passenger + seat) ≈ 15 kN per seat place in a crash test.']],
  }));
  const cg = new THREE.Group(), ld3 = new THREE.BoxGeometry(1.5, 1.2, 1.5), cl = [];
  for (const x of [11.5, 9.9, 8.3, 6.7, -4.8, -6.4, -8.0]) cl.push({ g: ld3, m: new THREE.Matrix4().makeTranslation(x, CY - 1.15, 0) });
  cg.add(new THREE.Mesh(mergeGeos(cl), mat(0xa9b0b8, .45, .6)));
  ac.add(reg(cg, 'cargo', {
    name: 'Cargo containers (7 × LD3)', cat: 'Cabin', explode: 0,
    desc: 'Below the cabin floor, the forward and aft holds take up to seven LD3-45W containers of baggage and freight, loaded through cargo doors on the right side.',
    facts: [],
    phys: [['x<sub>CG</sub> = Σ m<sub>i</sub> x<sub>i</sub> / Σ m<sub>i</sub>', 'Load planners place bags and cargo so the centre of gravity stays inside safe limits.']],
  }));

  // ---------------- jacks (decor)
  const jm = mat(0xf2b134, .55, .25), jacks = [];
  for (const [x, z] of [[11.6, 0], [-.6, -8], [-.6, 8]]) { const j = at(cyl(.15, 1, jm, 10), x, 0, z); j.visible = false; ac.add(j); jacks.push(j); }
  const jack = t => { root.position.y = .8 * K * t; jacks.forEach(j => { const top = j.position.z ? 2.5 + Math.abs(j.position.z - 0) * .07 : 1.8; const h = (top + .8 * t) * t; j.scale.y = Math.max(.001, h); j.position.y = -.8 * t + h / 2; j.visible = t > .001; }); };

  const S = (title, tool, desc, items) => ({ type: 'parts', title, tool, desc, items });
  const U = [0, 0, 0];
  const steps = [
    { type: 'pose', title: 'Jack the aircraft', tool: 'Tripod jacks', desc: 'In the hangar, raise the aircraft on jacks at the nose and under each wing so the landing gear is off the floor.', fn: jack, dur: 2.6 },
    S('Remove the engines', 'Engine bootstrap', 'Disconnect fuel, bleed air, hydraulics and wiring, then lower each engine off its pylon.', [{ id: 'eng-l', tray: T(-31, -27), lift: 2 }, { id: 'eng-r', tray: T(-31, 27), lift: 2 }]),
    S('Remove the pylons', 'Fuse-pin tools', 'Withdraw the fuse pins and lift the pylons off the wings.', [{ id: 'pylon-l', tray: T(-23, -27), lift: 2 }, { id: 'pylon-r', tray: T(-23, 27), lift: 2 }]),
    S('Remove ailerons & spoilers', 'Hinge pins', 'Disconnect the actuators and remove the roll-control surfaces.', [{ id: 'controls-l', tray: T(18, -29), lift: 2 }, { id: 'controls-r', tray: T(18, 29), lift: 2 }]),
    S('Remove the flaps', 'Flap track tools', 'Run the flaps out on their tracks and remove them.', [{ id: 'flaps-l', tray: T(8, -29), lift: 2 }, { id: 'flaps-r', tray: T(8, 29), lift: 2 }]),
    S('Remove the slats', 'Slat track tools', 'Extend and remove the leading-edge slats.', [{ id: 'slats-l', tray: T(13, -29), lift: 2 }, { id: 'slats-r', tray: T(13, 29), lift: 2 }]),
    S('Remove the wings', 'Wing cradles · cranes', 'Defuel, then unbolt each wing from the centre wing box at the root joint and crane it away.', [{ id: 'wing-l', tray: T(-9, -29), lift: 3, dur: 2.4 }, { id: 'wing-r', tray: T(-9, 29), lift: 3, dur: 2.4 }]),
    S('Remove the vertical fin', 'Crane', 'Unbolt the fin from the aft fuselage and lift it off.', [{ id: 'vtail', tray: T(-27, 12), quat: [Math.PI / 2, 0, 0], lift: 3 }]),
    S('Remove the horizontal stabiliser', 'Crane', 'Disconnect the trim jackscrew and lift the tailplane off.', [{ id: 'htail', tray: T(-27, -12), lift: 3 }]),
    S('Remove the radome', 'Hinge latches', 'Swing the radome open and unhinge it to expose the weather radar.', [{ id: 'radome', tray: T(23, -8), lift: 2 }]),
    S('Remove the tail cone', 'Crane', 'Unbolt the tail cone with the APU inside.', [{ id: 'tailcone', tray: T(-25, 0), lift: 2 }]),
    S('Unload the cargo', 'Cargo loader', 'Roll the seven LD3 containers out of the holds.', [{ id: 'cargo', tray: T(14, -21), lift: 2 }]),
    S('Remove the aft fuselage', 'Fuselage cradle', 'Split the fuselage at the rear of the wing box and roll the aft barrel away.', [{ id: 'fus-aft', tray: T(-36, 0), lift: 2, dur: 2.2 }]),
    S('Remove the forward fuselage', 'Fuselage cradle', 'Split the fuselage ahead of the wing box and roll the forward barrel away.', [{ id: 'fus-fwd', tray: T(36, 0), lift: 2, dur: 2.2 }]),
    S('Remove the cockpit section', 'Fuselage cradle', 'Separate the nose section with the flight deck.', [{ id: 'cockpit', tray: T(28, 6), lift: 2 }]),
    S('Remove the cabin seats', 'Seat track tools', 'Unlock the seats from their floor tracks and lift them out.', [{ id: 'seats', tray: T(14, 21), lift: 3 }]),
    S('Remove the landing gear', 'Gear dollies', 'With the aircraft on jacks, unpin the nose and main gear legs. Only the centre fuselage and wing box remain.', [{ id: 'nlg', tray: T(31, 13), lift: 2 }, { id: 'mlg-l', tray: T(31, -15), quat: U, lift: 2 }, { id: 'mlg-r', tray: T(36, -15), quat: U, lift: 2 }]),
  ];

  const env = { obj: null, get: () => env.obj || (env.obj = buildRunway(K)) };
  let fanA = 0;
  return {
    key: 'plane', title: 'Airliner', K, stage, root, parts, steps, explodeScale: 2,
    matSize: { w: 240, h: 200, x: 0, z: 0 },
    camera: { pos: [-70, 55, 95], target: [0, 8, 0] }, wide: { pos: [0, 260, 170], target: [0, 0, 0] },
    intro: { cat: 'Airplane · A320neo-class airliner', h: 'What\'s inside an airliner?', p: 'A pressurised aluminium tube with wings: a single-aisle jet for ~180 passengers. Take it apart section by section — engines, wings, high-lift devices, tails, gear — then simulate a take-off and watch lift overtake weight.' },
    specs: [['Length · span', '37.57 m · 35.80 m'], ['Height', '11.76 m'], ['Max take-off weight', '79 t'], ['Wing area', '≈ 122.6 m²'], ['Engines', '2 × LEAP-1A / PW1100G class'], ['Seats', '150–180 typical, 194 max']],
    sim: planeSim, env,
    simCam: { pos: [-38, 9, 26], target: [6, 3, 0] },
    simStart() { fanA = 0; },
    apply(s, dt) {
      root.position.set(s.x * K, s.h * K, 0);
      root.rotation.z = s.theta;
      const f = [0, .35, .5, .65][s.p.flaps];
      flapsRef.forEach(fl => fl.position.set(-.25 * f * 2, -.18 * f, 0));
      const g = s.gearT;
      nlg.rotation.z = g * Math.PI / 2; nlg.visible = g < .98;
      mlgs.forEach(({ g: m, sg }) => { m.rotation.x = -sg * g * Math.PI / 2; m.visible = g < .98; });
      fanA += dt * 14 * Math.min(1, s.T / 2.2e5);
      for (const tag of ['l', 'r']) { const fan = parts[`eng-${tag}`].obj.children[3]; if (fan) fan.rotation.x = fanA; }
    },
    simEnd() { flapsRef.forEach(fl => fl.position.set(0, 0, 0)); nlg.visible = true; mlgs.forEach(({ g }) => (g.visible = true)); root.rotation.set(0, 0, 0); },
  };
}
