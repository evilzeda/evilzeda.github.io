// Stock-car racing V8 (NASCAR Cup style): 358 cu in (5.86 L) 90° pushrod V8, 2 valves/cyl, cam-in-block.
// Units ≈ cm. Root origin = crank centre; mounted on an engine stand at the rear (bellhousing) face.
import * as THREE from 'three';
import { mat, box, cyl, at, group, tube, labelTex, labeledBox, cylX, gearX } from './util.js';
import { buildCore, bankFrame, fromBank, makeRunner } from './piston.js';
import { pistonCycle } from './f1.js';

const TAU = Math.PI * 2, Y = new THREE.Vector3(0, 1, 0);
const V = (a) => new THREE.Vector3(...a);
function rodBetween(a, b, r, m, seg = 10) {             // cylinder from point a to point b (root frame)
  const A = V(a), B = V(b), d = B.clone().sub(A), L = d.length();
  const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), m); me.castShadow = true;
  me.position.copy(A).addScaledVector(d, .5); me.quaternion.setFromUnitVectors(Y, d.normalize());
  return me;
}

export function buildV8() {
  const stage = new THREE.Group(); stage.name = 'v8-stage';
  const valveSets = [], pushSets = [];
  const parts = {};
  const reg = (obj, id, info) => { obj.userData.partId = id; parts[id] = { id, obj, ...info }; return obj; };

  const iron = mat(0x50555c, .62, .55), alu = mat(0xb6bac0, .38, .8), aluDark = mat(0x6f747b, .45, .75);
  const steel = mat(0xa3a8ae, .28, .95), black = mat(0x151618, .7, .1), wrinkle = mat(0x1b1c1f, .85, .1);
  const header = mat(0x9b9089, .38, .85), blue = mat(0x2552a3, .45, .3), red = mat(0xc8102e, .5, .15);
  const pistonM = mat(0xc7c9cc, .3, .85), ringM = mat(0x2e2f33, .4, .9), rodM = mat(0x7c8189, .3, .95), crankM = mat(0x8f949b, .25, 1);
  const chainM = mat(0x2a2b2e, .45, .9), brass = mat(0xc9a14a, .35, .9);

  const CRANK_Y = 30;
  const root = new THREE.Group(); root.position.y = CRANK_Y; stage.add(root);

  // ---------- core
  const A = Math.PI / 4, B = -Math.PI / 4;             // odd cylinders on bank A (+z), even on bank B
  const xa = [-18.25, -6.85, 4.55, 15.95];
  const cyls = [];
  for (let k = 0; k < 4; k++) cyls.push({ x: xa[k], bank: A }, { x: xa[k] + 2.3, bank: B });   // index 0..7 = cyl 1..8
  const ORDER = [0, 7, 3, 2, 5, 4, 6, 1];                // 1-8-4-3-6-5-7-2
  const core = buildCore(root, {
    cyls, order: ORDER, bore: 10.6, r: 4.15, L: 15.7, pinH: 3.0, skirt: 2.6, rodW: 2.2, mainR: 2.8, pinR: 2.3,
    wall: 1.3, blockBottom: 6.0, crankcase: { bottom: -7.8, width: 17 }, mainOffset: -5.7,
    m: { block: iron, piston: pistonM, ring: ringM, rod: rodM, crank: crankM, pin: steel }, reg,
  });
  const { D, x0, x1, len, cx, bankW } = core;
  reg(core.block, 'block', {
    name: 'Engine block (compacted graphite iron)', cat: 'Structure',
    desc: 'A 90° V8 block cast in compacted graphite iron — stronger than ordinary cast iron, and required by the rules. Besides the eight bores it holds the single camshaft in its "valley" between the banks, the lifter bores and the main bearing saddles.',
    facts: ['Bore is capped at 4.185 in (106.3 mm); with a 3.25 in stroke that gives the 358 cu in (5.86 L) limit.', 'Teams build their own engines to tight rules from Chevrolet, Ford and Toyota designs.'],
  });
  core.pistons.forEach((p, i) => reg(p.obj, `piston-${i + 1}`, {
    name: `Piston (cyl ${i + 1})`, cat: 'Reciprocating', explode: 1.5,
    desc: 'A forged aluminium piston about 106 mm across. At 9,000+ rpm it averages around 25 m/s up and down the bore — faster than an F1 piston, because the stroke is much longer.',
    facts: ['Compression ratio is held to 12 : 1.', 'Rings: top compression ring, second ring, oil-control ring.'],
  }));
  core.rods.forEach((r, i) => reg(r.obj, `rod-${i + 1}`, {
    name: `Connecting rod (cyl ${i + 1})`, cat: 'Reciprocating', explode: 1,
    desc: 'Steel I-beam con-rod. The rules call for steel rather than titanium, so they are heavier than F1 rods — one reason the engine revs lower.',
    facts: ['Two rods share each crank pin (one from each bank), side by side.'],
  }));
  reg(core.crank, 'crank', {
    name: 'Crankshaft (cross-plane)', cat: 'Rotating',
    desc: 'A steel crank whose four pins sit at 90° to each other — a "cross-plane" crank. That arrangement balances the engine smoothly and gives the classic uneven V8 burble, because each bank fires at irregular intervals.',
    facts: ['Firing order modelled: 1-8-4-3-6-5-7-2 (the classic small-block order).', 'Two rods per pin: cylinders 1&2, 3&4, 5&6, 7&8.'],
  });

  // ---------- valvetrain geometry (computed per valve)
  const CAM_Y = 9.8, CAM_R = 1.0;
  const vt = [];                                          // {i, side, x, bank, sg, lb (lifter base), cup, dir}
  cyls.forEach((c, i) => {
    const sg = c.bank > 0 ? 1 : -1;
    for (const [dx, side] of [[-2.4, 'ex'], [2.4, 'in']]) {
      const x = c.x + dx;
      const lam = sg * .45;
      const lb = [x, CAM_Y + CAM_R * Math.cos(lam), CAM_R * Math.sin(lam)];
      const cup = fromBank(c.bank, x, D + 7.6, -sg * 3.6);
      const dir = V(cup).sub(V(lb)).normalize();
      vt.push({ i, side, x, bank: c.bank, sg, lam, lb, cup, dir });
    }
  });

  // heads with valves (+ springs)
  const valveObjs = [];
  for (const [bank, tag, sg] of [[A, 'a', 1], [B, 'b', -1]]) {
    const label = tag === 'a' ? 'bank A · odd cylinders' : 'bank B · even cylinders';
    const head = bankFrame(bank, at(box(len + .4, 6, bankW + .6, alu), cx, D + 3, 0), at(box(len + .4, .14, bankW + .6, black), cx, D + .07, 0));
    const vg = new THREE.Group();
    for (const v of vt.filter(v => v.bank === bank)) {
      const o = group(at(cyl(.2, 7.2, steel, 8), 0, 3.8, 0), at(cyl(1.15, .16, steel, 22), 0, .25, 0), at(cyl(.8, 1.3, steel, 14), 0, 6.3, 0), at(cyl(.85, .2, ti(), 14), 0, 7.0, 0));
      o.position.set(v.x, D, sg * .6); vg.add(o); valveObjs.push({ o, v, head });
    }
    head.add(vg);
    reg(vg, `valves-${tag}`, {
      name: `Valves & springs (${label})`, cat: 'Valvetrain',
      desc: 'Just two big valves per cylinder (one intake, one exhaust) closed by stiff steel coil springs. Titanium valves keep the weight down so the springs can control them at 9,000+ rpm without "valve float".',
      facts: ['Spring pressure is enormous — valve springs are one of the parts teams change most often.'],
    });
    root.add(reg(head, `head-${tag}`, {
      name: `Cylinder head (${label})`, cat: 'Structure', explode: 2.5,
      desc: 'Aluminium head with two valves per cylinder and hand-finished intake and exhaust ports — port shape is where a lot of the power is found. There are no camshafts up here: the valves are opened by pushrods coming up from the block.',
      facts: ['Overhead-valve (OHV) or "pushrod" layout: the cam is in the block, the valves are in the head.'],
    }));

    // valve cover
    const vc = labeledBox(len + .2, 3.6, bankW + .2, wrinkle, labelTex(['358 V8'], { w: 512, h: 160, bg: '#1b1c1f', fg: '#c8102e', font: 'bold 70px monospace' }));
    root.add(reg(bankFrame(bank, at(vc, cx, D + 7.8, 0)), `valvecover-${tag}`, {
      name: `Valve cover (${label})`, cat: 'Covers', explode: 5,
      desc: 'Sheet or cast cover over the rocker arms that keeps oil in. On a pushrod engine there is no camshaft under it — just rockers and valve springs.',
      facts: [],
    }));

    // rocker arms (shaft-mounted)
    const rk = new THREE.Group(), rockers = [];
    rk.add(at(cylX(.35, len - 1, steel, 10), cx, D + 8.0, -sg * 1.4));
    for (const v of vt.filter(v => v.bank === bank)) {
      const piv = new THREE.Group(); piv.position.set(v.x, D + 8.0, -sg * 1.4);
      piv.add(at(box(.7, .65, 4.4, aluDark), 0, -.15, sg * .0 + (-sg) * .1));
      piv.add(at(cylX(.45, .8, steel, 10), 0, -.4, sg * 2.0));            // roller tip on the valve
      rk.add(piv); rockers.push({ piv, v });
    }
    root.add(reg(bankFrame(bank, rk), `rockers-${tag}`, {
      name: `Rocker arms (${label})`, cat: 'Valvetrain', explode: 3.5,
      desc: 'Little see-saws on a shaft: the pushrod lifts one end, the other end presses the valve open. The longer valve side multiplies the cam lift (a rocker ratio around 1.7–1.9 : 1).',
      facts: ['Watch them rock in Run mode with the valve covers off.'],
    }));
    valveSets.push(...rockers.map(r => ({ ...r, part: rk.parent })));

    // pushrods (root frame, one bank)
    const pr = new THREE.Group(), pushrods = [];
    for (const v of vt.filter(v => v.bank === bank)) {
      const top = V(v.lb).addScaledVector(v.dir, 2.4);
      const m = rodBetween(top.toArray(), v.cup, .18, steel, 8);
      pr.add(m); pushrods.push({ m, v, base: m.position.clone() });
    }
    root.add(reg(pr, `pushrods-${tag}`, {
      name: `Pushrods (${label})`, cat: 'Valvetrain', explode: 2.5,
      desc: 'Long, thin hollow steel tubes that carry each lifter\'s motion from the camshaft in the block up to the rocker arms in the head. Their mass and flex are the main reason pushrod engines rev lower than overhead-cam ones.',
      facts: ['One pushrod per valve: 16 in total.'],
    }));
    pushSets.push(...pushrods.map(p => ({ ...p, part: pr })));

    // ignition: coil per cylinder on the outside of the valve cover + plug
    const ig = new THREE.Group();
    for (const c of cyls.filter(c => c.bank === bank)) {
      const gx = c.x + 1.5;
      ig.add(bankFrame(bank, at(box(1.8, 2.6, 1.6, black), gx, D + 9.2, sg * (bankW / 2 + 1.1)), at(box(.7, .5, .8, red), gx, D + 10.7, sg * (bankW / 2 + 1.1)),
        at(tube([[gx, D + 7.8, sg * (bankW / 2 + 1.2)], [gx, D + 5, sg * (bankW / 2 + 2)], [gx, D + 1.6, sg * (bankW / 2 + .9)]], .3, red, 12), 0, 0, 0),
        at(cyl(.4, 2, steel, 10).rotateX(sg * Math.PI / 2), gx, D + 1.6, sg * (bankW / 2 + .2))));
    }
    ig.add(bankFrame(bank, at(tube([[x0 - 2, D + 10.6, sg * (bankW / 2 + 1.1)], [x1 - 2, D + 10.6, sg * (bankW / 2 + 1.1)]], .22, black, 8), 0, 0, 0)));
    root.add(reg(ig, `ignition-${tag}`, {
      name: `Ignition coils & spark plugs (${label})`, cat: 'Ignition', explode: 6,
      desc: 'One coil per cylinder sends a high-voltage pulse down a short lead to the spark plug, which on this engine screws into the outer side of the head, below the exhaust ports. Timing is set by the spec engine control unit.',
      facts: ['Cup cars switched from carburettors to electronic fuel injection in 2012, which brought ECU-controlled spark and fuel.'],
    }));

    // headers: 4-into-1
    const hd = new THREE.Group();
    for (const c of cyls.filter(c => c.bank === bank)) {
      const p = fromBank(bank, c.x - 2.4, D + 3.2, sg * (bankW / 2 + .2));
      const o = fromBank(bank, c.x - 2.4, D + 2.2, sg * (bankW / 2 + 3.2));
      hd.add(tube([p, o, [c.x + .6, 6, sg * 27.5], [16, -2, sg * 27], [24, -6.5, sg * 25.5]], 1.25, header, 48));
    }
    hd.add(tube([[23, -6, sg * 25.6], [27, -8.5, sg * 25], [31, -10.5, sg * 24]], 2.3, header, 16));
    root.add(reg(hd, `headers-${tag}`, {
      name: `Exhaust headers (${label})`, cat: 'Exhaust', explode: 1,
      desc: 'Four equal-length stainless primary tubes merge into one collector. Each exhaust pulse leaves a low-pressure wave behind it that helps pull the next cylinder\'s exhaust out ("scavenging") — tuning these lengths is worth real horsepower.',
      facts: ['Firing order and header layout are tuned together; a cross-plane V8 fires each bank unevenly.'],
    }));
  }

  // ---------- intake manifold, tapered spacer & throttle, air box
  const intake = group(at(box(len - 6, 4.6, 17, alu), cx, 23, 0));
  for (const c of cyls) { const sg = c.bank > 0 ? 1 : -1; const ix = c.x + 2.4, p = fromBank(c.bank, ix, D + 3.2, -sg * (bankW / 2 + .2)); intake.add(tube([[ix, 23.6, sg * 7.8], [ix, (23.6 + p[1]) / 2 + .4, sg * 11], p], 1.6, alu, 16)); }
  intake.add(at(box(12, 1.2, 12, alu), cx, 25.8, 0));
  root.add(reg(intake, 'intake', {
    name: 'Intake manifold', cat: 'Air', explode: 4,
    desc: 'A single-plane aluminium manifold in the valley. Air comes down from the throttle into a common plenum and splits into eight runners, each feeding one intake port on the inner side of a head.',
    facts: ['It also seals the top of the lifter valley.'],
  }));
  const fuel = new THREE.Group();
  for (const sg of [1, -1]) {
    fuel.add(at(cylX(.4, len - 6, steel, 10), cx, 26.4, sg * 9.6));
    for (const c of cyls.filter(c => (c.bank > 0 ? 1 : -1) === sg)) fuel.add(at(cyl(.45, 2.4, black, 10), c.x + 2.4, 25.6, sg * 9.6), at(box(.6, .5, .5, brass), c.x + 2.4, 26.9, sg * 9.6));
  }
  fuel.add(tube([[x0 + 4, 26.4, 9.6], [x0 + 1, 27.4, 0], [x0 + 4, 26.4, -9.6]], .4, steel, 16));
  root.add(reg(fuel, 'fuel', {
    name: 'Fuel rails & port injectors', cat: 'Fuel', explode: 6.5,
    desc: 'Two rails feed eight port fuel injectors that spray into the intake runners, just upstream of the intake valves, where the fuel mixes with the incoming air.',
    facts: ['Port injection (into the runner) vs. F1\'s direct injection (into the cylinder at hundreds of bar).', 'Cup engines burn E15 — 15% ethanol race fuel.'],
  }));
  const thr = group(at(box(10, 3, 10, aluDark), cx, 27.9, 0), at(box(11, .6, 11, red), cx, 26.6, 0));
  for (const [dx, dz] of [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]]) thr.add(at(cyl(1.6, 3.1, black, 20), cx + dx, 27.95, dz));
  root.add(reg(thr, 'throttle', {
    name: 'Throttle body & tapered spacer', cat: 'Air', explode: 8,
    desc: 'Four throttle blades (in the classic four-barrel footprint) meter airflow. The red plate below is a tapered spacer, a NASCAR-mandated restrictor whose hole size limits how much air — and so how much power — the engine can make at each track.',
    facts: ['Power is roughly 510–750 hp depending on the spacer specified for the track.'],
  }));
  const air = group(at(cyl(7.5, 3.2, black, 40), cx, 31.1, 0), at(cyl(7.7, .4, blue, 40), cx, 32.8, 0), at(cyl(7.7, .4, blue, 40), cx, 29.5, 0), at(cyl(2.4, .8, aluDark, 20), cx, 33.3, 0));
  root.add(reg(air, 'airbox', {
    name: 'Air filter housing', cat: 'Air', explode: 10,
    desc: 'A round air cleaner on top of the throttle body. In the car, a duct feeds it cool, high-pressure air from the base of the windscreen.',
    facts: [],
  }));

  // ---------- lifters + camshaft (in the block valley)
  const lifters = new THREE.Group(), lifterObjs = [];
  for (const v of vt) {
    const m = rodBetween(v.lb, V(v.lb).addScaledVector(v.dir, 2.4).toArray(), .55, steel, 16);
    lifters.add(m); lifterObjs.push({ m, v, base: m.position.clone() });
  }
  root.add(reg(lifters, 'lifters', {
    name: 'Lifters (tappets)', cat: 'Valvetrain', explode: 2,
    desc: 'Sixteen cylindrical followers riding on the cam lobes. Each one turns the lobe\'s profile into straight-line motion and pushes on its pushrod.',
    facts: ['The rules require flat-tappet lifters here — no roller followers.'],
  }));
  const cam = new THREE.Group();
  cam.add(cylX(.9, len + 1.5, steel, 20));
  for (const v of vt) {
    const peak = v.side === 'ex' ? Math.PI * 1.44 : Math.PI * 2.56;
    const a = v.lam - (core.fireAt[v.i] + peak) / 2;
    const lobe = group(cylX(CAM_R * .98, .9, steel, 20), at(box(.9, 1.1, 1.3, steel), 0, .55, 0));
    lobe.position.x = v.x; lobe.rotation.x = a; cam.add(lobe);
  }
  cam.position.y = CAM_Y; root.add(cam);
  reg(cam, 'camshaft', {
    name: 'Camshaft (in block)', cat: 'Valvetrain', explode: 1,
    desc: 'One camshaft for all sixteen valves, sitting low in the block between the banks. It turns at half crank speed; each lobe lifts a lifter → pushrod → rocker → valve once every two revolutions.',
    facts: ['A single cam means intake and exhaust timing are ground in and fixed — no variable valve timing.', 'Keeping the cam low makes the engine compact and the centre of gravity low.'],
  });

  // ---------- timing chain + sprockets
  const fx = x0 - 2.3;
  const tset = new THREE.Group();
  const sprCrank = gearX(2.5, 20, .9, steel), sprCam = gearX(5, 40, .9, steel);
  sprCrank.position.set(fx, 0, 0); sprCam.position.set(fx, CAM_Y, 0); tset.add(sprCrank, sprCam);
  tset.add(new THREE.Mesh(new THREE.TubeGeometry(beltLoop(fx, [[0, 0, 2.75], [CAM_Y, 0, 5.25]]), 120, .28, 6, true), chainM));
  root.add(reg(tset, 'timingset', {
    name: 'Timing chain & sprockets', cat: 'Drive', explode: .5,
    desc: 'A roller chain links the crank sprocket to a cam sprocket with exactly twice as many teeth, so the cam turns once for every two crank revolutions.',
    facts: ['Crank 20 teeth → cam 40 teeth = 2 : 1.'],
  }));
  const tcover = group(at(box(.8, 20, 15, aluDark), fx - 1.3, 4.8, 0));
  root.add(reg(tcover, 'timingcover', {
    name: 'Timing cover', cat: 'Covers', explode: .4,
    desc: 'Seals the front of the block over the timing chain and carries the front crank seal.',
    facts: [],
  }));

  // ---------- front drive: crank pulley, water pump, belt
  const px = fx - 3;
  const fd = new THREE.Group(), pulleys = [];
  const pul = (y, z, r, ratio) => { const p = group(cylX(r, 1.2, alu, 32), cylX(r * .35, 1.4, aluDark, 16)); for (let k = 0; k < 5; k++) { const s = box(.3, r * 1.5, .3, aluDark); const pv = new THREE.Group(); pv.rotation.x = k / 5 * Math.PI; pv.add(s); p.add(pv); } p.position.set(px, y, z); fd.add(p); pulleys.push({ p, ratio }); };
  pul(0, 0, 3.6, 1); pul(13.5, -6.5, 3.2, 1.12); pul(-5, 12.5, 2.6, 1.38);
  fd.add(new THREE.Mesh(new THREE.TubeGeometry(beltLoop(px, [[0, 0, 3.9], [13.5, -6.5, 3.5], [-5, 12.5, 2.9]]), 160, .3, 6, true), black));
  root.add(reg(fd, 'frontdrive', {
    name: 'Crank pulley & drive belt', cat: 'Drive', explode: .4,
    desc: 'A toothed belt from the crank pulley drives the water pump (upper) and the dry-sump oil pump (lower right). Pulley sizes set how fast each pump turns relative to the engine.',
    facts: [],
  }));
  const wpump = group(at(cylX(3.2, 3, alu, 28), px + 2.5, 13.5, -6.5), at(tube([[px + 3, 13.5, -9.6], [px + 4, 17, -12], [x0 + 3, 21, -12]], .9, alu, 16), 0, 0, 0));
  root.add(reg(wpump, 'waterpump', {
    name: 'Water pump', cat: 'Cooling', explode: .5,
    desc: 'Belt-driven pump that circulates coolant through the block and heads to the radiator. Stock cars run with tape over the grille at some tracks, so cooling is a constant trade-off against downforce.',
    facts: [],
  }));
  const op = group(at(cylX(2.2, 22, aluDark, 24), px + 13, -5, 12.5));
  for (let k = 0; k < 5; k++) op.add(at(cylX(2.45, .4, alu, 24), px + 4 + k * 4.5, -5, 12.5));
  op.add(tube([[px + 20, -5, 14.6], [px + 25, -8, 13], [px + 30, -10.5, 8]], .6, black, 16), tube([[px + 12, -2.9, 12.5], [px + 14, 3, 13], [0, 8, 13]], .6, black, 16));
  root.add(reg(op, 'oilpump', {
    name: 'Dry-sump oil pump', cat: 'Lubrication', explode: .3,
    desc: 'A multi-stage pump: several "scavenge" stages suck oil out of the shallow pan, one "pressure" stage pushes it from an external tank back into the engine\'s galleries. Like F1, this keeps oil feed steady in long, banked high-g corners.',
    facts: [],
  }));
  const sump = group(at(box(len + 1.5, 3.4, 15, aluDark), cx, -9.4, 0));
  for (let k = 0; k < 6; k++) sump.add(at(box(len + 1.6, .25, .3, alu), cx, -10.9, -6 + k * 2.4));
  root.add(reg(sump, 'sump', {
    name: 'Oil pan (dry sump)', cat: 'Lubrication', explode: -1,
    desc: 'A shallow, baffled pan. Because oil is scavenged out continuously, it can be much shallower than a road car pan, letting the engine sit lower in the chassis.',
    facts: [],
  }));

  // ---------- engine stand (decor)
  const standM = mat(0xd43a2f, .55, .3);
  root.add(at(cylX(8, .9, standM, 32), x1 + 2.8, 0, 0));
  stage.add(at(cylX(1.3, 7, standM), x1 + 6.7, CRANK_Y, 0), at(box(2.8, CRANK_Y, 2.8, standM), x1 + 10, CRANK_Y / 2, 0), at(box(4, 3.4, 4, standM), x1 + 10, CRANK_Y, 0));
  stage.add(at(box(4.4, 1, 32, standM), x1 + 10, .5, 0), at(box(24, 1, 3.4, standM), x1 + 1, .5, 14), at(box(24, 1, 3.4, standM), x1 + 1, .5, -14));
  for (const [x, z] of [[x1 - 9.5, 14], [x1 - 9.5, -14], [x1 + 10, 15], [x1 + 10, -15]]) stage.add(at(cyl(1, .8, black, 16).rotateX(Math.PI / 2), x, 1, z));

  const roll = t => { root.rotation.x = Math.PI * t; };
  const S = (title, tool, desc, items) => ({ type: 'parts', title, tool, desc, items });
  const U = [0, 0, 0], ROD = [0, 0, Math.PI / 2];
  const steps = [
    S('Remove the air filter housing', 'Wing nut · hands', 'Undo the centre stud and lift off the round air cleaner.', [{ id: 'airbox', tray: [-88, 44], lift: 4 }]),
    S('Remove throttle body & tapered spacer', '1/2" wrench', 'Unplug the throttle sensor, then lift the throttle body and the red tapered spacer off the manifold.', [{ id: 'throttle', tray: [-86, 28], lift: 4 }]),
    S('Remove fuel rails & injectors', '3/8" socket', 'Relieve fuel pressure, unbolt both rails and pull them with the eight injectors.', [{ id: 'fuel', tray: [100, -20], quat: U, lift: 4 }]),
    S('Remove the ignition coils & plugs', 'Spark plug socket', 'Unplug each coil and lead, then unscrew the plugs from the outside of the heads.', [{ id: 'ignition-a', tray: [-70, 60], quat: U, lift: 4 }, { id: 'ignition-b', tray: [-12, 60], quat: U, lift: 4 }]),
    S('Remove the exhaust headers', '1/2" wrench · heat gloves', 'Undo the header bolts at each port and pull both 4-into-1 headers off.', [{ id: 'headers-a', tray: [100, 46], quat: U, lift: 5 }, { id: 'headers-b', tray: [100, 24], quat: U, lift: 5 }]),
    S('Remove the intake manifold', '3/8" socket', 'Remove the manifold bolts and lift it out of the valley — now you can see the lifters, pushrods and the camshaft in the block.', [{ id: 'intake', tray: [100, 0], quat: U, lift: 5 }]),
    S('Remove the valve covers', '5/16" socket', 'Lift both valve covers to expose the rocker arms and valve springs.', [{ id: 'valvecover-a', tray: [100, -40], quat: U, lift: 4 }, { id: 'valvecover-b', tray: [100, -57], quat: U, lift: 4 }]),
    S('Remove the rocker arms', '1/2" socket', 'Unbolt the rocker shafts and lift the rockers off as an assembly.', [{ id: 'rockers-a', tray: [-70, -70], quat: U, lift: 3 }, { id: 'rockers-b', tray: [-12, -70], quat: U, lift: 3 }]),
    S('Pull the pushrods', 'Fingers (keep them in order!)', 'Slide the 16 pushrods up out of the heads. Keep them in order — each has worn in to its own lifter.', [{ id: 'pushrods-a', tray: [40, 56], quat: U, lift: 3 }, { id: 'pushrods-b', tray: [-2, 42], quat: U, lift: 3 }]),
    S('Remove the drive belt & crank pulley', 'Harmonic balancer puller', 'Release the belt tension and pull the pulleys off the front of the engine.', [{ id: 'frontdrive', tray: [-62, 22], quat: [0, 0, Math.PI / 2], lift: 3 }]),
    S('Remove the water pump', '1/2" socket', 'Drain the coolant and unbolt the water pump.', [{ id: 'waterpump', tray: [-88, 12], lift: 3 }]),
    S('Remove the dry-sump oil pump', '1/2" socket', 'Disconnect the oil lines and unbolt the pump from its bracket on the side of the block.', [{ id: 'oilpump', tray: [-64, 6], quat: U, lift: 3 }]),
    S('Remove the timing cover', '3/8" socket', 'Unbolt the timing cover from the front of the block.', [{ id: 'timingcover', tray: [-64, -10], quat: [0, 0, Math.PI / 2], lift: 3 }]),
    S('Remove the timing chain & sprockets', 'Cam bolt wrench', 'Line up the timing marks, then slide both sprockets and the chain off together.', [{ id: 'timingset', tray: [-88, -8], quat: [0, 0, Math.PI / 2], lift: 3 }]),
    S('Remove the cylinder heads', 'Torque wrench (reverse sequence)', 'Loosen the head bolts in reverse of the torque sequence and lift each heavy head off. The pistons are now visible — try Run mode!', [{ id: 'head-a', tray: [-70, -56], quat: U, lift: 4 }, { id: 'head-b', tray: [-10, -56], quat: U, lift: 4 }]),
    S('Remove the lifters', 'Magnetic lifter tool', 'Pull the 16 lifters out of their bores in the valley, keeping them in order.', [{ id: 'lifters', tray: [-50, 44], quat: U, lift: 3 }]),
    S('Remove the camshaft', 'Cam handle', 'Slide the camshaft forwards out of its bearings — carefully, so the lobes don\'t nick the bearings.', [{ id: 'camshaft', tray: [48, -70], quat: U, lift: 3 }]),
    { type: 'pose', title: 'Roll the engine upside-down', tool: 'Engine stand', desc: 'The stand pivots on the crank axis; roll the block over so the oil pan faces up.', fn: roll },
    S('Remove the oil pan', '5/16" socket', 'Unbolt the shallow dry-sump pan to expose the crank and rod caps.', [{ id: 'sump', tray: [46, -38], lift: 4 }]),
    { type: 'pose', title: 'Roll the engine back upright', tool: 'Engine stand', desc: 'With the rod caps removed from below, roll the block upright so the pistons can be pushed out through the deck.', fn: t => roll(1 - t) },
    S('Remove pistons & rods — bank A (1-3-5-7)', 'Hammer handle · rod bolt boots', 'Push each piston and rod up and out of its bore.', [0, 2, 4, 6].flatMap((ci, k) => [
      { id: `piston-${ci + 1}`, tray: [-44 + k * 11, -42], quat: U, lift: 3 }, { id: `rod-${ci + 1}`, tray: [-88, -22 - k * 6.5], quat: ROD, lift: 3 }])),
    S('Remove pistons & rods — bank B (2-4-6-8)', 'Hammer handle · rod bolt boots', 'Same for the even-numbered bank.', [1, 3, 5, 7].flatMap((ci, k) => [
      { id: `piston-${ci + 1}`, tray: k < 2 ? [0 + k * 11, -42] : [-44 + (k - 2) * 11, -30], quat: U, lift: 3 }, { id: `rod-${ci + 1}`, tray: [-62, -22 - k * 6.5], quat: ROD, lift: 3 }])),
    { type: 'pose', title: 'Roll upside-down again', tool: 'Engine stand', desc: 'Roll the block over to reach the main bearing caps.', fn: roll },
    S('Remove the crankshaft', 'Torque wrench · crank sling', 'Unbolt the main caps and lift the crank out. Teardown complete — the bare block is left on the stand.', [{ id: 'crank', tray: [46, -55], quat: U, lift: 4, dur: 2 }]),
  ];

  // ---------- running
  const run = makeRunner({ idle: 1600, max: 9500, slow: 40, spool: 2.2 });
  const model = {
    key: 'v8', title: 'Stock-car V8', tab: 'Race V8', stage, parts, steps, explodeScale: 3,
    matSize: { w: 240, h: 140, x: 20, z: -4 },
    camera: { pos: [-48, 72, 82], target: [2, 22, 0] }, wide: { pos: [20, 190, 120], target: [20, 0, -4] },
    intro: {
      cat: 'Race car · stock-car V8',
      h: 'What\'s inside a stock-car V8?',
      p: 'A 5.86-litre naturally-aspirated pushrod V8 like those in NASCAR Cup cars: old-school layout (one camshaft in the block, two valves per cylinder) built to modern race standards. Compare it with the F1 V6 — same job, opposite philosophy.',
    },
    specs: [
      ['Layout', '90° V8, pushrod (OHV), 2 valves/cyl'], ['Displacement', '358 cu in (5.86 L)'], ['Bore × stroke', '4.185 × 3.25 in (106 × 83 mm)'],
      ['Rev range', '≈ 9,000 – 10,000 rpm'], ['Aspiration', 'Naturally aspirated'], ['Power', '≈ 510 – 750 hp (track-dependent spacer)'],
      ['Compression', '12 : 1'], ['Fuel', 'E15 race fuel, port injection'],
    ],
    tick(dt, td, r) {
      const crankIn = !core.crank.userData.removed;
      const th = run.step(dt, td.busy ? { on: false, throttle: 0 } : r, crankIn);
      core.pose(th, { running: run.rpm > 200, crankIn });
      if (!cam.userData.removed) cam.rotation.x = th / 2;
      if (!tset.userData.removed) { sprCrank.rotation.x = th; sprCam.rotation.x = th / 2; }
      if (!fd.userData.removed) for (const { p, ratio } of pulleys) p.rotation.x = th / ratio;
      const L = v => core.lift(v.i, th)[v.side];
      if (!lifters.userData.removed) for (const { m, v, base } of lifterObjs) m.position.copy(base).addScaledVector(v.dir, L(v) * .55);
      for (const { m, v, base, part } of pushSets) if (!part.userData.removed) m.position.copy(base).addScaledVector(v.dir, L(v) * .55);
      for (const { piv, v, part } of valveSets) if (!part.userData.removed) piv.rotation.x = v.sg * L(v) * .19;
      for (const { o, v, head } of valveObjs) if (!head.userData.removed) o.position.y = D - L(v) * .95;
    },
    live() {
      const rpm = run.rpm, hp = rpm > 0 ? 670 * Math.min(1, Math.pow(rpm / 9000, 1.3)) * (.2 + .8 * run.throttle) : 0;
      return {
        on: run.on, rpm, theta: run.theta,
        gauges: [
          ['Engine speed', Math.round(rpm).toLocaleString(), 'rpm'],
          ['Power', Math.round(hp), 'hp'],
          ['Firing pulses', Math.round(rpm / 60 * 4), 'per s'],
          ['Mean piston speed', (2 * .0826 * rpm / 60).toFixed(1), 'm/s'],
          ['Cam speed', Math.round(rpm / 2).toLocaleString(), 'rpm'],
          ['Valve events', Math.round(rpm / 2 / 60 * 16), 'per s'],
        ],
        audio: { kind: 'piston', fire: rpm / 60 * 4, rpm, throttle: run.throttle, crossPlane: true },
        cycle: pistonCycle(core, run.theta, ORDER),
      };
    },
    runTip: 'Pull the intake, valve covers and heads, then run it: you can watch the cam → lifter → pushrod → rocker → valve chain move.',
  };
  return model;
}
function ti() { return mat(0x8c8a80, .35, .8); }

// closed belt / chain path wrapping circles [y, z, r] in the plane x = px (2-D convex hull of the pulleys)
function beltLoop(px, circles) {
  const pts = [];
  for (const [y, z, r] of circles) for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2; pts.push([y + r * Math.cos(a), z + r * Math.sin(a)]); }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const hull = lo.slice(0, -1).concat(up.slice(0, -1));
  return new THREE.CatmullRomCurve3(hull.map(([y, z]) => new THREE.Vector3(px, y, z)), true, 'catmullrom', .05);
}
