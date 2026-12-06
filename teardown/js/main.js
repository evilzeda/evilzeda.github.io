import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Teardown, ease } from './teardown.js';
import { buildLaptop } from './laptop.js';
import { buildArduino } from './arduino.js';
import { Uno, EXAMPLES } from './runtime.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

// ---------------------------------------------------------------- renderer / scene
const canvas = $('#cv'), card = $('#stageCard');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
const camera = new THREE.PerspectiveCamera(42, 1, .1, 800);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI * .495; controls.minDistance = 6; controls.maxDistance = 220;

scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, .55));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(30, 60, 35); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 70, bottom: -70, near: 1, far: 200 });
sun.shadow.bias = -.0004; scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ roughness: .95 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const matTop = new THREE.Mesh(new THREE.PlaneGeometry(190, 110), new THREE.MeshStandardMaterial({ roughness: .9 }));
matTop.rotation.x = -Math.PI / 2; matTop.position.set(18, .005, -4); matTop.receiveShadow = true; scene.add(matTop);
let grid;
function applyTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  scene.background = new THREE.Color(css('--scene'));
  ground.material.color.set(css('--scene'));
  matTop.material.color.set(dark ? 0x2a2a2a : 0xe6e5e0);
  if (grid) scene.remove(grid);
  grid = new THREE.GridHelper(190, 76, dark ? 0x3a3a3a : 0xd3d2cc, dark ? 0x313131 : 0xdcdbd6);
  grid.scale.z = 110 / 190; grid.position.set(18, .01, -4); scene.add(grid);
  $('#themeB').textContent = dark ? '☀' : '◐';
}
$('#themeB').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; store.set('td-theme', t); applyTheme();
};
applyTheme();

// ---------------------------------------------------------------- models
const theme = { screenA: '#2383e2', screenB: '#9065b0' };
const models = { laptop: buildLaptop(theme), arduino: buildArduino(theme) };
const tds = {};
for (const [k, m] of Object.entries(models)) {
  scene.add(m.stage);
  tds[k] = new Teardown(m, { onChange: () => k === mode && refreshUI() });
}
let mode = store.get('td-mode', 'laptop');
let model, td, wideView = false, selected = null;

// highlight helpers
const selBox = new THREE.BoxHelper(undefined, 0x2383e2); selBox.visible = false; scene.add(selBox);
selBox.material.depthTest = false; selBox.renderOrder = 10;
let nextBoxes = [];
function setNextHighlight() {
  nextBoxes.forEach(b => scene.remove(b)); nextBoxes = [];
  const s = td.current;
  if (!s || s.type !== 'parts' || !$('#handsB').classList.contains('on')) return;
  for (const it of s.items) {
    const b = new THREE.BoxHelper(model.parts[it.id].obj, 0xd9730d);
    b.material.transparent = true; b.material.depthTest = false; b.renderOrder = 9;
    scene.add(b); nextBoxes.push(b);
  }
}

function setMode(m) {
  mode = m; store.set('td-mode', m);
  model = models[m]; td = tds[m];
  for (const [k, mm] of Object.entries(models)) mm.stage.visible = k === m;
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  $('#codePanel').classList.toggle('on', m === 'arduino');
  $('#sideTitle').textContent = m === 'laptop' ? 'Laptop teardown' : 'Arduino Uno teardown';
  $('#explode').value = td.explode;
  if (m !== 'arduino') uno.stop(), setRun(false);
  selected = null; selBox.visible = false;
  flyTo(wideView ? model.wide : model.camera, true);
  renderSteps(); refreshUI(); showInfo(null);
}
document.querySelectorAll('.tabs button').forEach(b => (b.onclick = () => setMode(b.dataset.mode)));

// ---------------------------------------------------------------- camera fly
let fly = null;
function flyTo(v, instant = false) {
  const p = new THREE.Vector3(...v.pos), t = new THREE.Vector3(...v.target);
  if (instant) { camera.position.copy(p); controls.target.copy(t); controls.update(); return; }
  fly = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p, tg: t };
}
$('#camB').onclick = () => { wideView = !wideView; $('#camB').classList.toggle('on', wideView); flyTo(wideView ? model.wide : model.camera); };

// ---------------------------------------------------------------- steps UI
function renderSteps() {
  const ol = $('#steps'); ol.innerHTML = '';
  model.steps.forEach((s, k) => {
    const li = document.createElement('li');
    li.className = s.type === 'pose' ? 'pose' : '';
    li.innerHTML = `<span class="n">${k + 1}</span><span class="t">${esc(s.title)}</span>`;
    li.onclick = () => jumpTo(k + 1);
    ol.appendChild(li);
  });
}
function refreshUI() {
  const n = td.total, i = td.i;
  $('#stepCount').textContent = `${i} / ${n}`;
  $('#progBar').style.width = (i / n * 100) + '%';
  [...$('#steps').children].forEach((li, k) => { li.classList.toggle('done', k < i); li.classList.toggle('cur', k === i); });
  const cur = $('#steps').children[Math.min(i, n - 1)]; cur?.scrollIntoView({ block: 'nearest' });
  const s = td.current;
  $('#stepCard').innerHTML = s
    ? `<div class="k">Step ${i + 1} of ${n} <span class="pill dis">${s.type === 'pose' ? 'move' : 'remove'}</span>${td.busy ? '<span class="pill">working…</span>' : ''}</div>
       <h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p><span class="tool">🛠 ${esc(s.tool)}</span>`
    : `<div class="k">Complete <span class="pill re">${n} / ${n}</span></div><h3>Fully disassembled 🎉</h3><p>Every part is laid out on the mat. Click any of them to read what it does, or press <b>◀ Put back</b> to reassemble step by step.</p>`;
  $('#prevB').disabled = i === 0; $('#nextB').disabled = i >= n;
  setNextHighlight();
  if (mode === 'arduino') onBoardStatus();
}
async function jumpTo(k) {
  if (td.busy) return;
  const sp = td.speed; td.speed = Math.max(sp, 2.6);
  while (td.i < k) if (!(await td.next())) break;
  while (td.i > k) if (!(await td.prev())) break;
  td.speed = sp;
}
$('#nextB').onclick = () => td.next();
$('#prevB').onclick = () => td.prev();
$('#resetB').onclick = () => { stopAuto(); td.reset(); };
let auto = false;
function stopAuto() { auto = false; $('#autoB').classList.remove('on'); }
$('#autoB').onclick = async () => {
  if (auto) return stopAuto();
  auto = true; $('#autoB').classList.add('on');
  const dir = td.i >= td.total ? -1 : 1;
  while (auto) {
    const ok = dir > 0 ? await td.next() : await td.prev();
    if (!ok) break;
    await new Promise(r => setTimeout(r, 450 / td.speed));
  }
  stopAuto();
};
$('#explode').oninput = e => { if (!td.busy) td.setExplode(+e.target.value); else e.target.value = 0; };
$('#speed').oninput = e => Object.values(tds).forEach(t => (t.speed = +e.target.value));
$('#handsB').onclick = () => { $('#handsB').classList.toggle('on'); setNextHighlight(); };
addEventListener('keydown', e => {
  if (e.target.closest('textarea,input,select')) return;
  if (e.key === 'ArrowRight') td.next();
  if (e.key === 'ArrowLeft') td.prev();
  if (e.key === 'e') { const v = td.explode > 0 ? 0 : 1; td.setExplode(v, true); $('#explode').value = v; }
});

// ---------------------------------------------------------------- info panel
function showInfo(p) {
  const el = $('#info');
  if (!p) {
    const isL = mode === 'laptop';
    el.innerHTML = `<span class="cat">${isL ? 'Laptop' : 'Arduino Uno R3'}</span>
      <h2>${isL ? 'What\'s inside a laptop?' : 'What\'s on an Arduino?'}</h2>
      <p class="empty">${isL
        ? 'Take a 14" ultrabook apart the way a repair tech would — screws, cover, battery first, then storage, memory, cooling and finally the board and screen.'
        : 'An Arduino Uno is a tiny computer on one board. Take it apart, then put it back and <b>upload a sketch</b> to blink real (virtual) LEDs.'}</p>
      <p class="empty"><b>Click any part</b> to see what it does. In <b>✋ Hands-on</b> mode, click the part outlined in orange to remove it yourself.</p>
      <div class="lbl">Jump to a part</div><div class="chips">${[...new Map(Object.values(model.parts).map(q => [q.name.replace(/ \(.*\)/, ''), q])).values()].map(q => `<button data-p="${q.id}">${esc(q.name.replace(/ \(.*\)/, ''))}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-p]').forEach(b => (b.onclick = () => select(b.dataset.p)));
    return;
  }
  const removed = p.obj.userData.removed;
  const inStep = model.steps.findIndex(s => s.type === 'parts' && s.items.some(it => it.id === p.id));
  el.innerHTML = `<span class="cat">${esc(p.cat)}</span><h2>${esc(p.name)}</h2>
    <div class="lbl">What it does</div><p>${esc(p.desc)}</p>
    ${p.how ? `<div class="lbl">How it connects</div><div class="how">${esc(p.how)}</div>` : ''}
    ${p.facts?.length ? `<div class="lbl">Good to know</div><ul>${p.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    <div class="state">${inStep < 0 ? 'Fixed part — stays on the ' + (mode === 'laptop' ? 'chassis / board' : 'board') + '.' : `Removed in step ${inStep + 1} · currently <b>${removed ? 'on the mat' : 'installed'}</b>`}
    ${inStep >= 0 ? ` · <a href="#" id="goStep" style="text-decoration:underline">${removed ? 'put it back' : 'go to this step'}</a>` : ''}</div>
    <div class="chips"><button id="backB">← all parts</button></div>`;
  $('#backB').onclick = () => { selected = null; selBox.visible = false; showInfo(null); };
  const g = $('#goStep'); if (g) g.onclick = e => { e.preventDefault(); jumpTo(removed ? inStep : inStep + 1); };
}
function select(id) {
  const p = model.parts[id]; if (!p) return;
  selected = p; selBox.setFromObject(p.obj); selBox.visible = true;
  showInfo(p);
}

// ---------------------------------------------------------------- picking
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObject(model.stage, true);
  for (const h of hits) {
    let o = h.object;
    while (o && !o.userData.partId) o = o.parent;
    if (o && o.visible) return model.parts[o.userData.partId];
  }
  return null;
}
let down = null, btnHeld = false;
canvas.addEventListener('pointerdown', e => {
  down = { x: e.clientX, y: e.clientY };
  if (mode === 'arduino') { const p = pick(e); if (p?.id === 'button') { btnHeld = true; controls.enabled = false; } }
});
addEventListener('pointerup', e => {
  if (btnHeld) { btnHeld = false; controls.enabled = true; }
  if (!down || e.target !== canvas) { down = null; return; }
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
  if (moved > 5) return;
  const p = pick(e);
  if (!p) { selected = null; selBox.visible = false; showInfo(null); return; }
  if ($('#handsB').classList.contains('on') && !td.busy) {
    const cur = td.current, prev = td.previous;
    if (cur?.type === 'parts' && cur.items.some(it => it.id === p.id)) { select(p.id); td.next(); return; }
    if (prev?.type === 'parts' && prev.items.some(it => it.id === p.id) && p.obj.userData.removed) { select(p.id); td.prev(); return; }
    if (cur?.type === 'parts' && !p.obj.userData.removed && !cur.items.some(it => it.id === p.id)) {
      const k = model.steps.findIndex(s => s.type === 'parts' && s.items.some(it => it.id === p.id));
      if (k > td.i) toast(`Not yet — first: ${cur.title.toLowerCase()}`);
    }
  }
  select(p.id);
});
const tip = $('#tip'); let lastMove = 0;
canvas.addEventListener('pointermove', e => {
  const now = performance.now(); if (now - lastMove < 40) return; lastMove = now;
  const p = pick(e); const r = card.getBoundingClientRect();
  if (p) { tip.style.display = 'block'; tip.textContent = p.name; tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; canvas.style.cursor = 'pointer'; }
  else { tip.style.display = 'none'; canvas.style.cursor = ''; }
});
canvas.addEventListener('pointerleave', () => (tip.style.display = 'none'));
let toastT; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }

// ---------------------------------------------------------------- Arduino runtime
const ard = models.arduino;
const pinOut = new Array(20).fill(0);
let txFlash = 0, rxFlash = 0;
const serialEl = $('#serial');
function serialWrite(s, cls) {
  const atBottom = serialEl.scrollTop + serialEl.clientHeight >= serialEl.scrollHeight - 4;
  if (cls) { const sp = document.createElement('span'); sp.className = cls; sp.textContent = s; serialEl.appendChild(sp); }
  else serialEl.appendChild(document.createTextNode(s));
  while (serialEl.childNodes.length > 400) serialEl.removeChild(serialEl.firstChild);
  if (atBottom) serialEl.scrollTop = serialEl.scrollHeight;
}
let potVal = .5;
const uno = new Uno({
  onPin: (p, v) => (pinOut[p] = v),
  onSerial: s => { if (ard.status().serial) serialWrite(s); },
  onTx: () => (txFlash = .08),
  readInput: (p, modeStr, kind) => {
    const st = ard.status();
    if (kind === 'analog') return p === 14 && st.wired ? Math.round(potVal * 1023) : Math.floor(Math.random() * 40 + 300);
    if (p === 2 && st.wired) { const pressed = btnHeld || btnUi; return pressed ? 0 : modeStr === 'INPUT_PULLUP' ? 1 : (Math.random() < .5 ? 1 : 0); }
    return modeStr === 'INPUT_PULLUP' ? 1 : (Math.random() < .5 ? 1 : 0);
  },
});
let btnUi = false;
const setRun = r => { $('#runState').textContent = r ? 'running' : 'stopped'; $('#runState').style.color = r ? 'var(--green)' : 'var(--mute)'; };
const sel = $('#example');
for (const k of Object.keys(EXAMPLES)) sel.add(new Option(k, k));
const saved = store.get('td-sketch', null);
$('#src').value = saved || EXAMPLES[sel.value];
sel.onchange = () => { $('#src').value = EXAMPLES[sel.value]; store.set('td-sketch', $('#src').value); };
$('#src').addEventListener('input', () => store.set('td-sketch', $('#src').value));
$('#src').addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); const t = e.target, s = t.selectionStart; t.setRangeText('  ', s, t.selectionEnd, 'end'); } });
$('#runB').onclick = async () => {
  const st = ard.status();
  if (!st.powered) { serialWrite('⚠ No power — reassemble the USB connector & cable first.\n', 'err'); return; }
  if (!st.mcu) { serialWrite('⚠ avrdude: programmer is not responding — the ATmega328P is not in its socket.\n', 'err'); return; }
  pinOut.fill(0); rxFlash = .6;
  serialWrite('— compiling & uploading… done. Running sketch —\n', 'sys');
  setRun(true);
  try { await uno.run($('#src').value); }
  catch (e) { serialWrite('✖ ' + e.message + '\n', 'err'); console.warn(e); }
  if (!uno.running) setRun(false);
};
$('#stopB').onclick = () => { uno.stop(); setRun(false); pinOut.fill(0); };
$('#clrB').onclick = () => (serialEl.innerHTML = '');
$('#pot').oninput = e => { potVal = +e.target.value; $('#potV').textContent = Math.round(potVal * 1023); ard.setPot(potVal); };
const bB = $('#btnB');
bB.onpointerdown = () => { btnUi = true; bB.classList.add('on'); };
addEventListener('pointerup', () => { btnUi = false; bB.classList.remove('on'); });
function onBoardStatus() {
  const st = ard.status();
  $('#pwrLed').classList.toggle('on', st.powered);
  if (uno.running && !st.mcu) { uno.stop(); setRun(false); pinOut.fill(0); serialWrite(st.powered ? '— MCU removed: sketch halted —\n' : '— power lost: sketch halted —\n', 'sys'); }
}
function tickArduino(dt) {
  const st = ard.status(), L = ard.leds, run = st.mcu && uno.running;
  const lit = (m, v, k) => { m.emissiveIntensity = v * k; m.userData.light.intensity = v * (k > 3 ? 14 : 3); m.color.copy(m.userData.base).multiplyScalar(.35 + .65 * v); };
  txFlash = Math.max(0, txFlash - dt); rxFlash = Math.max(0, rxFlash - dt);
  lit(L.ON, st.powered ? 1 : 0, 2.5);
  lit(L.L, run ? pinOut[13] : 0, 3);
  lit(L.TX, st.serial && txFlash > 0 ? 1 : 0, 3);
  lit(L.RX, st.serial && rxFlash > 0 && Math.sin(rxFlash * 60) > 0 ? 1 : 0, 3);
  for (const [pin, m] of Object.entries(L.ext)) lit(m, run && st.wired ? pinOut[pin] : 0, 4.5);
  ard.setButton(btnHeld || btnUi);
}

// ---------------------------------------------------------------- loop
function resize() {
  const w = card.clientWidth, h = card.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(card);
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(.05, clock.getDelta());
  for (const t of Object.values(tds)) t.update(dt);
  if (fly) {
    fly.t = Math.min(1, fly.t + dt / 1.1); const e = ease(fly.t);
    camera.position.lerpVectors(fly.p0, fly.p, e); controls.target.lerpVectors(fly.t0, fly.tg, e);
    if (fly.t >= 1) fly = null;
  }
  controls.update();
  model.tick(dt, td);
  if (mode === 'arduino') tickArduino(dt);
  if (selBox.visible && selected) selBox.setFromObject(selected.obj);
  const pulse = .45 + .55 * Math.abs(Math.sin(performance.now() / 380));
  nextBoxes.forEach(b => { b.update(); b.material.opacity = pulse; });
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
window.TD = { get td() { return td; }, models, setMode, jumpTo, select };
setMode(mode);
resize();
frame();
