// 3D gold shopping cart full of produce — echoes the cart in Almadina's logo
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const host = document.getElementById('cart3d');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
camera.position.set(0, 2.1, 7.0);
camera.lookAt(0, 1.05, 0);

scene.add(new THREE.HemisphereLight(0xfff4dc, 0x0e3b24, 0.6));
const key = new THREE.DirectionalLight(0xfff1d0, 2.4); key.position.set(4, 7, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0xe9cf86, 2.2); rim.position.set(-5, 3, -4); scene.add(rim);

// ---------- materials
const gold = new THREE.MeshPhysicalMaterial({ color: 0xd9b45a, metalness: 1, roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.15 });
const goldDark = new THREE.MeshPhysicalMaterial({ color: 0xa8832f, metalness: 1, roughness: 0.3 });
const rubber = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.75 });
const grip = new THREE.MeshPhysicalMaterial({ color: 0x0f4a2b, roughness: 0.45, clearcoat: 0.5 });

// ---------- helpers
const up = new THREE.Vector3(0, 1, 0);
function rod(a, b, r = 0.022, mat = gold) {
  const dir = new THREE.Vector3().subVectors(b, a); const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(up, dir.normalize());
  return m;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a.clone().lerp(b, t);

const cart = new THREE.Group(); scene.add(cart);
const body = new THREE.Group(); cart.add(body);

// ---------- basket (trapezoid wire basket)
const T = { y: 1.72, x0: -1.25, x1: 1.15, z: 0.78 };  // top rim
const B = { y: 0.82, x0: -0.95, x1: 0.95, z: 0.58 };  // bottom
const tc = [V(T.x0, T.y, -T.z), V(T.x1, T.y, -T.z), V(T.x1, T.y, T.z), V(T.x0, T.y, T.z)];
const bc = [V(B.x0, B.y, -B.z), V(B.x1, B.y, -B.z), V(B.x1, B.y, B.z), V(B.x0, B.y, B.z)];
for (let i = 0; i < 4; i++) {
  body.add(rod(tc[i], tc[(i + 1) % 4], 0.045));
  body.add(rod(bc[i], bc[(i + 1) % 4], 0.03));
  body.add(rod(tc[i], bc[i], 0.035));
}
// side wires: verticals + horizontals on each face
function face(a0, a1, b0, b1, nv, nh) {
  for (let i = 1; i < nv; i++) { const t = i / nv; body.add(rod(lerp(a0, a1, t), lerp(b0, b1, t), 0.014)); }
  for (let j = 1; j < nh; j++) { const t = j / nh; body.add(rod(lerp(a0, b0, t), lerp(a1, b1, t), 0.014)); }
}
face(tc[0], tc[1], bc[0], bc[1], 16, 6); // back
face(tc[3], tc[2], bc[3], bc[2], 16, 6); // front
face(tc[0], tc[3], bc[0], bc[3], 9, 6);  // left (handle side)
face(tc[1], tc[2], bc[1], bc[2], 9, 6);  // right
// floor grid
for (let i = 1; i < 12; i++) { const t = i / 12; body.add(rod(lerp(bc[0], bc[1], t), lerp(bc[3], bc[2], t), 0.012)); }
for (let j = 1; j < 6; j++) { const t = j / 6; body.add(rod(lerp(bc[0], bc[3], t), lerp(bc[1], bc[2], t), 0.012)); }

// handle
const hb = V(T.x0 - 0.38, T.y + 0.32, 0);
body.add(rod(tc[0], V(hb.x, hb.y, -T.z), 0.04));
body.add(rod(tc[3], V(hb.x, hb.y, T.z), 0.04));
body.add(rod(V(hb.x, hb.y, -T.z - 0.04), V(hb.x, hb.y, T.z + 0.04), 0.045));
const g = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.2, 24), grip);
g.rotation.x = Math.PI / 2; g.position.copy(hb); body.add(g);

// chassis + wheels
const ch = [V(-1.05, 0.26, -0.55), V(1.0, 0.26, -0.55), V(1.0, 0.26, 0.55), V(-1.05, 0.26, 0.55)];
for (let i = 0; i < 4; i++) body.add(rod(ch[i], ch[(i + 1) % 4], 0.035, goldDark));
body.add(rod(bc[0], ch[0], 0.035)); body.add(rod(bc[3], ch[3], 0.035));
body.add(rod(V(B.x0 + 0.3, B.y, -B.z), V(-0.5, 0.26, -0.55), 0.03));
body.add(rod(V(B.x0 + 0.3, B.y, B.z), V(-0.5, 0.26, 0.55), 0.03));
body.add(rod(bc[1], ch[1], 0.03)); body.add(rod(bc[2], ch[2], 0.03));
// lower tray rails
body.add(rod(V(-0.9, 0.34, -0.45), V(0.9, 0.34, -0.45), 0.02)); body.add(rod(V(-0.9, 0.34, 0.45), V(0.9, 0.34, 0.45), 0.02));
const wheels = [];
for (const c of ch) {
  const fork = new THREE.Group(); fork.position.copy(c); body.add(fork);
  fork.add(rod(V(0, 0, -0.06), V(0, -0.12, -0.06), 0.018, goldDark));
  fork.add(rod(V(0, 0, 0.06), V(0, -0.12, 0.06), 0.018, goldDark));
  const w = new THREE.Group(); w.position.y = -0.13;
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 14, 28), rubber);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 20), goldDark); hub.rotation.x = Math.PI / 2;
  w.add(tyre, hub); fork.add(w); wheels.push(w);
}

// ---------- produce: real photo-scanned fruit (Poly Haven, CC0) piled into the basket
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const produce = new THREE.Group(); body.add(produce);
const FRUIT = [ // file, target size (longest side), how many
  ['food_pomegranate_01', 0.40, 7], ['food_apple_01', 0.33, 6], ['lemon', 0.30, 6], ['food_lime_01', 0.25, 5],
  ['food_avocado_01', 0.33, 4], ['food_pears_asian_01', 0.34, 4], ['yellow_onion', 0.32, 4], ['bananas', 0.75, 1]];
const loader = new GLTFLoader();
const load = id => new Promise(res => loader.load(`media/fruit/${id}/${id}_1k.gltf`, g => res(g.scene), undefined, () => res(null)));
// seeded random so the pile looks the same on every visit
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
Promise.all(FRUIT.map(f => load(f[0]))).then(models => {
  const items = [];
  models.forEach((m, i) => { if (!m) return;
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const s = FRUIT[i][1] / Math.max(size.x, size.y, size.z);
    m.traverse(o => { if (o.isMesh) { o.material.envMapIntensity = 1.1; } });
    for (let k = 0; k < FRUIT[i][2]; k++) items.push({ m, s, c, r: FRUIT[i][1] * 0.47, big: i === 7 });
  });
  // bananas last so they lie on top; everything else shuffled
  const small = items.filter(o => !o.big).sort(() => rnd() - .5), bigs = items.filter(o => o.big);
  const placed = [];
  const inside = (x, y, z, r) => { // basket narrows towards the floor
    const t = (y - B.y) / (T.y - B.y), x0 = B.x0 + (T.x0 - B.x0) * t + r, x1 = B.x1 + (T.x1 - B.x1) * t - r, zz = B.z + (T.z - B.z) * t - r;
    return x > x0 && x < x1 && Math.abs(z) < zz; };
  function drop(it) {
    for (let tries = 0; tries < 60; tries++) {
      const x = -1.0 + rnd() * 2.0, z = (rnd() - .5) * 1.3;
      for (let y = B.y + it.r + 0.03; y < T.y + 0.2; y += 0.02) {
        const ok = (y > T.y - 0.05 || inside(x, y, z, it.r)) && placed.every(p => (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2 > (p.r + it.r) ** 2 * 0.86);
        if (ok && (y <= T.y - 0.05 ? true : (x / 1.0) ** 2 + (z / 0.62) ** 2 < 1 - (y - T.y) / 0.2)) { return { x, y, z }; }
      }
    }
    return null;
  }
  for (const it of [...small, ...bigs]) {
    const pos = it.big ? (() => { const x = (rnd() - .5) * .7, z = (rnd() - .5) * .3; const top = placed.filter(p => Math.abs(p.x - x) < .4 && Math.abs(p.z - z) < .3).reduce((a, p) => Math.max(a, p.y + p.r * 0.6), B.y + 0.25); return { x, y: Math.min(top, T.y - 0.02), z }; })() : drop(it);
    if (!pos) continue;
    const o = it.m.clone(); o.scale.setScalar(it.s); o.position.copy(it.c).multiplyScalar(-it.s);
    const holder = new THREE.Group(); holder.add(o); holder.position.set(pos.x, pos.y, pos.z);
    holder.rotation.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28);
    if (it.big) holder.rotation.set(0, rnd() * 3, rnd() * .3);
    produce.add(holder); placed.push({ ...pos, r: it.r });
  }
});


body.position.set(0.24, 0.13, 0); // centre the trolley (handle included) on the spin axis

// soft contact shadow
const shTex = canvasTex(256, 256, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.2), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.005; scene.add(shadow);

// ---------- sizing
function resize() { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.position.z = w / h < 0.9 ? 9.2 : 7.6; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(host); resize();

// ---------- motion: roll in, then slow turntable + float + mouse tilt
let mx = 0, my = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
const clock = new THREE.Clock(); let visible = false, started = false;
// start the roll-in only once the trolley is actually on screen (matters on phones, where it sits below the fold)
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !started) { started = true; clock.start(); } }, { threshold: 0.35 }).observe(host);
const ease = t => 1 - Math.pow(1 - t, 3);
let prevX = 0;
function frame() {
  requestAnimationFrame(frame);
  if (!visible) return;
  const t = clock.getElapsedTime();
  const intro = Math.min(1, t / 2.2), e = ease(intro);
  const x = (1 - e) * 6;                    // rolls in from the right
  cart.position.x = x;
  const baseYaw = -0.5 + Math.sin(t * 0.35) * 0.32 * e; // gentle turntable sway
  cart.rotation.y += ((baseYaw + mx * 0.35) - cart.rotation.y) * 0.06;
  cart.rotation.x += ((my * 0.15) - cart.rotation.x) * 0.06;
  body.position.y = 0.13 + Math.sin(t * 1.4) * 0.025 * e;
  wheels.forEach(w => w.rotation.z += (prevX - x) / 0.13 + 0.004);
  prevX = x;
  shadow.position.x = cart.position.x;
  renderer.render(scene, camera);
}

frame();
host.classList.add('ready');
