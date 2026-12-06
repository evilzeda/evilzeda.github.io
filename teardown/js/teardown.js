// Generic disassembly / reassembly engine.
// A model provides: stage (Group at world origin), parts {id: {obj, ...}}, steps [...]
//   step = { type:'pose', title, desc, tool, fn(t) }            // t: 0 = before, 1 = after
//        | { type:'parts', title, desc, tool, items:[{id, tray:[x,z], quat?:[x,y,z], y?, lift?}] }
import * as THREE from 'three';

const V3 = THREE.Vector3, Q = THREE.Quaternion;
export const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

export class Teardown {
  constructor(model, { onChange } = {}) {
    this.m = model;
    this.i = 0;               // number of steps completed
    this.busy = false;
    this.speed = 1;
    this.onChange = onChange;
    this.anims = [];
    this.explode = 0;
    for (const p of Object.values(model.parts)) {
      const o = p.obj;
      o.userData.home = { parent: o.parent, pos: o.position.clone(), quat: o.quaternion.clone() };
      o.userData.removed = false;
    }
  }

  get total() { return this.m.steps.length; }
  get current() { return this.m.steps[this.i] || null; }
  get previous() { return this.m.steps[this.i - 1] || null; }

  update(dt) {
    for (const a of this.anims) {
      a.t = Math.min(1, a.t + (dt * this.speed) / a.dur);
      a.fn(a.t);
      if (a.t >= 1) { a.done = true; a.resolve(); }
    }
    this.anims = this.anims.filter(a => !a.done);
  }

  animate(dur, fn) {
    return new Promise(resolve => this.anims.push({ t: 0, dur, fn, resolve }));
  }

  async next() {
    if (this.busy || this.i >= this.total) return false;
    this.busy = true; this.onChange?.();
    if (this.explode > 0) await this.setExplode(0, true);
    await this.run(this.m.steps[this.i], true);
    this.i++;
    this.busy = false; this.onChange?.();
    return true;
  }

  async prev() {
    if (this.busy || this.i <= 0) return false;
    this.busy = true; this.onChange?.();
    if (this.explode > 0) await this.setExplode(0, true);
    this.i--;
    await this.run(this.m.steps[this.i], false);
    this.busy = false; this.onChange?.();
    return true;
  }

  async run(s, fwd) {
    if (s.type === 'pose') {
      await this.animate(s.dur || 2.4, t => s.fn(fwd ? ease(t) : 1 - ease(t)));
    } else {
      await Promise.all(s.items.map((it, k) =>
        new Promise(r => setTimeout(r, (k * 90) / this.speed)).then(() => (fwd ? this.remove(it) : this.restore(it)))));
    }
  }

  path(o, start, end, q0, q1, lift, dur) {
    const top = Math.max(start.y, end.y) + lift;
    const p1 = new V3(start.x, top, start.z), p2 = new V3(end.x, top, end.z);
    return this.animate(dur, t => {
      const e = ease(t);
      if (e < .3) o.position.lerpVectors(start, p1, ease(e / .3));
      else if (e < .75) o.position.lerpVectors(p1, p2, ease((e - .3) / .45));
      else o.position.lerpVectors(p2, end, ease((e - .75) / .25));
      o.quaternion.slerpQuaternions(q0, q1, e);
    });
  }

  async remove(it) {
    const o = this.m.parts[it.id].obj;
    this.m.stage.attach(o);
    const start = o.position.clone(), q0 = o.quaternion.clone();
    const q1 = it.quat ? new Q().setFromEuler(new THREE.Euler(...it.quat)) : q0.clone();
    // measure footprint in the target orientation so the part lands flat & centred on its tray spot
    o.quaternion.copy(q1); o.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new V3());
    const end = new V3(it.tray[0] + (o.position.x - c.x), (it.y ?? 0) + (o.position.y - box.min.y) + .01, it.tray[1] + (o.position.z - c.z));
    o.quaternion.copy(q0); o.updateMatrixWorld(true);
    await this.path(o, start, end, q0, q1, it.lift ?? 4, it.dur ?? 1.7);
    o.userData.removed = true;
  }

  async restore(it) {
    const o = this.m.parts[it.id].obj, h = o.userData.home;
    h.parent.updateWorldMatrix(true, false);
    const end = h.pos.clone().applyMatrix4(h.parent.matrixWorld);
    const q1 = h.parent.getWorldQuaternion(new Q()).multiply(h.quat);
    await this.path(o, o.position.clone(), end, o.quaternion.clone(), q1, it.lift ?? 4, it.dur ?? 1.7);
    h.parent.attach(o);
    o.position.copy(h.pos); o.quaternion.copy(h.quat);
    o.userData.removed = false;
  }

  // Exploded view: lifts every still-installed explodable part straight up in world space.
  applyExplode(e) {
    this.explode = e;
    const items = [];
    for (const p of Object.values(this.m.parts)) {
      if (p.explode == null || p.obj.userData.removed) continue;
      const o = p.obj, h = o.userData.home;
      h.parent.updateWorldMatrix(true, false);
      const wp = h.pos.clone().applyMatrix4(h.parent.matrixWorld);
      items.push({ p, o, h, wp });
    }
    if (!items.length) return;
    const minY = Math.min(...items.map(x => x.wp.y));
    for (const { p, o, h, wp } of items) {
      const amt = p.explode === 'height' ? (wp.y - minY) * e * (this.m.explodeScale || 5) : p.explode * e * (this.m.explodeScale || 3);
      const inv = h.parent.getWorldQuaternion(new Q()).invert();
      const dir = new V3(0, 1, 0).applyQuaternion(inv);
      o.position.copy(h.pos).addScaledVector(dir, amt);
    }
  }

  setExplode(target, animated = false) {
    if (!animated) { this.applyExplode(target); return Promise.resolve(); }
    const from = this.explode;
    return this.animate(.5, t => this.applyExplode(lerp(from, target, ease(t))));
  }

  // jump instantly to step 0 (used by Reset)
  async reset() {
    if (this.busy) return;
    const s = this.speed; this.speed = 8;
    while (this.i > 0) await this.prev();
    this.speed = s;
  }
}
