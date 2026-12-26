// The Next Shift renderer: one place, two shifts, one camera. The day scene draws left of the
// divider and the next-shift scene right of it, so dragging the divider wipes between them.
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { THREE, V, Job, clamp, ease, hooks, reseed } from './kit.js';
import { unpack } from './robots.js';
import { loadMotion, loadPeople } from './people.js';
import { buildReflections, followLamps, light } from './lighting.js';
import * as indoor from './scenes-indoor.js';
import * as outdoor from './scenes-outdoor.js';
import * as counter from './scenes-counter.js';

const BUILD = { ...indoor, ...outdoor, ...counter };
const MAX_PIXELS = 3.2e6; // a 4K window would otherwise ask for 13 million shaded pixels, twice
const ROBOT_BYTES = 3.83e6;
let models = null; // robot models and motion clips load once per visit

async function loadModels(onProgress) {
  const response = await fetch(hooks.base + 'robots.json');
  if (!response.ok) throw new Error(`robots.json ${response.status}`);
  const reader = response.body.getReader(), parts = [];
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); bytes += value.length;
    onProgress(Math.min(1, bytes / ROBOT_BYTES));
  }
  unpack(JSON.parse(await new Blob(parts).text()));
  await loadMotion();
}

const breathe = () => new Promise((resolve) => setTimeout(resolve, 16));

export function createStage(host, { labels, font, reduced = false, onProgress = () => {}, onSplit = () => {}, onInteract = () => {}, onTourStep = () => {} }) {
  hooks.font = font; hooks.wake = () => wake();
  const canvas = document.createElement('canvas');
  host.prepend(canvas);
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping;

  const cam = new THREE.PerspectiveCamera(33, 1, 0.1, 260), dayCam = cam.clone();
  const ctl = new OrbitControls(cam, canvas);
  // Zoom needs Ctrl/Cmd so the wheel keeps scrolling the page; one finger still scrolls vertically.
  Object.assign(ctl, { enableDamping: true, dampingFactor: 0.07, minDistance: 1.6, maxDistance: 26, minPolarAngle: 0.75, maxPolarAngle: 1.5, enablePan: false, enableZoom: false });
  canvas.style.touchAction = 'pan-y';

  const pmrem = new THREE.PMREMGenerator(R), reflections = buildReflections(pmrem, RoomEnvironment);
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(R, target);
  const renderPass = new RenderPass(new THREE.Scene(), cam);
  const ao = new GTAOPass(new THREE.Scene(), cam, 4, 4);
  ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.4, thickness: 1, scale: 1.15, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  ao.blendIntensity = 0.85;
  ao.overrideVisibility = function () {
    const seen = this._visibilityCache;
    this.scene.traverse((o) => {
      seen.set(o, o.visible);
      if (o.isPoints || o.isLine || (o.isMesh && o.material.transparent && !o.material.alphaTest)) o.visible = false;
    });
  };
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.3, 0.55, 1), sizeBloom = bloom.setSize.bind(bloom);
  bloom.setSize = (w, h) => sizeBloom(Math.ceil(w / 2), Math.ceil(h / 2));
  for (const pass of [renderPass, ao, bloom, new OutputPass()]) composer.addPass(pass);

  let current = null, wanted = null, task = null, mode = 'slide', split = 0.5, inset = 0, shift = 0;
  let playing = !reduced, touring = false, tourTime = 0, tasks = [];
  let fly = null, sweep = null, drift = null, held = false, lastFollow = null, quality = 2, best = 2, boxes = [], tall = false;
  let raf = 0, last = 0, fresh = true, idle = 0, slow = 0, frames = 0, steady = 0, settle = 0, disposed = false, visible = true;
  const cache = new Map(), offset = V(), world = V();

  // ---------- layout ----------
  function resize(keepCamera = false) {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h || disposed) return;
    tall = w < 700;
    const two = mode === 'split', bw = two && !tall ? Math.floor(w / 2) : w, bh = two && tall ? Math.floor(h / 2) : h;
    boxes = [{ x: 0, y: 0, w: bw, h: bh }, { x: two && !tall ? w - bw : 0, y: two && tall ? bh : 0, w: bw, h: bh }];
    const ratio = Math.min(devicePixelRatio || 1, quality < 1 ? 1 : quality < 2 ? 1.5 : 2, Math.sqrt(MAX_PIXELS / (w * h)));
    R.setPixelRatio(ratio); R.setSize(w, h, false);
    composer.setPixelRatio(ratio); composer.setSize(bw, bh);
    cam.aspect = bw / bh;
    shift = inset; centre();
    if (current && !fly && !task && !keepCamera) aim(true);
    wake();
  }
  /** Centre the scene in the part of the stage that the controls leave free. */
  function centre() {
    const { w, h } = boxes[0];
    if (shift && !(mode === 'split' && tall)) cam.setViewOffset(w, h, 0, shift / 2, w, h); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(() => resize());
  observer.observe(host);

  // ---------- scenes ----------
  function make(id, day) {
    reseed();
    const scene = new THREE.Scene(), r = BUILD[id](scene, day);
    light(scene, r, id, !day, reflections);
    r.scene = scene; r.time = 0;
    const run = r.jobs.map((job) => new Job(job));
    r.step = (dt) => { r.time += dt; run.forEach((job) => job.tick(dt)); r.tick(dt, r.time); followLamps(r, dt); };
    for (let i = 0; i < 200; i++) r.step(0.04); // start mid-work, not from a standstill
    return r;
  }
  /** Frees GPU memory. Shared geometry and materials upload again if another scene needs them. */
  function discard(pair) {
    for (const r of pair) r.scene.traverse((o) => {
      o.geometry?.dispose(); o.shadow?.map?.dispose();
      if (o.isInstancedMesh) o.dispose();
      if (o.material) [o.material].flat().forEach((m) => { m.map?.dispose(); m.dispose(); });
    });
  }
  async function show(id, taskKeys, firstTask = null) {
    wanted = id;
    const stale = () => disposed || wanted !== id;
    if (!cache.has(id)) {
      models ??= loadModels((p) => onProgress(p * 0.7)).catch((error) => { models = null; throw error; });
      await models;
      if (stale()) return false;
      onProgress(0.75);
      await loadPeople([...BUILD[id].cast(true), ...BUILD[id].cast(false)]);
      if (stale()) return false;
      onProgress(0.88); await breathe();
      const day = make(id, true); await breathe();
      if (stale()) return false;
      const next = make(id, false); await breathe();
      if (disposed) return false;
      for (const r of [day, next]) await R.compileAsync(r.scene, cam);
      if (disposed) return false;
      cache.set(id, [day, next]);
      if (stale()) return false;
    }
    current = cache.get(id); cache.delete(id); cache.set(id, current); // most recent last
    for (const key of [...cache.keys()].slice(0, -(host.clientWidth < 900 ? 2 : 4))) { discard(cache.get(key)); cache.delete(key); }
    tasks = taskKeys; task = firstTask; tourTime = 0; fly = null;
    resize(); aim(true); fresh = true; settle = 60; onProgress(1); wake();
    return true;
  }

  // ---------- camera ----------
  function focus(r) {
    const spot = task ? r.spots[task] : null, [p, t] = (spot || r.cam).slice(0, 2).map((a) => V(...a));
    if (spot?.[2].isObject3D) {
      const away = p.clone().sub(t), y = t.y, high = spot[2].getWorldPosition(world).y > 1.5;
      t.copy(world); if (!high) t.y = y;
      p.copy(t).add(away);
    }
    return [p, t];
  }
  /** The day camera is the main one, shifted so each shift's own worker stands in the same place. */
  function matchDay(k) { offset.lerp(focus(current[0])[1].sub(focus(current[1])[1]), k); }
  function aim(snap) {
    if (!current) return;
    const spot = task ? current[1].spots[task] : null, [p, t] = focus(current[1]);
    lastFollow = spot?.[2].isObject3D ? spot[2].getWorldPosition(V()) : null;
    matchDay(1);
    const free = 1 - inset / Math.max(1, host.clientHeight), out = current[1].out;
    // The whole workplace needs its width in view, so the camera never comes closer than the floor given here.
    const need = spot ? 1.15 : 1.7, room = spot ? free ** -0.55 : Math.max(out ? 1.42 : 1.3, free ** (out ? -1.25 : -0.85));
    const away = p.clone().sub(t).multiplyScalar(room);
    if (cam.aspect < need) away.multiplyScalar(Math.min(spot ? 1.5 : 1.9, (need / cam.aspect) ** (spot ? 0.75 : 0.98)));
    p.copy(t).add(away);
    if (snap || reduced) { cam.position.copy(p); ctl.target.copy(t); fly = null; ctl.update(); }
    else fly = { p0: cam.position.clone(), t0: ctl.target.clone(), p, t, u: 0 };
  }

  // ---------- drawing ----------
  function drawSide(i) {
    const b = boxes[i], cut = Math.round(split * b.w), slide = mode === 'slide';
    const x0 = slide && i ? cut : 0, x1 = slide && !i ? cut : b.w;
    if (x1 - x0 < 1) return;
    const r = current[i], camera = i ? cam : dayCam, y = host.clientHeight - b.y - b.h;
    R.toneMappingExposure = r.out ? (i ? 1.02 : 0.98) : i ? 1.12 : 0.96;
    R.setViewport(b.x, y, b.w, b.h); R.setScissor(b.x + x0, y, x1 - x0, b.h);
    // Shade only this side of the divider, so the wipe costs one full frame and not two.
    const ratio = R.getPixelRatio();
    for (const t of [composer.renderTarget1, composer.renderTarget2, ao.normalRenderTarget, ao.gtaoRenderTarget, ao.pdRenderTarget]) {
      t.scissorTest = true; t.scissor.set(Math.floor(x0 * ratio), 0, Math.ceil((x1 - x0) * ratio) + 1, t.height);
    }
    renderPass.scene = ao.scene = r.scene; renderPass.camera = ao.camera = camera;
    bloom.strength = i ? 0.34 : 0.05;
    composer.render();
  }
  function draw() {
    R.setScissorTest(true);
    dayCam.copy(cam); dayCam.position.add(offset); dayCam.updateMatrixWorld();
    drawSide(0); drawSide(1); placeLabels();
  }
  function locate(i, key) {
    const s = current[i].spots[key], v = s[2].isObject3D ? s[2].getWorldPosition(V()) : V(...s[2]);
    if (s[2].isObject3D) v.y += s[3] ?? 1.35;
    v.project(i ? cam : dayCam);
    return { z: v.z, fx: (v.x + 1) / 2, fy: (1 - v.y) / 2 };
  }
  function placeLabels() {
    const used = [];
    for (const el of labels.children) {
      const key = el.dataset.task;
      // While an industry is changing, the labels can be a render ahead of the scene.
      let show = !!current[1].spots[key] && !task && boxes[1].w >= 600;
      if (show) {
        let i = 1, at = locate(1, key);
        if (mode === 'slide' && at.fx < split) { const day = locate(0, key); if (day.fx < split) { i = 0; at = day; } }
        const b = boxes[i], half = el.offsetWidth / 2 + 8;
        let y = b.y + at.fy * b.h;
        show = at.z < 1 && at.fx > 0 && at.fx < 1 && at.fy > 0 && y < b.y + b.h - inset;
        if (show) {
          // Keep each label whole on its own side of the divider when that side has room.
          const cut = mode === 'slide' ? split * b.w : i ? 0 : b.w;
          let from = i && mode === 'slide' ? cut : 0, to = i ? b.w : cut;
          if (to - from < half * 2) { from = 0; to = b.w; }
          const x = clamp(b.x + at.fx * b.w, b.x + from + half, b.x + to - half);
          y = Math.max(b.y + 190, y);
          for (let n = 0; n < 4; n++) for (const u of used) if (Math.abs(u.x - x) < u.half + half && Math.abs(u.y - y) < 40) y = u.y + 42;
          used.push({ x, y, half });
          el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
        }
      }
      el.style.visibility = show ? 'visible' : 'hidden';
    }
  }

  // ---------- loop ----------
  /** 2: everything. 1: no ambient occlusion. 0: no glow either. Edges stay smooth at every level. */
  function grade(level) { quality = level; steady = 0; settle = 20; ao.enabled = level > 1; bloom.enabled = level > 0; resize(true); }
  function wake() { idle = 0; if (!raf && !disposed && visible) raf = requestAnimationFrame(loop); }
  function frame(dt) {
    if (playing) {
      if (mode === 'split' || split > 0) current[0].step(dt);
      if (mode === 'split' || split < 1) current[1].step(dt);
    }
    if (drift !== null) {
      split = Math.abs(drift - split) < 0.002 ? drift : split + (drift - split) * (1 - Math.exp(-dt * 2.6));
      onSplit(split);
      if (split === drift) drift = null;
    }
    if (sweep) {
      sweep.u = Math.min(1, sweep.u + dt / 3.4);
      split = 0.5 + 0.38 * Math.sin(Math.PI * sweep.u) ** 2; onSplit(split);
      if (sweep.u >= 1) sweep = null;
    }
    if (fly) {
      fly.u = Math.min(1, fly.u + dt / 1.5);
      const e = ease(fly.u);
      cam.position.lerpVectors(fly.p0, fly.p, e); ctl.target.lerpVectors(fly.t0, fly.t, e);
      if (fly.u >= 1) fly = null;
    }
    if (shift !== inset) {
      shift = reduced || Math.abs(inset - shift) < 0.5 ? inset : shift + (inset - shift) * (1 - Math.exp(-dt * 6));
      centre();
    }
    if (task && lastFollow) {
      const now = current[1].spots[task][2].getWorldPosition(V()), d = now.clone().sub(lastFollow);
      if (d.length() < 2) { cam.position.add(d); ctl.target.add(d); if (fly) for (const k of ['p0', 'p', 't0', 't']) fly[k].add(d); }
      lastFollow = now;
    }
    matchDay(1 - Math.exp(-dt * 3));
    ctl.update(); draw();
  }
  function loop(now) {
    raf = 0;
    if (!current || document.hidden || disposed || !visible) return;
    const raw = (now - last) / 1000, dt = fresh ? 0.016 : Math.min(0.05, raw);
    last = now;
    if (!fresh && settle > 0) settle--; // shader and texture uploads make the first frames slow
    else if (!fresh) {
      frames++; slow += raw;
      if (frames === 40) {
        const mean = slow / 40;
        if (mean > 0.034 && quality > 0) { if (steady < 0) best = quality - 1; grade(quality - 1); }
        // A busy moment elsewhere on the computer should not leave the scene rough for good.
        else if (mean < 0.02 && quality < best && ++steady >= 6) { grade(quality + 1); steady = -6; }
        else if (steady < 0) steady++;
        frames = slow = 0;
      }
    }
    fresh = false;
    frame(dt);
    if (touring && !fly && !held) {
      tourTime += dt;
      if (tourTime > (task ? 10 : 5)) { tourTime = 0; onTourStep(tasks[tasks.indexOf(task) + 1] ?? null); }
    }
    idle = playing || fly || sweep || drift !== null || touring ? 0 : idle + 1;
    if (idle < 90 && !raf) raf = requestAnimationFrame(loop);
  }
  ctl.addEventListener('change', wake);
  ctl.addEventListener('start', () => { fly = null; onInteract(); });
  canvas.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault(); fly = null;
    const away = cam.position.clone().sub(ctl.target);
    away.setLength(clamp(away.length() * Math.exp(e.deltaY * 0.004), 1.6, 26));
    cam.position.copy(ctl.target).add(away); wake();
  }, { passive: false });
  const onVisibility = () => { if (!document.hidden) { fresh = true; wake(); } };
  document.addEventListener('visibilitychange', onVisibility);
  const inView = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) { fresh = true; wake(); } });
  inView.observe(host);

  return {
    show,
    select(key) { task = key; tourTime = 0; aim(); wake(); },
    setSplit(value) { sweep = drift = null; split = clamp(value, 0, 1); wake(); },
    /** The one unprompted move: the divider swings out and back once, to show that it moves. */
    hint() { if (!reduced) sweep = { u: 0 }; wake(); },
    /** Moves the divider there gently; the visitor's own drag ends it. */
    glide(value) { sweep = null; if (reduced) { split = value; onSplit(split); } else drift = value; wake(); },
    /** Keeps a tour at its current stop; when released `soon`, it moves on after about a second. */
    setHeld(value, soon) { held = value; if (soon) tourTime = Math.max(tourTime, (task ? 10 : 5) - 1.2); wake(); },
    setMode(value) { if (value !== mode) { mode = value; resize(); aim(false); } },
    setInset(value) { if (value === inset) return; inset = value; if (current) { aim(false); wake(); } },
    setPlaying(value) { playing = value; fresh = true; wake(); },
    setTouring(value) { touring = value; tourTime = 0; wake(); },
    stats: () => ({ quality, scenes: cache.size, ratio: R.getPixelRatio() }),
    dispose() {
      disposed = true; cancelAnimationFrame(raf);
      observer.disconnect(); inView.disconnect(); document.removeEventListener('visibilitychange', onVisibility);
      cache.forEach(discard); cache.clear();
      ctl.dispose(); composer.dispose(); ao.dispose(); bloom.dispose(); pmrem.dispose(); R.dispose(); R.forceContextLoss();
      canvas.remove();
    },
  };
}
