// Liquid ink reveal for the hero portrait (desktop, pointer: fine, ≥1024px only — lazy chunk).
// Base: ink-wash duotone with grain. A low-res ping-pong trail follows the cursor; where the
// trail is wet the portrait shows in full colour, with noisy liquid edges and a slight
// refraction from the trail gradient. The ink slowly dries back.
import { Renderer, Program, Mesh, Triangle, Texture, RenderTarget } from 'ogl';
import gsap from 'gsap';

const vert = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
`;

const trailFrag = /* glsl */ `
precision highp float;
uniform sampler2D tPrev;
uniform vec2 uA;
uniform vec2 uB;
uniform float uRadius;
uniform float uStrength;
uniform float uDecay;
uniform float uAspect;
uniform float uMax;
varying vec2 vUv;
float seg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}
void main() {
  float prev = texture2D(tPrev, vUv).r * uDecay;
  vec2 asp = vec2(uAspect, 1.0);
  float d = seg(vUv * asp, uA * asp, uB * asp);
  float s = exp(-(d * d) / (uRadius * uRadius)) * uStrength;
  gl_FragColor = vec4(min(prev + s, uMax), 0.0, 0.0, 1.0);
}
`;

const finalFrag = /* glsl */ `
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tTrail;
uniform vec2 uFrac;
uniform vec2 uPos;
uniform vec2 uTexel;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPaper;
uniform vec3 uInk;
varying vec2 vUv;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}
vec2 imageUv(vec2 uv) {
  // object-fit: cover; object-position: uPos
  float x = (1.0 - uFrac.x) * uPos.x + uv.x * uFrac.x;
  float yTop = (1.0 - uFrac.y) * uPos.y + (1.0 - uv.y) * uFrac.y;
  return vec2(x, 1.0 - yTop);
}
void main() {
  vec2 uv = vUv;
  float tr = texture2D(tTrail, uv).r;
  float gx = texture2D(tTrail, uv + vec2(uTexel.x, 0.0)).r - texture2D(tTrail, uv - vec2(uTexel.x, 0.0)).r;
  float gy = texture2D(tTrail, uv + vec2(0.0, uTexel.y)).r - texture2D(tTrail, uv - vec2(0.0, uTexel.y)).r;
  vec2 duv = uv - vec2(gx, gy) * 0.018;            // wet-ink refraction

  vec3 col = texture2D(tColor, imageUv(duv)).rgb;
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  l = clamp((l - 0.5) * 1.08 + 0.5, 0.0, 1.0) * 1.04; // same curve as the CSS duotone
  vec3 duo = max(uPaper * l, uInk);
  float g = hash(uv * uRes + fract(uTime * 7.0)) - 0.5;
  duo += g * 0.045;

  float n = fbm(uv * 3.0 + uTime * 0.08);
  float mask = smoothstep(0.35, 0.55, tr + n * 0.18);
  float edge = mask * (1.0 - mask) * 4.0;          // darker wet rim
  vec3 outc = mix(duo, col, mask);
  outc *= 1.0 - edge * 0.16;
  gl_FragColor = vec4(outc, 1.0);
}
`;

const hex = (h: string) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

// Fetch + decode the texture up front (loader milestone); create the GL context on the
// first mouse movement — before that the CSS duotone is pixel-identical and costs nothing.
export async function createInk(figure: HTMLElement, src: string) {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  await img.decode();
  let inst: { destroy(): void; feed(e: PointerEvent): void } | null = null;
  let dead = false;
  const start = (e: PointerEvent) => {
    if (dead || inst || e.pointerType !== 'mouse') return;
    window.removeEventListener('pointermove', start);
    try { inst = boot(figure, img); inst.feed(e); } catch { /* no WebGL: CSS ink stays */ }
  };
  window.addEventListener('pointermove', start, { passive: true });
  return {
    destroy() { dead = true; window.removeEventListener('pointermove', start); inst?.destroy(); },
  };
}

function boot(figure: HTMLElement, img: HTMLImageElement) {
  const frame = figure.querySelector<HTMLElement>('.portrait__frame')!;
  const renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, 2), alpha: false, antialias: false, powerPreference: 'high-performance' });
  const gl = renderer.gl;
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.setAttribute('aria-hidden', 'true');
  frame.insertBefore(canvas, frame.querySelector('.portrait__sweep'));

  const isGL2 = renderer.isWebgl2;
  const floatOK = isGL2 && !!gl.getExtension('EXT_color_buffer_float');
  const halfType = floatOK ? (gl as WebGL2RenderingContext).HALF_FLOAT : gl.UNSIGNED_BYTE;
  const internal = floatOK ? (gl as WebGL2RenderingContext).RGBA16F : gl.RGBA;

  const tColor = new Texture(gl, { image: img, generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR });

  const geometry = new Triangle(gl);
  let tw = 256, th = 256;
  const mkRT = () => new RenderTarget(gl, { width: tw, height: th, type: halfType, internalFormat: internal, format: gl.RGBA, minFilter: gl.LINEAR, magFilter: gl.LINEAR, depth: false });
  let read = mkRT(), write = mkRT();

  const trailProg = new Program(gl, {
    vertex: vert, fragment: trailFrag,
    uniforms: {
      tPrev: { value: read.texture }, uA: { value: [-1, -1] }, uB: { value: [-1, -1] },
      uRadius: { value: 0.08 }, uStrength: { value: 0 }, uDecay: { value: 0.965 }, uAspect: { value: 0.75 },
      uMax: { value: floatOK ? 2.4 : 1.0 },
    },
    depthTest: false, depthWrite: false,
  });
  const finalProg = new Program(gl, {
    vertex: vert, fragment: finalFrag,
    uniforms: {
      tColor: { value: tColor }, tTrail: { value: read.texture },
      uFrac: { value: [1, 1] }, uPos: { value: [0.5, 0.3] }, uTexel: { value: [1 / tw, 1 / th] },
      uRes: { value: [1, 1] }, uTime: { value: 0 },
      uPaper: { value: hex('#efe9de') }, uInk: { value: hex('#141210') },
    },
    depthTest: false, depthWrite: false,
  });
  const trailMesh = new Mesh(gl, { geometry, program: trailProg });
  const finalMesh = new Mesh(gl, { geometry, program: finalProg });

  let W = 1, H = 1;
  const resize = () => {
    W = frame.clientWidth || 1;
    H = frame.clientHeight || 1;
    renderer.setSize(W, H);
    const a = W / H, ia = img.naturalWidth / img.naturalHeight;
    finalProg.uniforms.uFrac.value = a > ia ? [1, ia / a] : [a / ia, 1];
    finalProg.uniforms.uRes.value = [W * renderer.dpr, H * renderer.dpr];
    trailProg.uniforms.uAspect.value = a;
    const ntw = a >= 1 ? 256 : Math.round(256 * a), nth = a >= 1 ? Math.round(256 / a) : 256;
    if (ntw !== tw || nth !== th) {
      tw = ntw; th = nth;
      read = mkRT(); write = mkRT();
      finalProg.uniforms.uTexel.value = [1 / tw, 1 / th];
    }
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(frame);

  // pointer → trail
  let px = -10, py = -10, lx = -10, ly = -10, lastT = performance.now(), speed = 0, moved = false;
  let cx = 0, cy = 0;
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = 1 - (e.clientY - r.top) / r.height;
    const now = performance.now();
    const dt = Math.max(8, now - lastT);
    speed = speed * 0.6 + (Math.hypot(e.clientX - cx, e.clientY - cy) / dt) * 1000 * 0.4;
    cx = e.clientX; cy = e.clientY;
    lastT = now;
    px = nx; py = ny;
    moved = true;
    if (nx > -0.25 && nx < 1.25 && ny > -0.25 && ny < 1.25) wet = 4;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(figure);

  let first = true;
  let time = 0;
  let wet = 0; // seconds of rendering left; the loop sleeps once the ink has dried

  const tick = (_t: number, dtMs: number) => {
    if (!first && wet <= 0) return;
    if (!visible || document.hidden) return;
    if (+gsap.getProperty(figure, 'opacity') < 0.01) return;
    const dt = Math.min(dtMs, 50) / 1000;
    time += dt;
    wet -= dt;

    const inside = px > -0.25 && px < 1.25 && py > -0.25 && py < 1.25;
    const v = Math.min(speed / 1800, 1);
    trailProg.uniforms.uA.value = lx < -5 ? [px, py] : [lx, ly];
    trailProg.uniforms.uB.value = [px, py];
    trailProg.uniforms.uRadius.value = 0.05 + v * 0.1;
    trailProg.uniforms.uStrength.value = moved && inside ? 0.35 + v * 0.55 : 0;
    trailProg.uniforms.uDecay.value = Math.pow(0.965, dt * 60);
    trailProg.uniforms.tPrev.value = read.texture;
    renderer.render({ scene: trailMesh, target: write });
    [read, write] = [write, read];
    lx = px; ly = py; moved = false;
    speed *= 0.9;

    finalProg.uniforms.tTrail.value = read.texture;
    finalProg.uniforms.uTime.value = time;
    renderer.render({ scene: finalMesh });

    if (first) {
      first = false;
      figure.classList.add('gl');
    }
  };
  gsap.ticker.add(tick);

  return {
    feed: onMove,
    destroy() {
      gsap.ticker.remove(tick);
      window.removeEventListener('pointermove', onMove);
      io.disconnect();
      ro.disconnect();
      figure.classList.remove('gl');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    },
  };
}
