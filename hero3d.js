// Hero 3D: CSWA "Tool Block" built like in CAD — sketch → extrude → orbit.
// Geometry is a visual approximation of the practice part (A=81, B=57, C=43 mm).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const box = document.querySelector(".blueprint");
if (box) init(box);

function init(box) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Renderer / scene ----------
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { return; } // keep SVG fallback
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = "hero-canvas";
  box.appendChild(renderer.domElement);
  box.classList.add("is-3d");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 2000);
  camera.position.set(115, 85, 150);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enableZoom = false;   // don't hijack page scroll
  controls.enablePan = false;
  controls.rotateSpeed = 0.7;
  controls.autoRotateSpeed = 1.1;

  scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x1a1f28, 1.3));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(80, 120, 100); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa78bfa, 1.4);
  rim.position.set(-120, 40, -80); scene.add(rim);
  const under = new THREE.DirectionalLight(0x5ccfff, 0.7);
  under.position.set(20, -120, 60); scene.add(under);

  // ---------- Profile (mm, Y up) ----------
  const s = new THREE.Shape();
  s.moveTo(0, 26);
  s.lineTo(0, 44);
  s.lineTo(7, 51);              // 7 x 45° chamfer
  s.lineTo(14, 51);
  s.lineTo(34, 47.4);           // 10° line
  s.quadraticCurveTo(48, 44, 52, 57); // R19 (approx.)
  s.lineTo(76, 57);
  s.lineTo(81, 52);             // 5 x 45° chamfer
  s.lineTo(81, 33);
  s.lineTo(52, 0);
  s.lineTo(46, 0);
  s.absarc(70, 19, 29, Math.atan2(-19, -24), Math.PI, true); // R29
  s.lineTo(7, 19);
  s.lineTo(0, 26);              // 7 x 45° chamfer
  const hole = new THREE.Path();
  hole.absarc(14, 33, 7, 0, Math.PI * 2, true); // Ø14
  s.holes.push(hole);

  const DEPTH = 43;
  const geo = new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: false, curveSegments: 40 });
  geo.translate(-40.5, -28.5, -DEPTH / 2);

  const part = new THREE.Group();
  scene.add(part);

  const solidMat = new THREE.MeshStandardMaterial({
    color: 0x4a5a6e, metalness: 0.45, roughness: 0.42,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
  });
  const solid = new THREE.Mesh(geo, solidMat);
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo, 25),
    new THREE.LineBasicMaterial({ color: 0x5ccfff, transparent: true, opacity: 0 })
  );
  const body = new THREE.Group();
  body.add(solid, edges);
  part.add(body);

  // Sketch outline on the front face (drawn first, like a CAD sketch)
  const pts = s.getPoints(60).map(p => new THREE.Vector3(p.x - 40.5, p.y - 28.5, -DEPTH / 2));
  const hpts = hole.getPoints(48).map(p => new THREE.Vector3(p.x - 40.5, p.y - 28.5, -DEPTH / 2));
  const sketchGeo = new THREE.BufferGeometry().setFromPoints(pts.concat([pts[0]]));
  const holeGeo = new THREE.BufferGeometry().setFromPoints(hpts);
  const sketchMat = new THREE.LineBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 1 });
  const sketch = new THREE.Line(sketchGeo, sketchMat);
  const sketchHole = new THREE.Line(holeGeo, sketchMat);
  const fillMat = new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const fill = new THREE.Mesh(new THREE.ShapeGeometry(s, 40), fillMat);
  fill.position.set(-40.5, -28.5, -DEPTH / 2);
  part.add(sketch, sketchHole, fill);

  // Accent colour follows the page's CSS --accent
  const applyAccent = () => {
    const c = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#a78bfa';
    sketchMat.color.set(c); fillMat.color.set(c); rim.color.set(c);
  };
  applyAccent();
  document.addEventListener('accentchange', applyAccent);
  const nSketch = pts.length + 1, nHole = hpts.length;

  part.rotation.x = -0.15;

  // ---------- Build animation ----------
  const T_SKETCH = 1.6, T_EXTRUDE = 1.3, T_SETTLE = 0.6;
  let t0 = performance.now();
  const ease = x => 1 - Math.pow(1 - x, 3);
  const clamp = x => Math.min(Math.max(x, 0), 1);

  function setProgress(t) {
    const a = clamp(t / T_SKETCH);
    sketch.geometry.setDrawRange(0, Math.max(2, Math.floor(ease(a) * nSketch)));
    sketchHole.geometry.setDrawRange(0, Math.floor(clamp((a - 0.6) / 0.4) * nHole));

    fillMat.opacity = 0.22 * clamp((a - 0.75) / 0.25);

    const b = ease(clamp((t - T_SKETCH) / T_EXTRUDE));
    body.visible = b > 0.002;
    body.scale.z = Math.max(0.002, b);
    body.position.z = -DEPTH / 2 * (1 - b);
    edges.material.opacity = Math.min(1, b * 2);

    const c = clamp((t - T_SKETCH - T_EXTRUDE) / T_SETTLE);
    sketchMat.opacity = 1 - c;
    fillMat.opacity *= (1 - clamp((t - T_SKETCH) / 0.5));
    return t >= T_SKETCH + T_EXTRUDE + T_SETTLE;
  }

  let building = !reduce;
  if (reduce) { setProgress(99); }

  // ---------- UI: hint + replay ----------
  const ui = document.createElement("div");
  ui.className = "hero3d-ui";
  const EN = document.documentElement.lang === 'en';
  ui.innerHTML = EN
    ? '<span class="hint">⟲ drag to rotate</span><button type="button" class="replay" aria-label="Replay animation">↻ Replay</button>'
    : '<span class="hint">⟲ przeciągnij, aby obrócić</span><button type="button" class="replay" aria-label="Odtwórz animację">↻ Odtwórz</button>';
  box.appendChild(ui);
  ui.querySelector(".replay").addEventListener("click", () => {
    t0 = performance.now(); building = true; controls.autoRotate = false;
  });
  controls.addEventListener("start", () => box.classList.add("touched"));

  // ---------- Resize / loop ----------
  function resize() {
    const w = box.clientWidth, h = box.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(box);
  resize();

  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(box);

  function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) return;
    if (building) {
      const done = setProgress((now - t0) / 1000);
      if (done) { building = false; controls.autoRotate = !reduce; }
    }
    controls.update();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
}
