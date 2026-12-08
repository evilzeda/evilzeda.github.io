// Shared reciprocating-engine core: block with real bores, pistons, con-rods, crankshaft,
// combustion flashes and valve timing — all driven by true slider-crank kinematics and a firing order.
//
// Conventions (engine root frame, units ≈ cm):
//   crank axis = x (front = −x), crank centre = origin.
//   A bank angle β tilts a cylinder axis from +y towards +z.  bankFrame(β) is a Group rotated by β about x,
//   so inside it "+y" is straight up the bore and the deck sits at y = D.
import * as THREE from 'three';
import { box, at, cylX, boredBlock } from './util.js';

const TAU = Math.PI * 2;
export const mod = (a, m) => ((a % m) + m) % m;

export function bankFrame(beta, ...kids) {
  const g = new THREE.Group(); g.rotation.x = beta; kids.forEach(k => g.add(k)); return g;
}
// bank-local point → engine-root point
export function fromBank(beta, x, y, z) {
  const c = Math.cos(beta), s = Math.sin(beta);
  return [x, y * c - z * s, y * s + z * c];
}

/**
 * spec = {
 *   cyls: [{ x, bank }]           cylinder positions (x along crank) and bank angle (rad)
 *   order: [i0, i1, ...]          firing order as cylinder indices
 *   bore, r (half stroke), L (rod centres), pinH (pin → crown), skirt, rodW, mainR, pinR,
 *   blockBottom                   bank-local y where the bank casting starts
 *   wall                          wall thickness around the bores
 *   crankcase: { bottom, width }  crankcase box (root frame)
 *   m: { block, piston, ring, rod, crank, pin }
 *   reg(obj, id, info)
 * }
 */
export function buildCore(root, spec) {
  const { cyls, order, bore, r, L, pinH, skirt, rodW, mainR, pinR, m, reg } = spec;
  const N = cyls.length;
  const D = r + L + pinH + .15;                          // deck height (bank frame)
  const slot = new Array(N); order.forEach((ci, j) => (slot[ci] = j));
  const fireAt = cyls.map((c, i) => (slot[i] * 2 * TAU) / N);     // crank angle of each cylinder's power TDC
  const pinAng = cyls.map((c, i) => mod(c.bank - fireAt[i], TAU)); // crank-pin angle in crank frame

  // ---------- block: one bored casting per bank + crankcase walls
  const banks = [...new Set(cyls.map(c => c.bank))];
  const xs = cyls.map(c => c.x), x0 = Math.min(...xs) - bore / 2 - spec.wall - 1, x1 = Math.max(...xs) + bore / 2 + spec.wall + 1;
  const len = x1 - x0, cx = (x0 + x1) / 2;
  const block = new THREE.Group();
  const bankW = bore + spec.wall * 2;
  for (const b of banks) {
    const holes = cyls.filter(c => c.bank === b).map(c => ({ x: c.x - cx, z: 0, r: bore / 2 }));
    const bb = boredBlock(len, bankW, D - spec.blockBottom, holes, m.block);
    bb.position.set(cx, spec.blockBottom, 0);
    block.add(bankFrame(b, bb));
  }
  const cc = spec.crankcase, top = spec.blockBottom * .8;
  const H = top - cc.bottom, cy = (top + cc.bottom) / 2;
  block.add(at(box(1.4, H, cc.width, m.block), x0 - .7, cy, 0), at(box(1.4, H, cc.width, m.block), x1 + .7, cy, 0));
  block.add(at(box(len + 2.8, H, .9, m.block), cx, cy, cc.width / 2 - .45), at(box(len + 2.8, H, .9, m.block), cx, cy, -cc.width / 2 + .45));
  // main-bearing bulkheads (visible from below once the sump is off)
  const mains = [x0 + .6, ...cyls.filter((c, i) => i < N && c.bank === banks[0]).map(c => c.x + (spec.mainOffset ?? -bore / 2 - .3)).slice(1), x1 - .6];
  for (const mx of mains) block.add(at(box(1.1, top - mainR * .3, cc.width - 1.6, m.block), mx, (top + mainR * .3) / 2, 0));   // upper saddles only, so the crank lifts out
  root.add(block);

  // ---------- crankshaft
  const crank = new THREE.Group();
  crank.add(cylX(mainR, len + 3, m.crank, 28));
  const webT = .7;
  cyls.forEach((c, i) => {
    const piv = new THREE.Group(); piv.position.x = c.x; piv.rotation.x = pinAng[i];
    piv.add(at(cylX(pinR, rodW + .1, m.pin, 24), 0, r, 0));
    for (const sgn of [-1, 1]) {
      const wx = sgn * (rodW / 2 + webT / 2 + .05);
      piv.add(at(box(webT, r + mainR * 1.9, mainR * 2.3, m.crank), wx, r / 2, 0));
      piv.add(at(box(webT, r * .95, mainR * 3.6, m.crank), wx, -r * .55, 0));    // counterweight
    }
    crank.add(piv);
  });
  crank.add(at(cylX(mainR * 1.25, 2.2, m.crank), x0 - 2.2, 0, 0));               // nose
  crank.add(at(cylX(mainR * 2.2, .8, m.crank, 32), x1 + 1.2, 0, 0));             // rear flange
  root.add(crank);

  // ---------- pistons, rods, flashes
  const pistons = [], rods = [], flashes = [];
  const br = bore / 2 - .06;
  cyls.forEach((c, i) => {
    // piston: wrapper (part) → slider (moves along bore)
    const slider = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(br, br, pinH + skirt, 32), m.piston);
    body.position.y = (pinH - skirt) / 2; body.castShadow = true; slider.add(body);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(br * .92, br, .25, 32), m.piston); crown.position.y = pinH + .12; slider.add(crown);
    for (let k = 0; k < 3; k++) slider.add(at(new THREE.Mesh(new THREE.CylinderGeometry(br + .015, br + .015, .1, 32), m.ring), 0, pinH - .35 - k * .3, 0));
    slider.add(cylX(pinR * .7, bore * .82, m.pin, 16));
    const pw = bankFrame(c.bank, slider); pw.position.x = c.x;
    root.add(pw); pistons.push({ obj: pw, slider });

    const piv = new THREE.Group();
    piv.add(cylX(pinR * 1.75, rodW * .92, m.rod, 24));
    piv.add(at(box(rodW * .42, L - pinR * 2.4, pinR * .95, m.rod), 0, L / 2, 0));
    piv.add(at(box(rodW * .7, L * .18, pinR * 1.3, m.rod), 0, pinR * 1.9, 0));
    piv.add(at(cylX(pinR * 1.05, rodW * .6, m.rod, 18), 0, L, 0));
    const rw = bankFrame(c.bank, piv); rw.position.x = c.x;
    root.add(rw); rods.push({ obj: rw, piv });

    const fm = new THREE.MeshBasicMaterial({ color: 0xffa640, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const f = new THREE.Mesh(new THREE.SphereGeometry(bore * .36, 20, 12), fm);
    f.scale.y = .45; f.position.set(c.x, D + .35, 0);
    root.add(bankFrame(c.bank, f)); flashes.push(f);
  });
  const fireLight = new THREE.PointLight(0xff9a3c, 0, 40, 1.6); root.add(fireLight);

  // ---------- kinematics
  const sOf = psi => r * Math.cos(psi) + Math.sqrt(L * L - r * r * Math.sin(psi) ** 2);
  function pose(theta, { running = false, crankIn = true } = {}) {
    if (crankIn) crank.rotation.x = theta;
    let best = 0, bestI = -1;
    cyls.forEach((c, i) => {
      const psi = theta - fireAt[i];
      const s = sOf(psi);
      const P = pistons[i], R = rods[i];
      if (!P.obj.userData.removed) P.slider.position.y = s;
      if (!R.obj.userData.removed) {
        const py = r * Math.cos(psi), pz = r * Math.sin(psi);
        R.piv.position.set(0, py, pz);
        R.piv.rotation.x = Math.atan2(-pz, s - py);
      }
      const ph = mod(psi, 2 * TAU), k = running && !P.obj.userData.removed && ph < 1.1 ? 1 - ph / 1.1 : 0;
      flashes[i].material.opacity = k * .95; flashes[i].visible = k > 0.01;
      if (k > best) { best = k; bestI = i; }
    });
    if (bestI >= 0) { flashes[bestI].getWorldPosition(fireLight.position); root.worldToLocal(fireLight.position); }
    fireLight.intensity = best * 60;
  }
  // 4-stroke phase of cylinder i: 0 power, 1 exhaust, 2 intake, 3 compression
  const stroke = (i, theta) => Math.floor(mod(theta - fireAt[i], 2 * TAU) / Math.PI);
  // valve lift (0..1) for intake / exhaust of cylinder i
  function lift(i, theta) {
    const ph = mod(theta - fireAt[i], 2 * TAU);
    const win = (a, b) => (ph > a && ph < b ? Math.sin(((ph - a) / (b - a)) * Math.PI) : 0);
    return { ex: win(Math.PI * .8, Math.PI * 2.08), in: win(Math.PI * 1.92, Math.PI * 3.2) };
  }
  return { D, x0, x1, len, cx, bankW, block, crank, pistons, rods, flashes, fireAt, pinAng, pose, stroke, lift, N };
}

// rpm dynamics + crank angle integration shared by the piston engines
export function makeRunner({ idle, max, slow, spool = 3 }) {
  const st = { rpm: 0, theta: 0, on: false, throttle: 0 };
  st.step = (dt, run, canTurn) => {
    st.on = run.on && canTurn;
    st.throttle = run.throttle;
    const target = st.on ? idle + (max - idle) * Math.pow(run.throttle, 1.25) : 0;
    const k = target > st.rpm ? spool : spool * 1.6;
    st.rpm += (target - st.rpm) * Math.min(1, dt * k);
    if (st.rpm < 5 && !st.on) st.rpm = 0;
    st.theta += ((st.rpm / 60) * TAU / slow) * dt;
    return st.theta;
  };
  return st;
}

export const STROKES = ['Power', 'Exhaust', 'Intake', 'Compression'];
export const STROKE_DESC = [
  'Spark/fuel ignites at top dead centre → pressure shoves the piston down. This is the only stroke that makes work.',
  'Exhaust valves open; the rising piston pushes burnt gas out into the exhaust.',
  'Intake valves open; the falling piston draws in fresh air (and fuel).',
  'Both valves shut; the rising piston squeezes the charge so it burns hard and fast.',
];
