// Shared building blocks: textures, materials, props, effects, task runner.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const lerp = (a, b, u) => a + (b - a) * u, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const ease = u => u * u * u * (u * (u * 6 - 15) + 10);
let seed = 7; export const reseed = (n = 7) => { seed = n; }; // same start for both shifts, so shelves and trees match across the divider
export const hooks = { base: '/next-shift/', font: 'Arial, sans-serif', wake() { } }; // set by index.js
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
export const pick = a => a[Math.floor(rnd(a.length))];

// ---------- textures ----------
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
export function tex(c, rx = 1, ry = 1, srgb = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
function noise(g, w, h, amp, scales = [8, 32, 128, 256]) { // layered value noise over what is drawn
  for (const s of scales) {
    const n = canvas(s, s, (k) => { const d = k.createImageData(s, s); for (let i = 0; i < d.data.length; i += 4) { const v = rnd(255); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } k.putImageData(d, 0, 0); });
    g.globalAlpha = amp / scales.length * 2; g.globalCompositeOperation = 'overlay'; g.imageSmoothingEnabled = true; const pt = g.createPattern(n, 'repeat'); pt.setTransform(new DOMMatrix().scale(w / s, h / s)); g.fillStyle = pt; g.fillRect(0, 0, w, h);
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
const fill = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
const grain = (base, amp, extra) => canvas(512, 512, (g, w, h) => { fill(g, w, h, base); noise(g, w, h, amp); extra?.(g, w, h); });
const T = {
  concrete: grain('#b9b7b1', .5, (g, w, h) => { for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(60,58,54,${rnd(.02, .12)})`; g.beginPath(); g.arc(rnd(w), rnd(h), rnd(.4, 1.8), 0, 7); g.fill(); } }),
  epoxy: grain('#a7adb0', .22),
  terrazzo: canvas(512, 512, (g, w, h) => { fill(g, w, h, '#dcd9d1'); for (let i = 0; i < 2600; i++) { g.fillStyle = pick(['#c3beb2', '#efece6', '#a9a69c', '#cfc4b0', '#8d9490']); g.beginPath(); g.ellipse(rnd(w), rnd(h), rnd(1, 5), rnd(1, 4), rnd(3), 0, 7); g.fill(); } }),
  tile: canvas(512, 512, (g, w, h) => { fill(g, w, h, '#eceae4'); noise(g, w, h, .12); g.strokeStyle = '#c9c6bd'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256); g.strokeRect(0, 0, 512, 512); g.strokeRect(256, 0, 256, 256); }),
  soil: grain('#7a5a3f', .55, (g, w, h) => { for (let i = 0; i < 1500; i++) { g.fillStyle = pick(['rgba(52,34,20,.5)', 'rgba(150,116,84,.45)', 'rgba(94,68,46,.5)']); g.beginPath(); g.arc(rnd(w), rnd(h), rnd(.6, 4), 0, 7); g.fill(); } }),
  sand: grain('#bd9f7a', .34, (g, w, h) => { for (let i = 0; i < 900; i++) { g.fillStyle = pick(['rgba(96,70,44,.35)', 'rgba(214,184,146,.5)']); g.beginPath(); g.arc(rnd(w), rnd(h), rnd(.6, 3), 0, 7); g.fill(); } }),
  grass: canvas(512, 512, (g, w, h) => { fill(g, w, h, '#76874a'); noise(g, w, h, .4); for (let i = 0; i < 9000; i++) { g.strokeStyle = pick(['#5c7a32', '#88a14e', '#7b9644', '#4d6a2a', '#9aae5e']); g.globalAlpha = .6; const x = rnd(w), y = rnd(h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-3, 3), y - rnd(3, 9)); g.stroke(); } g.globalAlpha = 1; }),
  wood: canvas(512, 512, (g, w, h) => { fill(g, w, h, '#c9a472'); for (let i = 0; i < 420; i++) { g.strokeStyle = `rgba(${pick(['120,84,46', '224,190,142', '96,64,34'])},${rnd(.05, .22)})`; g.lineWidth = rnd(.5, 2.4); const y = rnd(h); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd(-9, 9), w * .6, y + rnd(-9, 9), w, y); g.stroke(); } }),
  brushed: canvas(512, 512, (g, w, h) => { fill(g, w, h, '#c4c8ca'); for (let i = 0; i < 1800; i++) { g.strokeStyle = `rgba(${pick(['255,255,255', '90,96,100'])},${rnd(.02, .12)})`; const y = rnd(h); g.beginPath(); g.moveTo(rnd(w), y); g.lineTo(rnd(w), y); g.stroke(); } }),
  carton: canvas(256, 256, (g, w, h) => { fill(g, w, h, '#bf9566'); noise(g, w, h, .35); g.fillStyle = 'rgba(224,204,168,.75)'; g.fillRect(0, 112, w, 32); g.strokeStyle = 'rgba(90,60,30,.5)'; g.beginPath(); g.moveTo(0, 128); g.lineTo(w, 128); g.stroke(); g.fillStyle = '#f3f0ea'; g.fillRect(150, 24, 82, 58); g.fillStyle = '#222'; for (let x = 158; x < 224; x += rnd(2, 6)) g.fillRect(x, 32, rnd(1, 3), 26); g.fillRect(158, 64, 50, 4); g.fillRect(158, 71, 36, 3); }),
  cash: canvas(256, 128, (g, w, h) => { fill(g, w, h, '#a9c3a0'); g.strokeStyle = '#4c7558'; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); g.lineWidth = 1; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(w / 2, h / 2, 14 + i * 3.4, 8 + i * 1.7, 0, 0, 7); g.stroke(); } g.fillStyle = '#4c7558'; g.beginPath(); g.ellipse(w / 2, h / 2, 26, 30, 0, 0, 7); g.fill(); g.fillStyle = '#efe7d2'; g.fillRect(w / 2 - 17, 0, 34, h); g.fillStyle = '#b8443a'; g.fillRect(w / 2 - 17, h / 2 - 9, 34, 18); }),
  edge: canvas(64, 64, (g, w, h) => { fill(g, w, h, '#cdd8c4'); for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(70,104,80,${rnd(.1, .5)})`; g.fillRect(0, y, w, 1); } }),
  paper: canvas(256, 360, (g, w, h) => { fill(g, w, h, '#fbfaf6'); g.fillStyle = '#26415c'; g.fillRect(22, 24, 96, 14); g.fillStyle = '#8a8f96'; for (let y = 62; y < 320; y += 12) if (y % 60 > 8) g.fillRect(22, y, rnd(110, 210), 4); g.strokeStyle = '#26415c'; g.beginPath(); g.moveTo(150, 330); g.bezierCurveTo(170, 300, 180, 345, 220, 318); g.stroke(); }),
  solar: canvas(256, 512, (g, w, h) => { fill(g, w, h, '#0f1f3d'); for (let y = 0; y < 12; y++) for (let x = 0; x < 6; x++) { const q = g.createLinearGradient(x * 42.6, y * 42.6, x * 42.6 + 42, y * 42.6 + 42); q.addColorStop(0, '#1b3463'); q.addColorStop(1, '#13264b'); g.fillStyle = q; g.fillRect(x * 42.6 + 1.5, y * 42.6 + 1.5, 39.6, 39.6); g.fillStyle = 'rgba(200,212,230,.55)'; for (let k = 1; k < 4; k++) g.fillRect(x * 42.6 + k * 10.6, y * 42.6, .9, 42); } }),
  hazard: canvas(128, 128, (g, w, h) => { fill(g, w, h, '#e9b92c'); g.fillStyle = '#1d1d1f'; for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(i * 64, 128); g.lineTo(i * 64 + 32, 128); g.lineTo(i * 64 + 160, 0); g.lineTo(i * 64 + 128, 0); g.fill(); } }),
  belt: canvas(128, 128, (g, w, h) => { fill(g, w, h, '#2b2d2f'); noise(g, w, h, .3); g.fillStyle = '#383b3d'; g.fillRect(0, 0, w, 5); g.fillRect(0, 64, w, 5); }),
  block: grain('#a3a29d', .5), brick: grain('#a65a3c', .8), bark: grain('#6b5138', .9),
};
const lum = c => canvas(256, 256, g => { g.filter = 'grayscale(1)'; g.drawImage(c, 0, 0, 256, 256); });
const M = new Map();
export function mat(key, make) { if (!M.has(key)) M.set(key, make()); return M.get(key); }
export const std = (color, rough = .5, metal = 0, x = {}) => mat('s' + color + rough + metal + JSON.stringify(x), () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...x }));
export const surf = (name, rx = 1, ry = 1, rough = .8, metal = 0, color = '#ffffff', bump = .6) => mat('t' + name + rx + ry + rough + metal + color, () => new THREE.MeshStandardMaterial({ map: tex(T[name], rx, ry), bumpMap: bump ? tex(lum(T[name]), rx, ry, false) : null, bumpScale: bump, roughness: rough, metalness: metal, color }));
export const glow = (color, i = 2) => mat('g' + color + i, () => new THREE.MeshStandardMaterial({ color: '#000', emissive: color, emissiveIntensity: i }));
export const glass = (color = '#dff1f2', o = .22) => mat('gl' + color + o, () => new THREE.MeshPhysicalMaterial({ color, roughness: .04, metalness: 0, transparent: true, opacity: o, envMapIntensity: 1.6, side: 2, depthWrite: false }));
export const C = {
  steel: std('#b8bec2', .32, .9), dark: std('#26292c', .5, .4), rubber: std('#1b1c1d', .85), white: std('#eef0ee', .38), grey: std('#8d9498', .45, .3), alu: surf('brushed', 1, 1, .35, .85, '#ffffff', 0),
  chrome: std('#e4e8ea', .12, 1), yellow: std('#edb11f', .42), black: std('#151617', .35),
};

// ---------- geometry ----------
const G = new Map(), geo = (k, f) => { if (!G.has(k)) G.set(k, f()); return G.get(k); };
export function add(p, g, m, x = 0, y = 0, z = 0, cast = true) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast && !m.transparent; o.receiveShadow = true; p?.add(o); return o; }
export const boxG = (w, h, d, r = .012) => geo('b' + [w, h, d, r], () => { const q = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const g = r ? new RoundedBoxGeometry(w, h, d, 2, q) : new THREE.BoxGeometry(w, h, d); return g; });
export const box = (p, w, h, d, m, x = 0, y = 0, z = 0, r) => add(p, boxG(w, h, d, r), m, x, y + h / 2, z); // y is the base
export const slab = (p, w, h, d, m, x, y, z, k = .5) => { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const f = S[i >> 2]; u.setXY(i, u.getX(i) * f[0] * k + x * .3, u.getY(i) * f[1] * k); } return add(p, g, m, x, y + h / 2, z); };
export const cyl = (p, r1, r2, h, m, x = 0, y = 0, z = 0, seg = 32) => add(p, geo('c' + [r1, r2, h, seg], () => new THREE.CylinderGeometry(r1, r2, h, seg)), m, x, y + h / 2, z);
export const cylX = (p, r, l, m, x, y, z, seg = 28) => { const o = add(p, geo('c' + [r, r, l, seg], () => new THREE.CylinderGeometry(r, r, l, seg)), m, x, y, z); o.rotation.z = Math.PI / 2; return o; };
export const cylZ = (p, r, l, m, x, y, z, seg = 28) => { const o = add(p, geo('c' + [r, r, l, seg], () => new THREE.CylinderGeometry(r, r, l, seg)), m, x, y, z); o.rotation.x = Math.PI / 2; return o; };
export const ball = (p, r, m, x = 0, y = 0, z = 0) => add(p, geo('o' + r, () => new THREE.SphereGeometry(r, 24, 18)), m, x, y, z);
export const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p?.add(g); return g; };
export function tube(p, pts, r, m, seg = 40) { return add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => V(...a))), seg, r, 10), m); }
export function plate(p, pts, depth, m, bevel = .01) { const s = new THREE.Shape(pts.map(a => new THREE.Vector2(...a))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }); g.translate(0, 0, -depth / 2); return add(p, g, m); }
export function many(p, g, m, list, colors) { // list of [x,y,z,ry,sx,sy,sz]
  const o = new THREE.InstancedMesh(g, m, list.length), d = new THREE.Object3D(), c = new THREE.Color();
  list.forEach((a, i) => { d.position.set(a[0], a[1], a[2]); d.rotation.set(a[7] || 0, a[3] || 0, a[8] || 0); d.scale.set(a[4] ?? 1, a[5] ?? a[4] ?? 1, a[6] ?? a[4] ?? 1); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (colors) o.setColorAt(i, c.set(colors[i])); });
  o.castShadow = o.receiveShadow = true; p.add(o); return o;
}
export function ground(p, name, size, rep, rough = .85, color = '#ffffff', bump = 1) { const m = add(p, new THREE.PlaneGeometry(size, size), surf(name, rep, rep, rough, 0, color, bump), 0, 0, 0, false); m.rotation.x = -Math.PI / 2; return m; }

// ---------- props ----------
export function table(p, w, d, h, x, z, top = surf('brushed', 1, 1, .35, .8, '#ffffff', 0), ry = 0) { const g = grp(p, x, 0, z, ry); box(g, w, .045, d, top, 0, h - .045, 0, .01); for (const i of [-1, 1]) { for (const k of [-1, 1]) box(g, .055, h - .045, .055, C.alu, i * (w / 2 - .06), 0, k * (d / 2 - .06), .006); box(g, .035, .035, d - .16, C.alu, i * (w / 2 - .06), .16, 0, .005); } box(g, w - .16, .03, d - .16, C.grey, 0, .2, 0, .005); return g; }
export function pallet(p, x = 0, y = 0, z = 0) { const g = grp(p, x, y, z), m = surf('wood', 1, .2, .85); for (let i = 0; i < 7; i++) box(g, 1.2, .022, .1, m, 0, .122, -.35 + i * .1167, .003); for (const k of [-.35, 0, .35]) { for (const i of [-.54, 0, .54]) box(g, .1, .08, .1, m, i, .022, k, .003); box(g, 1.2, .02, .1, m, 0, 0, k, .003); } return g; }
export const carton = (p, w, h, d, x = 0, y = 0, z = 0) => box(p, w, h, d, surf('carton', 1, 1, .85, 0, pick(['#ffffff', '#f2e6d6', '#e9dccb']), .3), x, y, z, .008);
export function tote(p, color = '#2d6fb0', w = .5, h = .28, d = .36) { const g = grp(p), m = std(color, .55), t = .014; box(g, w, .012, d, m, 0, 0, 0, .004); for (const s of [-1, 1]) { box(g, w, h, t, m, 0, 0, s * (d / 2 - t / 2), .005); box(g, t, h, d, m, s * (w / 2 - t / 2), 0, 0, .005); box(g, w + .03, .028, .03, m, 0, h - .03, s * d / 2, .008); box(g, .03, .028, d + .03, m, s * w / 2, h - .03, 0, .008); for (let i = -2; i < 3; i++) box(g, .012, h - .04, .01, m, i * w / 5.4, .01, s * (d / 2 + .004), .003); } return g; }
export function conveyor(p, len, w, h, x, z, ry = 0) { // runs along local x; .move(dt*speed) scrolls the belt
  const g = grp(p, x, 0, z, ry), t = tex(T.belt, len * 3, 1), m = new THREE.MeshStandardMaterial({ map: t, roughness: .8 });
  box(g, len, .03, w - .07, m, 0, h - .03, 0, 0); for (const s of [-1, 1]) { box(g, len, .13, .035, C.alu, 0, h - .1, s * w / 2, .006); cylZ(g, .045, w - .05, C.steel, s * len / 2, h - .046, 0); }
  for (let i = 0, n = Math.max(2, Math.round(len / 1.3)); i < n; i++) for (const s of [-1, 1]) { const X = -len / 2 + .2 + i * (len - .4) / (n - 1); box(g, .05, h - .1, .05, C.grey, X, 0, s * (w / 2 - .02), .005); cyl(g, .05, .05, .02, C.dark, X, 0, s * (w / 2 - .02), 16); }
  box(g, .22, .16, .14, C.dark, len / 2 - .35, h - .28, w / 2 + .06); g.move = d => t.offset.x -= d * 3; g.top = h; return g;
}
export function screen(p, w, h, x, y, z, ry, draw, px = 640) { // draw(g,W,H,t) repainted a few times a second
  const g = grp(p, x, y, z, ry), c = canvas(px, Math.round(px * h / w), () => { }), t = tex(c), k = c.getContext('2d'); let last = -1;
  box(g, w + .05, h + .05, .045, C.black, 0, -.025, -.026, .012); const s = add(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, h / 2, .001, false);
  g.tick = time => { const f = Math.floor(time * 5); if (f !== last) { last = f; draw(k, c.width, c.height, time); t.needsUpdate = true; } }; g.tick(0); return g;
}
export function fence(p, pts, h = 1.9) { const post = std('#e2ad22', .45), mesh = mat('fence', () => { const c = canvas(64, 64, (g, w, H) => { g.clearRect(0, 0, w, H); g.strokeStyle = '#202326'; g.lineWidth = 7; g.strokeRect(0, 0, w, H); }); return new THREE.MeshStandardMaterial({ map: tex(c, 1, 1), transparent: true, alphaTest: .4, roughness: .6, side: 2 }); });
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.5)), an = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k <= n; k++) box(p, .06, h, .06, post, lerp(a[0], b[0], k / n), 0, lerp(a[1], b[1], k / n), .006); const g = new THREE.PlaneGeometry(L, h - .15); g.attributes.uv.array.forEach((v, j, A) => A[j] = v * (j % 2 ? (h - .15) : L) * 16); const o = add(p, g, mesh, (a[0] + b[0]) / 2, h / 2 + .06, (a[1] + b[1]) / 2, false); o.rotation.y = an; } }
export function pedestal(p, x, z, h, r = .13) { cyl(p, r * 1.7, r * 1.7, .025, C.dark, x, 0, z); cyl(p, r * .8, r * .8, h - .05, C.white, x, .025, z); cyl(p, r * 1.15, r * 1.15, .025, C.dark, x, h - .025, z); }
export function wheel(p, r, w, x, y, z, hub = '#d8b13a', lugs = 0) { // axle along z
  const g = grp(p, x, y, z), s = grp(g); const pts = [[r * .56, -w / 2], [r * .86, -w / 2], [r * .97, -w * .4], [r, -w * .2], [r, w * .2], [r * .97, w * .4], [r * .86, w / 2], [r * .56, w / 2]].map(a => new THREE.Vector2(...a));
  const o = add(s, new THREE.LatheGeometry(pts, 48), C.rubber); o.rotation.x = Math.PI / 2; const hb = std(hub, .45, .2); cylZ(s, r * .6, w * .86, std('#3a3d40', .6, .2), 0, 0, 0, 40); cylZ(s, r * .52, w * .9, hb, 0, 0, 0, 40); cylZ(s, r * .2, w * 1.0, hb, 0, 0, 0); for (let i = 0; i < 8; i++) cylZ(s, r * .035, w * .98, C.steel, Math.cos(i * .785) * r * .13, Math.sin(i * .785) * r * .13, 0, 8);
  if (lugs) { const L = []; for (let i = 0; i < lugs; i++) for (const k of [-1, 1]) { const a = (i + (k > 0 ? .5 : 0)) / lugs * Math.PI * 2; L.push([Math.cos(a) * r * 1.0, Math.sin(a) * r * 1.0, k * w * .24, k * .55, 1, 1, 1, 0, a]); } many(s, boxG(r * .1, r * .07, w * .52, .006), C.rubber, L); }
  g.roll = d => s.rotation.z -= d / r; return g;
}
export function amr(p, x, z, ry = 0, body = '#e8ebe9', accent = '#2aa7df', w = .72, l = .95) { // low mobile robot, faces +x
  const g = grp(p, x, 0, z, ry), b = std(body, .35); box(g, l, .2, w, b, 0, .06, 0, .07); box(g, l * .98, .05, w * .98, C.dark, 0, .035, 0, .02); box(g, l * .8, .02, w * .8, C.dark, 0, .26, 0, .01); const e = glow(accent, 1.6); for (const s of [-1, 1]) { box(g, .012, .018, w * .62, e, s * (l / 2 + .001), .15, 0, .004); box(g, l * .5, .018, .012, e, 0, .15, s * (w / 2 + .001), .004); }
  cyl(g, .045, .045, .05, C.black, l / 2 - .12, .2, 0); g.wheels = [-1, 1].map(s => wheel(g, .09, .06, 0, .09, s * (w / 2 - .02), '#777')); return g;
}

// ---------- effects ----------
export function particles(p, n, color, size, { grav = -9, life = .5, add: additive = true, drag = 0, opacity = 1, soft = false } = {}) {
  const pos = new Float32Array(n * 3).fill(-999), vel = new Float32Array(n * 3), age = new Float32Array(n).fill(9), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = mat('dot' + soft, () => tex(canvas(64, 64, k => { const r = k.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(soft ? .2 : .5, soft ? 'rgba(255,255,255,.5)' : '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = r; k.fillRect(0, 0, 64, 64); })));
  const o = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: dot, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: !additive })); o.frustumCulled = false; p.add(o); let k = 0;
  o.emit = (P, v, s, c = 1) => { for (let i = 0; i < c; i++) { k = (k + 1) % n; pos.set([P.x + rnd(-.01, .01), P.y, P.z + rnd(-.01, .01)], k * 3); vel.set([v.x + rnd(-s, s), v.y + rnd(-s, s), v.z + rnd(-s, s)], k * 3); age[k] = rnd(life * .4); } };
  o.tick = dt => { for (let i = 0; i < n; i++) { if (age[i] > life) { pos[i * 3 + 1] = -999; continue; } age[i] += dt; vel[i * 3 + 1] += grav * dt; for (let j = 0; j < 3; j++) { vel[i * 3 + j] *= 1 - drag * dt; pos[i * 3 + j] += vel[i * 3 + j] * dt; } if (pos[i * 3 + 1] < .01 && pos[i * 3 + 1] > -9) { pos[i * 3 + 1] = .01; vel[i * 3 + 1] *= -.35; } } g.attributes.position.needsUpdate = true; };
  return o;
}
export const beam = (color, o = .22) => mat('beam' + color + o, () => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, side: 2, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
export function fan(p, len, half, color, o = .2) { const g = new THREE.BufferGeometry(), t = Math.tan(half) * len; g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, len, t, 0, len, -t, 0], 3)); g.setIndex([0, 1, 2]); const m = add(p, g, beam(color, o), 0, 0, 0, false); m.receiveShadow = false; return m; } // vertical sheet opening along +x

// ---------- task runner ----------
// A job is a generator. It yields a number (wait), a function (wait until true) or {d,f(eased,linear),dt}.
export class Job {
  constructor(gen) { this.g = gen(); this.next(); }
  next() { const r = this.g.next().value; this.t = 0; this.c = typeof r === 'number' ? { d: r } : typeof r === 'function' ? { u: r } : r; }
  tick(dt) { const c = this.c; this.t += dt; if (c.u) { if (c.u(dt)) this.next(); return; } const u = Math.min(1, this.t / c.d); c.f?.(c.raw ? u : ease(u), u, dt); if (this.t >= c.d) this.next(); }
}
export const slide = (o, to, d) => { let a; const b = Array.isArray(to) ? V(...to) : to; return { d, f: u => { a ??= o.position.clone(); o.position.lerpVectors(a, b, u); } }; };
export function drive(o, pts, speed, { wheels, turn = 2.4, reverse = false } = {}) { // straight legs with pivots, o faces +x
  const seq = []; let a = null;
  return { *[Symbol.iterator]() { for (const p of pts) { const dx = p[0] - o.position.x, dz = p[1] - o.position.z, L = Math.hypot(dx, dz); if (L < .01) continue; let yaw = -Math.atan2(dz, dx) + (reverse ? Math.PI : 0), y0 = o.rotation.y, dy = Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0)); if (Math.abs(dy) > .02) yield { d: Math.abs(dy) / turn + .25, f: u => { o.rotation.y = y0 + dy * u; } }; const s = o.position.clone(), e = V(p[0], s.y, p[1]); let l = 0; yield { d: L / speed + .5, f: u => { o.position.lerpVectors(s, e, u); wheels?.forEach(w => w.roll((u - l) * L * (reverse ? -1 : 1))); l = u; } }; } } };
}
export const sky = (top, bottom) => { const g = new THREE.SphereGeometry(140, 32, 16), a = new THREE.Color(top), b = new THREE.Color(bottom), c = [], P = g.attributes.position, k = new THREE.Color(); for (let i = 0; i < P.count; i++) { k.lerpColors(b, a, clamp(P.getY(i) / 70, 0, 1) ** .7); c.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: 1, fog: false, toneMapped: false })); };
