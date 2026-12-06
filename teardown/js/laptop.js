// Procedural laptop (≈ 14" ultrabook, units ≈ cm) + teardown steps + part encyclopedia
import * as THREE from 'three';
import { mat, box, cyl, at, group, tube, labelTex, labeledBox } from './util.js';

export function buildLaptop(theme) {
  const stage = new THREE.Group(); stage.name = 'laptop-stage';
  const parts = {};
  const reg = (obj, id, info) => { obj.userData.partId = id; obj.traverse(c => (c.userData.partOwner ??= id)); parts[id] = { id, obj, ...info }; return obj; };

  // ---------- materials
  const alu = mat(0xa7adb4, .38, .75), aluDark = mat(0x5c6168, .45, .7);
  const plastic = mat(0x2a2c30, .7, .05), black = mat(0x141517, .55, .1);
  const pcb = mat(0x123d2a, .55, .15), pcbBlue = mat(0x14324f, .55, .15);
  const chip = mat(0x18191b, .45, .2), silver = mat(0xc9ced4, .3, .9), gold = mat(0xd9b24a, .3, 1);
  const copper = mat(0xc27c4a, .3, .9), rubber = mat(0x111111, .95, 0), screwM = mat(0x8f959c, .25, 1);
  const battM = mat(0x23272e, .6, .1), white = mat(0xe8e8e8, .6, 0), keyM = mat(0x1b1c1f, .6, .05);
  const glass = mat(0x3a3f47, .15, .3), fanM = mat(0x202226, .6, .1);

  // ---------- root (posed: lid angle + flip)
  const laptop = new THREE.Group(); laptop.position.y = .25; stage.add(laptop);

  // ===== TOP CASE (chassis, stays) =====
  const topCase = group(
    at(box(32, .5, 22, alu), 0, 1.55, 0),
    at(box(.25, 1.15, 22, alu), -15.875, .725, 0), at(box(.25, 1.15, 22, alu), 15.875, .725, 0),
    at(box(32, 1.15, .25, alu), 0, .725, 10.875), at(box(32, 1.15, .25, alu), 0, .725, -10.875),
  );
  laptop.add(reg(topCase, 'topcase', {
    name: 'Top case (C-cover / palmrest)', cat: 'Chassis',
    desc: 'The aluminium shell that forms the palm rest and keyboard deck. Every other part screws into it, so it is the structural "skeleton" of the base. Its side walls have cut-outs for the ports.',
    facts: ['Usually CNC-machined from one block of 6000-series aluminium.', 'Also acts as a big passive heat spreader.'],
  }));

  // ===== KEYBOARD =====
  const kb = new THREE.Group();
  kb.add(at(box(28, .06, 10, aluDark), 0, 1.83, -4));
  const rows = [14, 14, 13, 12, 11];
  for (let r = 0; r < 5; r++) {
    const n = rows[r], kw = 1.6, gap = .38, total = n * kw + (n - 1) * gap;
    for (let c = 0; c < n; c++) kb.add(at(box(kw, .16, 1.5, keyM), -total / 2 + kw / 2 + c * (kw + gap), 1.94, -8.2 + r * 1.85));
  }
  kb.add(at(box(9, .16, 1.5, keyM), 0, 1.94, -8.2 + 5 * 1.85 - .1));
  laptop.add(reg(kb, 'keyboard', {
    name: 'Keyboard', cat: 'Input', explode: 'height',
    desc: 'A scissor-switch key matrix. Each key press closes a contact on a 3-layer membrane; the embedded controller scans rows × columns thousands of times per second to work out which key is down. A backlight film under the keys lights the legends.',
    facts: ['Connects to the motherboard through a thin flex (FPC) ribbon cable.', 'On many laptops it is riveted to the top case — swapping it means replacing the whole C-cover.'],
    how: 'Ribbon cable → keyboard connector on motherboard → Embedded Controller (EC).',
  }));

  // ===== TRACKPAD =====
  const tp = group(at(box(11, .1, 6.5, glass), 0, 1.86, 6.6), at(box(10, .08, 6, pcb), 0, 1.76, 6.6));
  laptop.add(reg(tp, 'trackpad', {
    name: 'Trackpad (touchpad)', cat: 'Input', explode: 'height',
    desc: 'A glass surface over a capacitive sensor grid. Your finger changes the capacitance at grid crossings; the touch controller turns that into X/Y positions and gestures (multi-finger scroll, pinch).',
    facts: ['Uses the I²C or SMBus bus to talk to the chipset.', 'Haptic trackpads have no real hinge — a linear motor fakes the "click".'],
  }));

  // ===== MOTHERBOARD (+ on-board chips, info only) =====
  const mb = new THREE.Group();
  mb.add(at(box(30, .1, 9.5, pcb), 0, 1.1, -6), at(box(5, .1, 3, pcb), -12.5, 1.1, -1.4));
  const cpu = group(
    at(box(3.4, .08, 2.6, pcbBlue), -3, 1.01, -6.5),
    at(labeledBox(1.7, .06, 1.25, chip, labelTex(['CPU', 'x86-64'], { bg: '#9aa0a8', fg: '#222' })).rotateX(Math.PI), -3.3, .94, -6.5),
    at(box(.8, .05, .8, chip), -1.9, .945, -6.5),
  );
  mb.add(reg(cpu, 'cpu', {
    name: 'CPU (processor, SoC package)', cat: 'Motherboard chip',
    desc: 'The "brain". It fetches instructions from RAM, decodes and executes them in its cores, billions of times per second. Laptop CPUs are SoCs: CPU cores, integrated GPU, memory controller and often the chipset (PCH) share one package.',
    facts: ['Soldered (BGA) on almost every modern laptop — not removable.', 'The bigger die is the compute tile; the small one is the platform controller hub (I/O).', 'Throttles its clock when it gets near ~100 °C, which is why the cooler matters.'],
  }));
  const vrm = new THREE.Group();
  for (let k = 0; k < 4; k++) vrm.add(at(box(.7, .4, .7, plastic), .2 + k * .85, .85, -8.8));
  mb.add(reg(vrm, 'vrm', {
    name: 'VRM (voltage regulator module)', cat: 'Motherboard chip',
    desc: 'These chokes (inductors) and MOSFETs convert the 12–20 V from the battery/charger down to the ~0.7–1.3 V the CPU cores need, switching hundreds of thousands of times per second and changing voltage on demand.',
    facts: ['Each "phase" = one choke + MOSFETs; more phases = smoother power.', 'Coil whine you sometimes hear comes from these inductors.'],
  }));
  mb.add(reg(at(labeledBox(.6, .1, .6, chip, labelTex(['25Q128'], { font: 'bold 34px monospace' })).rotateX(Math.PI), -1, 1.0, -3.4), 'bios', {
    name: 'BIOS / UEFI flash chip', cat: 'Motherboard chip',
    desc: 'An 8-pin SPI flash memory (≈16–32 MB) holding the firmware that runs first at power-on: it initialises RAM, checks hardware (POST) and hands over to the OS bootloader on the SSD.',
    facts: ['Settings are stored in NVRAM; older boards kept them alive with the CMOS battery.'],
  }));
  mb.add(reg(at(labeledBox(1.1, .1, 1.1, chip, labelTex(['EC', 'IT8987'], { font: 'bold 30px monospace' })).rotateX(Math.PI), 6, 1.0, -9.3), 'ec', {
    name: 'Embedded Controller (EC)', cat: 'Motherboard chip',
    desc: 'A small always-on microcontroller (yes — like an Arduino inside your laptop!). It handles the power button, battery charging, fan speed, keyboard scanning, lid sensor and LEDs, even when the main CPU is asleep.',
    facts: ['Has its own firmware separate from the BIOS.'],
  }));
  // slots & ports (part of board)
  mb.add(at(box(7.2, .45, .7, black), -9.5, .83, -8.9));       // SO-DIMM slot
  mb.add(at(box(.6, .35, 2.4, black), -.1, .88, -3.8));       // M.2 SSD slot
  mb.add(at(box(.6, .35, 2.4, black), -14.9, .88, -1.4));     // M.2 wifi slot
  mb.add(at(box(1.2, .3, .5, white), 0, .9, -1.6));           // battery header
  const ports = group(
    at(box(.9, .3, .9, silver), -15.3, .95, -4.2), at(box(.9, .3, .9, silver), -15.3, .95, -5.6),
    at(box(.9, .45, 1.5, silver), -15.3, .9, -7.8), at(box(.9, .5, 1.3, silver), 15.3, .9, -2.4),
  );
  mb.add(reg(ports, 'ports', {
    name: 'I/O ports (USB-C, HDMI, USB-A)', cat: 'Motherboard chip',
    desc: 'Connectors soldered to the board edge. USB-C ports also handle charging (USB Power Delivery) and DisplayPort/Thunderbolt; HDMI sends video to an external monitor; USB-A is legacy USB 3.x.',
    facts: ['A retimer chip near each Thunderbolt port cleans up the 40 Gb/s signal.'],
  }));
  const cmos = cyl(.9, .3, silver, 32); cmos.position.set(-6.5, .9, -2.6);
  mb.add(cmos);
  laptop.add(reg(mb, 'motherboard', {
    name: 'Motherboard (logic board)', cat: 'Core', explode: 'height',
    desc: 'A multi-layer (8–12 layer) printed circuit board that connects everything: CPU, RAM slots, SSD & Wi-Fi M.2 slots, power circuits, ports and the connectors for the keyboard, screen, battery and fan. Copper traces inside the layers carry signals and power.',
    facts: ['Laptop boards are custom-shaped to fit around the battery and fan.', 'Remove it last — every other cable plugs into it.'],
  }));
  reg(cmos, 'cmos', {
    name: 'CMOS / RTC coin cell', cat: 'Power',
    desc: 'A 3 V lithium coin battery (CR2032) that keeps the real-time clock ticking — and on older systems the BIOS settings — while the laptop is unplugged and the main battery is empty.',
    facts: ['Removing it is a classic way to reset BIOS settings.', 'Lasts 5–10 years.'],
  });

  // ===== RAM (two SO-DIMMs, stacked) =====
  const ram = (y, label) => {
    const g = group(at(box(6.8, .1, 3, pcb), 0, 0, 0), at(box(6.8, .04, .3, gold), 0, 0, -1.4));
    for (let k = 0; k < 4; k++) g.add(at(labeledBox(1.1, .08, .9, chip, labelTex(['DDR5'], { font: 'bold 36px monospace' })).rotateX(Math.PI), -2.4 + k * 1.6, -.09, .3));
    g.position.set(-9.5, y, -7.2); return g;
  };
  const ramA = ram(.58), ramB = ram(.84);
  laptop.add(reg(ramA, 'ram-a', {
    name: 'RAM module — slot A (SO-DIMM)', cat: 'Memory', explode: 'height',
    desc: 'Random-Access Memory is the CPU\'s short-term working space. Programs and data are copied here from the SSD because RAM is ~1000× faster. It is volatile: everything is lost when power is cut.',
    facts: ['SO-DIMM = small-outline DIMM, the laptop size.', 'Two modules = dual-channel, doubling memory bandwidth.', 'Spring clips hold it at an angle; push them apart and it pops up 30°.'],
    how: 'Gold edge connector → SO-DIMM slot → CPU memory controller.',
  }));
  laptop.add(reg(ramB, 'ram-b', {
    name: 'RAM module — slot B (SO-DIMM)', cat: 'Memory', explode: 'height',
    desc: 'The second memory stick, in the lower slot. Each chip on it is a DRAM die storing bits as tiny charges in capacitors that must be refreshed every ~64 ms.',
    facts: ['DDR5 runs at 4800–5600 MT/s in laptops.'],
  }));

  // ===== SSD =====
  const ssd = group(
    at(box(8, .08, 2.2, black), 0, 0, 0), at(box(.3, .04, 2.0, gold), -3.95, 0, 0),
    at(labeledBox(1.3, .1, 1.3, chip, labelTex(['CTRL'], { font: 'bold 40px monospace' })).rotateX(Math.PI), -2.2, -.09, 0),
    at(labeledBox(1.8, .12, 1.5, chip, labelTex(['NAND'], { font: 'bold 40px monospace' })).rotateX(Math.PI), .2, -.1, 0),
    at(labeledBox(1.8, .12, 1.5, chip, labelTex(['NAND'], { font: 'bold 40px monospace' })).rotateX(Math.PI), 2.4, -.1, 0),
    at(cyl(.25, .15, screwM), 3.9, -.08, 0),
  );
  ssd.position.set(3.9, .97, -3.8);
  laptop.add(reg(ssd, 'ssd', {
    name: 'SSD (M.2 2280 NVMe)', cat: 'Storage', explode: 'height',
    desc: 'Long-term storage for the OS, apps and your files. NAND flash chips trap electrons in cells to store bits without power; the controller spreads writes evenly (wear-levelling) and talks NVMe over 4 PCIe lanes directly to the CPU.',
    facts: ['"2280" = 22 mm wide, 80 mm long.', 'Read speeds of 3–7 GB/s vs ~0.15 GB/s for an old hard drive.', 'Held in by one tiny screw at the end.'],
    how: 'M.2 M-key edge connector → PCIe lanes → CPU.',
  }));

  // ===== Wi-Fi card (+ antenna cables) =====
  const wifi = group(
    at(box(3, .08, 2.2, pcbBlue), 0, 0, 0),
    at(box(2, .12, 1.6, silver), .3, -.1, 0),
    at(cyl(.15, .06, gold, 12), 1.2, -.12, -.5), at(cyl(.15, .06, gold, 12), 1.2, -.12, .5),
    tube([[1.2, -.15, -.5], [1.6, -.2, -2.5], [1.5, -.15, -6.5], [1.0, -.1, -8.6]], .06, black),
    tube([[1.2, -.15, .5], [1.9, -.2, -2], [2.1, -.15, -6.5], [1.6, -.1, -8.6]], .06, mat(0xdddddd, .6, 0)),
  );
  wifi.position.set(-12.9, .97, -1.4);
  laptop.add(reg(wifi, 'wifi', {
    name: 'Wi-Fi + Bluetooth card (M.2 2230)', cat: 'Network', explode: 'height',
    desc: 'A small radio module that sends and receives data over 2.4/5/6 GHz Wi-Fi and Bluetooth. The two coax cables run up through the hinge to antennas hidden in the screen bezel — the highest point of the laptop gives the best signal.',
    facts: ['Black = main antenna, white/grey = auxiliary (MIMO).', 'Unclip the antennas with a spudger before removing the card.'],
  }));

  // ===== FAN =====
  const rotor = new THREE.Group();
  rotor.add(cyl(.9, .5, fanM, 24));
  for (let k = 0; k < 15; k++) { const b = box(1.4, .45, .08, fanM); b.position.set(Math.cos(k / 15 * 6.283) * 1.6, 0, Math.sin(k / 15 * 6.283) * 1.6); b.rotation.y = -k / 15 * 6.283 + .5; rotor.add(b); }
  const fan = group(at(cyl(2.6, .08, plastic, 40), 0, -.32, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, .6, 40, 1, true), plastic), 0, 0, 0), rotor,
    at(box(2.2, .6, 2.4, plastic), .6, 0, -2.6));
  fan.position.set(12, .6, -6.4);
  fan.userData.rotor = rotor;
  laptop.add(reg(fan, 'fan', {
    name: 'Cooling fan (blower)', cat: 'Cooling', explode: 'height',
    desc: 'A centrifugal blower that pulls cool air in through the bottom vents and pushes it sideways through the copper fin stack, carrying away the heat the heat pipes brought from the CPU. The EC speeds it up as temperature rises.',
    facts: ['Spins at 2,000–6,000 RPM.', 'Dust on the fins is the #1 cause of a hot, loud laptop.'],
  }));

  // ===== HEATSINK / HEAT PIPES =====
  const hs = new THREE.Group();
  hs.add(at(box(3, .12, 2.6, copper), -3, .84, -6.5));
  hs.add(tube([[-3, .78, -6.2], [3, .78, -7.8], [8.5, .78, -9.4], [14.5, .78, -9.7]], .18, copper));
  hs.add(tube([[-3, .78, -6.8], [3, .78, -8.3], [8.5, .78, -9.9], [14.5, .78, -10.2]], .18, copper));
  for (let k = 0; k < 28; k++) hs.add(at(box(.05, .6, .7, copper), 9.6 + k * .18, .62, -10.3));
  laptop.add(reg(hs, 'heatsink', {
    name: 'Heatsink & heat pipes', cat: 'Cooling', explode: 'height',
    desc: 'Sealed copper pipes with a little water inside under vacuum. At the hot CPU end the water boils; the vapour flies to the cool fin end, condenses, and wicks back — moving heat ~100× better than solid copper. Thermal paste fills the microscopic gaps between CPU and copper plate.',
    facts: ['Always replace the thermal paste when you reinstall it.', 'Never bend a heat pipe — the wick inside collapses.'],
  }));

  // ===== BATTERY + connector =====
  const batt = new THREE.Group();
  batt.add(at(box(24, .65, 9.2, battM), 0, .525, 5.4));
  batt.add(at(labeledBox(10, .01, 4, battM, labelTex(['Li-ion 11.55V', '57Wh  4 cells'], { bg: '#23272e', fg: '#e6e6e6', w: 512, h: 200, font: 'bold 44px sans-serif' })).rotateX(Math.PI), 0, .19, 5.4));
  for (let k = 1; k < 4; k++) batt.add(at(box(.05, .02, 9, mat(0x3a4049)), -12 + k * 6, .19, 5.4));
  laptop.add(reg(batt, 'battery', {
    name: 'Battery (Li-ion pack)', cat: 'Power', explode: 'height',
    desc: 'Several lithium-ion/polymer cells in series store energy chemically. A small battery-management board on the pack balances the cells, measures charge and protects against over-charge, over-current and over-heating.',
    facts: ['Rated in Wh: 57 Wh ≈ 8–12 h of light use.', 'Never puncture or bend it — damaged Li-ion cells can catch fire.', 'Always disconnect it FIRST before touching anything else inside.'],
  }));
  const conn = group(at(box(1.2, .2, .6, white), 0, .88, -1.3), at(box(1, .04, 2.2, mat(0x8a5a2b, .6, .1)), 0, .82, -.2));
  laptop.add(reg(conn, 'batt-conn', {
    name: 'Battery connector', cat: 'Power', explode: 'height',
    desc: 'The plug that links the battery to the motherboard\'s charging circuit. Unplugging it is the first safety step — it guarantees no part of the board is live while you work.',
    facts: ['Pry it straight up with a plastic spudger, never metal.'],
  }));

  // ===== SPEAKERS =====
  const spk = x => group(at(box(2.8, .6, 4.5, black), 0, 0, 0), at(box(2, .02, 3.5, mat(0x333333, .9, 0)), 0, -.31, 0));
  const spkL = spk(); spkL.position.set(-14, .55, 5.8); const spkR = spk(); spkR.position.set(14, .55, 5.8);
  const spkInfo = { cat: 'Audio', explode: 'height', desc: 'Tiny speaker drivers in sealed plastic boxes. An amplifier on the motherboard drives a coil glued to a membrane; the coil moves in a magnet\'s field and pushes air. The box acts as a resonance chamber to get more bass from a tiny driver.', facts: ['Usually fire downward through the bottom grilles.'] };
  laptop.add(reg(spkL, 'spk-l', { name: 'Speaker (left)', ...spkInfo }));
  laptop.add(reg(spkR, 'spk-r', { name: 'Speaker (right)', ...spkInfo }));

  // ===== BOTTOM COVER + SCREWS =====
  const cover = group(at(box(32, .15, 22, alu), 0, .075, 0));
  for (let k = 0; k < 18; k++) cover.add(at(box(.25, .02, 3.2, black), 7.5 + k * .45, -.005, -6.4));
  [[-13, -9.5], [13, -9.5], [-13, 9.5], [13, 9.5]].forEach(([x, z]) => cover.add(at(box(6, .25, .8, rubber), x * .6, -.12, z)));
  laptop.add(reg(cover, 'cover', {
    name: 'Bottom cover (D-cover)', cat: 'Chassis', explode: 'height',
    desc: 'The removable base plate. Its vents let the fan pull in cool air, and the rubber feet lift it a few millimetres so air can get underneath. Hidden plastic clips also hold it on besides the screws.',
    facts: ['Start prying at the hinge side with a plastic pick.'],
  }));
  const screwPos = [[-15, -10], [-5, -10], [5, -10], [15, -10], [-15, 10], [-5, 10], [5, 10], [15, 10], [-15, 0], [15, 0]];
  const screwIds = [];
  screwPos.forEach(([x, z], k) => {
    const s = group(at(cyl(.3, .08, screwM, 16), 0, 0, 0), at(box(.35, .02, .07, black), 0, -.045, 0), at(box(.07, .02, .35, black), 0, -.045, 0), at(cyl(.1, .5, screwM, 8), 0, .25, 0));
    s.position.set(x, -.04, z);
    laptop.add(reg(s, 'screw-' + k, {
      name: 'Bottom-cover screw (Phillips/Torx)', cat: 'Fastener', explode: 'height',
      desc: 'M2 × 4 mm machine screws that clamp the D-cover to threaded brass inserts in the top case. Different lengths often go in different holes — keep a map!',
      facts: ['Use a magnetic mat or an ice-cube tray to keep them in order.'],
    }));
    screwIds.push('screw-' + k);
  });

  // ===== LID (display assembly) =====
  const lid = new THREE.Group(); lid.position.set(0, 1.98, -11); lid.rotation.x = -1.85; laptop.add(lid);
  const lidCover = group(at(box(32, .25, 22, alu), 0, .475, 11));
  lid.add(reg(lidCover, 'lidcover', {
    name: 'Lid back cover (A-cover)', cat: 'Chassis',
    desc: 'The outer back of the screen with the logo. It protects the thin LCD panel from bending and anchors the hinges.',
    facts: ['Called the "A-cover"; palmrest = C, bottom = D, bezel = B.'],
  }));
  // screen
  const sc = document.createElement('canvas'); sc.width = 1024; sc.height = 608;
  const sctx = sc.getContext('2d');
  const grd = sctx.createLinearGradient(0, 0, 1024, 608); grd.addColorStop(0, theme.screenA); grd.addColorStop(1, theme.screenB);
  sctx.fillStyle = grd; sctx.fillRect(0, 0, 1024, 608);
  sctx.fillStyle = 'rgba(255,255,255,.92)'; sctx.fillRect(200, 140, 624, 320);
  sctx.fillStyle = theme.screenA; sctx.fillRect(200, 140, 624, 40);
  sctx.fillStyle = '#222'; sctx.font = 'bold 54px sans-serif'; sctx.textAlign = 'center'; sctx.fillText('Teardown Lab', 512, 300);
  sctx.font = '28px monospace'; sctx.fillText('> what\'s inside? click any part', 512, 360);
  sctx.fillStyle = 'rgba(0,0,0,.35)'; sctx.fillRect(0, 568, 1024, 40);
  const stex = new THREE.CanvasTexture(sc); stex.colorSpace = THREE.SRGBColorSpace;
  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(29.6, 17.4), new THREE.MeshStandardMaterial({ map: stex, emissive: 0xffffff, emissiveMap: stex, emissiveIntensity: .85, roughness: .3 }));
  screenPlane.rotation.x = Math.PI / 2; screenPlane.position.set(0, .07, 12.2);
  const lcd = group(at(box(30, .25, 17.8, mat(0x2b2f36, .5, .3)), 0, .2, 12.2), screenPlane, at(box(4, .05, 1.2, pcb), 4, .345, 4.2));
  lid.add(reg(lcd, 'lcd', {
    name: 'LCD / OLED display panel', cat: 'Display',
    desc: 'Millions of pixels, each with red, green and blue sub-pixels. In an LCD a white LED backlight shines through liquid crystals that twist to let more or less light pass through colour filters; an OLED makes light in each sub-pixel directly. A timing controller (T-con) turns the video stream into row/column signals.',
    facts: ['1920×1200 = 2.3 million pixels = 6.9 million sub-pixels.', 'Held in by double-sided tape or tiny screws at the corners.'],
    how: 'Video from the GPU → eDP cable → T-con board → panel rows & columns.',
  }));
  const bezel = group(
    at(box(32, .075, 3.3, black), 0, .037, 1.65), at(box(32, .075, 1.7, black), 0, .037, 21.15),
    at(box(1, .075, 17, black), -15.5, .037, 11.8), at(box(1, .075, 17, black), 15.5, .037, 11.8),
  );
  lid.add(reg(bezel, 'bezel', {
    name: 'Display bezel (B-cover)', cat: 'Display',
    desc: 'The plastic frame around the screen. It hides the panel edges, the webcam board and the Wi-Fi antennas, and protects the glass edges.',
    facts: ['Usually just clipped / glued — start at the bottom edge with a guitar pick.'],
  }));
  const cam = group(at(box(4, .1, .6, pcb), 0, .2, 21.2), at(cyl(.22, .12, glass, 20).rotateX(Math.PI / 2).rotateX(-Math.PI / 2), 0, .03, 21.2), at(cyl(.08, .04, mat(0x55ff88, .4, 0, { emissive: 0x22aa55 }), 10), 1, .03, 21.2));
  lid.add(reg(cam, 'webcam', {
    name: 'Webcam module', cat: 'Display',
    desc: 'A tiny CMOS image sensor + lens on a small board, often paired with microphones and an IR sensor for face unlock. The green LED is hard-wired to the camera power so it lights whenever the camera runs.',
    facts: ['Connects through a thin cable that shares the eDP harness.'],
  }));
  const edp = group(at(box(1.2, .03, 9, mat(0x2d2d2d, .8, 0)), 4, .34, 4.6), at(box(1.6, .12, .8, silver), 4, .34, .5));
  lid.add(reg(edp, 'edp', {
    name: 'eDP display cable', cat: 'Display',
    desc: 'Embedded DisplayPort: a fine micro-coax harness that carries the video signal (several Gb/s), backlight power and webcam/mic lines from the motherboard, through the hinge, to the panel.',
    facts: ['A pinched eDP cable = flickering screen when you move the lid.'],
  }));
  const hinge = x => group(at(box(2.4, .24, 3, aluDark), 0, .2, 1.8), at(cyl(.32, 2.4, aluDark, 16).rotateZ(Math.PI / 2), 0, 0, 0), at(box(2.4, .15, 2.5, aluDark), 0, -.12, -1.3));
  const hL = hinge(); hL.position.set(-12, 0, .2); const hR = hinge(); hR.position.set(12, 0, .2);
  const hInfo = { cat: 'Chassis', desc: 'Friction hinges: steel shafts squeezed by spring clips so the lid stays at any angle you leave it. One half screws to the lid, the other to the top case.', facts: ['Rated for ~20,000+ open/close cycles.'] };
  lid.add(reg(hL, 'hinge-l', { name: 'Hinge (left)', ...hInfo }));
  lid.add(reg(hR, 'hinge-r', { name: 'Hinge (right)', ...hInfo }));
  reg(lid, 'lid', {
    name: 'Display assembly (whole lid)', cat: 'Display',
    desc: 'Everything above the hinges: back cover, panel, bezel, webcam, antennas and eDP cable. It is removed as one unit after unplugging the eDP and antenna cables and unscrewing the hinges.',
    facts: [],
  });

  // ---------- poses
  const setPose = t => {          // 0 = upright & open, 1 = lid closed & flipped upside-down
    const a = Math.min(1, t / .4), b = Math.max(0, (t - .4) / .6);
    lid.rotation.x = -1.85 * (1 - a);
    laptop.rotation.x = Math.PI * b;
    laptop.position.y = .25 + (2.62 - .25) * b + 11.5 * Math.sin(Math.PI * b);
  };

  // ---------- steps
  const S = (title, tool, desc, items) => ({ type: 'parts', title, tool, desc, items });
  const steps = [
    { type: 'pose', title: 'Power off, close the lid & flip it over', tool: 'Hands · anti-static wrist strap', desc: 'Shut down completely (not sleep), unplug the charger, close the lid and lay the laptop upside-down on a soft mat so the bottom screws face you.', fn: setPose },
    S('Remove the 10 bottom-cover screws', 'Phillips #0 or Torx T5 screwdriver', 'Unscrew all ten screws around the edge. Keep them in order — the ones at the hinge are often longer.',
      screwIds.map((id, k) => ({ id, tray: [-30 + (k % 5) * 1.3, 20 + Math.floor(k / 5) * 1.3], lift: 2.5, dur: 1.2 }))),
    S('Pry off the bottom cover', 'Plastic opening pick / spudger', 'Start at the hinge edge, slide a pick around the seam to pop the clips, then lift the D-cover away.', [{ id: 'cover', tray: [-38, -40], lift: 6 }]),
    S('Disconnect the battery', 'Nylon spudger', 'SAFETY FIRST: lift the battery connector straight up off its header so the board is completely unpowered.', [{ id: 'batt-conn', tray: [-28, 14], lift: 3 }]),
    S('Remove the battery', 'Phillips #0 screwdriver', 'Undo the battery screws and lift the pack out. Do not bend it.', [{ id: 'battery', tray: [0, 26], lift: 5 }]),
    S('Remove the SSD', 'Phillips #0 screwdriver', 'Remove the single screw at the end; the SSD springs up to ~20°. Slide it out of the M.2 slot.', [{ id: 'ssd', tray: [28, 17], lift: 3 }]),
    S('Remove RAM module (top)', 'Fingers', 'Spread the two metal clips outwards; the SO-DIMM pops up at an angle. Pull it out of the slot by its edges.', [{ id: 'ram-a', tray: [28, 11], lift: 3 }]),
    S('Remove RAM module (bottom)', 'Fingers', 'Same again for the second module underneath.', [{ id: 'ram-b', tray: [28, 6], lift: 3.5 }]),
    S('Remove the Wi-Fi card', 'Spudger + Phillips #0', 'Pop off the two antenna coax connectors, remove the screw and slide the card out.', [{ id: 'wifi', tray: [28, -1], lift: 3 }]),
    S('Remove the fan', 'Phillips #0 + spudger', 'Unplug the fan cable, remove two screws and lift the blower out.', [{ id: 'fan', tray: [28, -9], lift: 4 }]),
    S('Remove the heatsink', 'Phillips #0 (follow the numbered order)', 'Loosen the CPU screws in the reverse of the numbers printed on the plate, then lift the copper assembly. Clean off the old thermal paste.', [{ id: 'heatsink', tray: [22, -22], lift: 4.5 }]),
    S('Remove the speakers', 'Spudger', 'Unplug the speaker cable and lift both speaker boxes out of their rubber mounts.', [{ id: 'spk-l', tray: [-32, 3], lift: 3 }, { id: 'spk-r', tray: [-27, 3], lift: 3 }]),
    S('Remove the CMOS coin cell', 'Plastic tweezers', 'Peel the coin cell off the board (it may be on a short cable). This resets the clock.', [{ id: 'cmos', tray: [-24, 14], lift: 2.5 }]),
    S('Remove the motherboard', 'Phillips #0 + spudger', 'Disconnect the keyboard, trackpad, eDP and port-board ribbons, remove the board screws and lift the board out, tilting the ports free of the side wall.', [{ id: 'motherboard', tray: [0, -40], lift: 6 }]),
    { type: 'pose', title: 'Flip back over & open the lid', tool: 'Hands', desc: 'Turn the chassis right-side up again to reach the keyboard, trackpad and display.', fn: t => setPose(1 - t) },
    S('Remove the keyboard', 'Phillips #00 / plastic pry tool', 'With the board out, undo the keyboard plate screws from inside and push the keyboard up out of its deck.', [{ id: 'keyboard', tray: [-36, 32], lift: 5 }]),
    S('Remove the trackpad', 'Phillips #00', 'Remove the trackpad bracket screws and lift the glass sensor out.', [{ id: 'trackpad', tray: [-30, -10], lift: 4 }]),
    S('Detach the display assembly', 'Phillips #1 screwdriver', 'Unscrew the hinges from the top case and lift the whole lid away; lay it screen-up.', [{ id: 'lid', tray: [40, -40], quat: [Math.PI, 0, 0], lift: 6, dur: 2.2 }]),
    S('Remove the bezel', 'Guitar pick / opening tool', 'Pry the bezel clips from the bottom edge upwards and lift the frame off.', [{ id: 'bezel', tray: [76, -40], lift: 3 }]),
    S('Remove the webcam module', 'Plastic tweezers', 'Unplug the camera cable and lift the tiny camera board out of its pocket.', [{ id: 'webcam', tray: [60, 14], lift: 3 }]),
    S('Remove the display panel', 'Phillips #00 + spudger', 'Remove the panel screws, tilt the panel forward, then unlatch the eDP connector on its back.', [{ id: 'lcd', tray: [76, -10], lift: 4 }]),
    S('Remove the eDP cable', 'Spudger', 'Peel the eDP cable out of its routing channel and through the hinge.', [{ id: 'edp', tray: [64, 22], lift: 3 }]),
    S('Remove the hinges', 'Phillips #1 screwdriver', 'Undo the hinge screws from the back cover. Teardown complete — only the A-cover and C-cover shells remain!', [{ id: 'hinge-l', tray: [74, 24], lift: 3 }, { id: 'hinge-r', tray: [80, 24], lift: 3 }]),
  ];

  return {
    key: 'laptop', title: 'Laptop', stage, parts, steps, explodeScale: 9,
    camera: { pos: [0, 36, 50], target: [0, 3, 0] }, wide: { pos: [18, 150, 96], target: [18, 0, -4] },
    tick(dt, td) {
      const powered = td.i === 0;
      if (!fan.userData.removed && powered) rotor.rotation.y += dt * 14;
      screenPlane.material.emissiveIntensity = powered ? .85 : .05;
    },
  };
}
