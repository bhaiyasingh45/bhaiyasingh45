// Real robot CAD models, with forward/inverse kinematics, walking gaits and tools.
import { THREE, V, clamp, lerp, std, C, box, cyl, grp, glow, cylZ, add, beam } from './kit.js';
const DEF = {}, dec = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };
export function unpack(json) {
  for (const k of ['g1', 'ur', 'spot', 'big']) DEF[k] = json[k].map(b => ({ ...b, m: b.m.map(m => { const p = dec(m.p, Uint16Array), n = dec(m.n, Int8Array), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = m.lo[i % 3] + p[i] / 65535 * m.s[i % 3]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3, true)); g.setIndex(new THREE.BufferAttribute(dec(m.i, m.w === 2 ? Uint16Array : Uint32Array), 1)); return { g, c: m.c }; }) }));
  const x = json.x2, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(dec(x.p, Float32Array), 3)); g.setAttribute('uv', new THREE.BufferAttribute(dec(x.uv, Float32Array), 2)); g.setIndex(new THREE.BufferAttribute(dec(x.i, Uint32Array), 1)); g.computeVertexNormals(); const im = new Image(), t = new THREE.Texture(im); im.onload = () => t.needsUpdate = true; im.src = x.t; t.colorSpace = THREE.SRGBColorSpace; DEF.x2 = { g, m: new THREE.MeshStandardMaterial({ map: t, roughness: .5, metalness: .1, transparent: true, alphaTest: .15, side: 2 }) };
}
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = V(), v2 = V(), v3 = V();

export class Rig {
  constructor(kind, parent, x, y, z, yaw = 0, { scale = 1, paint = {} } = {}) {
    this.def = DEF[kind]; this.root = grp(parent, x, y, z, yaw); this.root.scale.setScalar(scale); this.in = grp(this.root); this.in.rotation.x = -Math.PI / 2;
    this.b = this.def.map(d => { const o = new THREE.Object3D(); o.position.set(...d.x); o.quaternion.set(d.q[1], d.q[2], d.q[3], d.q[0]); o.bq = o.quaternion.clone(); if (d.j) o.ax = V(...d.j.a); for (const m of d.m) { const key = m.c.join(), light = m.c[0] > .6, me = new THREE.Mesh(m.g, paint[key] || std(new THREE.Color(...m.c).getStyle(), light ? .36 : .5, light ? .05 : .35)); me.castShadow = me.receiveShadow = true; o.add(me); } return o; });
    this.def.forEach((d, i) => (d.p < 0 ? this.in : this.b[d.p]).add(this.b[i])); this.q = new Float64Array(this.b.length); this.id = {}; this.def.forEach((d, i) => { if (d.j) this.id[d.j.n] = i; this.id[d.n] ??= i; });
  }
  set(n, v) { this.q[this.id[n]] = v; }
  apply() { this.b.forEach((o, i) => { if (o.ax) o.quaternion.copy(o.bq).multiply(q1.setFromAxisAngle(o.ax, this.q[i])); }); }
  chain(name, tip = V(), Qt = new THREE.Quaternion(), from) { const c = []; for (let i = this.id[name]; i >= 0; i = this.def[i].p) c.unshift(i); return { c, tip, Qt, free: c.filter(i => this.b[i].ax && (!from || c.indexOf(i) >= c.indexOf(this.id[from]))) }; }
  // Damped least squares. P, Q are in the robot's own z-up frame.
  ik(ch, P, Q, iters = 80, q = this.q) {
    const n = ch.free.length, m = Q ? 6 : 3, o = [], a = [], pos = V(), rot = new THREE.Quaternion(), e = new Float64Array(6); let err = 9;
    for (let it = 0; it <= iters; it++) {
      pos.set(0, 0, 0); rot.identity(); let f = 0;
      for (const i of ch.c) { const b = this.b[i]; pos.add(v1.copy(b.position).applyQuaternion(rot)); rot.multiply(b.bq); if (b.ax) { if (ch.free[f] === i) { (o[f] ??= V()).copy(pos); (a[f] ??= V()).copy(b.ax).applyQuaternion(rot); f++; } rot.multiply(q1.setFromAxisAngle(b.ax, q[i])); } }
      pos.add(v1.copy(ch.tip).applyQuaternion(rot)); v2.copy(P).sub(pos); err = v2.length(); const st = err > .25 ? .25 / err : 1; e[0] = v2.x * st; e[1] = v2.y * st; e[2] = v2.z * st;
      if (Q) { rot.multiply(ch.Qt); q2.copy(Q).multiply(rot.invert()); const s = q2.w < 0 ? -2 : 2, k = .35; const l = Math.hypot(q2.x, q2.y, q2.z) * 2; err += l * .1; const c = l > .5 ? .5 / l : 1; e[3] = q2.x * s * k * c; e[4] = q2.y * s * k * c; e[5] = q2.z * s * k * c; }
      if (it === iters || err < 4e-4) break;
      const J = []; for (let j = 0; j < n; j++) { v3.copy(a[j]).cross(v1.copy(pos).sub(o[j])); J.push([v3.x, v3.y, v3.z, a[j].x * .35, a[j].y * .35, a[j].z * .35]); }
      const A = []; for (let r = 0; r < m; r++) { A.push([]); for (let c = 0; c < m; c++) { let s = r === c ? .0012 : 0; for (let j = 0; j < n; j++) s += J[j][r] * J[j][c]; A[r].push(s); } A[r].push(e[r]); }
      for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;[A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < m; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= m; k++) A[r][k] -= f * A[c][k]; } }
      for (let j = 0; j < n; j++) { let d = 0; for (let r = 0; r < m; r++) d += J[j][r] * A[r][m] / A[r][r]; const i = ch.free[j], R = this.def[i].j.r; q[i] = clamp(q[i] + clamp(d, -.35, .35), R[0], R[1]); }
    } return err;
  }
}
const basis = (dir, side) => { const z = dir.clone().normalize(), x = side.clone().addScaledVector(z, -side.dot(z)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z)); };
export const misses = [];

export class Arm extends Rig { // kind 'ur' (cobot) or 'big' (factory arm). tool.L is flange-to-tip length
  constructor(kind, parent, x, y, z, yaw, tool, opt) {
    super(kind, parent, x, y, z, yaw, opt); const ur = kind === 'ur', A = ur ? V(0, 1, 0) : V(1, 0, 0), S = ur ? V(1, 0, 0) : V(0, 1, 0), Qt = basis(A, S), last = ur ? 'wrist_3_link' : 'link_6', tip = A.clone().multiplyScalar(tool.L + (ur ? .1 : .0375));
    this.ch = this.chain(last, tip, Qt); this.tip = grp(this.b[this.id[last]]); this.tip.position.copy(tip); this.tip.quaternion.copy(Qt); tool.build(this.tip, tool.L, this);
    const h = ur ? [0, 0, -1.5, 1.7, -1.75, -1.57, 0] : [0, 0, .1, -.2, 0, 1.1, 0]; this.ch.c.forEach((i, k) => { if (this.b[i].ax) this.q[i] = h[k]; }); this.apply(); this.home = Float64Array.from(this.q);
  }
  frame(p, dir, side) { this.in.updateWorldMatrix(true, false); const P = this.in.worldToLocal(p.clone()), iq = this.in.getWorldQuaternion(new THREE.Quaternion()).invert(); return [P, basis(dir.clone().applyQuaternion(iq), side.clone().applyQuaternion(iq))]; }
  go(p, d = 1, { dir = V(0, -1, 0), side = V(1, 0, 0), line = false } = {}) {
    p = Array.isArray(p) ? V(...p) : p; const self = this; let s, e, L; // solved when the move starts
    const start = () => { s = Float64Array.from(self.q); e = Float64Array.from(s); const [P, Q] = self.frame(p, dir, side); let r = self.ik(self.ch, P, Q, 120, e); if (r > .02) { const h = Float64Array.from(self.home); if (self.id.shoulder_pan_joint) h[self.id.shoulder_pan_joint] = Math.atan2(P.y, P.x) + Math.PI; else h[self.id.j1] = Math.atan2(P.y, P.x); const r2 = self.ik(self.ch, P, Q, 200, h); if (r2 < r) { e = h; r = r2; } } if (r > .03) misses.push([self.root.name || self.def.length, p.toArray().map(x => +x.toFixed(2)), +r.toFixed(3)]); if (line) { const a = self.tip.getWorldPosition(V()); L = { a, Q0: self.tip.getWorldQuaternion(new THREE.Quaternion()) }; } };
    return { d, f(u) { if (!s) start(); if (line && u < 1) { const t = L.a.clone().lerp(p, u), [P, Q] = self.frame(t, dir, side); self.ik(self.ch, P, Q, 6); } else for (let i = 0; i < s.length; i++) self.q[i] = lerp(s[i], e[i], u); self.apply(); } };
  }
  grab(o) { this.tip.updateWorldMatrix(true, false); this.tip.attach(o); } drop(o, parent) { parent.attach(o); }
  tipPos() { return this.tip.getWorldPosition(V()); }
}
// ---------- tools: built along local +z, tip at z=0, flange at z=-L ----------
const flange = (t, L, r) => { cylZ(t, r, .02, C.alu, 0, 0, -L + .01); };
export const TOOL = {
  grip: (open = .05, L = .17) => ({ L, build(t, L, arm) { flange(t, L, .035); box(t, .1, .06, .07, C.dark, 0, -.03, -L + .06, .012); box(t, .13, .03, .02, C.alu, 0, -.015, -L + .1, .004); const f = [-1, 1].map(s => { const g = grp(t); box(g, .014, .024, L - .09, C.black, 0, -.012, -(L - .09) / 2 + .012, .004); box(g, .005, .02, .045, std('#d9d2c5', .8), -s * .009, -.01, -.01, .002); return g; }); arm.grip = w => f.forEach((g, i) => g.position.x = (i ? 1 : -1) * (w / 2 + .01)); arm.grip(open); arm.gripTo = (w, d = .25) => { let a; return { d, f: u => { a ??= f[1].position.x * 2 - .02; arm.grip(lerp(a, w, u)); } }; }; } }),
  suck: (n = 1, L = .14, sp = .08) => ({ L, build(t, L) { flange(t, L, .035); cylZ(t, .022, L * .5, C.alu, 0, 0, -L * .72); if (n > 1) box(t, sp * 2.4, .03, .025, C.alu, 0, -.015, -L * .42, .005); const x = n > 1 ? [-1, 1] : [0]; for (const i of x) { cylZ(t, .009, L * .3, C.steel, i * sp, 0, -L * .22); for (let k = 0; k < 3; k++) cylZ(t, .02 - k * .002, .008, std('#c2452f', .6), i * sp, 0, -.006 - k * .011); } } }),
  vac: (w = .5, d = .36, L = .3) => ({ L, build(t, L) { flange(t, L, .09); cylZ(t, .06, L * .55, C.dark, 0, 0, -L * .7); box(t, w, d, .05, C.alu, 0, -d / 2, -.1, .01); box(t, w * .5, d * .4, .09, std('#2a5d8f', .4), 0, -d * .2, -.16, .015); for (const i of [-1.5, -.5, .5, 1.5]) for (const k of [-1, 0, 1]) cylZ(t, .028, .07, std('#26282a', .7), i * w * .24, k * d * .33, -.035, 16); } }),
  weld: (L = .62) => ({ L, build(t, L, arm) { flange(t, L, .1); const o = std('#c9502c', .45), k = C.dark; box(t, .16, .2, .3, k, 0, -.1, -L + .18, .02); box(t, .09, .5, .1, o, 0, -.02, -L + .3, .02); box(t, .07, .08, .34, o, 0, .36, -.18, .02); box(t, .07, .08, .3, o, 0, -.04, -.2, .02); const cu = std('#c98a55', .25, 1); const e1 = cyl(t, .018, .024, .16, cu, 0, .2, 0, 16), e2 = cyl(t, .024, .018, .14, cu, 0, -.04, 0, 16); e2.position.y = .05; e1.position.y = .27; arm.clamp = u => { e1.position.y = lerp(.29, .2, u); }; } }),
  cam: (L = .13) => ({ L: L + .22, build(t, L) { flange(t, L, .035); box(t, .07, .07, .1, C.black, 0, -.035, -L + .07, .01); cylZ(t, .028, .05, C.black, 0, 0, -L + .14); const r = add(t, new THREE.TorusGeometry(.065, .012, 12, 40), glow('#dff4ff', 3), 0, 0, -L + .15); const c = add(t, new THREE.ConeGeometry(.1, .2, 32, 1, true), beam('#8fd8ff', .16), 0, 0, -.1, false); c.rotation.x = -Math.PI / 2; } }),
};

export class Human extends Rig { // humanoid. Moves on the floor, carries things between its hands
  constructor(parent, x, z, yaw, opt = {}) {
    super('g1', parent, x, 0, z, yaw, { scale: 1.27, ...opt }); this.legs = ['left', 'right'].map(s => this.chain(s + '_ankle_roll_link', V(0, 0, -.035))); this.arms = ['left', 'right'].map((s, i) => this.chain(s + '_wrist_yaw_link', V(.13, i ? .035 : -.035, 0), undefined, s + '_shoulder_pitch_link')); this.mix = 0; this.want = 0; this.ph = 0; this.w = 0; this.ww = 0; this.low = 0; this.lowT = 0; this.hold = V(.34, 0, .95); this.half = .2; this.hq = Float64Array.from(this.q); this.load = grp(this.in); { const v = add(this.b[this.id.torso_link], new THREE.SphereGeometry(1, 24, 18), std('#0c0f12', .08, .2), .012, 0, .392); v.scale.set(.054, .058, .072); } this.S = .34; this.t = Math.random() * 9;
    for (const [i, s] of [[0, 'left'], [1, 'right']]) { this.set(s + '_hip_pitch_joint', -.25); this.set(s + '_knee_joint', .5); this.set(s + '_ankle_pitch_joint', -.25); this.hq[this.id[s + '_shoulder_pitch_joint']] = -.4; this.hq[this.id[s + '_shoulder_roll_joint']] = i ? -.2 : .2; this.hq[this.id[s + '_elbow_joint']] = .3; } this.tick(0);
  }
  tick(dt) {
    this.t += dt; const k = 1 - Math.exp(-dt * 7), I = this.id; this.w += (this.ww - this.w) * k; this.mix += (this.want - this.mix) * k; this.low += (this.lowT - this.low) * (1 - Math.exp(-dt * 5));
    const w = this.w, ph = this.ph, pel = this.b[0]; pel.position.set(-this.low * .25, Math.sin(ph * 6.283) * .018 * w, .755 - this.low + Math.cos(ph * 12.566) * .008 * w - (w * .012)); const D = .6;
    this.legs.forEach((ch, i) => { const u = (ph + i * .5) % 1, S = this.S * w; let fx, fz = 0; if (u < D) fx = S / 2 - u / D * S; else { const s = (u - D) / (1 - D); fx = -S / 2 + S * (s * s * (3 - 2 * s)); fz = Math.sin(s * Math.PI) * .075 * w; } if (this.seat) { const s = i ? 'right' : 'left'; this.set(s + '_hip_pitch_joint', -1.62); this.set(s + '_hip_roll_joint', i ? -.12 : .12); this.set(s + '_knee_joint', 1.5); this.set(s + '_ankle_pitch_joint', .1); return; } this.ik(ch, v3.set(fx, i ? -.115 : .115, .005 + fz).clone(), new THREE.Quaternion(), dt ? 5 : 60); }); if (this.seat) pel.position.set(0, 0, this.seat);
    this.set('waist_yaw_joint', Math.sin(ph * 6.283) * .07 * w * (1 - this.mix)); this.set('waist_pitch_joint', .03 + .03 * w + this.low * 1.25);
    const f = Float64Array.from(this.q); ['left', 'right'].forEach((s, i) => { const g = i ? -1 : 1, sw = Math.sin(ph * 6.283 + (i ? 0 : Math.PI)) * w; f[I[s + '_shoulder_pitch_joint']] = .12 + sw * .42; f[I[s + '_shoulder_roll_joint']] = g * .16; f[I[s + '_shoulder_yaw_joint']] = 0; f[I[s + '_elbow_joint']] = 1.05 - sw * .22 + Math.sin(this.t * 1.3) * .02; for (const x of ['roll', 'pitch', 'yaw']) f[I[s + '_wrist_' + x + '_joint']] = 0; });
    if (this.want || this.mix > .02) { ['waist_yaw_joint', 'waist_roll_joint', 'waist_pitch_joint'].forEach(n => this.hq[I[n]] = this.q[I[n]]); this.arms.forEach((ch, i) => { const Q = new THREE.Quaternion(); this.ik(ch, V(this.hold.x, (i ? -1 : 1) * (this.half + .012) + this.hold.y, this.hold.z), Q, dt ? 5 : 60, this.hq); }); }
    const m = this.mix * this.mix * (3 - 2 * this.mix); for (const ch of this.arms) for (const j of ch.free) this.q[j] = lerp(f[j], this.hq[j], m);
    ['left', 'right'].forEach((s, i) => { const g = i ? 1 : -1, c = lerp(.55, .12, m); for (const n of ['index_0', 'index_1', 'middle_0', 'middle_1']) this.set(`${s}_hand_${n}_joint`, g * c); this.set(`${s}_hand_thumb_1_joint`, g * -.2); });
    this.load.position.copy(this.hold); this.apply();
  }
  local(p) { this.in.updateWorldMatrix(true, false); return this.in.worldToLocal(p.clone()); }
  *face(yaw) { const y0 = this.root.rotation.y, d = Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0)); if (Math.abs(d) < .03) return; this.S = .12; this.ww = 1; yield { d: Math.abs(d) / 2 + .2, f: (u, l, dt) => { this.root.rotation.y = y0 + d * u; this.ph = (this.ph + dt * 1.5) % 1; } }; this.ww = 0; }
  *walk(pts, speed = .95) { for (const p of pts) { const o = this.root.position, dx = p[0] - o.x, dz = p[1] - o.z, L = Math.hypot(dx, dz); if (L < .03) continue; yield* this.face(-Math.atan2(dz, dx)); this.S = .34; this.ww = 1; const a = o.clone(), b = V(p[0], 0, p[1]); let l = 0; const cyc = this.S / .6 * 1.27; yield { d: L / speed + .3, f: u => { o.lerpVectors(a, b, u); this.ph = (this.ph + (u - l) * L / cyc) % 1; l = u; } }; } this.ww = 0; }
  *reach(p, half, d = .9) { const h = this.local(Array.isArray(p) ? V(...p) : p); h.x = clamp(h.x, .2, .52); if (!this.want) this.hold.set(.26, 0, clamp(h.z + .1, .6, 1.1)); this.want = 1; this.lowT = this.seat ? 0 : clamp((.74 - h.z) * .85, 0, .3); let a, b; yield { d, f: u => { a ??= this.hold.clone(); b ??= this.half; this.hold.lerpVectors(a, h, u); this.half = lerp(b, half, u); } }; }
  *carry(d = .7) { this.lowT = 0; let a; const h = V(.32, 0, .92); yield { d, f: u => { a ??= this.hold.clone(); this.hold.lerpVectors(a, h, u); } }; }
  grab(o) { this.in.updateWorldMatrix(true, true); this.load.position.copy(this.hold); this.load.updateWorldMatrix(true, false); this.load.attach(o); } drop(o, parent) { parent.attach(o); } release() { this.want = 0; this.lowT = 0; }
}

export class Dog extends Rig { // four-legged inspector
  constructor(parent, x, z, yaw, opt) { super('spot', parent, x, 0, z, yaw, opt); this.legs = ['fl', 'fr', 'hl', 'hr'].map(n => { const k = Object.keys(this.id).find(i => i.startsWith(n) && i.includes('kn')) || Object.keys(this.id).find(i => i.startsWith(n) && i.includes('lleg')); return this.chain(k, V(0, 0, -.335)); }); this.legs.forEach(c => { const [a, h, n] = c.free; this.q[h] = 1.04; this.q[n] = -1.8; }); this.ph = 0; this.w = 0; this.ww = 0; this.pitch = 0; this.pitchT = 0; const p = this.b[0]; const m = grp(p, 0, 0, 0); m.rotation.x = Math.PI / 2; box(m, .3, .05, .16, C.dark, .12, .08, 0, .01); cyl(m, .05, .05, .09, C.black, .18, .13, 0); this.eye = grp(m, .18, .19, 0); this.tick(0); }
  tick(dt) { this.w += (this.ww - this.w) * (1 - Math.exp(-dt * 7)); this.pitch += (this.pitchT - this.pitch) * (1 - Math.exp(-dt * 3)); const b = this.b[0], w = this.w; b.position.z = .47 + Math.cos(this.ph * 12.566) * .008 * w; b.quaternion.setFromEuler(new THREE.Euler(0, this.pitch, 0)); b.bq.copy(b.quaternion);
    this.legs.forEach((c, i) => { const f = i < 2, l = i % 2 === 0, u = (this.ph + (i === 0 || i === 3 ? 0 : .5)) % 1, S = .3 * w; let x, z = 0; if (u < .5) x = S / 2 - u * 2 * S; else { const s = u * 2 - 1; x = -S / 2 + S * s; z = Math.sin(s * Math.PI) * .09 * w; } this.ik(c, V((f ? .3 : -.3) + x, l ? .175 : -.175, .025 + z), null, dt ? 5 : 80); }); this.apply(); }
  *walk(pts, speed = .8) { for (const p of pts) { const o = this.root.position, dx = p[0] - o.x, dz = p[1] - o.z, L = Math.hypot(dx, dz); if (L < .03) continue; yield* this.face(-Math.atan2(dz, dx)); this.ww = 1; const a = o.clone(), e = V(p[0], o.y, p[1]); let l = 0; yield { d: L / speed + .3, f: u => { o.lerpVectors(a, e, u); this.ph = (this.ph + (u - l) * L / .6) % 1; l = u; } }; } this.ww = 0; }
  *face(yaw) { const y0 = this.root.rotation.y, d = Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0)); if (Math.abs(d) < .03) return; this.ww = .5; yield { d: Math.abs(d) / 1.7 + .2, f: (u, l, dt) => { this.root.rotation.y = y0 + d * u; this.ph = (this.ph + dt * 1.6) % 1; } }; this.ww = 0; }
}
export function drone(parent, scale = 1) { const g = grp(parent), m = new THREE.Mesh(DEF.x2.g, DEF.x2.m); m.castShadow = true; m.scale.setScalar(.01 * scale); g.add(m); g.body = m; return g; }
