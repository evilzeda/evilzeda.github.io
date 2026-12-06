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
