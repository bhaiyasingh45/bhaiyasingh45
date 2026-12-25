// Two lighting rigs for the same place: a bright day shift and an evening "next shift" lit by
// the building's own lamps (ADR 0028). Scenes supply geometry; everything about mood lives here.
import { THREE, V, add, box, glow, many, std, lerp, clamp } from './kit.js';

const DAY = { counters: '#d9dee1', banking: '#d3d9d6', manufacturing: '#cfd6da', warehouse: '#dcd6cb', healthcare: '#d8e2e4', retail: '#dfdad4' };
const LAMP = { counters: '#ffd9b0', banking: '#ffdcae', manufacturing: '#dcebff', warehouse: '#ffd6a3', healthcare: '#e2f4ff', retail: '#ffdfbd' };
/** Pale rooms bounce more light, so their lamps run lower. */
const LAMP_POWER = { counters: 30, banking: 17, manufacturing: 58, warehouse: 40, healthcare: 17, retail: 26 };
const NIGHT = '#0d1626';
/** Depth of each back wall, just behind the furthest prop in that scene. */
const WALL = { counters: -4.6, banking: -8.4, manufacturing: -8.5, warehouse: -9.5, healthcare: -7.5, retail: -8 };

function skyDome(stops, stars) {
  const g = new THREE.SphereGeometry(140, 48, 48), p = g.attributes.position, colors = [], c = new THREE.Color();
  const ramp = stops.map(([h, hex]) => [h, new THREE.Color(hex)]);
  for (let i = 0; i < p.count; i++) {
    const h = clamp(p.getY(i) / 140, 0, 1);
    let k = 0;
    while (k < ramp.length - 2 && h > ramp[k + 1][0]) k++;
    c.lerpColors(ramp[k][1], ramp[k + 1][1], clamp((h - ramp[k][0]) / (ramp[k + 1][0] - ramp[k][0]), 0, 1));
    colors.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false }));
  if (stars) {
    const s = [];
    for (let i = 0; i < 420; i++) {
      const a = i * 2.39996, y = 0.22 + 0.7 * ((i * 0.61803) % 1), r = Math.sqrt(1 - y * y);
      s.push(Math.cos(a) * r * 134, y * 134, Math.sin(a) * r * 134);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(s, 3));
    dome.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe8ff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.7, fog: false, depthWrite: false })));
  }
  return dome;
}

/** Walls, ceiling, beams and strip lights, so indoor scenes sit in a building and not in a colour. */
function room(scene, id, night) {
  const wallZ = WALL[id], H = 5.4;
  const wall = std(night ? '#53647c' : '#dde1e2', 0.92), dark = std(night ? '#2c3a4f' : '#b9c0c4', 0.8), ceiling = std(night ? '#1b2536' : '#c6cccf', 0.95);
  const plane = (w, h, m, x, y, z, rx, ry) => { const o = add(scene, new THREE.PlaneGeometry(w, h), m, x, y, z, false); o.rotation.set(rx, ry, 0); return o; };
  plane(44, H, wall, 0, H / 2, wallZ, 0, 0);
  plane(24, H, wall, -17, H / 2, wallZ + 12, 0, Math.PI / 2);
  plane(24, H, wall, 17, H / 2, wallZ + 12, 0, -Math.PI / 2);
  plane(44, 15, ceiling, 0, H, wallZ + 7.5, Math.PI / 2, 0);
  const ribs = [], beams = [], strips = [], unit = new THREE.BoxGeometry(1, 1, 1);
  for (let x = -16; x <= 16; x += 4) ribs.push([x, H / 2, wallZ + 0.09, 0, 0.16, H, 0.18]);
  for (let z = wallZ + 1.6; z < wallZ + 14; z += 3) beams.push([0, H - 0.14, z, 0, 44, 0.26, 0.16]);
  for (let z = wallZ + 2.4; z < wallZ + 12; z += 3) for (let x = -13.5; x <= 13.5; x += 4.5) strips.push([x, H - 0.34, z, 0, 2.6, 0.05, 0.14]);
  many(scene, unit, dark, ribs).castShadow = false;
  many(scene, unit, dark, beams).castShadow = false;
  many(scene, unit, glow(night ? LAMP[id] : '#ffffff', night ? 4.5 : 1.6), strips).castShadow = false;
  box(scene, 44, 0.16, 0.05, dark, 0, 0, wallZ + 0.03, 0).castShadow = false;
}

/** Image-based light: a studio room for indoors, a bright sky and a dusk sky for outdoors. */
export function buildReflections(pmrem, RoomEnvironment) {
  const outdoor = (low, high, ground, sun) => {
    const e = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 16), p = g.attributes.position, c = [];
    const a = new THREE.Color(low), b = new THREE.Color(high), d = new THREE.Color(ground);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = y > 0 ? a.clone().lerp(b, y ** 0.5) : d; c.push(k.r, k.g, k.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    e.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(...sun) }));
    m.position.set(5, 6, 5); e.add(m);
    return pmrem.fromScene(e, 0.02).texture;
  };
  return {
    indoor: pmrem.fromScene(new RoomEnvironment(), 0.03).texture,
    day: outdoor('#ffffff', '#5c9bd6', '#8b7d5c', [30, 27, 22]),
    dusk: outdoor('#ffb98a', '#27406f', '#2a2a30', [5, 6, 9]),
  };
}

export function light(scene, r, id, night, reflections) {
  const out = !!r.out, reach = out ? 13 : 9;
  const sun = new THREE.DirectionalLight(night ? (out ? '#ffb184' : '#a9c4ff') : out ? r.sun.c : '#fff4e3', night ? (out ? 1.7 : 0.75) : out ? 3.5 : 2.9);
  sun.position.set(...r.sun.p).multiplyScalar(1.6);
  if (night && out) sun.position.y *= 0.5; // a low sun gives the long evening shadows
  if (out) { sun.target.position.set(0, 0, -2.5); sun.position.z -= 2.5; }
  sun.castShadow = true; sun.shadow.mapSize.setScalar(2048);
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 50 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  if (out) {
    scene.children.filter((o) => o.isMesh && o.geometry.parameters?.radius === 140).forEach((o) => scene.remove(o));
    scene.add(night
      ? skyDome([[0, '#f0a27e'], [0.1, '#c87f92'], [0.26, '#5c5a92'], [0.55, '#1d2c5c'], [1, '#0a1433']], true)
      : skyDome([[0, '#eaf2f4'], [0.05, '#d3e6f0'], [0.2, '#86bbe4'], [0.5, '#4f93cf'], [1, '#2f6fb2']], false));
    scene.background = new THREE.Color(r.bg);
    scene.fog = new THREE.Fog(night ? '#8b6a86' : r.bg, 24, 100);
    scene.add(new THREE.HemisphereLight(night ? '#8aa0e0' : '#cfe6ff', night ? '#4a3a3a' : '#8a7a58', night ? 0.75 : 0.7));
    scene.environment = night ? reflections.dusk : reflections.day;
    scene.environmentIntensity = 0.6;
  } else {
    room(scene, id, night);
    const back = night ? NIGHT : DAY[id];
    scene.background = new THREE.Color(back);
    scene.fog = new THREE.Fog(back, night ? 14 : 18, night ? 34 : 40);
    scene.add(new THREE.HemisphereLight(night ? '#7f9bd6' : '#ffffff', night ? '#141c2b' : '#c9c4ba', night ? 0.42 : 0.45));
    scene.environment = reflections.indoor;
    scene.environmentIntensity = night ? 0.17 : 0.46;
  }
  if (night) lamps(scene, r, id, out);
}

/** One pool of light over every task: the eye goes to the work, and it reads as a working night. */
function lamps(scene, r, id, out) {
  const at = V();
  r.follow = [];
  for (const [, target, anchor] of Object.values(r.spots)) {
    if (anchor.isObject3D) anchor.getWorldPosition(at); else at.set(target[0], 0, target[2]);
    const lamp = new THREE.SpotLight(out ? '#ffe2b8' : LAMP[id], out ? 90 : LAMP_POWER[id], out ? 16 : 11, out ? 0.62 : 0.66, 0.85, 1.7);
    lamp.position.set(at.x + (out ? 1.6 : 0.3), out ? 7 : 5, at.z + (out ? 3.2 : 1.5));
    lamp.target.position.set(at.x, 0.7, at.z);
    scene.add(lamp, lamp.target);
    if (anchor.isObject3D) r.follow.push({ lamp, anchor, dx: lamp.position.x - at.x, dz: lamp.position.z - at.z });
  }
}

export function followLamps(r, dt) {
  const k = 1 - Math.exp(-dt * 4);
  for (const { lamp, anchor, dx, dz } of r.follow ?? []) {
    const p = anchor.getWorldPosition(V()), a = lamp.position, b = lamp.target.position;
    a.x = lerp(a.x, p.x + dx, k); a.z = lerp(a.z, p.z + dz, k);
    b.x = lerp(b.x, p.x, k); b.z = lerp(b.z, p.z, k);
  }
}
