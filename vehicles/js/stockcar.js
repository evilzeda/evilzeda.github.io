// NASCAR Cup "Next Gen"-style stock car. Built in metres inside `root` (scaled by K). Car faces +x, +z = right side.
import * as THREE from 'three';
import { mat, box, cyl, at, group, tube, labelTex, labeledBox, taperBox, loft, wheelZ, cylX } from './util.js';
import { stockSim } from './physics.js';
import { buildTrack } from './sim.js';

const K = 10;

export function buildStockCar() {
  const stage = new THREE.Group(), root = new THREE.Group(); root.scale.setScalar(K); stage.add(root);
  const parts = {};
  const reg = (obj, id, info) => { obj.userData.partId = id; parts[id] = { id, obj, ...info }; return obj; };
  const T = (x, z) => [x * K, z * K];

  const paint = mat(0xd12f2f, .35, .35), paint2 = mat(0xf2c230, .4, .3), black = mat(0x16171a, .7, .1), carbon = mat(0x1a1c20, .45, .35);
  const glass = new THREE.MeshStandardMaterial({ color: 0x1b2633, roughness: .1, metalness: .3, transparent: true, opacity: .55, side: THREE.DoubleSide });
  const tubeM = mat(0x9da3aa, .35, .8), rubber = mat(0x18191b, .85, 0), rimM = mat(0x2d3035, .35, .75), alu = mat(0xb6bac0, .38, .8), iron = mat(0x50555c, .6, .55);
  const discM = mat(0x5a5552, .5, .7, { emissive: 0xff4400, emissiveIntensity: 0 }), headerM = mat(0x9b9089, .38, .85);

  // ---------------- chassis & roll cage (fixed) + sealed underbody (fixed)
  const cage = new THREE.Group(), tb = (pts, r = .028) => cage.add(tube(pts, r, tubeM, 8));
  for (const z of [-.55, .55]) { tb([[2.25, .24, z], [1.2, .24, z], [-1.2, .24, z], [-2.25, .26, z]], .035); }
  for (const x of [2.1, 1.0, -.25, -1.1, -2.1]) tb([[x, .24, -.55], [x, .24, .55]], .03);
  const hoop = (x, yTop, w) => tb([[x, .24, -.62], [x, .9, -.7], [x, yTop, -w], [x, yTop, w], [x, .9, .7], [x, .24, .62]], .03);
  hoop(.45, 1.14, .5); hoop(-.55, 1.18, .55);
  for (const z of [-.52, .52]) tb([[.45, 1.14, z * .95], [-.55, 1.18, z]]), tb([[-.55, 1.15, z], [-1.6, .5, z * 1.05], [-2.1, .26, z]]), tb([[.45, 1.1, z * .95], [1.1, .75, z], [2.1, .3, z]]);
  for (let k = 0; k < 3; k++) tb([[.4, .45 + k * .14, -.78], [-.5, .45 + k * .14, -.8]], .026);            // NASCAR bars (driver side)
  tb([[.4, .45, .78], [-.5, .65, .8]], .026);
  tb([[-.55, 1.16, -.5], [.45, .3, .6]], .026);
  root.add(reg(cage, 'cage', {
    name: 'Steel tube chassis & roll cage', cat: 'Chassis',
    desc: 'A welded steel tube frame with an integral safety cage around the driver. In the Next Gen car the front and rear sections ("clips") bolt onto this centre section, so a damaged clip can be swapped instead of rebuilding the whole car.',
    facts: ['The bars along the driver\'s door ("NASCAR bars") protect against side impacts.', 'The driver sits on the left; there is no passenger seat.'],
    phys: [['σ = M y / I', 'Bending stress in a tube: a larger diameter raises I (second moment of area) far faster than it adds weight.'], ['k = F / δ', 'Chassis stiffness — how much the frame twists or bends under load.']],
  }));
  const under = group(taperBox(-2.3, 2.3, 1.9, .03, 1.9, .03, carbon, .12));
  under.add(taperBox(-1.6, -2.42, 1.7, .03, 1.7, .03, carbon, .13, .32));
  for (const z of [-.5, 0, .5]) under.add(at(box(.7, .2, .015, carbon), -2.05, .22, z));
  root.add(reg(under, 'underbody', {
    name: 'Sealed underbody & rear diffuser', cat: 'Aerodynamics',
    desc: 'The Next Gen car has a flat, sealed bottom ending in a rear diffuser, like a sports prototype. It makes downforce from the underside instead of relying only on the spoiler, and is less sensitive to following another car.',
    facts: [],
    phys: [['p + ½ρv² = const', 'Bernoulli: faster flow under the car = lower pressure = downforce.'], [`A<sub>1</sub>v<sub>1</sub> = A<sub>2</sub>v<sub>2</sub>`, 'The diffuser\'s expanding area slows the air back down.']],
  }));

  // ---------------- body panels
  const sideShape = () => {
    const s = new THREE.Shape(), arc = (cx, a0, a1) => { for (let k = 0; k <= 16; k++) { const a = a0 + (a1 - a0) * k / 16; s.lineTo(cx + .44 * Math.cos(a), .36 + .44 * Math.sin(a)); } };
    s.moveTo(2.45, .14); s.lineTo(2.5, .36); s.lineTo(2.42, .64); s.lineTo(2.2, .72); s.lineTo(.55, .86); s.lineTo(-1.75, .94); s.lineTo(-2.35, .94); s.lineTo(-2.42, .62); s.lineTo(-2.4, .16);
    s.lineTo(-1.84, .14); s.lineTo(-1.84, .36); arc(-1.4, 0, Math.PI); s.lineTo(-.96, .14);
    s.lineTo(.96, .14); s.lineTo(.96, .36); arc(1.4, Math.PI, 0); s.lineTo(1.84, .14); s.closePath();
    return s;
  };
  for (const [tag, sg] of [['l', -1], ['r', 1]]) {
    const g = new THREE.ExtrudeGeometry(sideShape(), { depth: .05, bevelEnabled: false, curveSegments: 4 });
    const panel = new THREE.Mesh(g, paint); panel.castShadow = panel.receiveShadow = true;
    panel.position.z = sg > 0 ? .95 : -1.0;
    const side = group(panel);
    const num = new THREE.Mesh(new THREE.PlaneGeometry(.9, .55), new THREE.MeshStandardMaterial({ map: labelTex(['08'], { w: 256, h: 160, bg: '#f2c230', fg: '#16171a', font: 'bold 120px sans-serif' }), roughness: .5 }));
    num.position.set(-.2, .55, sg * 1.004); if (sg < 0) num.rotation.y = Math.PI; side.add(num);
    side.add(taperBox(2.3, -2.3, .01, .05, .01, .05, paint2, .66, .66).translateZ(sg * 1.003));
    root.add(reg(side, `side-${tag}`, {
      name: `Body side: fender, doors & quarter panel (${sg < 0 ? 'left' : 'right'})`, cat: 'Body', explode: 0,
      desc: 'A single moulded composite panel that gives the car its manufacturer-specific look (Chevrolet, Ford or Toyota). Next Gen bodies are symmetric left-to-right, unlike older stock cars that were built crooked for ovals.',
      facts: ['There are no real doors: drivers climb in through the window opening.'],
      phys: [[`F<sub>side</sub> = ½ ρ v² A<sub>side</sub> C<sub>Y</sub>`, 'Side force when the car is yawed or in the draft of another car.']],
    }));
  }
  const hood = group(taperBox(2.22, .55, 1.86, .035, 1.86, .035, paint, .72, .86));
  for (const s of [-1, 1]) hood.add(taperBox(1.4, 1.0, .35, .012, .35, .012, black, .77, .8).translateZ(s * .45));
  root.add(reg(hood, 'hood', {
    name: 'Hood', cat: 'Body', explode: .6,
    desc: 'Composite hood with louvred exits that let hot air out of the radiator and engine bay — and help keep the front of the car pinned down.',
    facts: [],
    phys: [['Δp = ½ ρ v² (C<sub>p,in</sub> − C<sub>p,out</sub>)', 'Air flows from the high-pressure grille to the low-pressure hood exits; that pressure difference drives the cooling flow.']],
  }));
  const nose = group(taperBox(2.36, 2.5, 1.96, .5, 1.92, .44, paint, .4, .39));
  nose.add(at(box(.02, .16, 1.2, black), 2.505, .42, 0), at(box(.02, .1, .5, black), 2.505, .22, 0));
  root.add(reg(nose, 'nose', {
    name: 'Front fascia & bumper', cat: 'Body', explode: .3,
    desc: 'The nose that carries the manufacturer\'s styling and the grille openings for the radiator and engine air intake. Behind it sits an energy-absorbing front bumper bar.',
    facts: [],
    phys: [['q = ½ ρ v²', 'Stagnation pressure at the grille: about 3.8 kPa at 290 km/h, which pushes air through the radiator.']],
  }));
  const splitter = group(taperBox(2.15, 2.62, 1.9, .02, 1.88, .02, carbon, .09));
  root.add(reg(splitter, 'splitter', {
    name: 'Front splitter', cat: 'Aerodynamics', explode: .2,
    desc: 'A flat carbon blade sticking out under the nose. Air piles up on top of it (high pressure) while air under it speeds up (low pressure), pressing the front of the car down.',
    facts: ['NASCAR sets the splitter dimensions to control downforce.'],
    phys: [[`F<sub>L</sub> = ½ ρ v² S C<sub>L</sub>`, 'Front downforce.']],
  }));
  const green = new THREE.Group();
  const sec = (x, yb, yt, wb, wt) => [[x, yb, -wb / 2], [x, yt, -wt / 2], [x, yt, wt / 2], [x, yb, wb / 2]];
  green.add(loft([sec(.55, .85, .88, 1.62, 1.55), sec(.05, .9, 1.25, 1.66, 1.2), sec(-.85, .93, 1.26, 1.66, 1.2), sec(-1.75, .93, .96, 1.66, 1.6)], glass));
  green.add(taperBox(.08, -.88, 1.24, .03, 1.24, .03, paint, 1.265, 1.275));
  for (const [x0, y0, x1, y1] of [[.55, .86, .05, 1.25], [-.85, 1.26, -1.75, .95]]) for (const s of [-1, 1]) green.add(tube([[x0, y0, s * .79], [x1, y1, s * .6]], .035, paint, 2));
  green.add(at(box(.04, .3, .05, paint), -.45, 1.08, .82), at(box(.04, .3, .05, paint), -.45, 1.08, -.82));
  root.add(reg(green, 'greenhouse', {
    name: 'Roof, windscreen & windows', cat: 'Body', explode: 1,
    desc: 'The roof panel plus polycarbonate windscreen and windows. Roof flaps (not shown) pop up if the car spins backwards at speed, spoiling the lift that could otherwise flip it over.',
    facts: ['Windscreens are polycarbonate, not glass: far tougher and lighter.'],
    phys: [[`L = ½ ρ v² A C<sub>L</sub>`, 'A car going backwards at 300 km/h acts like a wing; roof flaps kill that lift.']],
  }));
  const deck = group(taperBox(-1.75, -2.36, 1.86, .03, 1.86, .03, paint, .94, .945));
  root.add(reg(deck, 'decklid', {
    name: 'Decklid (trunk lid)', cat: 'Body', explode: .6,
    desc: 'Short rear deck that carries the spoiler. Under it sit the transaxle, fuel cell and rear suspension.',
    facts: [],
    phys: [['Δp = ½ ρ v² ΔC<sub>p</sub>', 'Pressure builds on the deck in front of the spoiler, adding rear downforce.']],
  }));
  const spoiler = group(at(box(.04, .12, 1.7, carbon), -2.33, 1.01, 0));
  for (const z of [-.6, 0, .6]) spoiler.add(at(box(.08, .06, .02, carbon), -2.3, .97, z));
  root.add(reg(spoiler, 'spoiler', {
    name: 'Rear spoiler', cat: 'Aerodynamics', explode: 1.4,
    desc: 'A vertical blade across the back of the decklid. Air hitting it raises the pressure on the deck, pushing the rear tyres into the track. NASCAR changes its height by track type to tune downforce and drag.',
    facts: [],
    phys: [[`F<sub>L</sub> ≈ ½ ρ v² S C<sub>p</sub>`, 'Downforce from the pressure build-up in front of the blade.'], [`P = F<sub>D</sub> v`, 'Its drag costs power at the cube of speed.']],
  }));
  const rear = group(taperBox(-2.24, -2.43, 1.96, .52, 1.92, .46, paint, .42, .41), at(box(.02, .08, 1.4, black), -2.435, .3, 0));
  root.add(reg(rear, 'rearfascia', {
    name: 'Rear fascia & bumper', cat: 'Body', explode: .3,
    desc: 'Rear bumper cover with an energy-absorbing structure behind it, designed after safety tests showed rear impacts in the Next Gen car were too stiff.',
    facts: [],
    phys: [['a = v² / (2d)', 'Crush distance d sets the deceleration felt by the driver in a backwards impact.']],
  }));

  // ---------------- engine (link) + exhaust + radiator + driveline + fuel
  const eng = group(at(box(.62, .32, .42, iron), 1.45, .46, 0));
  for (const s of [-1, 1]) { const vc = at(box(.6, .1, .16, black), 1.45, .66, s * .17); vc.rotation.x = -s * .7; eng.add(vc); }
  eng.add(at(box(.5, .1, .22, alu), 1.45, .7, 0), at(cyl(.12, .08, black, 24), 1.45, .78, 0), tube([[1.45, .8, 0], [1.9, .78, 0], [2.3, .55, 0]], .07, black, 12));
  root.add(reg(eng, 'engine', {
    name: 'Engine (358 cu in pushrod V8)', cat: 'Powertrain', explode: .9,
    desc: 'A 5.86-litre naturally-aspirated V8 with a single camshaft in the block. A NASCAR-mandated tapered spacer under the throttle sets the power for each track. In the Next Gen car the air intake comes from the grille through the long duct.',
    facts: [],
    link: { href: '../engines/#v8', label: 'Take this engine apart in the Engine Lab →' },
    phys: [['P = τ ω', '670 hp (500 kW) at 9,000 rpm (ω = 942 rad/s) ⇒ τ ≈ 530 N·m.'], [`ṁ<sub>air</sub> ∝ A<sub>spacer</sub>`, 'Choking the intake area caps how much air — and fuel — the engine can burn.']],
  }));
  const exh = new THREE.Group();
  for (const s of [-1, 1]) exh.add(tube([[1.45, .48, s * .3], [1.25, .3, s * .55], [.6, .18, s * .72], [-.4, .17, s * .86], [-.8, .17, s * .98]], .045, headerM, 30));
  root.add(reg(exh, 'exhaust', {
    name: 'Headers & side-exit exhaust', cat: 'Powertrain', explode: 0,
    desc: 'Each bank\'s 4-into-1 header runs back under the car and exits just ahead of the rear wheels, on both sides of the car — a Next Gen change from the old single right-side exit.',
    facts: [],
    phys: [['L ≈ c / (2f)', 'Pipe length is tuned so pressure waves (speed of sound c) help scavenge each cylinder at the target rpm.']],
  }));
  const rad = group(at(box(.08, .42, 1.1, alu), 2.25, .42, 0));
  for (let k = 0; k < 9; k++) rad.add(at(box(.09, .012, 1.11, mat(0x9aa3ab, .4, .7)), 2.25, .23 + k * .045, 0));
  root.add(reg(rad, 'radiator', {
    name: 'Radiator', cat: 'Cooling', explode: .2,
    desc: 'Sits behind the grille. Teams tape over part of the grille to cut drag, balancing it against engine water temperature — a constant strategy game.',
    facts: [],
    phys: [[`Q̇ = ṁ c<sub>p</sub> ΔT`, 'Heat removed = coolant mass flow × specific heat × temperature drop.']],
  }));
  const ds = group(cylX(.04, 2.0, tubeM, 12)); ds.position.set(-.05, .3, 0);
  root.add(reg(ds, 'driveshaft', {
    name: 'Driveshaft', cat: 'Powertrain', explode: .2,
    desc: 'Carries torque from the engine at the front to the transaxle at the back of the car.',
    facts: [],
    phys: [['τ = P / ω', 'At 9,000 rpm and 500 kW the shaft carries ≈ 530 N·m (before the gear reduction).'], ['τ = G J θ / L', 'Torsion: the shaft twists by an angle θ proportional to torque.']],
  }));
  const tax = group(at(box(.55, .3, .4, alu), -1.42, .34, 0), at(cylX(.09, .22, alu, 16), -1.05, .32, 0));
  for (const s of [-1, 1]) tax.add(tube([[-1.4, .34, s * .2], [-1.4, .36, s * .7]], .03, tubeM, 4));
  root.add(reg(tax, 'transaxle', {
    name: 'Transaxle (5-speed sequential)', cat: 'Powertrain', explode: .5,
    desc: 'Combines the 5-speed sequential gearbox and the differential in one unit at the rear axle, replacing the old front gearbox + solid rear axle. Better weight distribution and independent rear suspension came with it.',
    facts: [],
    phys: [[`τ<sub>wheel</sub> = τ<sub>eng</sub> · i<sub>gear</sub> · i<sub>final</sub> · η`, 'Torque multiplication from engine to tyres.'], ['v = ω<sub>eng</sub> r / (i<sub>gear</sub> i<sub>final</sub>)', 'Road speed in each gear.']],
  }));
  const fc = group(at(labeledBox(.4, .36, 1.0, mat(0x2b2e34, .7, .2), labelTex(['FUEL CELL'], { w: 256, h: 128, bg: '#2b2e34', fg: '#ffcf33', font: 'bold 36px monospace' })), -.9, .44, 0));
  root.add(reg(fc, 'fuelcell', {
    name: 'Fuel cell', cat: 'Powertrain', explode: .8,
    desc: 'A crash-resistant bladder in a steel box ahead of the rear axle, holding about 75 litres (20 US gallons) of E15 race fuel.',
    facts: [],
    phys: [['m = ρ V', 'Fuel mass: 75 L × 0.75 kg/L ≈ 56 kg — the car gets that much lighter during a run.']],
  }));
  const seat = group(taperBox(-.55, .05, .48, .06, .44, .06, carbon, .3, .26), taperBox(-.6, -.48, .48, .62, .46, .6, carbon, .58, .56));
  seat.position.z = -.3;
  root.add(reg(seat, 'seat', {
    name: 'Driver\'s seat', cat: 'Cockpit', explode: 1.2,
    desc: 'A full-containment seat that wraps around the driver\'s shoulders and head, fixed to the cage on the left side of the car.',
    facts: [],
    phys: [['a = v² / r', 'Banked oval corners at 290 km/h load the driver sideways at ~3 g for hours.']],
  }));
  const sw = group(at(new THREE.Mesh(new THREE.TorusGeometry(.17, .022, 8, 28), rubber).rotateY(Math.PI / 2), .35, .75, -.3), tube([[.35, .75, -.3], [1.1, .45, -.2], [1.6, .28, 0]], .02, tubeM, 8), at(cylX(.035, .7, tubeM), 1.65, .26, 0));
  root.add(reg(sw, 'steering', {
    name: 'Steering wheel, column & rack', cat: 'Cockpit', explode: 1.3,
    desc: 'Rack-and-pinion steering (new for Next Gen) replaced the old steering box: the pinion on the column drives a toothed rack sideways to turn the front wheels.',
    facts: [],
    phys: [['x = r<sub>p</sub> θ', 'Rack travel = pinion radius × column rotation.'], ['τ = F r', 'Driver torque at the wheel rim.']],
  }));

  // ---------------- suspension, wheels, brakes
  for (const [tag, x, cx] of [['f', 1.4, 1.4], ['r', -1.4, -1.4]]) {
    const g = new THREE.Group();
    for (const s of [-1, 1]) {
      g.add(at(box(.1, .3, .06, alu), x, .36, s * .66));
      for (const [y0, y1] of [[.2, .22], [.5, .5]]) g.add(tube([[cx - .2, y0, s * .45], [x, y1, s * .64], [cx + .2, y0, s * .45]], .018, tubeM, 6));
      g.add(at(cyl(.045, .38, mat(0xd43a2f, .5, .3), 12), x - .1, .45, s * .5), at(new THREE.Mesh(new THREE.TorusGeometry(.06, .012, 6, 16), mat(0xf2c230, .5, .2)).rotateX(Math.PI / 2), x - .1, .45, s * .5));
    }
    root.add(reg(g, `susp-${tag}`, {
      name: tag === 'f' ? 'Front suspension' : 'Independent rear suspension', cat: 'Suspension', explode: .3,
      desc: 'Double wishbone control arms with adjustable coil-over shock absorbers at all four corners. Independent rear suspension (replacing a 1970s-style solid axle) arrived with the Next Gen car.',
      facts: ['Teams tune ovals with very different left- and right-side spring rates to make the car turn left.'],
      phys: [['F = k x', 'Coil spring.'], [`f<sub>n</sub> = (1/2π) √(k / m)`, 'Corner natural frequency.'], ['F = c v', 'Damper force rises with shaft velocity v — it controls how fast the spring\'s energy is released.']],
    }));
  }
  const wheels = [];
  for (const [tag, x, s] of [['fl', 1.4, -1], ['fr', 1.4, 1], ['rl', -1.4, -1], ['rr', -1.4, 1]]) {
    const w = wheelZ(.355, .3, rubber, rimM, 8);
    w.add(at(cyl(.07, .32, mat(0xd43a2f, .4, .4), 6).rotateX(Math.PI / 2), 0, 0, 0));
    w.position.set(x, .355, s * .82); wheels.push(w);
    const name = { fl: 'front-left', fr: 'front-right', rl: 'rear-left', rr: 'rear-right' }[tag];
    root.add(reg(w, `wheel-${tag}`, {
      name: `Wheel & tyre (${name})`, cat: 'Wheels', explode: 0,
      desc: '18-inch forged-aluminium wheel with a single centre-lock nut (replacing five lug nuts) and a Goodyear Eagle slick.',
      facts: ['Pit crews now change a tyre with one nut — but must not leave it loose!'],
      phys: [['F ≤ μ N', 'Grip limit of the contact patch.'], ['v = ω r', 'Wheel speed.'], [`F<sub>rr</sub> = C<sub>rr</sub> N`, 'Rolling resistance from flexing rubber (~1% of load).']],
    }));
    const br = group(at(cyl(.19, .035, discM, 32).rotateX(Math.PI / 2), 0, 0, 0), at(box(.14, .16, .07, mat(0xd43a2f, .5, .3)), .13, .08, 0));
    br.position.set(x, .355, s * .62);
    root.add(reg(br, `brake-${tag}`, {
      name: `Brake (${name})`, cat: 'Brakes', explode: 0,
      desc: 'Iron discs (15 in front, 14 in rear on Next Gen) gripped by multi-piston calipers. Road courses and short tracks glow them red-hot.',
      facts: [],
      phys: [['E = ½ m v²', '1,590 kg from 290 to 90 km/h ⇒ ≈ 4.6 MJ of heat per stop.'], ['ΔT = E / (m c)', 'Iron (c ≈ 450 J/kg·K) heats fast — brake cooling ducts matter.']],
    }));
  }

  // ---------------- stands
  const standM = mat(0xd43a2f, .55, .3), stands = [];
  for (const x of [.9, -.9]) { const st = at(box(.4, 1, 1.4, standM), x, 0, 0); st.visible = false; root.add(st); stands.push(st); }
  const lift = t => { root.position.y = .35 * K * t; stands.forEach(st => { const h = .35 * t + .12; st.scale.y = h; st.position.y = -.35 * t + h / 2; st.visible = t > .001; }); };

  const S = (title, tool, desc, items) => ({ type: 'parts', title, tool, desc, items });
  const U = [0, 0, 0];
  const steps = [
    { type: 'pose', title: 'Jack the car onto stands', tool: 'Floor jack · stands', desc: 'Raise the car and set it on stands under the frame rails.', fn: lift },
    S('Remove the rear spoiler', '1/4" hex', 'Unbolt the spoiler blade and its supports from the decklid.', [{ id: 'spoiler', tray: T(-4.2, 0), lift: 3 }]),
    S('Remove the splitter', 'Quarter-turn fasteners', 'Unbolt the carbon splitter from under the nose.', [{ id: 'splitter', tray: T(4.6, 0), lift: 3 }]),
    S('Remove the hood', 'Hood pins', 'Pull the hood pins and lift the hood off.', [{ id: 'hood', tray: T(2.0, 3.6), lift: 4 }]),
    S('Remove the decklid', 'Pins', 'Lift off the decklid to reach the rear of the car.', [{ id: 'decklid', tray: T(-2.4, 3.6), lift: 4 }]),
    S('Remove front & rear fascias', 'Body fasteners', 'Unclip the bumper covers front and rear.', [{ id: 'nose', tray: T(5.4, 2.2), lift: 4 }, { id: 'rearfascia', tray: T(-5.2, 2.2), lift: 4 }]),
    S('Remove the roof & windows', 'Body fasteners', 'Lift the roof panel with the windscreen and window frames as one piece.', [{ id: 'greenhouse', tray: T(-.2, 4.4), lift: 5 }]),
    S('Remove the body sides', 'Body fasteners', 'Unbolt the one-piece composite side panels from the chassis.', [{ id: 'side-l', tray: T(0, -3.3), lift: 3 }, { id: 'side-r', tray: T(0, 3.3), lift: 3 }]),
    S('Remove the wheels', 'Air gun (single nut)', 'One centre-lock nut per wheel.', [
      { id: 'wheel-fl', tray: T(3.6, -2), lift: 3 }, { id: 'wheel-fr', tray: T(3.6, 2), lift: 3 }, { id: 'wheel-rl', tray: T(-3.6, -2), lift: 3 }, { id: 'wheel-rr', tray: T(-3.6, 2), lift: 3 }]),
    S('Remove the brakes', 'Caliper bolts', 'Unbolt the calipers and pull the rotors.', [
      { id: 'brake-fl', tray: T(5.6, -4.4), lift: 3 }, { id: 'brake-fr', tray: T(4.9, -4.4), lift: 3 }, { id: 'brake-rl', tray: T(-5.6, -4.4), lift: 3 }, { id: 'brake-rr', tray: T(-4.9, -4.4), lift: 3 }]),
    S('Remove the suspension', 'Wrenches', 'Unbolt control arms and coil-overs front and rear.', [{ id: 'susp-f', tray: T(5.4, -2.2), lift: 3 }, { id: 'susp-r', tray: T(-5.4, -2.2), lift: 3 }]),
    S('Remove radiator & exhaust', 'Hose clamps · header wrench', 'Drain and remove the radiator, then unbolt both side-exit exhaust systems.', [{ id: 'radiator', tray: T(3.0, -5.2), lift: 3 }, { id: 'exhaust', tray: T(.4, -5.6), quat: U, lift: 3 }]),
    S('Remove steering & seat', 'Quick release', 'Pull the steering wheel, column and rack, then unbolt the containment seat.', [{ id: 'steering', tray: T(-2.6, -5.4), quat: U, lift: 4 }, { id: 'seat', tray: T(-4.4, 4.4), lift: 4 }]),
    S('Remove driveshaft & transaxle', 'Transmission jack', 'Unbolt the driveshaft, then lower the transaxle out of the rear clip.', [{ id: 'driveshaft', tray: T(-1.4, 5.6), lift: 3 }, { id: 'transaxle', tray: T(-6.4, 4.4), lift: 4 }]),
    S('Remove the fuel cell', 'Hands', 'Drain and lift the fuel cell out of its steel container.', [{ id: 'fuelcell', tray: T(2.2, 5.6), quat: U, lift: 4 }]),
    S('Remove the engine', 'Engine hoist', 'Unbolt the motor mounts and lift the V8 out of the front clip. Only the chassis, cage and underbody remain.', [{ id: 'engine', tray: T(5.6, 4.6), lift: 5 }]),
  ];

  const env = { obj: null, get: () => env.obj || (env.obj = buildTrack(K)) };
  let heat = 0;
  return {
    key: 'stock', title: 'Stock car', K, stage, root, parts, steps, explodeScale: 2.5,
    matSize: { w: 170, h: 130, x: 0, z: 0 },
    camera: { pos: [-46, 36, 60], target: [0, 5, 0] }, wide: { pos: [0, 160, 120], target: [0, 0, 0] },
    intro: { cat: 'Race car · NASCAR Next Gen style', h: 'What\'s inside a stock car?', p: 'A steel-tube-framed race car wearing a composite body that looks like a road car. Under it: a pushrod V8 at the front, a transaxle at the back, independent suspension and a sealed underbody. Take it apart, then simulate a launch and a stop.' },
    specs: [['Length · width', '4,912 mm · 2,000 mm'], ['Wheelbase', '2,794 mm (110 in)'], ['Mass', '≈ 1,500 kg + driver & fuel'], ['Engine', '5.86 L pushrod V8, ≈ 510–750 hp'], ['Gearbox', '5-speed sequential transaxle'], ['Wheels', '18-inch forged aluminium, single nut']],
    sim: stockSim, env,
    simCam: { pos: [-8, 2.4, 4.6], target: [1, .6, 0] },
    simStart() { heat = 0; env.get().userData.setMarks?.(this.simParams); },
    apply(s, dt) {
      root.position.set(s.x * K, 0, 0);
      root.rotation.z = THREE.MathUtils.clamp(s.a / 9.81 * .01, -.025, .01);
      for (const w of wheels) w.rotation.z = -s.x / .355;
      heat = Math.max(0, Math.min(1, heat + (s.braking ? dt * .6 : -dt * .15))); discM.emissiveIntensity = heat * 1.4;
    },
    simEnd() { discM.emissiveIntensity = 0; root.rotation.set(0, 0, 0); },
  };
}
