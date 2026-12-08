import * as THREE from 'three';

export const mat = (color, rough = .6, metal = .1, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });

export function box(w, h, d, m) {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  me.castShadow = me.receiveShadow = true;
  return me;
}
export function cyl(r, h, m, seg = 24, rTop = r) {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(rTop, r, h, seg), m);
  me.castShadow = me.receiveShadow = true;
  return me;
}
export function at(o, x, y, z) { o.position.set(x, y, z); return o; }
export function group(...kids) { const g = new THREE.Group(); kids.forEach(k => g.add(k)); return g; }

export function tube(points, r, m, seg = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const me = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 10, false), m);
  me.castShadow = true;
  return me;
}

// small canvas texture with centred text (chip markings, labels)
export function labelTex(lines, { w = 256, h = 128, bg = '#111', fg = '#cfcfcf', font = 'bold 26px monospace' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  const L = [].concat(lines);
  L.forEach((s, i) => g.fillText(s, w / 2, h / 2 + (i - (L.length - 1) / 2) * parseInt(font.match(/(\d+)px/)[1]) * 1.25));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// box whose top face (+y) carries a texture
export function labeledBox(w, h, d, sideMat, tex) {
  const top = new THREE.MeshStandardMaterial({ map: tex, roughness: .5, metalness: .05 });
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sideMat, sideMat, top, sideMat, sideMat, sideMat]);
  me.castShadow = me.receiveShadow = true;
  return me;
}

// ---------------------------------------------------------------- engine-lab additions
const mesh = (g, m) => { const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; return me; };

// solid of revolution around +y. pts = [[radius, y], ...]
export function lathe(pts, m, seg = 48) {
  return mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), m);
}
// same, but around +x (jet engines / shafts lie along x)
export function latheX(pts, m, seg = 48, phiStart = 0, phiLen = Math.PI * 2) {
  const g = new THREE.LatheGeometry(pts.map(([r, x]) => new THREE.Vector2(r, x)), seg, phiStart, phiLen);
  g.rotateZ(-Math.PI / 2);
  return mesh(g, m);
}
// hollow tube (thick-walled) along +x, from x0 to x1
export function shellX(r0, r1, x0, x1, m, seg = 48) {
  return latheX([[r1, x0], [r1, x1], [r0, x1], [r0, x0], [r1, x0]], m, seg);
}
// cylinder lying along x
export function cylX(r, len, m, seg = 24) {
  const me = mesh(new THREE.CylinderGeometry(r, r, len, seg), m);
  me.rotation.z = Math.PI / 2;
  return me;
}
// block whose footprint is in the x-z plane (w × d), height along +y from 0..h, with vertical round holes
export function boredBlock(w, d, h, holes, m, bevel = 0) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -d / 2); s.lineTo(w / 2, -d / 2); s.lineTo(w / 2, d / 2); s.lineTo(-w / 2, d / 2); s.lineTo(-w / 2, -d / 2);
  for (const { x, z, r } of holes) { const p = new THREE.Path(); p.absarc(x, -z, r, 0, Math.PI * 2, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 28 });
  g.rotateX(-Math.PI / 2);
  return mesh(g, m);
}
// n copies made by fn(k) arranged around the x axis
export function radialX(n, fn, phase = 0) {
  const g = new THREE.Group();
  for (let k = 0; k < n; k++) { const o = fn(k); const piv = new THREE.Group(); piv.rotation.x = phase + (k / n) * Math.PI * 2; piv.add(o); g.add(piv); }
  return g;
}
// a twisted aerofoil-ish blade geometry: radial along +y from r0 to r1, chord along x, thin in z
export function bladeGeo(r0, r1, chord, twist, thick = .12, sweep = 0, taper = .25) {
  const g = new THREE.BoxGeometry(chord, r1 - r0, thick, 1, 6, 1);
  g.translate(0, (r0 + r1) / 2, 0);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const f = (v.y - r0) / (r1 - r0), a = twist * (.35 + .65 * f);
    const x = v.x * (1 - taper * f), z = v.z;
    p.setXYZ(i, x * Math.cos(a) - z * Math.sin(a) + sweep * f, v.y, x * Math.sin(a) + z * Math.cos(a));
  }
  g.computeVertexNormals();
  return g;
}
export function blade(r0, r1, chord, twist, m, thick = .12, sweep = 0) { return mesh(bladeGeo(r0, r1, chord, twist, thick, sweep), m); }
// merge many geometries (each with its own matrix) into one indexed geometry: one draw call per blade row
export function mergeGeos(list) {
  let nv = 0, ni = 0;
  for (const { g } of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  let ov = 0, oi = 0; const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const { g, m } of list) {
    nm.getNormalMatrix(m);
    const P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); pos.set([v.x, v.y, v.z], (ov + i) * 3);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], (ov + i) * 3);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.getX(i) + ov;
    else for (let i = 0; i < P.count; i++) idx[oi + i] = i + ov;
    ov += P.count; oi += g.index ? g.index.count : P.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}
// a full row of n blades around the x axis, at axial position x
export function bladeRow(n, x, r0, r1, chord, twist, m, thick = .1, sweep = 0) {
  const g = bladeGeo(r0, r1, chord, twist, thick, sweep), list = [];
  for (let k = 0; k < n; k++) list.push({ g, m: new THREE.Matrix4().makeTranslation(x, 0, 0).multiply(new THREE.Matrix4().makeRotationX((k / n) * Math.PI * 2)) });
  return mesh(mergeGeos(list), m);
}
// spur gear lying in the y-z plane, spinning about x
export function gearX(r, teeth, thick, m) {
  const s = new THREE.Shape(), ri = r - Math.max(.18, r * .09);
  for (let k = 0; k < teeth; k++) {
    const a = (k / teeth) * Math.PI * 2, w = Math.PI * 2 / teeth;
    const P = [[ri, a], [r, a + w * .18], [r, a + w * .45], [ri, a + w * .63]];
    P.forEach(([rr, aa], j) => (k === 0 && j === 0 ? s.moveTo : s.lineTo).call(s, rr * Math.cos(aa), rr * Math.sin(aa)));
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 4 });
  g.translate(0, 0, -thick / 2); g.rotateY(Math.PI / 2);
  return mesh(g, m);
}
// glowing material that main.js can pulse (emissive)
export function glow(color, base = 0) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: base, roughness: .4, metalness: 0, transparent: true, opacity: .9 });
}
