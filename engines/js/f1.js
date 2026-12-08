// Formula 1 power unit (2026 rules): 1.6 L 90° V6 turbo + MGU-K + Energy Store + Control Electronics.
// Units ≈ cm. Root origin = crank centre, mounted on a build stand by its rear (gearbox) face.
import * as THREE from 'three';
import { mat, box, cyl, at, group, tube, labelTex, labeledBox, cylX, gearX, radialX } from './util.js';
import { buildCore, bankFrame, fromBank, makeRunner, mod, STROKES, STROKE_DESC } from './piston.js';

const TAU = Math.PI * 2;

export function buildF1() {
  const stage = new THREE.Group(); stage.name = 'f1-stage';
  const parts = {};
  const reg = (obj, id, info) => { obj.userData.partId = id; parts[id] = { id, obj, ...info }; return obj; };

  // ---------- materials
  const alu = mat(0xb9bdc3, .35, .8), aluDark = mat(0x6d7178, .45, .75), carbon = mat(0x1c1e22, .38, .35);
  const steel = mat(0xa3a8ae, .28, .95), ti = mat(0x8c8a80, .35, .8), inconel = mat(0x8a7a68, .42, .85);
  const gold = mat(0xd8aa45, .25, 1), red = mat(0xc8102e, .45, .2), black = mat(0x141517, .6, .1);
  const orange = mat(0xff7a1a, .5, .05, { emissive: 0xff5a00, emissiveIntensity: 0 });
  const pistonM = mat(0xc7c9cc, .3, .85), ringM = mat(0x2e2f33, .4, .9), rodM = mat(0x7c8189, .3, .95);
  const crankM = mat(0x8f949b, .25, 1), blockM = mat(0x9ea3a9, .5, .7);
  const castHot = mat(0x6b5a4c, .55, .7);

  const CRANK_Y = 24;
  const root = new THREE.Group(); root.position.y = CRANK_Y; stage.add(root);

  // ---------- core: block, pistons, rods, crank
  const A = Math.PI / 4, B = -Math.PI / 4;           // bank A leans to +z, bank B to −z
  const cyls = [
    { x: -11.5, bank: A }, { x: -0.9, bank: A }, { x: 9.7, bank: A },
    { x: -9.7, bank: B }, { x: 0.9, bank: B }, { x: 11.5, bank: B },
  ];
  const core = buildCore(root, {
    cyls, order: [0, 3, 1, 4, 2, 5], bore: 8, r: 2.65, L: 10.4, pinH: 2.6, skirt: 2.0, rodW: 1.6, mainR: 1.9, pinR: 1.5,
    wall: 1.2, blockBottom: 4.2, crankcase: { bottom: -5.4, width: 12 }, mainOffset: -5.3,
    m: { block: blockM, piston: pistonM, ring: ringM, rod: rodM, crank: crankM, pin: steel }, reg,
  });
  const { D, x0, x1, len, cx, bankW } = core;
  reg(core.block, 'block', {
    name: 'Crankcase & cylinder block', cat: 'Structure',
    desc: 'One aluminium casting holding both banks of three cylinders at 90° to each other. In an F1 car it is a stressed member: the chassis bolts to its front and the gearbox and rear suspension hang off its back, so it carries cornering loads as well as combustion forces.',
    facts: ['Bore is fixed by the rules at 80 mm; the stroke works out to ≈ 53 mm for 1.6 litres.', 'Cylinder bores are coated (no iron liners) to save weight and reduce friction.', 'The rear face is where the gearbox bellhousing bolts on — here it bolts to the build stand.'],
  });
  core.pistons.forEach((p, i) => reg(p.obj, `piston-${i + 1}`, {
    name: `Piston (cyl ${i + 1})`, cat: 'Reciprocating', explode: 1.2,
    desc: 'A forged aluminium (or steel, on some 2026 designs) piston only a few centimetres tall. It turns combustion pressure — well over 200 bar at peak — into force on the con-rod, changing direction twice per revolution.',
    facts: ['At 15,000 rpm it stops and reverses 500 times per second.', 'Three thin rings seal gas pressure and scrape oil off the bore.', 'Cooled from underneath by jets of oil sprayed at the crown.'],
  }));
  core.rods.forEach((r, i) => reg(r.obj, `rod-${i + 1}`, {
    name: `Connecting rod (cyl ${i + 1})`, cat: 'Reciprocating', explode: .8,
    desc: 'Links the piston (small end) to the crankshaft pin (big end), turning up-and-down motion into rotation. F1 rods are machined titanium or steel and are among the most stressed parts in the engine — stretched hard at top dead centre on the exhaust stroke.',
    facts: ['Each pair of rods (one per bank) sits side-by-side, which is why the two banks are offset along the crank.'],
  }));
  reg(core.crank, 'crank', {
    name: 'Crankshaft', cat: 'Rotating',
    desc: 'A steel crankshaft machined from a single billet. Its offset pins turn piston thrust into torque; counterweights opposite each pin cancel vibration. It spins up to the 15,000 rpm rev limit and drives the gear train for the cams, pumps and MGU-K.',
    facts: ['Split crank pins give an even firing interval of 120° on a 90° V6.', 'Firing order modelled here: 1-4-2-5-3-6.'],
  });

  // ---------- cylinder heads, cams, valves, covers, coils (per bank)
  const valveSets = [], camSets = [];
  for (const [bank, tag, sgn] of [[A, 'a', 1], [B, 'b', -1]]) {
    const bankCyls = cyls.map((c, i) => ({ ...c, i })).filter(c => c.bank === bank);
    const label = tag === 'a' ? 'bank A' : 'bank B';
    // head
    const head = bankFrame(bank, at(box(len + .4, 4.2, bankW + .6, alu), cx, D + 2.1, 0), at(box(len + .4, .12, bankW + .6, black), cx, D + .06, 0));
    // valves (nested info part): 4 per cylinder, inlet on the vee side, exhaust outboard
    const vg = new THREE.Group(), valves = [];
    for (const c of bankCyls) for (const dx of [-1.7, 1.7]) for (const side of ['in', 'ex']) {
      const z = (side === 'in' ? -sgn : sgn) * 2.2;
      const v = group(at(cyl(.16, 4.1, steel, 8), 0, 2.2, 0), at(cyl(.75, .14, steel, 20), 0, .2, 0), at(cyl(.6, .55, ti, 16), 0, 4.2, 0));
      v.position.set(c.x + dx, D, z); vg.add(v); valves.push({ v, i: c.i, side, head });
    }
    head.add(vg);
    reg(vg, `valves-${tag}`, {
      name: `Valves & pneumatic springs (${label})`, cat: 'Valvetrain',
      desc: 'Four valves per cylinder: two intake (vee side) and two exhaust (outboard). Instead of steel coil springs, F1 engines close the valves with compressed nitrogen — pneumatic valve springs — because a metal spring cannot follow the cam fast enough at 15,000 rpm and would "float".',
      facts: ['Watch them open in Run mode: intake while the piston falls, exhaust while it rises.'],
    });
    root.add(reg(head, `head-${tag}`, {
      name: `Cylinder head (${label})`, cat: 'Structure', explode: 2.5,
      desc: 'Caps the three cylinders of one bank. It contains the combustion chambers, the intake and exhaust ports, the valves and the seats for the camshafts and spark plugs, plus water jackets for cooling.',
      facts: ['The thin black line is the multi-layer steel head gasket that seals 200+ bar of combustion pressure.'],
    }));
    valveSets.push(...valves);

    // camshafts: inlet + exhaust, lobes phased to each cylinder's valve timing
    const cams = new THREE.Group();
    for (const side of ['in', 'ex']) {
      const z = (side === 'in' ? -sgn : sgn) * 2.2;
      const shaft = new THREE.Group(); shaft.position.set(0, D + 5.2, z);
      shaft.add(at(cylX(.5, len + 2.6, steel, 16), cx - 1.1, 0, 0));
      for (const c of bankCyls) {
        const peak = side === 'ex' ? Math.PI * 1.44 : Math.PI * 2.56;
        const a = Math.PI - (core.fireAt[c.i] + peak) / 2;
        for (const dx of [-1.7, 1.7]) {
          const lobe = group(cylX(.72, .8, steel, 20), at(box(.8, .9, .9, steel), 0, .45, 0));
          lobe.position.x = c.x + dx; lobe.rotation.x = a; shaft.add(lobe);
        }
      }
      shaft.add(at(gearX(2.1, 34, .9, aluDark), x0 - 2.4 - shaft.position.x * 0, 0, 0));
      cams.add(shaft); camSets.push(shaft);
    }
    root.add(reg(bankFrame(bank, cams), `cams-${tag}`, {
      name: `Camshafts (${label})`, cat: 'Valvetrain', explode: 3.5,
      desc: 'Two overhead camshafts per bank (DOHC): one opens the intake valves, one the exhaust valves. Each egg-shaped lobe pushes a valve open once every two crank turns, so the cams spin at exactly half engine speed.',
      facts: ['Driven by a train of gears from the crank — belts or chains could not survive the speed.', 'Lobe shape = valve timing: when, how far and how long each valve opens.'],
    }));

    // cam cover
    const cc = labeledBox(len + .4, 2.6, bankW + .4, carbon, labelTex(['1.6 V6 TURBO', 'HYBRID'], { w: 512, h: 160, bg: '#1c1e22', fg: '#c8102e', font: 'bold 44px monospace' }));
    root.add(reg(bankFrame(bank, at(cc, cx, D + 5.5, 0)), `camcover-${tag}`, {
      name: `Cam cover (${label})`, cat: 'Covers', explode: 5,
      desc: 'A light carbon-fibre lid that seals the top of the head, keeping oil splashing around the camshafts inside and dirt outside.',
      facts: ['Holds the ignition coils, which plug straight down through it onto the spark plugs.'],
    }));

    // ignition coils (+ spark plugs)
    const coils = new THREE.Group();
    for (const c of bankCyls) coils.add(at(box(1.7, 1.9, 1.3, black), c.x, D + 7.7, 0), at(box(.6, .35, .7, red), c.x + .5, D + 8.8, 0), at(cyl(.32, 3.6, steel, 10), c.x, D + 5.6, 0));
    coils.add(at(tube([[x0 + 2, D + 8.9, .4], [0, D + 9.2, .4], [x1 - 2, D + 8.9, .4]], .18, black), 0, 0, 0));
    root.add(reg(bankFrame(bank, coils), `coils-${tag}`, {
      name: `Ignition coils & spark plugs (${label})`, cat: 'Ignition', explode: 7,
      desc: 'One coil per cylinder ("coil-on-plug") steps 12 V up to tens of thousands of volts and fires the spark plug beneath it. The ECU times each spark to a fraction of a degree of crank angle.',
      facts: ['Modern F1 engines use pre-chamber (turbulent jet) ignition: the spark lights a tiny pre-chamber that shoots jets of flame into the main chamber, so very lean mixtures burn fast.'],
    }));
  }

  // ---------- intake: plenum + trumpets + throttle
  const plenum = group(at(box(30, 4.2, 9, carbon), -.5, 21.9, 0), at(cylX(2, 2.6, aluDark, 24), -17.2, 21.6, 0), at(cylX(1.55, .3, black, 24), -18.6, 21.6, 0));
  for (const [c, i] of cyls.map((c, i) => [c, i])) {
    const sg = c.bank > 0 ? 1 : -1;
    const port = fromBank(c.bank, c.x, D + 1.9, -sg * (bankW / 2 + .2));
    plenum.add(tube([[c.x, 20.6, sg * 3.6], [c.x, (20.6 + port[1]) / 2 + .6, (sg * 3.6 + port[2]) / 2 + sg * .4], port], 1.15, carbon, 16));
  }
  root.add(reg(plenum, 'plenum', {
    name: 'Intake plenum, throttle & trumpets', cat: 'Air', explode: 6,
    desc: 'Compressed, cooled air collects in this carbon plenum sitting in the vee, then flows down six short trumpets into the intake ports. The electronic throttle at the front controls airflow; the trumpet length is tuned so pressure waves help ram air into the cylinders.',
    facts: ['Intake on the inside of the vee and exhaust on the outside keeps the hot and cold sides apart ("cold vee").'],
  }));

  // ---------- fuel: rails + direct injectors + HP pump
  const fuel = new THREE.Group();
  for (const bank of [A, B]) {
    const sg = bank > 0 ? 1 : -1, z0 = -sg * (bankW / 2 + .5);
    for (const c of cyls.filter(c => c.bank === bank)) {
      fuel.add(bankFrame(bank, at(box(.7, .7, 2.2, steel), c.x, D + 3.4, z0 - sg * .6)));
    }
    fuel.add(bankFrame(bank, at(cylX(.35, len - 2, steel, 10), cx, D + 3.4, z0 - sg * 1.8)));
  }
  fuel.add(at(cyl(1.3, 3.2, aluDark, 18), -15.2, 15.6, 0));
  fuel.add(tube([[-15.2, 17.2, 0], [-15.5, 18.6, 3], ...[fromBank(A, -15, D + 3.4, -(bankW / 2 + 2.3))]], .25, steel, 16));
  fuel.add(tube([[-15.2, 17.2, 0], [-15.5, 18.6, -3], ...[fromBank(B, -15, D + 3.4, bankW / 2 + 2.3)]], .25, steel, 16));
  root.add(reg(fuel, 'fuel', {
    name: 'Fuel system: HP pump, rails & direct injectors', cat: 'Fuel', explode: 4.5,
    desc: 'A cam-driven high-pressure pump feeds two rails, and one direct injector per cylinder sprays fuel straight into the combustion chamber in several precisely timed pulses per cycle. Burning a lean, well-mixed charge is how F1 engines reach thermal efficiencies above 50%.',
    facts: ['2026: the fuel must be 100% sustainable (synthetic / advanced bio-fuel).', '2026 also limits fuel by energy flow (≈3,000 MJ per hour) rather than by mass.'],
  }));

  // ---------- intercooler (charge-air cooler) in the rear of the vee + compressor pipe
  const ic = group(at(box(5.5, 5, 8, aluDark), 17.2, 21.4, 0));
  for (let k = 0; k < 9; k++) ic.add(at(box(5.6, .14, 8.1, alu), 17.2, 19.2 + k * .55, 0));
  ic.add(tube([[27.2, 14.3, 0], [27, 19, 0], [23.5, 22, 0], [20, 22, 0]], 1.4, alu, 24));
  ic.add(at(tube([[17.2, 22, 4.2], [17.2, 22.5, 7], [14, 20, 11]], .45, black, 16), 0, 0, 0));
  root.add(reg(ic, 'intercooler', {
    name: 'Charge-air cooler (intercooler)', cat: 'Air', explode: 5.5,
    desc: 'Compressing air heats it up — hot air is less dense and makes the engine knock. This water-cooled heat exchanger chills the boosted air between the compressor and the plenum, so more oxygen fits in each cylinder.',
    facts: ['The hoses on the side carry coolant to a radiator in the sidepod.'],
  }));

  // ---------- exhaust manifolds (one per bank) → turbine
  const tY = 11.2, tX = 22.4;
  for (const [bank, tag, sg] of [[A, 'a', 1], [B, 'b', -1]]) {
    const ex = new THREE.Group();
    for (const c of cyls.filter(c => c.bank === bank)) {
      const p = fromBank(bank, c.x, D + 1.9, sg * (bankW / 2 + .2));
      const o = fromBank(bank, c.x, D + 1.2, sg * (bankW / 2 + 2.6));
      ex.add(tube([p, o, [c.x + 2.5, 4.6, sg * 18.6], [14, 4.8, sg * 15.5], [18.5, 7.5, sg * 7], [tX - 1.2, tY, sg * 1.6]], .85, inconel, 48));
    }
    ex.add(tube([[13, 4.7, sg * 16.2], [18.5, 7.5, sg * 7], [tX - 1.2, tY, sg * 1.6]], 1.35, gold, 32));
    root.add(reg(ex, `exh-${tag}`, {
      name: `Exhaust manifold (${tag === 'a' ? 'bank A' : 'bank B'})`, cat: 'Exhaust', explode: 1.5,
      desc: 'Thin-wall Inconel pipes (a nickel super-alloy that keeps its strength near 1,000 °C) carry exhaust gas from three cylinders to the turbine. Their lengths are equalised so pulses arrive evenly and spin the turbo harder.',
      facts: ['The gold collector is wrapped in gold-foil heat shielding — gold reflects radiant heat better than almost anything.'],
    }));
  }

  // ---------- turbocharger
  const turbo = new THREE.Group(), tWheel = new THREE.Group();
  turbo.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.6, 1.25, 16, 36), castHot).rotateY(Math.PI / 2), tX, tY, 0));
  turbo.add(at(cylX(1.9, 2.4, castHot, 28), tX, tY, 0));
  turbo.add(at(cylX(1.15, 2.6, aluDark, 20), tX + 2.4, tY, 0));
  turbo.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.75, 1.35, 16, 36), alu).rotateY(Math.PI / 2), tX + 4.8, tY, 0));
  const inlet = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.7, 2.6, 28, 1, true), alu); inlet.material = alu.clone(); inlet.material.side = THREE.DoubleSide;
  inlet.rotation.z = Math.PI / 2; inlet.position.set(tX + 6.4, tY, 0); turbo.add(inlet);
  tWheel.add(cylX(.45, 1.4, steel, 12));
  for (let k = 0; k < 9; k++) { const b = box(1.3, 1.6, .1, steel); b.position.y = .85; const pv = new THREE.Group(); pv.rotation.x = k / 9 * TAU; pv.add(b); b.rotation.y = .5; tWheel.add(pv); }
  tWheel.position.set(tX + 5.6, tY, 0); turbo.add(tWheel);
  turbo.add(tube([[tX, tY + 2.4, 0], [tX + .2, tY + 5, 0], [tX - 1.2, tY + 8, 0]], 1.5, inconel, 20));     // tailpipe
  turbo.add(at(cyl(.8, 2.4, inconel, 14), tX - 2.6, tY + 2.6, 1.6));                                       // wastegate
  root.add(reg(turbo, 'turbo', {
    name: 'Turbocharger', cat: 'Air', explode: 3,
    desc: 'Hot exhaust gas spins the turbine (dark, left); a shaft drives the compressor (aluminium, right) which sucks in fresh air and squeezes it to around 3–4 bar absolute. More air in → more fuel can be burned → more power from a small engine.',
    facts: ['Until 2025 an electric motor-generator (MGU-H) sat on this shaft to recover exhaust energy and kill turbo lag. The 2026 rules deleted it, so the turbo now behaves like a conventional one.', 'The small pipe beside the turbine is the wastegate, which bleeds off exhaust to limit boost.', 'The compressor wheel spins at well over 100,000 rpm.'],
  }));

  // ---------- front: gear train, timing cover, water pump
  const gx = x0 - 2.4;
  const gears = [];
  const gt = new THREE.Group();
  const gearAt = (y, z, r, n, ratio) => { const g = gearX(r, n, 1, aluDark); g.position.set(gx, y, z); gt.add(g); gears.push({ g, ratio }); };
  gearAt(0, 0, 2.2, 22, 1); gearAt(5.5, 0, 3.2, 32, -.69); gearAt(11.2, 0, 2.4, 24, .92);
  gearAt(13.86, 6.8, 4.9, 46, -.45); gearAt(13.86, -6.8, 4.9, 46, -.45);
  gearAt(-1.4, -5.6, 3.5, 34, -.63);
  root.add(reg(gt, 'geartrain', {
    name: 'Timing gear train', cat: 'Drive', explode: .6,
    desc: 'A cascade of spur gears from the crank nose drives both pairs of camshafts at exactly half crank speed, plus the oil and water pumps and the MGU-K. Gears are used instead of a belt or chain because they keep perfect timing at 15,000 rpm.',
    facts: ['Gear ratios must divide down to exactly 2 : 1 at the cams — otherwise the valves would hit the pistons.'],
  }));
  const coverM = carbon;
  const cover = group(at(box(.8, 13, 13, coverM), gx - 1.2, 1.5, 0));
  for (const bank of [A, B]) cover.add(bankFrame(bank, at(box(.8, D + 7 - 5, bankW + .4, coverM), gx - 1.2, 5 + (D + 7 - 5) / 2, 0)));
  root.add(reg(cover, 'frontcover', {
    name: 'Front timing cover', cat: 'Covers', explode: .4,
    desc: 'Seals the gear train at the front of the engine and keeps its oil in. In the car the chassis (with the fuel cell) bolts against this face.',
    facts: [],
  }));
  const wp = group(at(cylX(2.1, 2.6, alu, 24), gx - 1.4, -2.2, 7.6), at(tube([[gx - 1, 0, 7.6], [gx - .5, 3, 9.5], [-12, 6, 10]], .7, alu, 16), 0, 0, 0));
  root.add(reg(wp, 'waterpump', {
    name: 'Water pump', cat: 'Cooling', explode: .4,
    desc: 'Gear-driven centrifugal pump that pushes coolant through the block and heads and out to the radiators in the sidepods. The system is pressurised (≈ 3+ bar) so the water does not boil at 120 °C+.',
    facts: [],
  }));

  // ---------- MGU-K
  const mguk = new THREE.Group(), kRotor = new THREE.Group();
  mguk.add(at(cylX(4.2, 13, aluDark, 36), -6.5, -2, -13.5));
  for (let k = 0; k < 12; k++) mguk.add(at(cylX(4.35, .25, alu, 36), -12 + k, -2, -13.5));
  mguk.add(at(box(14, 2, 5, aluDark), -6.5, -1.5, -8.5));
  mguk.add(at(cylX(.7, 7.5, steel), gx + 3.6, -2, -13.5));
  mguk.add(at(gearX(4.2, 40, 1, aluDark), gx, -2, -13.5));
  kRotor.add(cylX(2.6, .5, orange, 24)); for (let k = 0; k < 6; k++) { const s = box(.5, 3.6, .5, steel); s.position.y = 0; const p = new THREE.Group(); p.rotation.x = k / 6 * Math.PI; p.add(s); kRotor.add(p); }
  kRotor.position.set(.75, -2, -13.5); mguk.add(kRotor);
  mguk.add(at(box(2.2, 2, 2.6, black), -1, 2.4, -13.5));
  root.add(reg(mguk, 'mguk', {
    name: 'MGU-K (Motor Generator Unit – Kinetic)', cat: 'Hybrid system', explode: .5,
    desc: 'An electric motor geared to the crankshaft. Under braking it works as a generator, turning the car\'s kinetic energy into electricity for the Energy Store; on acceleration it works as a motor and adds up to 350 kW (≈ 470 hp) to the crank.',
    facts: ['2026 nearly tripled its power from 120 kW — the power unit is now roughly 50% electric, 50% combustion.', 'It can harvest a lot of energy per lap, which is why drivers "lift and coast" and the engine sometimes keeps harvesting on straights.'],
    how: 'Crank gear → idler → MGU-K gear. Orange 3-phase HV cables → Control Electronics → Energy Store.',
  }));

  // ---------- sump & scavenge pumps (dry sump)
  const sump = group(at(box(len + 1.5, 2.4, 11, alu), cx, -6.6, 0), at(cylX(1.3, 20, aluDark, 20), -1, -6.8, 6.8));
  for (let k = 0; k < 5; k++) sump.add(at(cylX(1.55, .3, alu, 20), -9 + k * 4.4, -6.8, 6.8));
  sump.add(tube([[9, -6.8, 6.8], [13, -6, 7.5], [16, -3, 8]], .5, black, 12));
  root.add(reg(sump, 'sump', {
    name: 'Dry sump & scavenge pumps', cat: 'Lubrication', explode: -1,
    desc: 'Instead of a deep oil pan, a shallow sump is constantly emptied by a stack of scavenge pumps (the ribbed tube) and the oil is stored in a separate tank. This lets the engine sit very low in the car and keeps oil supply steady at 5 g cornering.',
    facts: ['F1 rules limit how much oil the engine may burn per 100 km so it cannot be used as extra fuel.'],
  }));

  // ---------- Energy Store + Control Electronics on a trolley (outside the root: they don't roll with the engine)
  const trolley = new THREE.Group(); trolley.position.set(-40, 0, -28); stage.add(trolley);
  trolley.add(at(box(20, .6, 14, aluDark), 0, 5.2, 0));
  for (const [x, z] of [[-9, -6], [9, -6], [-9, 6], [9, 6]]) trolley.add(at(box(.8, 5, .8, aluDark), x, 2.5, z), at(cyl(.8, .6, black, 16).rotateX(Math.PI / 2), x, .8, z));
  const es = group(
    at(labeledBox(18, 5, 12, mat(0x2b2e34, .5, .3), labelTex(['ENERGY STORE', '⚡ HIGH VOLTAGE'], { w: 512, h: 256, bg: '#2b2e34', fg: '#ffcf33', font: 'bold 46px monospace' })), 0, 8, 0),
  );
  const socBar = new THREE.Mesh(new THREE.BoxGeometry(12, .3, .3), new THREE.MeshStandardMaterial({ color: 0x3ddc84, emissive: 0x3ddc84, emissiveIntensity: .8 }));
  socBar.position.set(0, 9.5, 6.1); es.add(socBar);
  es.position.set(-40, 0, -28); stage.add(es);
  reg(es, 'es', {
    name: 'Energy Store (battery)', cat: 'Hybrid system', explode: 0,
    desc: 'A lithium-ion battery of a few hundred cells, mounted under the fuel tank in the car. It soaks up energy from the MGU-K under braking and pays it back on the straights. It must deliver and absorb hundreds of kilowatts in seconds, so it is liquid-cooled and heavily monitored.',
    facts: ['The rules set a minimum battery mass so teams cannot gamble on fragile, ultra-light cells.', 'The green strip on the side shows the simulated state of charge in Run mode.'],
  });
  const ce = group(at(box(10, 2.6, 8, mat(0x3a3d44, .45, .5)), 0, 0, 0));
  for (let k = 0; k < 9; k++) ce.add(at(box(9, .9, .15, alu), 0, 1.7, -3.6 + k * .9));
  ce.position.set(-40, 11.8, -28); stage.add(ce);
  reg(ce, 'ce', {
    name: 'Control Electronics (CE)', cat: 'Hybrid system', explode: 1.5,
    desc: 'The power electronics: an inverter that turns the battery\'s DC into the 3-phase AC that drives the MGU-K (and back again when harvesting), plus the controllers that manage the whole hybrid system.',
    facts: ['Converts hundreds of kilowatts with very low loss — the heat sink fins show how much heat it still has to shed.'],
  });
  const hv = new THREE.Group();
  for (const dz of [-.6, .6]) hv.add(tube([[-35, 12.1, -28 + dz], [-26, 11.4, -24 + dz], [-14, 18, -20 + dz], [-3, 24.5, -16.5 + dz], [-1, 26.4, -13.5 + dz]], .42, orange, 64));
  hv.add(tube([[-42, 10.5, -22], [-44, 11.5, -24], [-41, 12.1, -24]], .42, orange, 16));
  stage.add(hv);
  reg(hv, 'hv', {
    name: 'High-voltage cables (orange)', cat: 'Hybrid system', explode: 0,
    desc: 'Orange always means high voltage. These shielded cables carry several hundred volts between the Energy Store, the Control Electronics and the MGU-K. They are disconnected first, and the car shows a green "safe" light before anyone may touch it.',
    facts: ['Marshals are trained to check the ERS status light before touching a stopped F1 car.'],
  });

  // ---------- engine stand (decor) — bolts to the rear (gearbox) face
  const standM = mat(0x2f6fb0, .55, .3);
  root.add(at(cylX(6.6, .8, standM, 32), x1 + 2.8, 0, 0));
  stage.add(at(cylX(1.1, 6.6, standM), x1 + 6.5, CRANK_Y, 0), at(box(2.4, CRANK_Y, 2.4, standM), x1 + 9.6, CRANK_Y / 2, 0), at(box(3.6, 3, 3.6, standM), x1 + 9.6, CRANK_Y, 0));
  stage.add(at(box(4, .9, 26, standM), x1 + 9.6, .45, 0), at(box(18, .9, 3, standM), x1 + 3, .45, 11.5), at(box(18, .9, 3, standM), x1 + 3, .45, -11.5));
  for (const [x, z] of [[x1 - 5.5, 11.5], [x1 - 5.5, -11.5], [x1 + 9.6, 12], [x1 + 9.6, -12]]) stage.add(at(cyl(.9, .7, black, 16).rotateX(Math.PI / 2), x, .9, z));

  // ---------- poses
  const roll = t => { root.rotation.x = Math.PI * t; };

  // ---------- steps
  const S = (title, tool, desc, items) => ({ type: 'parts', title, tool, desc, items });
  const U = [0, 0, 0];
  const steps = [
    S('Make the ERS safe: unplug HV cables', 'Insulated gloves · HV isolation check', 'Check the ERS status light is green, then disconnect the orange high-voltage cables from the MGU-K and Control Electronics. Nothing else is touched until the system is proven dead.', [{ id: 'hv', tray: [-55, 42], lift: 5 }]),
    S('Remove the Control Electronics', '10 mm socket', 'Unbolt the inverter/controller box from on top of the battery.', [{ id: 'ce', tray: [-30, 42], lift: 4 }]),
    S('Remove the Energy Store', 'Lifting jig', 'Lift the battery pack off its trolley. It is heavy and still holds charge — handled like a live component.', [{ id: 'es', tray: [-10, 42], lift: 4 }]),
    S('Remove the turbocharger', 'V-band clamp pliers · heat gloves', 'Release the V-band clamps on the turbine inlet, tailpipe and compressor outlet and lift the turbo off its mount.', [{ id: 'turbo', tray: [10, 42], lift: 5 }]),
    S('Remove the exhaust manifolds', '8 mm socket', 'Undo the nuts at each exhaust port and slide both Inconel manifolds out.', [{ id: 'exh-a', tray: [62, 26], quat: U, lift: 5 }, { id: 'exh-b', tray: [62, 4], quat: U, lift: 5 }]),
    S('Remove the charge-air cooler', '8 mm socket · coolant tray', 'Drain and unplug the coolant hoses, release the charge pipe and lift the intercooler out of the vee.', [{ id: 'intercooler', tray: [27, 42], lift: 5 }]),
    S('Remove the intake plenum', '6 mm hex', 'Disconnect the throttle actuator, unbolt the trumpets from the heads and lift the plenum out of the vee.', [{ id: 'plenum', tray: [96, 4], quat: U, lift: 5 }]),
    S('Remove fuel rails & injectors', 'Injector puller', 'Depressurise the fuel system, disconnect the HP lines and pull each direct injector from the head.', [{ id: 'fuel', tray: [96, 26], quat: U, lift: 4 }]),
    S('Remove the ignition coils', 'Fingers', 'Unplug the loom and pull each coil (and then each spark plug) out of the cam covers.', [{ id: 'coils-a', tray: [-52, 28], quat: U, lift: 3 }, { id: 'coils-b', tray: [-26, 28], quat: U, lift: 3 }]),
    S('Remove the cam covers', '5 mm hex', 'Undo the perimeter bolts and lift both carbon cam covers — the camshafts are now visible.', [{ id: 'camcover-a', tray: [-40, -42], quat: U, lift: 4 }, { id: 'camcover-b', tray: [-40, -54], quat: U, lift: 4 }]),
    S('Remove the front timing cover', '5 mm hex', 'Unbolt the cover on the front face to expose the gear train.', [{ id: 'frontcover', tray: [96, -38], quat: [0, 0, Math.PI / 2], lift: 4 }]),
    S('Remove the water pump', '5 mm hex', 'Unbolt the pump from the front of the block.', [{ id: 'waterpump', tray: [-44, 14], lift: 3 }]),
    S('Remove the camshafts', 'Torque wrench · cam locking tool', 'Lock the crank at TDC, undo the cam bearing caps evenly and lift both pairs of camshafts out.', [{ id: 'cams-a', tray: [0, -42], quat: U, lift: 3 }, { id: 'cams-b', tray: [0, -54], quat: U, lift: 3 }]),
    S('Remove the timing gear train', 'Torx T40', 'Remove the idler gears from the front of the block.', [{ id: 'geartrain', tray: [-62, 14], lift: 3 }]),
    S('Remove the MGU-K', '10 mm socket', 'Unbolt the motor-generator and slide it off its gear drive.', [{ id: 'mguk', tray: [96, -12], lift: 4 }]),
    S('Remove the cylinder heads', 'Torque wrench (reverse sequence)', 'Loosen the head studs in reverse of the tightening sequence, then lift each head off its gasket. You can now see the pistons in the bores — try Run mode!', [{ id: 'head-a', tray: [40, -42], quat: U, lift: 4 }, { id: 'head-b', tray: [40, -54], quat: U, lift: 4 }]),
    { type: 'pose', title: 'Roll the engine upside-down on the stand', tool: 'Engine stand crank', desc: 'The stand pivots on the crank axis. Roll the block over so the sump faces up.', fn: roll },
    S('Remove the dry sump & scavenge pumps', '6 mm hex', 'Unbolt the shallow sump and the scavenge pump stack — the crankshaft and rod big-ends are now exposed.', [{ id: 'sump', tray: [62, -22], lift: 4 }]),
    { type: 'pose', title: 'Roll the engine back upright', tool: 'Engine stand crank', desc: 'With the rod caps undone from below, roll the engine back so the pistons can come out of the top of the bores.', fn: t => roll(1 - t) },
    S('Remove pistons & rods — bank A', 'Ring compressor · soft mallet', 'Push each piston and rod up and out through the top of its bore.', [
      { id: 'piston-1', tray: [-6, 28], quat: U, lift: 3 }, { id: 'rod-1', tray: [-62, -12], quat: [0, 0, Math.PI / 2], lift: 3 },
      { id: 'piston-2', tray: [3, 28], quat: U, lift: 3 }, { id: 'rod-2', tray: [-62, -4], quat: [0, 0, Math.PI / 2], lift: 3 },
      { id: 'piston-3', tray: [12, 28], quat: U, lift: 3 }, { id: 'rod-3', tray: [-62, 4], quat: [0, 0, Math.PI / 2], lift: 3 }]),
    S('Remove pistons & rods — bank B', 'Ring compressor · soft mallet', 'Same for the other bank.', [
      { id: 'piston-4', tray: [21, 28], quat: U, lift: 3 }, { id: 'rod-4', tray: [-42, -12], quat: [0, 0, Math.PI / 2], lift: 3 },
      { id: 'piston-5', tray: [30, 28], quat: U, lift: 3 }, { id: 'rod-5', tray: [-42, -4], quat: [0, 0, Math.PI / 2], lift: 3 },
      { id: 'piston-6', tray: [39, 28], quat: U, lift: 3 }, { id: 'rod-6', tray: [-42, 4], quat: [0, 0, Math.PI / 2], lift: 3 }]),
    { type: 'pose', title: 'Roll upside-down again', tool: 'Engine stand crank', desc: 'Roll the block over one more time to reach the main bearing caps.', fn: roll },
    S('Remove the crankshaft', 'Torque wrench · crank lifting strap', 'Undo the main bearing caps and lift the crankshaft out. Teardown complete — only the bare block is left on the stand.', [{ id: 'crank', tray: [10, -28], quat: U, lift: 4, dur: 2 }]),
  ];

  // ---------- running
  const run = makeRunner({ idle: 4500, max: 15000, slow: 62, spool: 2.4 });
  let soc = .7, turboSpin = 0, harvest = 0, deploy = 0;
  const valveAt = (i, th) => core.lift(i, th);
  const model = {
    key: 'f1', title: 'F1 power unit', tab: 'F1 PU', stage, parts, steps, explodeScale: 3,
    camera: { pos: [-34, 58, 62], target: [2, 18, 0] }, wide: { pos: [18, 150, 96], target: [18, 0, -4] },
    intro: {
      cat: 'Formula 1 · 2026 power unit',
      h: 'What\'s inside an F1 power unit?',
      p: 'A 1.6-litre turbocharged V6 that revs to 15,000 rpm, bolted to an electric motor-generator (MGU-K), a battery and its power electronics. Together they make well over 1,000 hp — about half of it electric since the 2026 rules.',
    },
    specs: [
      ['Layout', '90° V6, 4 valves/cyl, DOHC'], ['Displacement', '1.6 L (80 mm bore)'], ['Rev limit', '15,000 rpm'],
      ['Aspiration', 'Single turbo (no MGU-H from 2026)'], ['ICE power', '≈ 400 kW (≈ 540 hp)'], ['MGU-K', 'up to 350 kW (≈ 470 hp)'],
      ['Compression', '16 : 1'], ['Fuel', '100% sustainable, ≈ 3,000 MJ/h limit'],
    ],
    slow: 62,
    tick(dt, td, r) {
      const crankIn = !core.crank.userData.removed;
      const th = run.step(dt, td.busy ? { on: false, throttle: 0 } : r, crankIn);
      core.pose(th, { running: run.rpm > 300, crankIn });
      for (const s of camSets) if (!s.parent.parent.userData.removed) s.rotation.x = th / 2;
      for (const { v, i, side, head } of valveSets) if (!head.userData.removed) v.position.y = D - .45 * valveAt(i, th)[side];
      for (const { g, ratio } of gears) if (!gt.userData.removed) g.rotation.x = th * ratio;
      if (!parts.mguk.obj.userData.removed) kRotor.rotation.x = th * 3;
      const boost = run.rpm / 15000 * (.35 + .65 * run.throttle);
      turboSpin += dt * boost * 40; tWheel.rotation.x = turboSpin;
      // ERS: deploy on throttle, harvest when lifting at speed
      deploy = run.on && r.throttle > .55 ? (r.throttle - .55) / .45 : 0;
      harvest = run.on && r.throttle < .12 && run.rpm > 7000 ? 1 : 0;
      soc = Math.max(0, Math.min(1, soc + dt * (harvest * .05 - deploy * .07)));
      if (soc <= 0) deploy = 0;
      orange.emissiveIntensity = (deploy + harvest) * (.5 + .5 * Math.sin(performance.now() / 90));
      socBar.scale.x = Math.max(.02, soc); socBar.position.x = -6 + 6 * soc;
      socBar.material.color.setHex(harvest ? 0x3ddc84 : deploy ? 0xffa53d : 0x3ddc84); socBar.material.emissive.copy(socBar.material.color);
    },
    live() {
      const rpm = run.rpm, ice = rpm > 0 ? 400 * Math.pow(rpm / 15000, 1.1) * (.25 + .75 * run.throttle) : 0;
      const k = deploy * 350 - harvest * 250;
      return {
        on: run.on, rpm, theta: run.theta,
        gauges: [
          ['Engine speed', Math.round(rpm).toLocaleString(), 'rpm'],
          ['ICE power', Math.round(ice), 'kW'],
          ['MGU-K', (k > 0 ? '+' : '') + Math.round(k), k < 0 ? 'kW harvest' : 'kW deploy'],
          ['Total', Math.round((ice + Math.max(0, k)) * 1.341), 'hp'],
          ['Battery', Math.round(soc * 100), '% SoC'],
          ['Fuel energy', Math.round(ice / 400 * 3000), 'MJ/h'],
        ],
        audio: { kind: 'piston', fire: rpm / 60 * 3, rpm, throttle: run.throttle, whine: turboSpin },
        cycle: pistonCycle(core, run.theta, [0, 3, 1, 4, 2, 5]),
      };
    },
    runTip: 'Lift off (throttle < 12%) above 7,000 rpm to harvest; floor it to deploy the MGU-K.',
  };
  return model;
}

export function pistonCycle(core, theta, order) {
  const st = core.stroke(0, theta);
  let firing = 0, best = 9;
  order.forEach(ci => { const ph = mod(theta - core.fireAt[ci], 2 * TAU); if (ph < best) { best = ph; firing = ci; } });
  return { strokes: STROKES, active: st, desc: STROKE_DESC[st], order: order.map(i => i + 1), firing: firing + 1 };
}
