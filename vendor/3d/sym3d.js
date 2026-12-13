/* Símbolos 3D vivos en la espiral de cada carrera.
   Un solo renderizador WebGL fuera de pantalla dibuja cada símbolo y lo copia a su <canvas>.
   Estilo de la app: tres tonos planos (luz arriba a la izquierda) y contorno de tinta del mismo color oscurecido.
   Giran despacio y además siguen el giro de la espiral; con «reducir movimiento» solo siguen la espiral.
   Mientras carga, se ve la imagen fija del símbolo (media/sym/*.webp). */
import * as THREE from './three.module.min.js';
import {MODELS,kit} from './models.js';

const PX = 300;
let R = null, scene, cam;
/* v131: cuatro tonos en vez de tres (la sombra ya no se ve tan dura) */
const grad = new THREE.DataTexture(new Uint8Array([105,105,105,255, 160,160,160,255, 212,212,212,255, 255,255,255,255]), 4, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;

let NOGL = false;
function setup() {
  if (R) return true;
  if (NOGL) return false;
  /* sin WebGL (apagado o sin tarjeta gráfica) no se insiste: los símbolos se quedan como imagen fija */
  try { const t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) { NOGL = true; return false } } catch (e) { NOGL = true; return false }
  try {
    R = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  } catch (e) { NOGL = true; return false }
  R.setPixelRatio(1); R.setSize(PX, PX); R.setClearColor(0x000000, 0);
  R.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(-60, 90, 120); scene.add(key);
  /* v131: luz de cielo y de suelo: las sombras salen tantito cálidas/azules en vez de grises */
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  scene.add(new THREE.HemisphereLight(0xEAF4FF, 0xF2D9B8, 0.5));
  cam = new THREE.PerspectiveCamera(26, 1, 1, 2000);
  return true;
}

function material(col, m) {
  let c = new THREE.Color(col);
  if (m === 'gold') c = new THREE.Color('#E8B53C');
  const o = {color: c, gradientMap: grad};
  if (m === 'glass') Object.assign(o, {transparent: true, opacity: 0.5, depthWrite: false});
  if (m === 'membrane') Object.assign(o, {transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide});
  const mt = new THREE.MeshToonMaterial(o);
  /* v131: un filo de luz en la orilla (en escalón, como el resto del sombreado) para que el volumen se lea mejor */
  if (m !== 'glass' && m !== 'membrane') mt.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>',
    'float rimK = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);\n gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), step(0.78, rimK) * 0.16);\n#include <dithering_fragment>') };
  mt.userData.ink = c.clone().multiplyScalar(0.38); mt.userData.glass = m === 'glass' || m === 'membrane';
  return mt;
}

function addInk(g) {
  const list = []; g.traverse(o => { if (o.isMesh && !o.userData.ink) list.push(o) });
  list.forEach(o => {
    if (o.material.userData.glass) return;
    const im = new THREE.MeshBasicMaterial({color: o.material.userData.ink || new THREE.Color(0x222222), side: THREE.BackSide});
    im.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3( position ) + normalize(normal) * 1.5;') };
    const m = new THREE.Mesh(o.geometry, im); m.userData.ink = 1; o.add(m);
  });
}

const CACHE = {};
function model(k) {
  if (CACHE[k]) return CACHE[k];
  const f = MODELS[k]; if (!f) return null;
  const g = new THREE.Group(); f(kit(material, g)); addInk(g);
  const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
  g.position.sub(c);
  const pivot = new THREE.Group(); pivot.add(g);
  /* encuadre fijo: lo que mide al girar sobre su eje vertical, para que no cambie de tamaño */
  const r = s.length() * 0.5 + 2;
  return CACHE[k] = {pivot, r};
}

function draw(k, yaw, ctx) {
  const m = model(k); if (!m) return false;
  scene.add(m.pivot); m.pivot.rotation.set(0.2, yaw, 0);
  const dist = m.r / Math.tan(THREE.MathUtils.degToRad(13));
  cam.position.set(0, 0, dist); cam.lookAt(0, 0, 0); cam.near = dist / 10; cam.far = dist * 4; cam.updateProjectionMatrix();
  R.render(scene, cam); scene.remove(m.pivot);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.drawImage(R.domElement, 0, 0, ctx.canvas.width, ctx.canvas.height);
  return true;
}

let RAF = 0, T0 = 0;
const live = new Set();
const RM = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function loop(ts) {
  RAF = 0; if (!T0) T0 = ts;
  const t = (ts - T0) / 1000, still = RM();
  live.forEach(it => {
    if (!it.cv.isConnected) { live.delete(it); return }
    if (!it.vis || document.hidden || (window.__shown && !window.__shown(it.cv))) return;
    const S = it.host.__S, rot = S ? S.rot * Math.PI / 180 : 0;
    const yaw = -0.48 + it.ph + rot + (still ? 0 : t * 0.25);
    if (it.t && ts - it.t < (S && S.raf ? 32 : 66)) return;
    if (it.last !== undefined && Math.abs(yaw - it.last) < 0.004) return;
    if (it.t && ts - it.t < 32) return; it.t = ts;
    it.last = yaw;
    if (draw(it.k, yaw, it.ctx) && !it.on) { it.on = true; it.el.classList.add('is-3d') }
  });
  if (live.size) RAF = requestAnimationFrame(loop);
}

const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { const it = e.target.__sym; if (it) it.vis = e.isIntersecting }), {rootMargin: '200px'}) : null;

export function mount(host) {
  if (!setup()) return false;
  host.querySelectorAll('.tw-3d[data-k]').forEach((el, i) => {
    if (el.__sym) return;
    const k = el.getAttribute('data-k'); if (!MODELS[k]) return;
    const cv = document.createElement('canvas'); cv.className = 'tw-c3'; cv.width = cv.height = PX; cv.setAttribute('aria-hidden', 'true');
    el.appendChild(cv);
    const it = {k, el, cv, ctx: cv.getContext('2d'), host, ph: i * 0.9, vis: !io};
    el.__sym = it; live.add(it); if (io) io.observe(el);
  });
  if (!RAF && live.size) RAF = requestAnimationFrame(loop);
  return true;
}

/* ---------- giro horneado (celular y el resto de la app) ----------
   Dibujar en WebGL a cada cuadro trababa el teléfono. Aquí cada símbolo se dibuja UNA vez en 24 ángulos,
   en una tira de imagen; después el giro lo hace el CSS saltando de cuadro en cuadro (sin JavaScript ni WebGL por cuadro).
   Las tiras se guardan por símbolo y se hornean de a pocas para no trabar la página. */
const SPR = {}, NF = 60, NC = 10, Q = [];
let busy = false;
/* v133: hornear compite con lo que el usuario está haciendo (en el iPhone cada cuadro leído de WebGL detiene la página).
   Se espera mientras hay dedo encima, la cámara del mapa se mueve (también cuando sigue a Rumbo) o las nubes están tapando/abriendo */
let lastIn = 0;
if (typeof addEventListener === 'function') ['pointerdown', 'pointerup', 'wheel', 'keydown'].forEach(ev => addEventListener(ev, () => { lastIn = performance.now() }, {capture: true, passive: true}));
function quiet() { return !(window.__mapMv || window.__cgTapa || performance.now() - lastIn < 650) }
/* 60 ángulos en una rejilla de 10 × 6 (una tira de 60 sería demasiado ancha para el celular) */
function bake(k, P, cb) {
  const m = model(k); if (!m) { cb(null); return }
  const sp = document.createElement('canvas'); sp.width = NC * P; sp.height = Math.ceil(NF / NC) * P;
  const sc = sp.getContext('2d'); let i = 0;
  (function step() {
    const t = performance.now();
    while (i < NF && performance.now() - t < 7 && (i === 0 || quiet())) {
      const yaw = -0.48 + i / NF * Math.PI * 2;
      scene.add(m.pivot); m.pivot.rotation.set(0.2, yaw, 0);
      const dist = m.r / Math.tan(THREE.MathUtils.degToRad(13));
      cam.position.set(0, 0, dist); cam.lookAt(0, 0, 0); cam.near = dist / 10; cam.far = dist * 4; cam.updateProjectionMatrix();
      R.render(scene, cam); scene.remove(m.pivot);
      sc.drawImage(R.domElement, (i % NC) * P, Math.floor(i / NC) * P, P, P); i++;
    }
    if (i < NF) { setTimeout(step, quiet() ? 16 : 220); return }
    sp.toBlob(b => cb(b ? URL.createObjectURL(b) : null), 'image/webp', 0.88);
  })();
}
function pump() {
  if (busy || !Q.length) return;
  if (!quiet()) { busy = true; setTimeout(() => { busy = false; pump() }, 250); return }
  busy = true;
  const id = Q.shift(), e = SPR[id];
  bake(e.k, e.P, url => { e.url = url; e.wait.forEach(f => f(url)); e.wait = []; busy = false; setTimeout(pump, 30) });
}
/* P: lado de cada cuadro en pixeles reales (112, 160 o 208 según el tamaño en pantalla) */
export function sprite(k, P, cb) {
  if (typeof P === 'function') { cb = P; P = 160 }
  if (!MODELS[k] || !setup()) { cb(null); return }
  const id = k + '@' + P; let e = SPR[id];
  if (!e) { e = SPR[id] = {k, P, url: null, wait: []}; Q.push(id) }
  if (e.url) cb(e.url); else { e.wait.push(cb); pump() }
}
export function has(k) { return !!MODELS[k] }
export function ok() { return setup() }

/* foto fija de un símbolo (la usa tools/hornear-simbolos.html para media/sym/*.webp) */
export function still(k, size, yaw) {
  if (!setup() || !MODELS[k]) return null;
  const m = model(k); scene.add(m.pivot); m.pivot.rotation.set(0.2, yaw == null ? -0.48 : yaw, 0);
  const dist = m.r / Math.tan(THREE.MathUtils.degToRad(13));
  cam.position.set(0, 0, dist); cam.lookAt(0, 0, 0); cam.near = dist / 10; cam.far = dist * 4; cam.updateProjectionMatrix();
  R.render(scene, cam); scene.remove(m.pivot);
  const o = document.createElement('canvas'); o.width = o.height = size || 192;
  const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(R.domElement, 0, 0, o.width, o.height); return o;
}
