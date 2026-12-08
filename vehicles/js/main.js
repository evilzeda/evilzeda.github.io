import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Teardown, ease } from './teardown.js';
import { buildF1Car } from './f1car.js';
import { buildStockCar } from './stockcar.js';
import { buildAirliner } from './airliner.js';
import { buildRocket } from './rocket.js';
import { Chart } from './sim.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

// ---------------------------------------------------------------- renderer / scene
const canvas = $('#cv'), card = $('#stageCard');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
const camera = new THREE.PerspectiveCamera(42, 1, .3, 4e6);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI * .495; controls.minDistance = 6; controls.maxDistance = 900;

scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, .6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; scene.add(sun, sun.target);
const SUN = new THREE.Vector3(.45, 1, .55).normalize();
function aimSun(center, size) {
  sun.position.copy(center).addScaledVector(SUN, size * 1.6); sun.target.position.copy(center);
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: size * 4 });
  sun.shadow.camera.updateProjectionMatrix();
}

const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ roughness: .95 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const matTop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: .9 }));
matTop.rotation.x = -Math.PI / 2; matTop.position.y = .02; matTop.receiveShadow = true; scene.add(matTop);
let grid, matSize = { w: 190, h: 110, x: 0, z: 0 };
function applyTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  if (!simMode) scene.background = new THREE.Color(css('--scene'));
  ground.material.color.set(css('--scene'));
  matTop.material.color.set(dark ? 0x2a2a2a : 0xe6e5e0);
  matTop.scale.set(matSize.w, matSize.h, 1); matTop.position.set(matSize.x, .02, matSize.z);
  if (grid) { scene.remove(grid); grid.geometry.dispose(); }
  grid = new THREE.GridHelper(matSize.w, Math.round(matSize.w / 2.5), dark ? 0x3a3a3a : 0xd3d2cc, dark ? 0x313131 : 0xdcdbd6);
  grid.scale.z = matSize.h / matSize.w; grid.position.set(matSize.x, .03, matSize.z); scene.add(grid);
  grid.visible = !simMode;
  $('#themeB').textContent = dark ? '☀' : '◐';
  chart.draw();
}
$('#themeB').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; store.set('veh-theme', t); applyTheme();
};

// ---------------------------------------------------------------- models
const models = { f1car: buildF1Car(), stock: buildStockCar(), plane: buildAirliner(), rocket: buildRocket() };
const tds = {};
for (const [k, m] of Object.entries(models)) {
  scene.add(m.stage);
  tds[k] = new Teardown(m, { onChange: () => k === mode && refreshUI() });
  m.rootHome = { pos: m.root.position.clone(), quat: m.root.quaternion.clone() };
  for (const p of Object.values(m.parts)) p.obj.userData.homeScale = p.obj.scale.clone();
}
let mode = (location.hash || '').slice(1); if (!models[mode]) mode = store.get('veh-mode', 'f1car'); if (!models[mode]) mode = 'f1car';
let model, td, wideView = false, selected = null, simMode = false;
const chart = new Chart($('#chart'));

// highlight helpers
const selBox = new THREE.BoxHelper(undefined, 0x2383e2); selBox.visible = false; scene.add(selBox);
selBox.material.depthTest = false; selBox.renderOrder = 10;
let nextBoxes = [];
function setNextHighlight() {
  nextBoxes.forEach(b => scene.remove(b)); nextBoxes = [];
  const s = td.current;
  if (simMode || !s || s.type !== 'parts' || !$('#handsB').classList.contains('on')) return;
  for (const it of s.items) {
    const b = new THREE.BoxHelper(model.parts[it.id].obj, 0xd9730d);
    b.material.transparent = true; b.material.depthTest = false; b.renderOrder = 9;
    scene.add(b); nextBoxes.push(b);
  }
}

function setMode(m) {
  if (simMode) exitSim(true);
  mode = m; store.set('veh-mode', m); history.replaceState(null, '', '#' + m);
  model = models[m]; td = tds[m];
  for (const [k, mm] of Object.entries(models)) mm.stage.visible = k === m;
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  $('#sideTitle').textContent = model.title + ' teardown';
  $('#explode').value = td.explode;
  matSize = model.matSize; applyTheme();
  aimSun(new THREE.Vector3(matSize.x, 0, matSize.z), Math.max(matSize.w, matSize.h) * .6);
  selected = null; selBox.visible = false;
  flyTo(wideView ? model.wide : model.camera, true);
  renderSteps(); refreshUI(); showInfo(null); renderSimStatic();
}
document.querySelectorAll('.tabs button').forEach(b => (b.onclick = () => setMode(b.dataset.mode)));

// ---------------------------------------------------------------- camera fly
let fly = null;
function flyTo(v, instant = false) {
  const p = new THREE.Vector3(...v.pos), t = new THREE.Vector3(...v.target);
  if (instant) { camera.position.copy(p); controls.target.copy(t); controls.update(); return; }
  fly = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p, tg: t };
}
$('#camB').onclick = () => { if (simMode) return; wideView = !wideView; $('#camB').classList.toggle('on', wideView); flyTo(wideView ? model.wide : model.camera); };

// ---------------------------------------------------------------- steps UI
function renderSteps() {
  const ol = $('#steps'); ol.innerHTML = '';
  model.steps.forEach((s, k) => {
    const li = document.createElement('li');
    li.className = s.type === 'pose' ? 'pose' : '';
    li.innerHTML = `<span class="n">${k + 1}</span><span class="t">${esc(s.title)}</span>`;
    li.onclick = () => !simMode && jumpTo(k + 1);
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
  if (simMode) {
    $('#stepCard').innerHTML = `<div class="k">Simulation <span class="pill re">physics</span></div><h3>${esc(model.title)} — live run</h3><p>Drag to orbit the camera while it follows the vehicle. The right panel shows every force and equation as it changes.</p>`;
  } else $('#stepCard').innerHTML = s
    ? `<div class="k">Step ${i + 1} of ${n} <span class="pill dis">${s.type === 'pose' ? 'move' : 'remove'}</span>${td.busy ? '<span class="pill">working…</span>' : ''}</div>
       <h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p><span class="tool">🛠 ${esc(s.tool)}</span>`
    : `<div class="k">Complete <span class="pill re">${n} / ${n}</span></div><h3>Fully disassembled 🎉</h3><p>Every part is laid out on the floor. Click any of them to read what it does and the physics behind it, or press <b>◀ Put back</b> to reassemble.</p>`;
  $('#prevB').disabled = simMode || i === 0; $('#nextB').disabled = simMode || i >= n;
  setNextHighlight();
}
async function jumpTo(k) {
  if (td.busy) return;
  const sp = td.speed; td.speed = Math.max(sp, 2.6);
  while (td.i < k) if (!(await td.next())) break;
  while (td.i > k) if (!(await td.prev())) break;
  td.speed = sp;
}
$('#nextB').onclick = () => !simMode && td.next();
$('#prevB').onclick = () => !simMode && td.prev();
$('#resetB').onclick = () => { stopAuto(); if (simMode) exitSim(); else td.reset(); };
let auto = false;
function stopAuto() { auto = false; $('#autoB').classList.remove('on'); }
$('#autoB').onclick = async () => {
  if (simMode) return;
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
$('#explode').oninput = e => { if (!td.busy && !simMode) td.setExplode(+e.target.value); else e.target.value = 0; };
$('#speed').oninput = e => Object.values(tds).forEach(t => (t.speed = +e.target.value));
$('#handsB').onclick = () => { $('#handsB').classList.toggle('on'); setNextHighlight(); };
addEventListener('keydown', e => {
  if (e.target.closest('textarea,input,select')) return;
  if (e.key === 'ArrowRight' && !simMode) td.next();
  if (e.key === 'ArrowLeft' && !simMode) td.prev();
  if (e.key === 'e' && !simMode) { const v = td.explode > 0 ? 0 : 1; td.setExplode(v, true); $('#explode').value = v; }
  if (e.key === ' ') { e.preventDefault(); simMode ? togglePause() : startSim(); }
  if (e.key === 'Escape' && simMode) exitSim();
});

// ---------------------------------------------------------------- info panel
function physHTML(list) {
  return list?.length ? `<div class="lbl">Physics</div><div class="phys">${list.map(([eq, note]) => `<div class="f"><div class="eq">${eq}</div><small>${esc(note)}</small></div>`).join('')}</div>` : '';
}
function showInfo(p) {
  const el = $('#info');
  if (!p) {
    const I = model.intro;
    el.innerHTML = `<span class="cat">${esc(I.cat)}</span>
      <h2>${esc(I.h)}</h2>
      <p class="empty">${esc(I.p)}</p>
      <p class="empty"><b>Click any part</b> to see what it does and the physics that governs it. In <b>✋ Hands-on</b> mode, click the part outlined in orange to remove it yourself.</p>
      <div class="lbl">Jump to a part</div><div class="chips">${[...new Map(Object.values(model.parts).map(q => [q.name.replace(/ \(.*\)/, ''), q])).values()].map(q => `<button data-p="${q.id}">${esc(q.name.replace(/ \(.*\)/, ''))}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-p]').forEach(b => (b.onclick = () => select(b.dataset.p)));
    return;
  }
  const removed = p.obj.userData.removed;
  const inStep = model.steps.findIndex(s => s.type === 'parts' && s.items.some(it => it.id === p.id));
  el.innerHTML = `<span class="cat">${esc(p.cat)}</span><h2>${esc(p.name)}</h2>
    <div class="lbl">What it does</div><p>${esc(p.desc)}</p>
    ${p.link ? `<a class="deeplink" href="${p.link.href}">${esc(p.link.label)}</a>` : ''}
    ${physHTML(p.phys)}
    ${p.facts?.length ? `<div class="lbl">Good to know</div><ul>${p.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    <div class="state">${inStep < 0 ? 'Fixed part — stays with the main structure.' : `Removed in step ${inStep + 1} · currently <b>${removed ? 'on the floor' : 'installed'}</b>`}
    ${inStep >= 0 && !simMode ? ` · <a href="#" id="goStep" style="text-decoration:underline">${removed ? 'put it back' : 'go to this step'}</a>` : ''}</div>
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
  if (!simMode && $('#handsB').classList.contains('on') && !td.busy) {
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
let toastT; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }

// ---------------------------------------------------------------- simulation
const sim = { state: null, running: false, paused: false, params: {}, scale: 1, env: null, lastRoot: new THREE.Vector3(), logN: 0, chartT: 0, uiT: 0 };
const paramsFor = m => { const saved = store.get('veh-sim-' + m.key, {}); return Object.fromEntries(m.sim.controls.map(c => [c.id, saved[c.id] ?? c.value])); };
function renderSimStatic() {
  sim.params = paramsFor(model); sim.scale = model.sim.timeScale;
  $('#simControls').innerHTML = model.sim.controls.map(c => c.type === 'check'
    ? `<label class="ctl chk"><input type="checkbox" data-c="${c.id}" ${sim.params[c.id] ? 'checked' : ''}> ${esc(c.label)}</label>`
    : `<label class="ctl">${esc(c.label)} <input type="range" data-c="${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${sim.params[c.id]}"><code>${sim.params[c.id]} ${esc(c.unit)}</code></label>`).join('');
  $('#simControls').querySelectorAll('[data-c]').forEach(inp => (inp.oninput = () => {
    const c = model.sim.controls.find(c => c.id === inp.dataset.c);
    sim.params[c.id] = c.type === 'check' ? (inp.checked ? 1 : 0) : +inp.value;
    if (c.type !== 'check') inp.nextElementSibling.textContent = `${inp.value} ${c.unit}`;
    store.set('veh-sim-' + model.key, sim.params);
    if (simMode) toast('New settings apply on the next run (↺ Replay)');
  }));
  $('#tscale').value = sim.scale; $('#tsV').textContent = sim.scale + '×';
  $('#spec').innerHTML = model.specs.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('');
  $('#simIntro').textContent = { f1car: 'Standing start, full throttle with the MGU-K deploying, active aero switching to X-mode, then a maximum-braking stop.', stock: 'Standing start to the brake board, then hard braking — compare the heavier, lower-downforce car with the F1 car.', plane: 'Take-off roll at TOGA thrust: V1, rotate at VR, lift-off when lift exceeds weight, gear up and climb to 1,500 ft.', rocket: 'Launch to low orbit: gravity turn, Max-Q, booster engine cut-off and separation, fairing jettison and second-stage burn to orbital speed.' }[model.key];
  $('#gauges').innerHTML = ''; $('#eqs').innerHTML = '<p class="empty">Press ▶ Simulate to see the equations come alive.</p>'; $('#events').innerHTML = '';
  chart.reset(model.sim.graph); $('#chartKey').innerHTML = `<i style="background:var(--blue)"></i>${esc(model.sim.graph.y1.label)} (${esc(model.sim.graph.y1.unit)}) <i style="background:var(--orange)"></i>${esc(model.sim.graph.y2.label)} (${esc(model.sim.graph.y2.unit)})`;
  updateSimButtons();
}
$('#tscale').oninput = e => { sim.scale = +e.target.value; $('#tsV').textContent = sim.scale + '×'; };
function updateSimButtons() {
  $('#simB').textContent = simMode ? '↺ Replay' : '▶ Simulate';
  $('#pauseB').disabled = !simMode; $('#pauseB').textContent = sim.paused ? '▶ Resume' : '⏸ Pause';
  $('#exitB').disabled = !simMode;
  $('#simLed').className = 'led' + (sim.running && !sim.paused ? ' on' : simMode ? ' amb' : '');
  $('#simState').textContent = !simMode ? 'workshop' : sim.running ? (sim.paused ? 'paused' : 'running') : 'finished';
  document.body.classList.toggle('simming', simMode);
}
function restoreAll() {
  for (const p of Object.values(model.parts)) {
    const o = p.obj, h = o.userData.home;
    if (o.parent !== h.parent) h.parent.add(o);
    o.position.copy(h.pos); o.quaternion.copy(h.quat); o.scale.copy(o.userData.homeScale); o.visible = true;
  }
  model.root.position.copy(model.rootHome.pos); model.root.quaternion.copy(model.rootHome.quat);
}
async function startSim() {
  if (td.busy) return;
  stopAuto();
  if (td.explode > 0) { await td.setExplode(0, true); $('#explode').value = 0; }
  if (td.i > 0) { toast('Reassembling the vehicle first…'); await td.reset(); }
  if (simMode) { restoreAll(); model.simEnd?.(); }
  simMode = true; sim.paused = false; selected = null; selBox.visible = false;
  matTop.visible = grid.visible = ground.visible = false;
  sim.env = model.env.get(); scene.add(sim.env);
  const stars = sim.env.userData.stars; if (stars) scene.add(stars);
  const sky = sim.env.userData.sky; scene.background = new THREE.Color(sky);
  const f = sim.env.userData.fog; scene.fog = f ? new THREE.Fog(f[0], f[1], f[2]) : null;
  model.simParams = sim.params; model.simStart?.();
  sim.state = model.sim.init({ ...sim.params });
  model.apply(sim.state, 0, scene);
  model.root.updateMatrixWorld(true);
  const rp = model.root.getWorldPosition(new THREE.Vector3()), K = model.K;
  camera.position.copy(rp).add(new THREE.Vector3(...model.simCam.pos).multiplyScalar(K));
  controls.target.copy(rp).add(new THREE.Vector3(...model.simCam.target).multiplyScalar(K)); controls.update();
  controls.maxDistance = 6000; fly = null;
  sim.lastRoot.copy(rp); sim.logN = 0; sim.chartT = -1; sim.running = true;
  chart.reset(model.sim.graph); $('#events').innerHTML = '';
  nextBoxes.forEach(b => scene.remove(b)); nextBoxes = [];
  updateSimButtons(); refreshUI(); showInfo(null);
}
function togglePause() { if (!simMode) return; sim.paused = !sim.paused; updateSimButtons(); }
function exitSim(silent) {
  if (!simMode) return;
  sim.running = false; simMode = false;
  restoreAll(); model.simEnd?.();
  if (sim.env) { scene.remove(sim.env); if (sim.env.userData.stars) scene.remove(sim.env.userData.stars); }
  scene.fog = null; matTop.visible = ground.visible = true; controls.maxDistance = 900;
  applyTheme(); aimSun(new THREE.Vector3(matSize.x, 0, matSize.z), Math.max(matSize.w, matSize.h) * .6);
  if (!silent) flyTo(model.camera);
  updateSimButtons(); refreshUI();
}
$('#simB').onclick = startSim;
$('#pauseB').onclick = togglePause;
$('#exitB').onclick = () => exitSim();

function simFrame(dt) {
  const S = model.sim, s = sim.state;
  if (sim.running && !sim.paused) {
    const T = dt * sim.scale, h = model.key === 'rocket' ? .02 : .005, n = Math.max(1, Math.ceil(T / h));
    for (let i = 0; i < n && !S.done(s); i++) S.step(s, T / n);
    model.apply(s, T, scene);
    if (S.done(s)) { sim.running = false; s.log.push({ t: s.t, text: '■ ' + S.summary(s) }); updateSimButtons(); }
    if (s.t - sim.chartT > .1) { sim.chartT = s.t; chart.push(s.t, S.graph.y1.get(s), S.graph.y2.get(s)); }
  }
  // camera + sun follow the vehicle
  model.root.updateMatrixWorld(true);
  const rp = model.root.getWorldPosition(new THREE.Vector3()), d = rp.clone().sub(sim.lastRoot);
  camera.position.add(d); controls.target.add(d); sim.lastRoot.copy(rp);
  aimSun(controls.target, 60 * model.K / 2.5 + 30);
  if (sim.env.userData.stars) sim.env.userData.stars.position.copy(camera.position);
  // UI
  sim.uiT += dt;
  if (sim.uiT > .12) {
    sim.uiT = 0; chart.draw();
    $('#gauges').innerHTML = S.gauges(s).map(([k, v, u]) => `<div class="gauge"><small>${esc(k)}</small><b>${esc(v)}</b><i>${esc(u)}</i></div>`).join('');
    $('#eqs').innerHTML = S.eqs(s).map(e => `<div class="eqrow"><div class="eqh"><span>${esc(e.t)}</span><b>${e.val}</b></div><div class="eq">${e.eq}</div><div class="subst">= ${e.sub}</div></div>`).join('');
    if (s.log.length !== sim.logN) {
      sim.logN = s.log.length;
      $('#events').innerHTML = s.log.map(l => `<li><code>T+${l.t.toFixed(1)}s</code> ${esc(l.text)}</li>`).join('');
      $('#events').scrollTop = 1e6;
    }
  }
}

// ---------------------------------------------------------------- loop
function resize() {
  const w = card.clientWidth, h = card.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  chart.draw();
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
  if (simMode) simFrame(dt);
  controls.update();
  if (selBox.visible && selected) selBox.setFromObject(selected.obj);
  const pulse = .45 + .55 * Math.abs(Math.sin(performance.now() / 380));
  nextBoxes.forEach(b => { b.update(); b.material.opacity = pulse; });
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
addEventListener('hashchange', () => { const m = location.hash.slice(1); if (models[m] && m !== mode) setMode(m); });
window.VEH = { get td() { return td; }, models, setMode, jumpTo, select, startSim, exitSim, sim };
setMode(mode);
resize();
frame();
