// Tiny Arduino-sketch runner: transpiles a subset of Arduino C++ to async JS and runs it
// against a virtual Uno (pins 0-13, A0-A5, Serial). Good enough for Blink-style sketches.
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

export function transpile(src) {
  let s = src.replace(/\r/g, '');
  s = s.replace(/^\s*#include.*$/gm, '');
  s = s.replace(/^\s*#define\s+(\w+)\s+(.+)$/gm, 'const $1 = $2;');
  const fnNames = [];
  const T = '(?:unsigned\\s+long|unsigned\\s+int|unsigned\\s+char|long|int|float|double|bool|boolean|byte|char|String|uint8_t|uint16_t|uint32_t|int8_t|int16_t|int32_t|size_t|word)';
  // function definitions
  s = s.replace(new RegExp(`\\b(?:static\\s+)?(?:void|${T})\\s+(\\w+)\\s*\\(([^)]*)\\)\\s*\\{`, 'g'), (m, name, params) => {
    fnNames.push(name);
    const p = params.split(',').map(x => x.trim()).filter(x => x && x !== 'void').map(x => x.replace(/\[\s*\]/g, '').split(/[\s&*]+/).pop()).join(', ');
    return `async function ${name}(${p}) {`;
  });
  // array declarations: int a[] = {1,2,3};  int a[4];
  s = s.replace(new RegExp(`\\b(?:const\\s+|static\\s+)*${T}\\s+(\\w+)\\s*\\[\\s*\\w*\\s*\\]\\s*=\\s*\\{([^}]*)\\}`, 'g'), 'let $1 = [$2]');
  s = s.replace(new RegExp(`\\b(?:const\\s+|static\\s+)*${T}\\s+(\\w+)\\s*\\[\\s*(\\w+)\\s*\\]\\s*;`, 'g'), 'let $1 = new Array($2).fill(0);');
  // variable declarations
  s = s.replace(new RegExp(`\\b(?:const\\s+|static\\s+|volatile\\s+)*${T}\\s+(?=[A-Za-z_]\\w*\\s*(?:=|;|,))`, 'g'), 'let ');
  // C-style casts
  s = s.replace(new RegExp(`\\(\\s*${T}\\s*\\)`, 'g'), '');
  // integer division helper is skipped on purpose (JS numbers); add await to blocking calls & user functions
  const asyncs = ['delay', 'delayMicroseconds', 'pulseIn', ...fnNames.filter(n => n !== 'setup' && n !== 'loop'), 'setup', 'loop'];
  s = s.replace(new RegExp(`(?<![\\w.])(${asyncs.join('|')})\\s*\\(`, 'g'), 'await $1(');
  s = s.replace(/async function await /g, 'async function ');
  return { code: s, fnNames };
}

export class Uno {
  constructor({ onPin, onSerial, onTx, readInput, status }) {
    Object.assign(this, { onPin, onSerial, onTx, readInput, status });
    this.reset();
  }
  reset() {
    this.pins = Array.from({ length: 20 }, () => ({ mode: 'INPUT', value: 0, pwm: null }));
    this.running = false; this.t0 = performance.now();
  }
  api() {
    const self = this, sleep = ms => new Promise((res, rej) => {
      const id = setTimeout(() => (self.running ? res() : rej(new Error('__stop'))), Math.max(0, ms));
      self._timers.push(id);
    });
    const pinIdx = p => (typeof p === 'string' ? 14 + Number(p.slice(1)) : p);
    const ser = (s, nl) => { self.onSerial(String(s) + (nl ? '\n' : '')); self.onTx(); };
    const fmt = (v, base) => (base === 2 ? (v >>> 0).toString(2) : base === 16 ? (v >>> 0).toString(16).toUpperCase() : typeof v === 'number' && base !== undefined ? v.toFixed(base) : v);
    return {
      HIGH: 1, LOW: 0, INPUT: 'INPUT', OUTPUT: 'OUTPUT', INPUT_PULLUP: 'INPUT_PULLUP', LED_BUILTIN: 13,
      A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, true: true, false: false, BIN: 2, HEX: 16, DEC: 10,
      pinMode(p, m) { self.pins[pinIdx(p)].mode = m; },
      digitalWrite(p, v) { const P = self.pins[pinIdx(p)]; P.value = v ? 1 : 0; P.pwm = null; self.onPin(pinIdx(p), P.value); },
      analogWrite(p, v) { const P = self.pins[pinIdx(p)]; v = Math.max(0, Math.min(255, Math.round(v))); P.pwm = v; P.value = v > 0 ? 1 : 0; self.onPin(pinIdx(p), v / 255); },
      digitalRead(p) { return self.readInput(pinIdx(p), self.pins[pinIdx(p)].mode, 'digital'); },
      analogRead(p) { const i = pinIdx(p); return self.readInput(i < 14 ? i + 14 : i, 'INPUT', 'analog'); },
      delay: ms => sleep(ms), delayMicroseconds: us => sleep(us / 1000),
      millis: () => Math.floor(performance.now() - self.t0), micros: () => Math.floor((performance.now() - self.t0) * 1000),
      random: (a, b) => (b === undefined ? Math.floor(Math.random() * a) : a + Math.floor(Math.random() * (b - a))),
      randomSeed() {}, map: (x, a, b, c, d) => Math.trunc(((x - a) * (d - c)) / (b - a) + c),
      constrain: (x, a, b) => Math.min(b, Math.max(a, x)), abs: Math.abs, min: Math.min, max: Math.max, pow: Math.pow, sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos,
      tone() {}, noTone() {}, pulseIn: async () => 0, String: x => String(x),
      Serial: { begin() {}, print: (v, b) => ser(fmt(v, b), false), println: (v = '', b) => ser(fmt(v, b), true), available: () => 0, read: () => -1 },
    };
  }
  async run(src) {
    this.stop();
    this.reset(); this.running = true; this._timers = [];
    const { code } = transpile(src);
    const api = this.api();
    const names = Object.keys(api).filter(k => k !== 'true' && k !== 'false');
    let prog;
    try {
      prog = new AsyncFunction(...names, `"use strict";\n${code}\nreturn { setup: typeof setup==='function'?setup:async()=>{}, loop: typeof loop==='function'?loop:null };`);
    } catch (e) { this.running = false; throw new Error('Compile error: ' + e.message + '\n--- transpiled ---\n' + code); }
    const token = (this._token = {});
    try {
      const { setup, loop } = await prog(...names.map(n => api[n]));
      await setup();
      while (this.running && this._token === token && loop) {
        const t = performance.now();
        await loop();
        if (performance.now() - t < 4) await new Promise(r => setTimeout(r, 4));   // keep the page alive on delay-free loops
      }
    } catch (e) {
      if (e.message !== '__stop') { this.running = false; throw e; }
    }
  }
  stop() {
    this.running = false; this._token = null;
    (this._timers || []).forEach(clearTimeout); this._timers = [];
  }
}

export const EXAMPLES = {
  'Blink (built-in L LED)': `// The "Hello, world" of Arduino: blink pin 13
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  Serial.println("LED on");
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}`,
  'Traffic light (8 · 9 · 10)': `const int RED = 8, YELLOW = 9, GREEN = 10;

void setup() {
  pinMode(RED, OUTPUT); pinMode(YELLOW, OUTPUT); pinMode(GREEN, OUTPUT);
}

void light(int pin, int ms) {
  digitalWrite(RED, LOW); digitalWrite(YELLOW, LOW); digitalWrite(GREEN, LOW);
  digitalWrite(pin, HIGH);
  delay(ms);
}

void loop() {
  light(GREEN, 2000);
  light(YELLOW, 700);
  light(RED, 2000);
}`,
  'PWM fade (analogWrite 9 · 10 · 11)': `// Pins with ~ can fake an analog voltage with PWM
int b = 0;
int step = 5;

void setup() {}

void loop() {
  analogWrite(9, b);
  analogWrite(10, 255 - b);
  analogWrite(11, b);
  b = b + step;
  if (b <= 0 || b >= 255) step = -step;
  delay(20);
}`,
  'Button → LED (pin 2 → 8)': `// Click & hold the 3D button on the breadboard
void setup() {
  pinMode(2, INPUT_PULLUP);   // reads LOW when pressed
  pinMode(8, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int pressed = digitalRead(2) == LOW;
  digitalWrite(8, pressed);
  digitalWrite(LED_BUILTIN, pressed);
  delay(20);
}`,
  'Potentiometer bar graph (A0)': `// Drag the potentiometer slider
int leds[] = {11, 10, 9, 8};

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 4; i++) pinMode(leds[i], OUTPUT);
}

void loop() {
  int v = analogRead(A0);              // 0..1023
  int n = map(v, 0, 1023, 0, 5);       // how many LEDs
  for (int i = 0; i < 4; i++) digitalWrite(leds[i], i < n ? HIGH : LOW);
  Serial.print("A0 = ");
  Serial.println(v);
  delay(200);
}`,
  'Knight Rider scanner': `int leds[] = {11, 10, 9, 8};

void setup() {
  for (int i = 0; i < 4; i++) pinMode(leds[i], OUTPUT);
}

void flash(int i) {
  digitalWrite(leds[i], HIGH);
  delay(110);
  digitalWrite(leds[i], LOW);
}

void loop() {
  for (int i = 0; i < 4; i++) flash(i);
  for (int i = 2; i > 0; i--) flash(i);
}`,
};
