// Simulation environments (race track, runway, launch pad) + a tiny live chart.
import * as THREE from 'three';
import { mat, box, cyl, at, labelTex } from './util.js';

const plane = (w, d, m, y = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.y = y; p.receiveShadow = true; return p; };
function instanced(geo, m, mats) {
  const im = new THREE.InstancedMesh(geo, m, mats.length);
  mats.forEach((M, i) => im.setMatrixAt(i, M)); im.castShadow = im.receiveShadow = true; return im;
}
const M4 = (x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sx, sy, sz));
function trees(K, x0, x1, zMin, zMax, n, seed = 1) {
  let r = seed; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const ms = [], ms2 = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), side = rnd() < .5 ? -1 : 1, z = side * (zMin + rnd() * (zMax - zMin)), s = .7 + rnd() * .8;
    ms.push(M4(x * K, 4 * s * K, z * K, s * K, s * K, s * K)); ms2.push(M4(x * K, 1 * s * K, z * K, s * K, s * K, s * K));
  }
  const g = new THREE.Group();
  g.add(instanced(new THREE.ConeGeometry(2.2, 6, 7), mat(0x3d6b3a, .9, 0), ms), instanced(new THREE.CylinderGeometry(.3, .4, 2, 6), mat(0x5a4330, .9, 0), ms2));
  return g;
}

// ---------------------------------------------------------------- race track straight (x = 0 start line, cars drive +x)
export function buildTrack(K) {
  const g = new THREE.Group(), L = 2700, W = 14;
  g.add(plane(L * K * 1.4, 600 * K, mat(0x6f9a58, 1, 0), -.02));
  const asphalt = plane(L * K, W * K, mat(0x3b3d40, .92, 0), .01); asphalt.position.x = (L / 2 - 150) * K; g.add(asphalt);
  for (const z of [-W / 2 + .3, W / 2 - .3]) { const l = plane(L * K, .25 * K, mat(0xf2f2f2, .7, 0), .02); l.position.set((L / 2 - 150) * K, .02, z * K); g.add(l); }
  // start line (chequer)
  const ck = document.createElement('canvas'); ck.width = 64; ck.height = 512; const c = ck.getContext('2d');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 32; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#eee'; c.fillRect(i * 16, j * 16, 16, 16); }
  const st = plane(1.2 * K, W * K, new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(ck), roughness: .8 }), .025); g.add(st);
  // kerbs + barriers
  const km = [], km2 = [];
  for (let x = -140; x < L - 160; x += 2) for (const z of [-W / 2 - .6, W / 2 + .6]) ((x / 2) % 2 ? km : km2).push(M4(x * K, .06 * K, z * K, 2 * K, .12 * K, 1.2 * K));
  g.add(instanced(new THREE.BoxGeometry(1, 1, 1), mat(0xd23b2f, .7, 0), km), instanced(new THREE.BoxGeometry(1, 1, 1), mat(0xf0f0f0, .7, 0), km2));
  const bm = [];
  for (let x = -140; x < L - 160; x += 8) for (const z of [-W / 2 - 9, W / 2 + 9]) bm.push(M4(x * K, .5 * K, z * K, 8 * K, 1 * K, .3 * K));
  g.add(instanced(new THREE.BoxGeometry(1, 1, 1), mat(0xc6c9cc, .4, .7), bm));
  // grandstands near the start + trees
  for (const [x, z] of [[-40, -38], [60, -38], [160, -38], [20, 40]]) {
    const gs = box(70 * K, 9 * K, 14 * K, mat(0x8a8f96, .8, .2)); gs.position.set(x * K, 4.5 * K, z * K); g.add(gs);
    const roof = box(72 * K, .5 * K, 16 * K, mat(0xe9ecef, .5, .3)); roof.position.set(x * K, 12 * K, z * K); g.add(roof);
  }
  g.add(trees(K, -200, L, 30, 120, 340, 7));
  // brake boards (moved by setMarks)
  const boards = [];
  for (const d of [300, 200, 100]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(.2 * K, 2.2 * K, 2.4 * K), [mat(0xffffff), mat(0xffffff), mat(0xffffff), mat(0xffffff), new THREE.MeshStandardMaterial({ map: labelTex([String(d)], { w: 256, h: 256, bg: '#ffffff', fg: '#111111', font: 'bold 120px sans-serif' }) }), mat(0xffffff)]);
    b.rotation.y = Math.PI / 2; b.castShadow = true; g.add(b); boards.push({ b, d });
  }
  g.userData.setMarks = p => boards.forEach(({ b, d }) => b.position.set((p.brakeAt - d) * K, 2 * K, (W / 2 + 4) * K));
  g.userData.sky = 0xa9cdf0; g.userData.fog = [0xa9cdf0, 300 * K, 1600 * K];
  return g;
}

// ---------------------------------------------------------------- runway (x = 0 brake release, aircraft rolls +x)
export function buildRunway(K) {
  const g = new THREE.Group(), L = 3500, W = 45, x0 = -150;
  g.add(plane(L * K * 2, 1500 * K, mat(0x8aa66a, 1, 0), -.05));
  const rw = plane(L * K, W * K, mat(0x45474a, .95, 0), .02); rw.position.x = (x0 + L / 2) * K; g.add(rw);
  const dash = [];
  for (let x = x0 + 60; x < x0 + L - 60; x += 50) dash.push(M4((x + 15) * K, .04 * K, 0, 30 * K, .02 * K, .9 * K));
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) dash.push(M4((x0 + 25) * K, .04 * K, s * (3 + k * 2.4) * K, 30 * K, .02 * K, 1.6 * K));
  for (const s of [-1, 1]) dash.push(M4((x0 + L / 2) * K, .04 * K, s * (W / 2 - 1) * K, L * K, .02 * K, .9 * K));
  g.add(instanced(new THREE.BoxGeometry(1, 1, 1), mat(0xf4f4f4, .7, 0), dash));
  const lights = [];
  for (let x = x0; x < x0 + L; x += 60) for (const s of [-1, 1]) lights.push(M4(x * K, .3 * K, s * (W / 2 + 1.5) * K, .4 * K, .6 * K, .4 * K));
  g.add(instanced(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffe08a, emissiveIntensity: .8 }), lights));
  // taxiway + terminal + hangars + tower
  const tw = plane(L * K, 23 * K, mat(0x55585b, .95, 0), .015); tw.position.set((x0 + L / 2) * K, .015, -180 * K); g.add(tw);
  for (const [x, z, w, h, d, c] of [[100, -300, 220, 18, 50, 0xd9dde2], [450, -280, 80, 22, 60, 0xb8c0c9], [560, -280, 80, 22, 60, 0xb8c0c9]]) { const b = box(w * K, h * K, d * K, mat(c, .6, .2)); b.position.set(x * K, h / 2 * K, z * K); g.add(b); }
  const tower = new THREE.Group(); tower.add(at(cyl(4 * K, 40 * K, mat(0xd9dde2, .6, .2)), 0, 20 * K, 0), at(cyl(9 * K, 6 * K, mat(0x5b88a8, .2, .6), 8), 0, 43 * K, 0)); tower.position.set(300 * K, 0, -360 * K); g.add(tower);
  g.add(trees(K, -300, L + 500, 260, 700, 420, 3));
  g.userData.sky = 0xb5d6f2; g.userData.fog = [0xb5d6f2, 600 * K, 3000 * K];
  return g;
}

// ---------------------------------------------------------------- launch pad (rocket stands on +y)
export function buildPad(K) {
  const g = new THREE.Group();
  g.add(plane(6000 * K, 6000 * K, mat(0x9b8f73, 1, 0), -.05));
  const sea = plane(40000 * K, 20000 * K, mat(0x2b5c86, .3, .2), -.2); sea.position.z = -12000 * K; g.add(sea);
  const pad = box(110 * K, 2 * K, 110 * K, mat(0xb9b6ae, .9, 0)); pad.position.y = 1 * K; g.add(pad);
  const trench = box(14 * K, 2.3 * K, 60 * K, mat(0x2a2a2a, .9, 0)); trench.position.set(0, 1 * K, 30 * K); g.add(trench);
  // launch tower (crew access tower look)
  const tw = new THREE.Group(), steel = mat(0x9aa1a8, .5, .7), red = mat(0xb5442f, .6, .3);
  for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) tw.add(at(box(.8 * K, 85 * K, .8 * K, steel), x * K, 42.5 * K, z * K));
  for (let y = 4; y < 85; y += 6) tw.add(at(box(9 * K, .5 * K, 9 * K, y % 12 ? steel : red), 0, y * K, 0));
  tw.position.set(-14 * K, 2 * K, 0); g.add(tw);
  for (const [x, z] of [[-60, -60], [60, -60], [-60, 60], [60, 60]]) g.add(at(cyl(.8 * K, 120 * K, steel, 8), x * K, 60 * K, z * K));
  for (const [x, z] of [[120, -90], [150, -90]]) { const t = cyl(9 * K, 22 * K, mat(0xeeeeee, .5, .3), 24); t.position.set(x * K, 11 * K, z * K); g.add(t); }
  // stars (follow the camera, fade in with altitude)
  const N = 1500, P = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = 4000; P[i * 3] = r * Math.sqrt(1 - u * u) * Math.cos(a); P[i * 3 + 1] = r * u; P[i * 3 + 2] = r * Math.sqrt(1 - u * u) * Math.sin(a); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false }));
  stars.frustumCulled = false; g.userData.stars = stars;
  g.userData.sky = 0x9cc8ef; g.userData.fog = null;
  return g;
}

// ---------------------------------------------------------------- live chart (time on x, two series)
export class Chart {
  constructor(canvas) { this.c = canvas; this.data = []; }
  reset(cfg) { this.cfg = cfg; this.data = []; this.draw(); }
  push(t, a, b) { this.data.push([t, a, b]); if (this.data.length > 4000) this.data = this.data.filter((_, i) => i % 2 === 0); }
  draw() {
    const c = this.c, dpr = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight;
    if (!W || !H) return;
    if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const cs = getComputedStyle(document.documentElement), ink = cs.getPropertyValue('--mute').trim() || '#777', line = cs.getPropertyValue('--line').trim() || '#ddd';
    const A = cs.getPropertyValue('--blue').trim() || '#337ea9', B = cs.getPropertyValue('--orange').trim() || '#d9730d';
    if (!this.cfg) return;
    const { y1, y2 } = this.cfg, D = this.data, tMax = Math.max(10, D.length ? D[D.length - 1][0] * 1.08 : 10);
    const pl = 34, pr = 34, pt = 8, pb = 18, w = W - pl - pr, h = H - pt - pb;
    const r1 = [y1.min ?? 0, Math.max(y1.max ?? 1, ...D.map(d => d[1]))], r2 = [y2.min ?? 0, Math.max(y2.max ?? 1, ...D.map(d => d[2]))];
    g.strokeStyle = line; g.lineWidth = 1; g.font = '10px JetBrains Mono, monospace'; g.fillStyle = ink;
    for (let i = 0; i <= 4; i++) {
      const y = pt + h * i / 4; g.beginPath(); g.moveTo(pl, y); g.lineTo(pl + w, y); g.stroke();
      g.textAlign = 'right'; g.fillStyle = A; g.fillText(Math.round(r1[1] - (r1[1] - r1[0]) * i / 4), pl - 4, y + 3);
      g.textAlign = 'left'; g.fillStyle = B; g.fillText(fmt(r2[1] - (r2[1] - r2[0]) * i / 4), pl + w + 4, y + 3);
    }
    g.fillStyle = ink; g.textAlign = 'center';
    for (let i = 0; i <= 4; i++) g.fillText(Math.round(tMax * i / 4) + 's', pl + w * i / 4, H - 4);
    const plot = (k, r, col) => {
      g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath();
      D.forEach((d, i) => { const x = pl + w * d[0] / tMax, y = pt + h * (1 - (d[k] - r[0]) / (r[1] - r[0] || 1)); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke();
    };
    plot(1, r1, A); plot(2, r2, B);
  }
}
const fmt = v => (Math.abs(v) < 10 ? v.toFixed(1) : Math.round(v)).toString();
