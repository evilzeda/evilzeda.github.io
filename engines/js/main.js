import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Teardown, ease } from './teardown.js';
import { buildF1 } from './f1.js';
import { buildV8 } from './v8.js';
import { buildJet } from './jet.js';
import { EngineSound } from './sound.js';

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
const camera = new THREE.PerspectiveCamera(42, 1, .1, 1200);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI * .495; controls.minDistance = 8; controls.maxDistance = 320;

scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, .55));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(40, 90, 50); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 100, bottom: -100, near: 1, far: 320 });
sun.shadow.bias = -.0004; scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ roughness: .95 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const matTop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: .9 }));
matTop.rotation.x = -Math.PI / 2; matTop.position.y = .005; matTop.receiveShadow = true; scene.add(matTop);
let grid, matSize = { w: 190, h: 110, x: 18, z: -4 };
function applyTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  scene.background = new THREE.Color(css('--scene'));
  ground.material.color.set(css('--scene'));
  matTop.material.color.set(dark ? 0x2a2a2a : 0xe6e5e0);
  matTop.scale.set(matSize.w, matSize.h, 1); matTop.position.set(matSize.x, .005, matSize.z);
  if (grid) { scene.remove(grid); grid.geometry.dispose(); }
  grid = new THREE.GridHelper(matSize.w, Math.round(matSize.w / 2.5), dark ? 0x3a3a3a : 0xd3d2cc, dark ? 0x313131 : 0xdcdbd6);
  grid.scale.z = matSize.h / matSize.w; grid.position.set(matSize.x, .01, matSize.z); scene.add(grid);
  $('#themeB').textContent = dark ? '☀' : '◐';
}
$('#themeB').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; store.set('eng-theme', t); applyTheme();
};

// ---------------------------------------------------------------- models
const models = { f1: buildF1(), v8: buildV8(), jet: buildJet() };
const tds = {};
for (const [k, m] of Object.entries(models)) {
  scene.add(m.stage);
  tds[k] = new Teardown(m, { onChange: () => k === mode && refreshUI() });
}
let mode = (location.hash || '').slice(1); if (!models[mode]) mode = store.get('eng-mode', 'f1'); if (!models[mode]) mode = 'f1';
addEventListener('hashchange', () => { const m = location.hash.slice(1); if (models[m] && m !== mode) setMode(m); });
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
  mode = m; store.set('eng-mode', m); history.replaceState(null, '', '#' + m);
  model = models[m]; td = tds[m];
  for (const [k, mm] of Object.entries(models)) mm.stage.visible = k === m;
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  $('#sideTitle').textContent = model.title + ' teardown';
  $('#explode').value = td.explode;
  matSize = model.matSize || { w: 190, h: 110, x: 18, z: -4 }; applyTheme();
  run.on = false; updateRunButton();
  selected = null; selBox.visible = false;
  flyTo(wideView ? model.wide : model.camera, true);
  renderSteps(); refreshUI(); showInfo(null); renderRunStatic();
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
  if (e.key === 'r' || e.key === 'R') toggleRun();
});

// ---------------------------------------------------------------- info panel
function showInfo(p) {
  const el = $('#info');
  if (!p) {
    const I = model.intro;
    el.innerHTML = `<span class="cat">${esc(I.cat)}</span>
      <h2>${esc(I.h)}</h2>
      <p class="empty">${esc(I.p)}</p>
      <p class="empty"><b>Click any part</b> to see what it does. In <b>✋ Hands-on</b> mode, click the part outlined in orange to remove it yourself. Press <b>▶ Start</b> below to run the engine — even half-assembled.</p>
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
    <div class="state">${inStep < 0 ? 'Fixed part — stays with the ' + (mode === 'jet' ? 'engine frame / aircraft' : 'engine block') + '.' : `Removed in step ${inStep + 1} · currently <b>${removed ? 'on the mat' : 'installed'}</b>`}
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
    if (h.object.isPoints) continue;
    let o = h.object;
    while (o && !o.userData.partId) o = o.parent;
    if (o && o.visible) return model.parts[o.userData.partId];
  }
  return null;
}
let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', e => {
  if (!down || e.target !== canvas) { down = null; return; }
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
  if (moved > 5) return;
  const p = pick(e);
  if (!p) { selected = null; selBox.visible = false; showInfo(null); return; }
  if ($('#handsB').classList.contains('on') && !td.busy) {
    const cur = td.current, prev = td.previous;
    if (cur?.type === 'parts' && cur.items.some(it => it.id === p.id)) { select(p.id); td.next(); return; }
    if (prev?.type === 'parts' && prev.items.some(it => it.id === p.id) && p.obj.userData.removed) { select(p.id); td.prev(); return; }
    if (cur && !p.obj.userData.removed && !(cur.type === 'parts' && cur.items.some(it => it.id === p.id))) {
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
let toastT; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400); }

// ---------------------------------------------------------------- run panel
const run = { on: false, throttle: .3 };
const sound = new EngineSound();
function updateRunButton() {
  $('#startB').textContent = run.on ? '■ Stop' : '▶ Start';
  $('#startB').classList.toggle('pri', !run.on);
}
function toggleRun() {
  run.on = !run.on;
  if (run.on && mode !== 'jet' && model.parts.crank?.obj.userData.removed) { run.on = false; toast('The crankshaft is out — there is nothing left to turn.'); }
  if (run.on && td.busy) toast('Engine starts once this step finishes.');
  updateRunButton();
}
$('#startB').onclick = toggleRun;
$('#sndB').onclick = () => { const on = sound.toggle(); $('#sndB').textContent = on ? '🔊 Sound on' : '🔇 Sound off'; $('#sndB').classList.toggle('on', on); };
$('#thr').oninput = e => { run.throttle = +e.target.value; $('#thrV').textContent = Math.round(run.throttle * 100) + '%'; };
function renderRunStatic() {
  $('#spec').innerHTML = model.specs.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('');
  $('#runTip').textContent = '💡 ' + model.runTip;
  $('#slowmo').textContent = mode === 'jet'
    ? 'Spool rotation and airflow are slowed down a lot so you can follow them; the gauges show real-world values.'
    : `Motion is shown in slow motion (≈ ${model.slow ?? 40}× slower) so you can follow it; gauges and sound use the real engine speed.`;
  $('#cycleLbl').textContent = mode === 'jet' ? 'Brayton cycle · suck, squeeze, bang, blow' : '4-stroke cycle · cylinder 1';
  lastCycleKey = '';
}
let lastCycleKey = '', gaugeT = 0;
function renderLive() {
  const L = model.live();
  $('#runLed').className = 'led' + (L.on ? ' on' : L.rpm > 0.001 ? ' amb' : '');
  $('#runState').textContent = L.on ? 'running' : L.rpm > 0.001 ? 'spinning down' : 'stopped';
  $('#runState').style.color = L.on ? 'var(--green)' : 'var(--mute)';
  $('#gauges').innerHTML = L.gauges.map(([k, v, u]) => `<div class="gauge"><small>${esc(k)}</small><b>${esc(v)}</b><i>${esc(u)}</i></div>`).join('');
  const C = L.cycle;
  const key = C.strokes.join() + C.active + (C.firing ?? '');
  if (key !== lastCycleKey) {
    lastCycleKey = key;
    $('#strokes').innerHTML = C.strokes.map((s, k) => `<span class="${k === C.active ? 'on' : ''}">${esc(s)}</span>`).join('');
    $('#sdesc').textContent = C.active < 0 ? 'Start the engine to see the cycle.' : (L.rpm < 1 && !C.jet ? 'Engine stopped — cylinder 1 is parked in this stroke. ' : '') + C.desc;
    $('#fo').innerHTML = C.order ? `Firing order&nbsp;` + C.order.map(n => `<span class="${L.rpm > 1 && n === C.firing ? 'on' : ''}">${n}</span>`).join('') : '';
  }
  sound.update(L.on || L.rpm > .001 ? L.audio : null);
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
  model.tick(dt, td, run);
  gaugeT += dt; if (gaugeT > .1) { gaugeT = 0; renderLive(); }
  if (selBox.visible && selected) selBox.setFromObject(selected.obj);
  const pulse = .45 + .55 * Math.abs(Math.sin(performance.now() / 380));
  nextBoxes.forEach(b => { b.update(); b.material.opacity = pulse; });
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
window.ENG = { get td() { return td; }, models, setMode, jumpTo, select, run };
setMode(mode);
resize();
frame();
