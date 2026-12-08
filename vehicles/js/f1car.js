// 2026-rules Formula 1 car. Built in metres inside `root` (scaled by K). Car faces +x.
import * as THREE from 'three';
import { mat, box, cyl, at, group, tube, labelTex, labeledBox, taperBox, wing, wheelZ, cylX } from './util.js';
import { f1Sim } from './physics.js';
import { buildTrack } from './sim.js';

const K = 10;

export function buildF1Car() {
  const stage = new THREE.Group(), root = new THREE.Group(); root.scale.setScalar(K); stage.add(root);
  const decor = new THREE.Group(); stage.add(decor);
  const parts = {};
  const reg = (obj, id, info) => { obj.userData.partId = id; parts[id] = { id, obj, ...info }; return obj; };

  const carbon = mat(0x1a1c20, .42, .35), livery = mat(0x1f5aa6, .35, .45), accent = mat(0xff7a1a, .4, .2), white = mat(0xeef1f4, .4, .2);
  const steel = mat(0xa8adb3, .3, .9), ti = mat(0x8e8a80, .35, .8), alu = mat(0xb9bdc3, .35, .8), rubber = mat(0x18191b, .85, 0), rimM = mat(0x2b2e33, .35, .7);
  const discM = mat(0x3a3330, .6, .3, { emissive: 0xff4400, emissiveIntensity: 0 }), radM = mat(0x9aa3ab, .4, .7), gold = mat(0xd8aa45, .25, 1);
  const T = (x, z) => [x * K, z * K];

  // ---------------- fixed: floor, monocoque, halo
  const floor = group(taperBox(-1.55, 1.45, 1.5, .04, 1.1, .04, carbon, .05), taperBox(-1.55, -2.05, 1.0, .04, .95, .04, carbon, .05, .33));
  floor.add(taperBox(-1.5, 1.4, .3, .012, .3, .012, mat(0x8a6a3a, .7, .1), .025));         // plank
  for (const z of [-.35, 0, .35]) floor.add(at(box(.5, .28, .015, carbon), -1.8, .2, z));    // diffuser strakes
  root.add(reg(floor, 'floor', {
    name: 'Floor & diffuser', cat: 'Aerodynamics',
    desc: 'The biggest downforce generator on the car. Air squeezed under the floor speeds up, its pressure drops and the car is sucked to the track ("ground effect"). The diffuser at the back slows the air down again so it rejoins the wake smoothly. The wooden-coloured strip is the plank: if it wears too thin the car is disqualified.',
    facts: ['2026 floors are flatter and narrower (−150 mm) than 2022–25, cutting downforce by about 30%.'],
    phys: [
      ['p + ½ρv² = const', 'Bernoulli: where the air speeds up under the floor, static pressure p falls.'],
      [`A<sub>1</sub>v<sub>1</sub> = A<sub>2</sub>v<sub>2</sub>`, 'Continuity: a smaller gap (area A) forces faster flow v — so ride height changes downforce.'],
      [`F<sub>L</sub> = ∫ Δp dA`, 'Downforce is the pressure difference integrated over the whole floor area.'],
    ],
  }));
  const mono = group(taperBox(-.45, 1.9, .8, .58, .42, .4, livery, .45, .4));
  mono.add(taperBox(0, .8, .5, .02, .46, .02, mat(0x0c0d0f, .9, 0), .74, .715));                 // cockpit opening
  mono.add(taperBox(-.45, 1.9, .82, .06, .44, .06, accent, .2, .22));
  mono.add(at(box(.6, .06, .5, carbon), .55, .7, 0));
  root.add(reg(mono, 'mono', {
    name: 'Monocoque (survival cell)', cat: 'Chassis',
    desc: 'A one-piece carbon-fibre tub that the driver sits in. Everything else bolts to it: the front suspension and nose at the front, the power unit at the back. It must survive huge crash tests with no intrusion into the cockpit.',
    facts: ['Carbon composite is ~5× stiffer than steel for its weight.', 'The fuel cell sits inside it directly behind the driver.'],
    phys: [
      ['E / ρ', 'Specific stiffness: carbon fibre ≈ 70–100 GPa ÷ 1.6 g/cm³, far ahead of steel (200 GPa ÷ 7.85).'],
      ['k = GJ / L', 'Torsional stiffness of the chassis — a stiff tub lets the suspension, not the chassis, do the flexing.'],
    ],
  }));
  const halo = group(tube([[-.08, .72, -.27], [.2, .87, -.27], [.47, .9, -.12], [.53, .9, 0], [.47, .9, .12], [.2, .87, .27], [-.08, .72, .27]], .035, ti, 40), tube([[.53, .9, 0], [.66, .82, 0], [.78, .66, 0]], .035, ti, 12));
  root.add(reg(halo, 'halo', {
    name: 'Halo', cat: 'Safety',
    desc: 'A titanium hoop over the cockpit that deflects wheels and debris away from the driver\'s head. It is bolted to the monocoque at three points and is part of the chassis crash structure.',
    facts: ['It weighs only around 7 kg but must carry loads equivalent to the weight of a double-decker bus resting on it.'],
    phys: [['σ = F / A', 'Stress in the tube is the load divided by its cross-section area; titanium keeps σ well below its yield strength (~900 MPa).'], ['F = m a', 'A loose wheel (~10 kg) stopped from 200 km/h in 0.1 m needs F = ½mv²/d ≈ 150 kN.']],
  }));

  // ---------------- nose + front wing
  const nose = group(taperBox(1.9, 2.72, .4, .33, .16, .13, livery, .41, .29), taperBox(2.5, 2.72, .17, .135, .14, .1, accent, .29, .285));
  root.add(reg(nose, 'nose', {
    name: 'Nose (front impact structure)', cat: 'Safety',
    desc: 'A hollow carbon cone that crushes progressively in a frontal crash, absorbing energy so the deceleration on the driver stays survivable. It also carries the front wing.',
    facts: ['It is homologated: teams must pass an FIA crash test before racing it.'],
    phys: [['E = ½ m v²', 'Energy to absorb in a crash.'], ['a = v² / (2d)', 'Average deceleration for crush distance d: doubling d halves the g-load on the driver.']],
  }));
  const fw = new THREE.Group();
  fw.add(wing([{ le: [2.98, .1, -.95], chord: .34, t: .08, c: .06, twist: .12 }, { le: [3.02, .09, 0], chord: .36, t: .08, c: .06, twist: .1 }, { le: [2.98, .1, .95], chord: .34, t: .08, c: .06, twist: .12 }], carbon));
  const fwFlap = new THREE.Group(); fwFlap.position.set(2.66, .16, 0);
  fwFlap.add(wing([{ le: [0, 0, -.93], chord: .2, t: .07, c: .08, twist: .45 }, { le: [0, 0, .93], chord: .2, t: .07, c: .08, twist: .45 }], livery));
  fw.add(fwFlap);
  for (const s of [-1, 1]) fw.add(at(box(.55, .26, .02, carbon), 2.7, .2, s * .96));
  for (const s of [-1, 1]) fw.add(at(box(.18, .16, .02, carbon), 2.65, .22, s * .07));
  root.add(reg(fw, 'frontwing', {
    name: 'Front wing (active)', cat: 'Aerodynamics', explode: .2,
    desc: 'An upside-down aeroplane wing: it pushes the front tyres into the track for grip, and shapes the airflow for the rest of the car. In 2026 its flaps are active: on straights they flatten in X-mode to cut drag, and snap back to Z-mode for corners.',
    facts: ['Run the simulation: watch the flaps change angle at 150 km/h.'],
    phys: [
      [`F<sub>L</sub> = ½ ρ v² S C<sub>L</sub>`, 'Downforce grows with the square of speed: twice as fast → four times the downforce.'],
      [`F<sub>D</sub> = ½ ρ v² S C<sub>D</sub>`, 'Drag follows the same law; X-mode lowers C_L and C_D together.'],
      ['C<sub>L</sub> ≈ 2π α', 'Thin-aerofoil theory: lift coefficient rises with angle of attack α (radians) until the wing stalls.'],
    ],
  }));

  // ---------------- sidepods + radiators
  const radTex = labelTex([''], { w: 64, h: 64, bg: '#9aa3ab' }); // plain
  for (const [tag, s] of [['l', -1], ['r', 1]]) {
    const sp = group(taperBox(.95, -.95, .44, .46, .26, .26, livery, .46, .33));
    sp.add(taperBox(.95, .9, .44, .46, .44, .46, mat(0x0c0d0f, .9, 0), .46));
    sp.add(taperBox(.5, -.6, .02, .04, .02, .04, accent, .69, .5));
    sp.position.z = s * .6;
    root.add(reg(sp, `sidepod-${tag}`, {
      name: `Sidepod (${s < 0 ? 'left' : 'right'})`, cat: 'Bodywork', explode: .4,
      desc: 'Bodywork beside the cockpit that ducts air through the radiators and shapes the flow towards the rear of the car. The inlet size is a constant trade-off: bigger = cooler engine, but more drag.',
      facts: ['Its undercut shape channels air along the floor edge towards the diffuser.'],
      phys: [['ṁ = ρ A v', 'Mass flow of cooling air through the inlet of area A.'], [`F<sub>D,cool</sub> ≈ ṁ Δv`, 'Cooling drag: the momentum the air loses passing through the radiator.']],
    }));
    const rad = group(at(box(.75, .44, .07, radM), 0, 0, 0));
    for (let k = 0; k < 10; k++) rad.add(at(box(.76, .012, .075, alu), 0, -.2 + k * .045, 0));
    rad.add(tube([[.38, .1, 0], [.5, .2, -s * .15], [.6, .3, -s * .3]], .025, mat(0x222428, .7, .1), 10));
    rad.position.set(.15, .44, s * .58); rad.rotation.y = s * .18;
    root.add(reg(rad, `radiator-${tag}`, {
      name: `Radiator (${s < 0 ? 'left' : 'right'})`, cat: 'Cooling', explode: .3,
      desc: 'Water and oil radiators packed inside the sidepods. Air flowing through their fins carries away the heat the power unit cannot turn into work — roughly as much as it delivers to the wheels.',
      facts: [],
      phys: [[`Q̇ = ṁ c<sub>p</sub> ΔT`, 'Heat rejected = air mass flow × specific heat (1005 J/kg·K) × temperature rise.'], ['Q̇ = U A ΔT<sub>lm</sub>', 'Heat-exchanger law: more fin area A or a bigger temperature difference rejects more heat.']],
    }));
  }

  // ---------------- engine cover + airbox
  const ec = group(taperBox(.05, -1.5, .52, .5, .18, .2, livery, .66, .5));
  ec.add(taperBox(-.08, .16, .3, .3, .24, .26, livery, .86, .84), taperBox(.16, .17, .2, .18, .2, .18, mat(0x0c0d0f, .9, 0), .88));
  ec.add(taperBox(-.1, -1.4, .015, .16, .015, .08, livery, .96, .6));
  ec.add(at(labeledBox(.4, .01, .2, livery, labelTex(['LAB'], { w: 256, h: 128, bg: '#1f5aa6', fg: '#ffffff', font: 'bold 70px sans-serif' })), -.45, .86, 0));
  root.add(reg(ec, 'enginecover', {
    name: 'Engine cover & airbox', cat: 'Bodywork', explode: .8,
    desc: 'The bodywork over the power unit. The intake above the driver\'s head is the airbox: it feeds the turbo compressor with air that is already slightly pressurised by the car\'s speed (ram effect). Its structure doubles as the roll hoop.',
    facts: ['The roll hoop must survive a load of several tonnes in a rollover test.'],
    phys: [['Δp = ½ ρ v²', 'Ram pressure at the airbox: ≈ 3.8 kPa at 300 km/h — free boost before the turbo even starts working.']],
  }));

  // ---------------- power unit (link to engine lab)
  const pu = group(at(box(.6, .3, .34, alu), -.8, .42, 0));
  for (const s of [-1, 1]) { const b = at(box(.62, .2, .16, carbon), -.8, .6, s * .12); b.rotation.x = -s * .7; pu.add(b); }
  pu.add(at(cylX(.09, .14, mat(0x6b5a4c, .5, .7), 18), -1.17, .56, 0), at(cylX(.09, .12, alu, 18), -1.04, .56, 0));
  pu.add(tube([[-.8, .48, .22], [-1.0, .42, .22], [-1.15, .52, .06]], .03, gold, 16), tube([[-.8, .48, -.22], [-1.0, .42, -.22], [-1.15, .52, -.06]], .03, gold, 16));
  pu.add(at(cylX(.11, .3, mat(0x6d7178, .45, .75), 24), -.75, .32, -.28));
  root.add(reg(pu, 'pu', {
    name: 'Power unit (1.6 L V6 turbo + MGU-K)', cat: 'Powertrain', explode: .5,
    desc: 'The hybrid power unit: a 1.6-litre turbocharged V6 making about 400 kW plus the MGU-K electric motor adding up to 350 kW. It is a stressed member: the gearbox and rear suspension hang off its back.',
    facts: ['Roughly 50% of the total power is electric under the 2026 rules.'],
    link: { href: '../engines/#f1', label: 'Take this engine apart in the Engine Lab →' },
    phys: [['P = τ ω', 'Power = torque × angular speed. At 12,000 rpm (ω = 1,257 rad/s), 400 kW needs only ≈ 318 N·m.'], [`η = P / (ṁ<sub>f</sub> · LHV)`, 'Thermal efficiency: F1 engines convert over 50% of the fuel\'s energy into work.']],
  }));

  // ---------------- gearbox + rear crash structure
  const gb = group(taperBox(-1.1, -1.9, .34, .32, .24, .24, carbon, .34, .3), taperBox(-1.9, -2.35, .2, .16, .12, .1, carbon, .3, .3), at(box(.04, .06, .12, new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: .6 })), -2.37, .3, 0));
  root.add(reg(gb, 'gearbox', {
    name: 'Gearbox (8-speed seamless) & rear crash structure', cat: 'Powertrain', explode: .3,
    desc: 'An 8-speed sequential gearbox in a carbon casing. "Seamless" shifts pre-select the next gear so drive is never interrupted (shifts in a few milliseconds). The rear impact structure and rain light are bolted to its back.',
    facts: ['The rear suspension and the rear wing pylon mount to the gearbox case.'],
    phys: [[`ω<sub>out</sub> = ω<sub>in</sub> / i`, 'A gear ratio i trades speed for torque…'], [`τ<sub>out</sub> = τ<sub>in</sub> · i · η`, '…and multiplies torque by the same factor (minus small losses η ≈ 0.97).'], ['v = ω r', 'Road speed from wheel spin rate and tyre radius r.']],
  }));

  // ---------------- fuel cell + energy store + seat + steering wheel
  const fuel = group(at(box(.4, .38, .6, mat(0x3c3f44, .8, .1)), -.22, .42, 0));
  root.add(reg(fuel, 'fueltank', {
    name: 'Fuel cell', cat: 'Powertrain', explode: 1.2,
    desc: 'A puncture-proof Kevlar-reinforced rubber bag inside the monocoque, directly behind the driver. It holds the whole race\'s fuel, since refuelling is banned.',
    facts: ['2026 fuel is 100% sustainable; the target race fuel load is about 70 kg.'],
    phys: [['E = m · LHV', 'Stored energy: 70 kg × ~43 MJ/kg ≈ 3 GJ.'], ['ΔCoG = m<sub>f</sub> Δx / m', 'As fuel burns off, the car gets lighter and its balance shifts forward.']],
  }));
  const es = group(at(labeledBox(.45, .1, .5, mat(0x2b2e34, .5, .3), labelTex(['ES ⚡'], { w: 256, h: 128, bg: '#2b2e34', fg: '#ffcf33', font: 'bold 60px monospace' })), -.22, .17, 0));
  root.add(reg(es, 'battery', {
    name: 'Energy Store (battery)', cat: 'Hybrid system', explode: .6,
    desc: 'The lithium-ion battery sits under the fuel cell, low in the car. It stores energy harvested by the MGU-K under braking and releases it on the straights.',
    facts: [],
    phys: [['P = V I', 'At ~800 V, 350 kW means ≈ 440 A.'], [`P<sub>loss</sub> = I² R`, 'Resistive heating grows with the square of current — hence liquid cooling.'], ['E = ∫ P dt', 'Energy = power × time: 350 kW for 10 s = 3.5 MJ.']],
  }));
  const seat = group(taperBox(.1, .65, .44, .06, .4, .06, carbon, .18, .14), taperBox(.05, .12, .44, .45, .4, .4, carbon, .36, .34));
  root.add(reg(seat, 'seat', {
    name: 'Driver\'s seat', cat: 'Cockpit', explode: 1,
    desc: 'A carbon shell moulded exactly to the driver\'s body, so it holds them firmly against cornering and braking loads. In a crash it is lifted out with the driver still strapped in.',
    facts: [],
    phys: [['F = m a', 'Under 6 g braking a 70 kg driver presses into the belts with ~4 kN.'], ['a = v² / r', 'Cornering at 250 km/h on a 150 m radius = 3.3 g sideways.']],
  }));
  const sw = group(at(box(.04, .16, .28, carbon), .86, .64, 0), at(box(.02, .06, .12, mat(0x111316, .3, .2, { emissive: 0x3ddc84, emissiveIntensity: .35 })), .89, .66, 0));
  for (const s of [-1, 1]) sw.add(at(box(.05, .14, .05, rubber), .86, .6, s * .13));
  root.add(reg(sw, 'steering', {
    name: 'Steering wheel', cat: 'Cockpit', explode: 1.4,
    desc: 'More a computer than a wheel: dozens of buttons and rotaries for brake balance, differential, energy modes and the radio, plus the clutch and shift paddles behind it.',
    facts: ['Turning lock to lock is less than a full turn — very quick steering.'],
    phys: [['τ = F r', 'Steering torque: the driver\'s force F at the rim radius r (power steering helps).']],
  }));

  // ---------------- suspension (front pushrod, rear pullrod)
  for (const [tag, x, name] of [['f', 1.7, 'Front suspension (pushrod)'], ['r', -1.7, 'Rear suspension (pullrod)']]) {
    const g = new THREE.Group(), cx = tag === 'f' ? 1.55 : -1.45;
    for (const s of [-1, 1]) {
      const up = [x, .36, s * .68];
      g.add(at(box(.08, .26, .05, ti), x, .36, s * .66));                                                          // upright
      for (const [y0, y1] of [[.24, .26], [.5, .48]]) {
        g.add(tube([[cx - .18, y0, s * .2], [x, y1, s * .64]], .014, carbon, 4), tube([[cx + .18, y0, s * .2], [x, y1, s * .64]], .014, carbon, 4));
      }
      g.add(tube(tag === 'f' ? [[x, .26, s * .6], [cx, .62, s * .18]] : [[x, .5, s * .6], [cx, .22, s * .16]], .016, ti, 4));
      g.add(tube([[x - .05, .36, s * .64], [x - .05, .4, s * .22]], .012, carbon, 4));                                // track rod
    }
    root.add(reg(g, `susp-${tag}`, {
      name, cat: 'Suspension', explode: .3,
      desc: 'Double wishbones locate each wheel; a push- or pull-rod transfers wheel movement to rockers, springs (torsion bars) and dampers hidden inside the chassis. Stiff springs keep the floor at the right height for ground effect.',
      facts: ['Wishbones are carbon-fibre aerofoils, so even the suspension makes (a little) downforce.'],
      phys: [['F = k x', 'Spring force is stiffness × compression.'], [`f<sub>n</sub> = (1/2π) √(k / m)`, 'Natural frequency of each corner; race cars run ~4–6 Hz vs ~1–1.5 Hz on road cars.'], [`k<sub>wheel</sub> = k<sub>spring</sub> · MR²`, 'The rocker\'s motion ratio MR changes the stiffness the wheel feels.']],
    }));
  }

  // ---------------- wheels + brakes
  const wheels = [], discs = [];
  for (const [tag, x, s, w] of [['fl', 1.7, -1, .28], ['fr', 1.7, 1, .28], ['rl', -1.7, -1, .36], ['rr', -1.7, 1, .36]]) {
    const wh = wheelZ(.36, w, rubber, rimM, 10);
    wh.add(at(new THREE.Mesh(new THREE.TorusGeometry(.33, .008, 6, 40), mat(0xffd400, .5, 0)), 0, 0, s * w * .47));
    wh.position.set(x, .36, s * .8); wheels.push(wh);
    const name = { fl: 'front-left', fr: 'front-right', rl: 'rear-left', rr: 'rear-right' }[tag];
    root.add(reg(wh, `wheel-${tag}`, {
      name: `Wheel & tyre (${name})`, cat: 'Wheels', explode: 0,
      desc: '18-inch magnesium wheel with a Pirelli slick. All the forces that move, stop and turn the car pass through four contact patches each about the size of a postcard. A single central nut lets pit crews change all four in about two seconds.',
      facts: ['Front tyres are 25 mm narrower and rears 30 mm narrower in 2026.', 'Tyres work best in a narrow temperature window (~100 °C).'],
      phys: [['F ≤ μ N', 'Maximum grip = friction coefficient × normal load (μ ≈ 1.5–1.8 for a hot slick).'], ['v = ω r', 'At 340 km/h a 0.36 m tyre spins ≈ 2,500 rpm.'], [`E<sub>rot</sub> = ½ I ω²`, 'Spinning wheels store energy too, which is why light wheels help acceleration.']],
    }));
    const br = group(at(cyl(.17, .032, discM, 32).rotateX(Math.PI / 2), 0, 0, 0), at(box(.12, .16, .06, accent), .12, .06, 0), at(cyl(.2, .1, carbon, 24, .22).rotateX(Math.PI / 2), 0, 0, -s * .05));
    br.position.set(x, .36, s * (.8 - w / 2 - .06)); discs.push(br);
    root.add(reg(br, `brake-${tag}`, {
      name: `Brake (${name})`, cat: 'Brakes', explode: 0,
      desc: 'Carbon-carbon discs squeezed by 6-piston calipers. They work best between about 400 °C and 1,000 °C and glow orange under heavy braking. The rear brakes are "brake-by-wire": the MGU-K does part of the braking while harvesting energy.',
      facts: ['Each disc has over 1,000 tiny cooling holes drilled into it.'],
      phys: [['E = ½ m v²', 'Braking from 330 to 80 km/h dissipates ≈ 3.2 MJ — in about 2 seconds (≈ 1.6 MW).'], ['ΔT = E / (m c)', 'Temperature rise of a ~1 kg disc: heat capacity limits how hard you can brake lap after lap.'], ['τ = μ F r', 'Brake torque = pad friction × clamp force × effective radius.']],
    }));
  }

  // ---------------- rear wing (active)
  const rw = new THREE.Group();
  rw.add(wing([{ le: [-1.98, .82, -.5], chord: .32, t: .1, c: .07, twist: .1 }, { le: [-1.98, .82, .5], chord: .32, t: .1, c: .07, twist: .1 }], carbon));
  const rwFlap = new THREE.Group(); rwFlap.position.set(-2.2, .92, 0);
  rwFlap.add(wing([{ le: [0, 0, -.49], chord: .2, t: .08, c: .08, twist: .55 }, { le: [0, 0, .49], chord: .2, t: .08, c: .08, twist: .55 }], livery));
  rw.add(rwFlap);
  rw.add(wing([{ le: [-1.9, .38, -.42], chord: .2, t: .1, c: .05, twist: .1 }, { le: [-1.9, .38, .42], chord: .2, t: .1, c: .05, twist: .1 }], carbon));
  for (const s of [-1, 1]) rw.add(at(taperBox(-1.88, -2.42, .02, .7, .02, .7, carbon, .7), 0, 0, s * .51));
  rw.add(tube([[-1.6, .34, 0], [-1.9, .6, 0], [-2.0, .9, 0]], .025, carbon, 8));
  root.add(reg(rw, 'rearwing', {
    name: 'Rear wing (active, three-element)', cat: 'Aerodynamics', explode: .6,
    desc: 'Generates rear downforce for traction and stability. In 2026 the upper flap opens on straights (X-mode) to shed drag, replacing the old DRS, and closes automatically under braking (Z-mode). The small lower element is the beam wing, which helps the diffuser work.',
    facts: ['F1 says 2026 cars have ~30% less downforce and ~55% less drag than the previous generation.'],
    phys: [[`F<sub>L</sub> = ½ ρ v² S C<sub>L</sub>`, 'Downforce on the rear axle.'], [`P<sub>D</sub> = F<sub>D</sub> v`, 'Power spent fighting drag grows with v³ — why opening the flap is worth ~20 km/h.'], ['L / D', 'Efficiency: how much downforce you get per newton of drag.']],
  }));

  // ---------------- stands (decor, rise in the first step)
  const standM = mat(0x2f6fb0, .55, .3), stands = [];
  for (const x of [1.1, -1.2]) { const s = at(box(.4, 1, 1.0, standM), x, 0, 0); s.scale.y = .001; root.add(s); stands.push(s); }
  // put decor inside root so it moves with the car in the workshop only
  const lift = t => { root.position.y = .33 * K * t; stands.forEach(s => { const h = .33 * t + .03; s.scale.y = t > .001 ? h : .001; s.position.y = -.33 * t + h / 2; s.visible = t > .001; }); };

  // ---------------- steps
  const S = (title, tool, desc, items) => ({ type: 'parts', title, tool, desc, items });
  const U = [0, 0, 0];
  const steps = [
    { type: 'pose', title: 'Lift the car onto stands', tool: 'Front & rear jacks · stands', desc: 'Jack the car up front and rear and lower it onto stands so the wheels hang free.', fn: lift },
    S('Remove the front wing', 'Wing nuts · 2 people', 'Undo the fixings and slide the front wing assembly forward off the nose.', [{ id: 'frontwing', tray: T(5.4, 0), lift: 4 }]),
    S('Remove the nose', 'Quick-release pins', 'Release the nose pins and pull the impact structure off the front bulkhead.', [{ id: 'nose', tray: T(4.8, 2.6), lift: 4 }]),
    S('Remove the rear wing', '8 mm hex', 'Unbolt the swan-neck pylon and endplates; lift the rear wing off.', [{ id: 'rearwing', tray: T(-4.4, 0), lift: 4 }]),
    S('Remove the engine cover', 'Quarter-turn fasteners', 'Pop the fasteners and lift the engine cover and airbox off the car.', [{ id: 'enginecover', tray: T(-1.8, 3.4), lift: 5 }]),
    S('Remove the sidepod covers', 'Quarter-turn fasteners', 'Lift off both sidepod bodywork panels to expose the radiators.', [{ id: 'sidepod-l', tray: T(.6, -3.4), lift: 4 }, { id: 'sidepod-r', tray: T(.6, 3.4), lift: 4 }]),
    S('Remove the radiators', 'Hose clamps · coolant tray', 'Drain the coolant and oil, unclip the hoses and lift out both radiators.', [{ id: 'radiator-l', tray: T(2.4, -3.4), quat: U, lift: 4 }, { id: 'radiator-r', tray: T(2.4, 3.4), quat: U, lift: 4 }]),
    S('Remove the wheels', 'Wheel gun', 'One central nut per wheel — the pit crew does all four in about 2 seconds.', [
      { id: 'wheel-fl', tray: T(3.6, -1.9), lift: 3 }, { id: 'wheel-fr', tray: T(3.6, 1.9), lift: 3 }, { id: 'wheel-rl', tray: T(-3.2, -1.9), lift: 3 }, { id: 'wheel-rr', tray: T(-3.2, 1.9), lift: 3 }]),
    S('Remove the brake assemblies', 'Brake tools', 'Unbolt the calipers and pull the discs and ducts off each upright.', [
      { id: 'brake-fl', tray: T(-4.6, 3.4), lift: 3 }, { id: 'brake-fr', tray: T(-3.9, 3.4), lift: 3 }, { id: 'brake-rl', tray: T(-4.6, -3.4), lift: 3 }, { id: 'brake-rr', tray: T(-3.9, -3.4), lift: 3 }]),
    S('Remove the front suspension', 'Torque wrench', 'Unbolt the wishbones, push-rods and uprights from the monocoque.', [{ id: 'susp-f', tray: T(5.2, -2.7), lift: 3 }]),
    S('Remove the rear suspension', 'Torque wrench', 'Unbolt the rear wishbones and pull-rods from the gearbox case.', [{ id: 'susp-r', tray: T(-5.8, 0), lift: 3 }]),
    S('Remove the steering wheel', 'Quick-release hub', 'Pull the quick-release collar and lift the wheel off its column.', [{ id: 'steering', tray: T(4.6, -4.5), lift: 3 }]),
    S('Remove the seat', 'Hands', 'Lift the moulded seat straight up out of the cockpit.', [{ id: 'seat', tray: T(2.7, -4.6), lift: 4 }]),
    S('Remove the gearbox', 'Gearbox trolley', 'Undo the bellhousing studs and roll the gearbox and crash structure off the back of the engine.', [{ id: 'gearbox', tray: T(-2.2, -4.5), lift: 3 }]),
    S('Remove the power unit', 'Engine crane', 'Disconnect HV cables, fuel and cooling lines, undo the chassis studs and lift the power unit out.', [{ id: 'pu', tray: T(-.2, -4.6), lift: 4 }]),
    S('Remove the fuel cell', 'Access hatch', 'Drain the cell and pull the flexible bladder out through the hatch.', [{ id: 'fueltank', tray: T(1.1, -4.8), lift: 4 }]),
    S('Remove the Energy Store', 'HV gloves', 'Isolate and lift out the battery. Only the monocoque, halo and floor remain on the stands.', [{ id: 'battery', tray: T(-.2, 4.6), lift: 4 }]),
  ];

  // ---------------- simulation hooks
  let heat = 0;
  const env = { obj: null, get: () => env.obj || (env.obj = buildTrack(K)) };
  const model = {
    key: 'f1car', title: 'F1 car', K, stage, root, parts, steps, explodeScale: 2.5,
    matSize: { w: 170, h: 120, x: 0, z: 0 },
    camera: { pos: [-48, 38, 62], target: [2, 3, 0] }, wide: { pos: [0, 150, 110], target: [0, 0, 0] },
    intro: { cat: 'Formula 1 · 2026 car', h: 'What\'s inside a Formula 1 car?', p: 'A 768 kg carbon-fibre missile built around the driver: a survival cell, a hybrid power unit used as part of the structure, active wings and a floor that sucks it to the track. Take it apart, then press ▶ Simulate for a full-throttle launch and a 6 g stop.' },
    specs: [['Minimum mass', '768 kg (car + driver)'], ['Wheelbase · width', '3,400 mm · 1,900 mm'], ['Power', '≈ 400 kW ICE + 350 kW MGU-K'], ['Aero', 'Active front & rear wings (X / Z modes)'], ['Wheels', '18-inch, Pirelli slicks'], ['Gearbox', '8-speed seamless sequential']],
    sim: f1Sim, env,
    simCam: { pos: [-7, 2.2, 4.2], target: [1, .4, 0] },
    simStart() { heat = 0; env.get().userData.setMarks?.(this.simParams); },
    apply(s, dt) {
      root.position.set(s.x * K, 0, 0);
      root.rotation.z = THREE.MathUtils.clamp(s.a / 9.81 * .006, -.03, .01);
      for (const w of wheels) w.rotation.z = -s.x / .36;
      fwFlap.rotation.z = s.xmode ? -.3 : 0; rwFlap.rotation.z = s.xmode ? -.55 : 0;
      heat = Math.max(0, Math.min(1, heat + (s.braking ? dt * .8 : -dt * .15)));
      discM.emissiveIntensity = heat * 1.6;
    },
    simEnd() { fwFlap.rotation.z = 0; rwFlap.rotation.z = 0; discM.emissiveIntensity = 0; root.rotation.set(0, 0, 0); },
    hideInSim: [],
  };
  return model;
}
