// Procedural Arduino Uno R3 (scale 0.3 units per mm) + breadboard demo circuit
import * as THREE from 'three';
import { mat, box, cyl, at, group, tube, labelTex, labeledBox } from './util.js';

const S = .3;                                   // mm → world units
const X = mm => (mm - 34.3) * S;                // board-local mm coords (from left edge)
const Z = mm => -(mm - 26.65) * S;              // (from bottom edge, top view)

export function buildArduino(theme) {
  const stage = new THREE.Group(); stage.name = 'arduino-stage';
  const parts = {};
  const reg = (obj, id, info) => { obj.userData.partId = id; parts[id] = { id, obj, ...info }; return obj; };

  const black = mat(0x151515, .55, .1), silver = mat(0xcfd3d8, .3, .9), gold = mat(0xd8b04a, .3, 1);
  const tin = mat(0xb9bec4, .35, .85), beige = mat(0xd8c7a0, .7, 0), white = mat(0xf2f2f2, .7, 0), grey = mat(0x8b8f94, .5, .3);

  // pin positions (mm along the board edge)
  const H1 = ['SCL', 'SDA', 'AREF', 'GND', 13, 12, 11, 10, 9, 8];   // x = 18.92 + i*2.54
  const H2 = [7, 6, 5, 4, 3, 2, 1, 0];                               // x = 45.72 + i*2.54
  const pinMM = {};
  H1.forEach((p, i) => (pinMM[p] = 18.92 + i * 2.54));
  H2.forEach((p, i) => (pinMM['D' + p] = pinMM[p] = 45.72 + i * 2.54));
  const PWR = ['NC', 'IOREF', 'RESET', '3V3', '5V', 'GND2', 'GND3', 'VIN']; PWR.forEach((p, i) => (pinMM[p] = 27.94 + i * 2.54));
  ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'].forEach((p, i) => (pinMM[p] = 50.8 + i * 2.54));

  const board = new THREE.Group(); stage.add(board);
  const top = .8;                                   // PCB top surface (y)

  // ---------- PCB with silkscreen
  const c = document.createElement('canvas'); c.width = 1372; c.height = 1066;
  const g = c.getContext('2d'); g.fillStyle = '#00838a'; g.fillRect(0, 0, c.width, c.height);
  const px = mm => mm * 20, py = mm => c.height - mm * 20;
  g.fillStyle = '#e9f7f7'; g.strokeStyle = '#e9f7f7'; g.lineWidth = 3;
  g.font = 'bold 74px sans-serif'; g.fillText('UNO', px(40), py(28));
  g.font = 'bold 36px sans-serif'; g.fillText('ARDUINO', px(40), py(34)); g.fillText('R3', px(58), py(28));
  g.font = '22px monospace';
  H1.forEach(p => { g.save(); g.translate(px(pinMM[p]) + 8, py(46)); g.rotate(-Math.PI / 2); g.fillText(String(p), 0, 0); g.restore(); });
  H2.forEach(p => { g.save(); g.translate(px(pinMM[p]) + 8, py(46)); g.rotate(-Math.PI / 2); g.fillText(p + (p <= 1 ? (p ? ' TX' : ' RX') : ''), 0, 0); g.restore(); });
  ['IOREF', 'RESET', '3V3', '5V', 'GND', 'GND', 'VIN'].forEach((p, i) => { g.save(); g.translate(px(30.48 + i * 2.54) + 8, py(13)); g.rotate(-Math.PI / 2); g.fillText(p, 0, 0); g.restore(); });
  ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'].forEach((p, i) => { g.save(); g.translate(px(50.8 + i * 2.54) + 8, py(12)); g.rotate(-Math.PI / 2); g.fillText(p, 0, 0); g.restore(); });
  g.font = 'bold 26px sans-serif'; g.fillText('DIGITAL (PWM~)', px(30), py(42.5)); g.fillText('POWER', px(32), py(16)); g.fillText('ANALOG IN', px(51), py(16));
  g.fillText('L', px(24), py(44.5)); g.fillText('TX', px(23), py(41.3)); g.fillText('RX', px(23), py(39.3)); g.fillText('ON', px(63), py(41.3)); g.fillText('ICSP', px(60), py(31.5));
  g.globalAlpha = .25; g.lineWidth = 4;
  for (let k = 0; k < 26; k++) { g.beginPath(); g.moveTo(px(18 + k * 1.7), py(48)); g.lineTo(px(22 + k * 1.5), py(20)); g.lineTo(px(46), py(15)); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = '#d8d8d8';
  [[14, 2.5], [15.3, 50.7], [66.1, 7.6], [66.1, 35.5]].forEach(([x, y]) => { g.beginPath(); g.arc(px(x), py(y), 34, 0, 7); g.fill(); g.fillStyle = '#0f3d3f'; g.beginPath(); g.arc(px(x), py(y), 20, 0, 7); g.fill(); g.fillStyle = '#d8d8d8'; });
  const btex = new THREE.CanvasTexture(c); btex.colorSpace = THREE.SRGBColorSpace; btex.anisotropy = 8;
  const pcbSide = mat(0x006e74, .6, .1);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(68.6 * S, .48, 53.3 * S), [pcbSide, pcbSide, new THREE.MeshStandardMaterial({ map: btex, roughness: .55 }), pcbSide, pcbSide, pcbSide]);
  pcb.position.y = top - .24; pcb.castShadow = pcb.receiveShadow = true;
  board.add(reg(group(pcb, ...[[14, 2.5], [15.3, 50.7], [66.1, 7.6], [66.1, 35.5]].map(([x, y]) => at(cyl(.4, .56, mat(0x333333, .8, 0), 12), X(x), .28, Z(y)))), 'pcb', {
    name: 'PCB (printed circuit board)', cat: 'Board',
    desc: 'A 1.6 mm fibreglass (FR-4) board with copper traces on two layers, covered by solder mask (the teal colour) and silkscreen text. The traces are the "wires" that connect every chip and pin.',
    facts: ['68.6 × 53.4 mm — the Uno footprint became a standard for "shields".', 'Vias are tiny plated holes that connect the top and bottom copper layers.'],
  }));

  // ---------- ATmega328P in socket
  const sock = group(at(box(36 * S, .9, 10 * S, mat(0x2a2a2a, .7, 0)), 0, 0, 0), at(box(32 * S, .92, 4 * S, mat(0x111111, .8, 0)), 0, .01, 0));
  sock.position.set(X(47.5), top + .45, Z(13)); board.add(reg(sock, 'socket', {
    name: 'DIP-28 IC socket', cat: 'Connector', explode: 1,
    desc: 'A socket soldered to the board so the main microcontroller can be pulled out and replaced without soldering — handy if you fry it, or if you want to program chips for your own boards.',
    facts: ['The notch on the socket must match the notch on the chip.'],
  }));
  const mcuTex = labelTex(['ATMEGA328P-PU', '◉  AVR  2048'], { w: 512, h: 110, font: 'bold 34px monospace', bg: '#161616' });
  const mcu = group(at(labeledBox(35 * S, 1.1, 7.4 * S, black, mcuTex), 0, 0, 0));
  for (let k = 0; k < 14; k++) for (const s of [-1, 1]) mcu.add(at(box(.18, 1.1, .12, tin), (-16.5 + k * 2.54) * S, -.55, s * 4.1 * S));
  mcu.position.set(X(47.5), top + .9 + .55, Z(13)); board.add(reg(mcu, 'mcu', {
    name: 'ATmega328P microcontroller', cat: 'Microcontroller', explode: 2,
    desc: 'The brain that runs YOUR sketch. An 8-bit AVR CPU at 16 MHz with 32 KB flash (program), 2 KB SRAM (variables) and 1 KB EEPROM, plus timers, PWM, a 10-bit ADC (analogRead) and UART/SPI/I²C — all in one chip.',
    facts: ['Executes ~16 million simple instructions per second.', 'A "bootloader" in flash lets it be programmed over USB without a special programmer.', 'Pull it out evenly with an IC puller or a flat screwdriver rocked from both ends.'],
    how: 'Digital pins 0–13 and analog pins A0–A5 on the headers are wired straight to this chip\'s legs.',
  }));

  // ---------- USB-B jack, DC jack
  const usb = group(at(box(16 * S, 11 * S, 12 * S, silver), 0, 0, 0), at(box(.05, 7 * S, 8 * S, mat(0x111111)), -8 * S - .01, -.2, 0), at(box(.06, 3.5 * S, 6 * S, white), -8 * S, -.2, 0));
  usb.position.set(X(2), top + 11 * S / 2, Z(38)); board.add(reg(usb, 'usb-b', {
    name: 'USB-B connector', cat: 'Connector', explode: 1.5,
    desc: 'The square USB jack. It powers the board with 5 V from your computer and carries the serial data used to upload sketches and print to the Serial Monitor.',
    facts: ['A resettable polyfuse next to it trips at 500 mA to protect your computer\'s USB port.'],
  }));
  const dc = group(at(box(14 * S, 11 * S, 9 * S, black), 0, 0, 0), at(cyl(2.5 * S, .05, mat(0x050505), 20).rotateZ(Math.PI / 2), -7 * S - .02, .2, 0));
  dc.position.set(X(5), top + 11 * S / 2, Z(7.5)); board.add(reg(dc, 'dc-jack', {
    name: 'DC barrel jack', cat: 'Power', explode: 1.5,
    desc: 'External power input (7–12 V recommended, 2.1 mm centre-positive). A protection diode stops damage if the polarity is reversed; the voltage regulator then turns it into a clean 5 V.',
    facts: ['If both USB and the jack are connected, a comparator + MOSFET automatically switches to the jack.'],
  }));

  // ---------- USB cable plug (removable, "power")
  const cable = group(at(box(20 * S, 9 * S, 11 * S, grey), 0, 0, 0), at(box(4 * S, 7 * S, 8 * S, silver), 11.5 * S, -.2, 0),
    tube([[-3, 0, 0], [-6, 0, 0], [-9, -.8, 2.5], [-10, -1.4, 7]], .45, mat(0x2b2b2b, .7, 0)));
  cable.position.set(X(-17), top + 11 * S / 2 - .2, Z(38)); board.add(reg(cable, 'usb-cable', {
    name: 'USB cable', cat: 'Power',
    desc: 'Connects the Arduino to your computer: 5 V power on two wires, data on the other two (D+ / D−). Unplug it before touching the board.',
    facts: ['No cable = no power = the sketch stops.'],
  }));

  // ---------- 16U2
  const u2 = labeledBox(7 * S, .3, 7 * S, black, labelTex(['MEGA16U2'], { font: 'bold 34px monospace' }));
  u2.position.set(X(20), top + .15, Z(40)); board.add(reg(u2, 'u2', {
    name: 'ATmega16U2 (USB-to-serial)', cat: 'Microcontroller', explode: 1,
    desc: 'A second, smaller microcontroller whose only job is to speak USB to your computer and translate it into plain serial (TX/RX) for the ATmega328P. When you upload, it also pulses RESET so the bootloader starts.',
    facts: ['Its own firmware can be re-flashed to make the Uno appear as a keyboard or MIDI device.'],
  }));

  // ---------- crystal, regulator, caps, reset, ICSP
  const xtal = group(at(new THREE.Mesh(new THREE.CapsuleGeometry(2.2 * S, 7 * S, 6, 16), silver).rotateZ(Math.PI / 2), 0, 0, 0));
  xtal.scale.y = .6; xtal.position.set(X(21), top + .5, Z(31)); board.add(reg(xtal, 'xtal', {
    name: '16 MHz crystal', cat: 'Timing', explode: 1,
    desc: 'A slice of quartz that vibrates at exactly 16,000,000 times per second when voltage is applied. It is the precise "heartbeat" clock for the USB chip; USB needs very accurate timing.',
    facts: ['The ATmega328P uses a smaller ceramic resonator next to it.'],
  }));
  const reg5 = group(at(box(6.5 * S, 1.6 * S, 3.5 * S, black), 0, 0, 0), at(box(3 * S, .1, 2 * S, tin), 0, -.15, -2.6 * S));
  [-2.3, 0, 2.3].forEach(o => reg5.add(at(box(.7 * S, .08, 1.6 * S, tin), o * S, -.2, 2.5 * S)));
  reg5.position.set(X(16), top + .24, Z(9)); board.add(reg(reg5, 'reg5', {
    name: '5 V voltage regulator (NCP1117)', cat: 'Power', explode: 1,
    desc: 'A linear regulator that turns the 7–12 V from the barrel jack into a steady 5 V for the chips. Extra voltage is burned off as heat — that\'s why it gets warm with a 12 V supply.',
    facts: ['A second tiny regulator makes the 3.3 V pin.'],
  }));
  const cap = () => group(at(cyl(3.15 * S, 5.4 * S, mat(0x1c1c1c, .5, .2), 24), 0, 0, 0), at(cyl(3.1 * S, .03, silver, 24), 0, 5.4 * S / 2 + .01, 0), at(box(1.2 * S, .04, .3 * S, silver), 0, 5.4 * S / 2 + .02, 0));
  const cap1 = cap(), cap2 = cap(); cap1.position.set(X(16), top + 5.4 * S / 2, Z(17)); cap2.position.set(X(23), top + 5.4 * S / 2, Z(17));
  const capInfo = { cat: 'Power', explode: 1.5, desc: '47 µF electrolytic capacitors: tiny reservoirs of charge that smooth ripples and dips in the supply voltage, especially when motors or LEDs switch on suddenly.', facts: ['Polarised — the stripe marks the negative leg. Reverse them and they can pop!'] };
  board.add(reg(cap1, 'cap1', { name: 'Electrolytic capacitor #1', ...capInfo }));
  board.add(reg(cap2, 'cap2', { name: 'Electrolytic capacitor #2', ...capInfo }));
  const rst = group(at(box(6 * S, 3.2 * S, 6 * S, tin), 0, 0, 0), at(cyl(1.75 * S, 1.5 * S, mat(0xc2185b, .5, 0), 20), 0, 2.2 * S, 0));
  rst.position.set(X(6.5), top + 1.6 * S, Z(49)); board.add(reg(rst, 'reset', {
    name: 'Reset button', cat: 'Input', explode: 1,
    desc: 'Pulls the RESET pin of the ATmega328P low, which restarts your sketch from setup(). It does not erase the program.',
    facts: ['The bootloader waits ~1 s after reset for a new upload.'],
  }));
  const icsp = group(at(box(5.1 * S, 2.5 * S, 7.6 * S, black), 0, 0, 0));
  for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) icsp.add(at(box(.64 * S, 8 * S, .64 * S, gold), (a - .5) * 2.54 * S, 2.6 * S, (b - 1) * 2.54 * S));
  icsp.position.set(X(63.6), top + 1.25 * S, Z(27.9)); board.add(reg(icsp, 'icsp', {
    name: 'ICSP header', cat: 'Connector', explode: 1.5,
    desc: 'In-Circuit Serial Programming: 6 pins (MISO, MOSI, SCK, RESET, 5V, GND) to program the ATmega328P directly with an external programmer — e.g. to burn a new bootloader. Also carries SPI for shields.',
    facts: [],
  }));

  // ---------- headers
  const header = n => { const h = group(at(box(n * 2.54 * S, 8.5 * S, 2.5 * S, black), 0, 0, 0)); for (let k = 0; k < n; k++) h.add(at(box(.3, .05, .3, mat(0x000000, 1, 0)), (k - (n - 1) / 2) * 2.54 * S, 4.25 * S + .005, 0)); return h; };
  const hdr = (n, x0, y, id, name) => { const h = header(n); h.position.set(X(x0 + (n - 1) * 2.54 / 2), top + 4.25 * S, Z(y)); board.add(reg(h, id, { name, cat: 'Connector', explode: 2.5, desc: 'Female pin headers that let you plug jumper wires or a "shield" straight onto the microcontroller\'s pins without soldering.', facts: ['0.1" (2.54 mm) pitch — the same spacing as a breadboard.'] })); };
  hdr(10, 18.92, 50.8, 'hdr-d1', 'Digital header (8–13, GND, AREF, SDA, SCL)');
  hdr(8, 45.72, 50.8, 'hdr-d2', 'Digital header (0–7)');
  hdr(8, 27.94, 2.54, 'hdr-p', 'Power header (IOREF, RESET, 3V3, 5V, GND, VIN)');
  hdr(6, 50.8, 2.54, 'hdr-a', 'Analog header (A0–A5)');

  // ---------- SMD bits (info only)
  const led = (x, y, col, id, name, desc) => {
    const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0, roughness: .3 });
    const l = box(2 * S, .2, 1.25 * S, m); l.position.set(X(x), top + .1, Z(y));
    const pl = new THREE.PointLight(col, 0, 4, 1.6); pl.position.set(0, .6, 0); l.add(pl); m.userData = { light: pl, base: new THREE.Color(col) };
    board.add(reg(l, id, { name, cat: 'Indicator', desc, facts: [] })); return m;
  };
  const ledL = led(26.5, 44.5, 0xffc400, 'led-l', '"L" LED (pin 13)', 'A tiny surface-mount LED wired (through an op-amp buffer) to digital pin 13. The classic Blink sketch flashes this one.');
  const ledTX = led(26.5, 41.3, 0xffc400, 'led-tx', 'TX LED', 'Flickers when the board sends serial data to the computer (Serial.print).');
  const ledRX = led(26.5, 39.3, 0xffc400, 'led-rx', 'RX LED', 'Flickers when data arrives from the computer — e.g. while uploading a sketch.');
  const ledON = led(61, 41.3, 0x22ff66, 'led-on', 'ON (power) LED', 'Lights whenever the board has 5 V power.');
  const opamp = box(3 * S, .3, 3 * S, black); opamp.position.set(X(28), top + .15, Z(30)); board.add(reg(opamp, 'opamp', { name: 'LMV358 op-amp', cat: 'Power', desc: 'Dual op-amp used two ways: as a comparator that switches between USB and external power, and as a buffer so the pin-13 LED doesn\'t load down the pin.', facts: [] }));
  const fuse = box(3.2 * S, .35, 1.6 * S, mat(0x777a2a, .6, 0)); fuse.position.set(X(12), top + .17, Z(31)); board.add(reg(fuse, 'polyfuse', { name: 'Resettable polyfuse (500 mA)', cat: 'Power', desc: 'Heats up and goes high-resistance if too much current is drawn from USB, protecting your computer. It recovers by itself after cooling.', facts: [] }));
  const reso = box(3.2 * S, .35, 1.3 * S, mat(0x6b7d8a, .4, .3)); reso.position.set(X(44), top + .17, Z(22.5)); board.add(reg(reso, 'resonator', { name: '16 MHz ceramic resonator', cat: 'Timing', desc: 'The clock source for the ATmega328P — cheaper (and slightly less precise) than a quartz crystal; still 16 million ticks per second.', facts: [] }));

  // ================= breadboard circuit =================
  const bbZ = -17, bbTop = 1.2;
  const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 460; const b = bc.getContext('2d');
  b.fillStyle = '#efeee9'; b.fillRect(0, 0, 1024, 460);
  b.fillStyle = '#3a3a3a';
  for (let cx = 0; cx < 32; cx++) for (let r = 0; r < 10; r++) b.fillRect(22 + cx * 31.3, 95 + r * 24 + (r >= 5 ? 30 : 0), 9, 9);
  for (let cx = 0; cx < 28; cx++) for (let r = 0; r < 2; r++) b.fillRect(40 + cx * 34, 18 + r * 26, 9, 9);
  b.fillStyle = '#c62828'; b.fillRect(20, 62, 980, 4); b.fillStyle = '#1565c0'; b.fillRect(20, 10, 980, 4);
  b.fillStyle = '#d8d6cf'; b.fillRect(0, 205, 1024, 18);
  const bbt = new THREE.CanvasTexture(bc); bbt.colorSpace = THREE.SRGBColorSpace;
  const bbSide = mat(0xe5e4df, .8, 0);
  const bb = new THREE.Mesh(new THREE.BoxGeometry(25, bbTop, 11), [bbSide, bbSide, new THREE.MeshStandardMaterial({ map: bbt, roughness: .85 }), bbSide, bbSide, bbSide]);
  bb.position.set(0, bbTop / 2, bbZ); bb.castShadow = bb.receiveShadow = true;
  const bbG = group(bb);
  stage.add(reg(bbG, 'breadboard', { name: 'Breadboard', cat: 'Prototyping', desc: 'A solderless prototyping board. Under each row of 5 holes is a metal spring clip that connects them; the long rails along the edge carry + and GND.', facts: ['The centre groove is sized for DIP chips to straddle.'] }));
  const railGND = bbZ - 5.2, railV = bbZ - 4.3;

  // LEDs on pins 8-11
  const extLeds = {};
  [[11, -4, 0x2979ff, 'blue'], [10, -1, 0x00e676, 'green'], [9, 2, 0xffd600, 'yellow'], [8, 5, 0xff1744, 'red']].forEach(([pin, x, col, nm]) => {
    const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0, roughness: .25, transparent: true, opacity: .88 });
    const l = group(at(cyl(.75, 1.1, m, 20), 0, .55, 0), at(new THREE.Mesh(new THREE.SphereGeometry(.75, 20, 10, 0, 6.3, 0, Math.PI / 2), m), 0, 1.1, 0), at(cyl(.85, .15, m, 20), 0, .07, 0),
      at(box(.08, 1.2, .08, tin), -.25, -.5, 0), at(box(.08, 1.2, .08, tin), .25, -.5, 0));
    const pl = new THREE.PointLight(col, 0, 9, 1.6); pl.position.set(0, 1.6, 0); l.add(pl);
    m.userData = { light: pl, base: new THREE.Color(col) };
    l.position.set(x, bbTop + .5, bbZ - .8);
    stage.add(reg(l, 'ext-led-' + pin, { name: `LED (${nm}) on pin ${pin}`, cat: 'Prototyping', desc: `A 5 mm light-emitting diode. Current flows from the long leg (anode, wired to pin ${pin}) to the short leg (cathode) through a 220 Ω resistor to GND. ${[9, 10, 11].includes(pin) ? 'Pin ' + pin + ' is PWM (~), so analogWrite() can dim it.' : ''}`, facts: ['Without the resistor the LED would draw too much current and burn out.'] }));
    const rr = group(at(cyl(.22, 1.4, beige, 12).rotateX(Math.PI / 2), 0, 0, 0), at(box(.05, .05, 3, tin), 0, 0, 0));
    [-.4, -.1, .2].forEach((o, k) => rr.add(at(cyl(.235, .12, mat([0xc62828, 0xc62828, 0x5d4037][k]), 12).rotateX(Math.PI / 2), 0, 0, o)));
    rr.position.set(x + .5, bbTop + .25, bbZ - 3.2); bbG.add(rr);
    extLeds[pin] = m;
  });
  // button on pin 2
  const btnCap = cyl(.55, .5, mat(0x222222, .6, 0), 20);
  const btn = group(at(box(1.8, .9, 1.8, mat(0x2b2b2b, .6, .1)), 0, 0, 0), at(btnCap, 0, .6, 0));
  btn.position.set(9, bbTop + .45, bbZ - .8);
  stage.add(reg(btn, 'button', { name: 'Push button (pin 2)', cat: 'Prototyping', desc: 'A momentary tactile switch between pin 2 and GND. With pinMode(2, INPUT_PULLUP) the pin reads HIGH normally and LOW while pressed. Click & hold it in 3D to press!', facts: ['Mechanical contacts "bounce" for a few ms — real code debounces them.'] }));
  btn.userData.cap = btnCap;
  // potentiometer on A0
  const knob = group(at(cyl(.6, .8, white, 20), 0, 0, 0), at(box(.12, .05, 1, mat(0x333333)), 0, .41, 0));
  const pot = group(at(box(3, 1.2, 3, mat(0x1e5aa8, .6, .05)), 0, 0, 0), at(knob, 0, 1, 0));
  pot.position.set(-9, bbTop + .6, bbZ - .8);
  stage.add(reg(pot, 'pot', { name: 'Potentiometer (A0)', cat: 'Prototyping', desc: 'A variable resistor used as a voltage divider between 5 V and GND. Its wiper gives 0–5 V to A0; analogRead(A0) converts that to a number 0–1023 with the 10-bit ADC.', facts: ['Use the slider in the Code panel to turn it.'] }));
  pot.userData.knob = knob;
  // on-breadboard jumpers (static)
  const jcol = mat(0x111111, .6, 0), jred = mat(0xd32f2f, .6, 0);
  bbG.add(tube([[9.6, bbTop, bbZ - .2], [9.8, bbTop + .8, bbZ - 2.5], [9.9, bbTop, railGND]], .12, jcol));
  bbG.add(tube([[-10.2, bbTop, bbZ - .2], [-10.4, bbTop + .8, bbZ - 2.5], [-10.4, bbTop, railGND]], .12, jcol));
  bbG.add(tube([[-7.8, bbTop, bbZ - .2], [-7.6, bbTop + .8, bbZ - 2.5], [-7.4, bbTop, railV]], .12, jred));

  // header → breadboard wires (removable group)
  const hdrTop = top + 8.5 * S;
  const wire = (fromMM, fromZ, to, col, h = 3) => {
    const x0 = X(fromMM), z0 = fromZ;
    return tube([[x0, hdrTop - .4, z0], [x0, hdrTop + 1, z0], [(x0 + to[0]) / 2, Math.max(hdrTop, bbTop) + h, (z0 + to[1]) / 2], [to[0], bbTop + 1, to[1]], [to[0], bbTop - .3, to[1]]], .13, mat(col, .55, 0), 64);
  };
  const ZD = Z(50.8), ZA = Z(2.54);
  const wires = group(
    wire(pinMM[11], ZD, [-3.75, bbZ + 2.2], 0x2979ff), wire(pinMM[10], ZD, [-.75, bbZ + 2.2], 0x00c853),
    wire(pinMM[9], ZD, [2.25, bbZ + 2.2], 0xffd600), wire(pinMM[8], ZD, [5.25, bbZ + 2.2], 0xff5722),
    wire(pinMM.D2, ZD, [8.6, bbZ + 2.2], 0xffffff), wire(pinMM.GND, ZD, [-6.5, railGND], 0x111111, 4),
    wire(pinMM.A0, ZA, [-9, bbZ + 2.2], 0x9c27b0, 7), wire(pinMM['5V'], ZA, [-11.5, railV], 0xd32f2f, 7.5),
  );
  stage.add(reg(wires, 'wires', { name: 'Jumper wires', cat: 'Prototyping', desc: 'Wires from the Arduino headers to the breadboard: pins 8–11 → LEDs, pin 2 → button, A0 → potentiometer wiper, 5V/GND → power rails. Colour is only for humans — by convention red = power, black = GND.', facts: [] }));

  // ---------- steps
  const P = (title, tool, desc, items) => ({ type: 'parts', title, tool, desc, items });
  const steps = [
    P('Unplug the USB cable', 'Hands', 'Always remove power first. The ON LED goes dark and the sketch stops.', [{ id: 'usb-cable', tray: [-26, 24], lift: 2 }]),
    P('Remove the jumper wires', 'Hands', 'Pull each wire straight out of the header and breadboard.', [{ id: 'wires', tray: [-2, 30], lift: 3 }]),
    P('Pull the ATmega328P out of its socket', 'IC puller or small flat screwdriver', 'Rock the chip up evenly from both ends so you don\'t bend its 28 legs.', [{ id: 'mcu', tray: [25, 16], lift: 3 }]),
    P('Desolder the DIP socket', 'Soldering iron + desoldering pump', 'Heat each of the 28 joints and suck the solder away, then lift the socket.', [{ id: 'socket', tray: [25, 11], lift: 3 }]),
    P('Desolder the pin headers', 'Soldering iron + solder wick', 'Four female headers: two digital, power and analog.', [{ id: 'hdr-d1', tray: [25, 5], lift: 3 }, { id: 'hdr-d2', tray: [25, 1], lift: 3 }, { id: 'hdr-p', tray: [25, -3], lift: 3 }, { id: 'hdr-a', tray: [25, -7], lift: 3 }]),
    P('Desolder the ICSP header', 'Soldering iron', 'Six gold pins used for direct programming.', [{ id: 'icsp', tray: [25, -12], lift: 3 }]),
    P('Remove the USB-B connector', 'Iron + hot-air for the shield tabs', 'Its big metal tabs hold a lot of heat — be patient.', [{ id: 'usb-b', tray: [-25, 14], lift: 3 }]),
    P('Remove the DC barrel jack', 'Soldering iron', 'Three thick through-hole tabs.', [{ id: 'dc-jack', tray: [-25, 8], lift: 3 }]),
    P('Remove the electrolytic capacitors', 'Soldering iron', 'Note the polarity stripe before removing.', [{ id: 'cap1', tray: [-27, 2.5], lift: 3 }, { id: 'cap2', tray: [-23, 2.5], lift: 3 }]),
    P('Remove the 5 V regulator', 'Hot-air station', 'SMD part with a large heat-sinking tab.', [{ id: 'reg5', tray: [-25, -2.5], lift: 3 }]),
    P('Remove the 16 MHz crystal', 'Soldering iron', 'The metal-can clock for the USB chip.', [{ id: 'xtal', tray: [-25, -7], lift: 3 }]),
    P('Remove the reset button', 'Soldering iron', 'Four small through-hole legs.', [{ id: 'reset', tray: [-25, -11], lift: 3 }]),
    P('Remove the ATmega16U2', 'Hot-air station', 'QFN package with pads underneath — only hot air can remove it. Done: just the bare PCB and tiny SMD parts are left.', [{ id: 'u2', tray: [-25, -15], lift: 3 }]),
  ];

  const leds = { L: ledL, TX: ledTX, RX: ledRX, ON: ledON, ext: extLeds };
  return {
    key: 'arduino', title: 'Arduino Uno', stage, parts, steps, leds, explodeScale: 2.2,
    camera: { pos: [0, 26, 26], target: [0, 1, -4] }, wide: { pos: [0, 78, 66], target: [0, 0, 4] },
    // electrical state derived from what is still assembled
    status() {
      const on = id => !parts[id].obj.userData.removed;
      const powered = on('usb-cable') && on('usb-b');
      return { powered, mcu: powered && on('mcu') && on('socket'), serial: powered && on('u2') && on('xtal'), wired: on('wires') };
    },
    setPot(v) { knob.rotation.y = (v - .5) * 4.5; },
    setButton(down) { btnCap.position.y = down ? .45 : .6; },
    tick() {},
  };
}
