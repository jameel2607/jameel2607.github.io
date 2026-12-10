/**
 * The hero field: tens of thousands of points that start as scattered noise and settle
 * onto the ruled lines of a wave-interference surface. The pointer is a third wave source,
 * a click sends a ring through the sheet, and scrolling lifts the camera until the
 * surface is seen from above as straight, ordered lines.
 *
 * Raw WebGL 1, no dependencies. Positions are computed statelessly in the vertex shader.
 */

const VERT = /* glsl */ `
precision highp float;
attribute vec4 a_seed; // u along the line, v line index, two randoms

uniform mat4 u_vp;
uniform vec3 u_cam;
uniform float u_time;
uniform float u_settle;
uniform float u_amp;
uniform float u_px;
uniform float u_focus;
uniform float u_fade;
uniform vec4 u_ptr;   // x, z, energy, presence
uniform vec4 u_ring;  // x, z, age, strength

varying vec3 v_col;
varying float v_alpha;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec3 palette(float t) {
  vec3 iris = vec3(0.42, 0.36, 1.0);
  vec3 rose = vec3(1.0, 0.36, 0.56);
  vec3 gold = vec3(1.0, 0.72, 0.40);
  vec3 ice = vec3(0.80, 0.95, 1.0);
  vec3 c = mix(iris, rose, smoothstep(0.10, 0.44, t));
  c = mix(c, gold, smoothstep(0.42, 0.74, t));
  return mix(c, ice, smoothstep(0.86, 1.0, t) * 0.7);
}

void main() {
  float r1 = a_seed.z;
  float r2 = a_seed.w;
  vec2 p = vec2((a_seed.x - 0.5) * 22.0, mix(-9.0, 5.6, a_seed.y));

  // Two fixed sources interfere over a slow swell.
  float t = u_time;
  float d1 = length(p - vec2(-4.2, -2.4));
  float d2 = length(p - vec2(4.8, -4.6));
  float h = sin(d1 * 1.75 - t * 0.85) * 0.40 / (1.0 + d1 * 0.20);
  h += sin(d2 * 2.1 - t * 0.65 + 1.3) * 0.32 / (1.0 + d2 * 0.22);
  h += snoise(p * 0.22 + vec2(0.0, t * 0.045)) * 0.85;
  h += snoise(p * 0.9 - vec2(t * 0.06, 0.0)) * 0.10;
  h *= u_amp;

  // The pointer is a third source, and it shakes nearby points off their lines.
  float dp = length(p - u_ptr.xy);
  float near = exp(-dp * dp * 0.55);
  float energy = u_ptr.z;
  h += u_ptr.w * near * 0.34;
  h += energy * sin(dp * 5.2 - t * 7.0) * exp(-dp * 0.75) * 0.20;

  // A click sends one ring outwards.
  float dr = length(p - u_ring.xy);
  float ring = exp(-pow(dr - u_ring.z * 5.5, 2.0) * 2.4) * u_ring.w * exp(-u_ring.z * 0.9);
  h += ring * 0.75;

  vec3 ordered = vec3(p.x, h, p.y);
  vec3 jitter = vec3(r1 - 0.5, fract(r1 * 37.0) - 0.5, r2 - 0.5);
  ordered += jitter * (near * energy * 0.9 + ring * 0.35);

  // Before it settles, every point drifts in a loose cloud.
  vec3 cloud = vec3(
    (fract(r1 * 91.7) - 0.5) * 26.0,
    fract(r2 * 53.3) * 7.5 - 1.0,
    mix(-10.0, 6.0, fract(r1 * 13.1 + r2 * 7.7))
  );
  cloud += vec3(sin(t * 0.5 + r1 * 40.0), cos(t * 0.4 + r2 * 40.0), sin(t * 0.3 + r1 * 20.0)) * 0.5;
  float s = clamp(u_settle * 1.7 - r1 * 0.7, 0.0, 1.0);
  s = 1.0 - pow(1.0 - s, 4.0);
  vec3 pos = mix(cloud, ordered, s);

  vec4 clip = u_vp * vec4(pos, 1.0);
  gl_Position = clip;

  float depth = clip.w;
  float coc = abs(depth - u_focus) / u_focus;
  float spark = step(0.988, r2);
  float size = (0.020 + r2 * 0.022 + spark * 0.06) * (1.0 + coc * coc * 2.6) * (1.0 + (1.0 - smoothstep(0.1, 0.5, u_amp)) * 0.5);
  float px = u_px * size / max(depth, 0.1);
  float alpha = (0.34 + spark * 0.5) / (1.0 + coc * coc * 5.0);
  // Points smaller than a pixel keep their size and lose brightness instead.
  alpha *= min(1.0, px * px);
  gl_PointSize = max(px, 1.0);

  float edge = smoothstep(0.0, 0.12, a_seed.x) * smoothstep(1.0, 0.88, a_seed.x);
  float far = smoothstep(0.0, 0.2, a_seed.y);
  float nearFade = smoothstep(0.35, 1.6, depth);
  float shade = clamp(h / max(u_amp, 0.12) * 0.42 + 0.46, 0.0, 1.0);
  float flat_ = 1.0 - smoothstep(0.1, 0.5, u_amp);
  shade = mix(shade, 0.12 + 0.8 * a_seed.x + 0.12 * sin(a_seed.y * 40.0 + t * 0.6), flat_);
  vec3 col = palette(clamp(shade + near * energy * 0.4 + ring * 0.6, 0.0, 1.0));
  col = mix(col, vec3(0.55, 0.5, 0.95), (1.0 - s) * 0.6);

  v_col = col;
  v_alpha = alpha * edge * far * nearFade * u_fade * mix(0.55, 1.0, s) * (0.75 + near * 0.9 + ring * 0.7);
}
`;

const FRAG = /* glsl */ `
precision mediump float;
varying vec3 v_col;
varying float v_alpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c) * 4.0;
  float a = max(0.0, 1.0 - d);
  a *= a;
  gl_FragColor = vec4(v_col * a * v_alpha, 1.0);
}
`;

const BG_VERT = /* glsl */ `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const BG_FRAG = /* glsl */ `
precision mediump float;
varying vec2 v_uv;
uniform float u_horizon;
uniform float u_aspect;
uniform float u_glow;
uniform float u_time;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 ground = vec3(0.039, 0.031, 0.066);
  vec2 q = vec2((v_uv.x - 0.22) * u_aspect, v_uv.y - u_horizon);
  float dy = v_uv.y - u_horizon;
  // A low dusk glow sitting on the horizon.
  float band = exp(-dy * dy * (dy > 0.0 ? 5.0 : 40.0));
  float core = exp(-dot(q * vec2(0.55, 2.2), q * vec2(0.55, 2.2)) * 2.2);
  float wide = exp(-dot(q * vec2(0.4, 1.0), q * vec2(0.4, 1.0)) * 0.9);
  vec3 col = ground;
  col += vec3(0.30, 0.20, 0.62) * wide * 0.26 * u_glow;
  col += vec3(0.95, 0.30, 0.50) * band * (0.07 + core * 0.24) * u_glow;
  col += vec3(1.0, 0.66, 0.36) * core * band * 0.50 * u_glow;
  col += vec3(0.12, 0.09, 0.26) * smoothstep(1.0, -0.4, v_uv.y) * 0.22;
  float v = length(v_uv * vec2(0.55, 0.7));
  col *= 1.0 - smoothstep(0.55, 1.25, v) * 0.55;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 61.0) - 0.5) * 0.018;
  gl_FragColor = vec4(col, 1.0);
}
`;

export interface FieldHandle {
  /** Pointer in normalised device coordinates (-1..1), or null when it leaves. */
  setPointer(x: number | null, y?: number): void;
  /** Sends a ring out from a point given in normalised device coordinates. */
  ring(x: number, y: number): void;
  /** 0 at the top of the page, 1 when the hero has scrolled through. */
  setScroll(progress: number): void;
  resize(): void;
  /** Advances and draws one frame. Returns how ordered the field currently is (0..1). */
  frame(time: number, dt: number): number;
  /** Draws a single settled frame, for reduced motion. */
  drawStill(): void;
  destroy(): void;
}

export interface FieldOptions {
  rows: number;
  cols: number;
  maxDpr: number;
  /** Skip the opening and start fully settled. */
  settled?: boolean;
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(log ?? 'shader compile failed');
  }
  return sh;
}

function link(gl: WebGLRenderingContext, vs: string, fs: string) {
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link failed');
  return prog;
}

type Vec3 = [number, number, number];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

const FOV = (40 * Math.PI) / 180;
const NEAR = 0.1;
const FAR = 60;

export function createField(canvas: HTMLCanvasElement, options: FieldOptions): FieldHandle | null {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  let points: WebGLProgram;
  let bg: WebGLProgram;
  try {
    points = link(gl, VERT, FRAG);
    bg = link(gl, BG_VERT, BG_FRAG);
  } catch {
    return null;
  }

  const { rows, cols } = options;
  const count = rows * cols;
  const seeds = new Float32Array(count * 4);
  // A small deterministic generator, so the still frame is the same on every visit.
  let state = 20260711;
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 4;
      seeds[i] = (c + rand()) / cols;
      // Lines bunch slightly towards the viewer so the foreground is not sparse.
      seeds[i + 1] = Math.pow(r / (rows - 1), 0.82);
      seeds[i + 2] = rand();
      seeds[i + 3] = rand();
    }
  }
  const seedBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);

  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const aSeed = gl.getAttribLocation(points, 'a_seed');
  const aPos = gl.getAttribLocation(bg, 'a_pos');
  const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
  const U = {
    vp: u(points, 'u_vp'),
    cam: u(points, 'u_cam'),
    time: u(points, 'u_time'),
    settle: u(points, 'u_settle'),
    amp: u(points, 'u_amp'),
    px: u(points, 'u_px'),
    focus: u(points, 'u_focus'),
    fade: u(points, 'u_fade'),
    ptr: u(points, 'u_ptr'),
    ring: u(points, 'u_ring'),
    horizon: u(bg, 'u_horizon'),
    aspect: u(bg, 'u_aspect'),
    glow: u(bg, 'u_glow'),
    bgTime: u(bg, 'u_time'),
  };

  gl.disable(gl.DEPTH_TEST);

  let width = 1;
  let height = 1;
  let scroll = 0;
  let scrollSmooth = 0;
  let settle = options.settled ? 1 : 0;
  let clock = 0;

  // Pointer state: target in NDC, smoothed position on the surface, energy from speed.
  let ptrNdc: [number, number] | null = null;
  const ptr = { x: 0, z: -1, energy: 0, presence: 0, lastX: 0, lastZ: 0 };
  const ringState = { x: 0, z: 0, age: 99, strength: 0 };

  const vp = new Float32Array(16);
  let cam: Vec3 = [0, 1.8, 7.4];
  let fwd: Vec3 = [0, 0, -1];
  let right: Vec3 = [1, 0, 0];
  let up: Vec3 = [0, 1, 0];
  let horizon = 0;
  let focus = 7;

  function updateCamera() {
    const s = smooth(scrollSmooth);
    const portrait = width < height ? 1 : 0;
    cam = [0, mix(1.75 + portrait * 0.5, 7.4, s), mix(7.6 + portrait * 1.0, 0.9, s)];
    const target: Vec3 = [0, mix(0.55, 0, s), mix(0.6, -1.6, s)];
    fwd = norm(sub(target, cam));
    right = norm(cross(fwd, [0, 1, 0]));
    up = cross(right, fwd);
    focus = Math.hypot(...sub(target, cam)) * mix(0.82, 1, s);

    const f = 1 / Math.tan(FOV / 2);
    const aspect = width / height;
    const nf = 1 / (NEAR - FAR);
    // projection * view, column-major
    const px = f / aspect;
    const tx = -dot(right, cam);
    const ty = -dot(up, cam);
    const tz = dot(fwd, cam);
    const m22 = (FAR + NEAR) * nf;
    const m32 = 2 * FAR * NEAR * nf;
    vp[0] = right[0] * px;
    vp[1] = up[0] * f;
    vp[2] = -fwd[0] * m22;
    vp[3] = fwd[0];
    vp[4] = right[1] * px;
    vp[5] = up[1] * f;
    vp[6] = -fwd[1] * m22;
    vp[7] = fwd[1];
    vp[8] = right[2] * px;
    vp[9] = up[2] * f;
    vp[10] = -fwd[2] * m22;
    vp[11] = fwd[2];
    vp[12] = tx * px;
    vp[13] = ty * f;
    vp[14] = tz * m22 + m32;
    vp[15] = -tz;

    // Where a level line of sight straight ahead lands on screen.
    const flat = norm([0, 0, -1]);
    const fy = dot(flat, up);
    const fz = dot(flat, fwd);
    horizon = fz > 0.02 ? (fy / fz) * f : 3;
  }

  function project(nx: number, ny: number): [number, number] | null {
    const t = Math.tan(FOV / 2);
    const aspect = width / height;
    const dir = norm([
      fwd[0] + right[0] * nx * t * aspect + up[0] * ny * t,
      fwd[1] + right[1] * nx * t * aspect + up[1] * ny * t,
      fwd[2] + right[2] * nx * t * aspect + up[2] * ny * t,
    ]);
    if (dir[1] > -0.02) return null;
    const k = -(cam[1] - 0.1) / dir[1];
    if (k > 30) return null;
    return [cam[0] + dir[0] * k, cam[2] + dir[2] * k];
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, options.maxDpr);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (w !== canvas.width || h !== canvas.height) {
      canvas.width = w;
      canvas.height = h;
    }
    width = w;
    height = h;
    gl!.viewport(0, 0, w, h);
  }

  function draw() {
    updateCamera();
    const s = smooth(scrollSmooth);

    gl!.disable(gl!.BLEND);
    gl!.useProgram(bg);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, quadBuf);
    gl!.enableVertexAttribArray(aPos);
    gl!.vertexAttribPointer(aPos, 2, gl!.FLOAT, false, 0, 0);
    gl!.uniform1f(U.horizon, horizon);
    gl!.uniform1f(U.aspect, width / height);
    gl!.uniform1f(U.glow, 1 - s * 0.85);
    gl!.uniform1f(U.bgTime, clock);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);

    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.ONE, gl!.ONE);
    gl!.useProgram(points);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, seedBuf);
    gl!.enableVertexAttribArray(aSeed);
    gl!.vertexAttribPointer(aSeed, 4, gl!.FLOAT, false, 0, 0);
    gl!.uniformMatrix4fv(U.vp, false, vp);
    gl!.uniform3f(U.cam, cam[0], cam[1], cam[2]);
    gl!.uniform1f(U.time, clock);
    gl!.uniform1f(U.settle, settle);
    gl!.uniform1f(U.amp, mix(1, 0.05, s));
    gl!.uniform1f(U.px, (height / (2 * Math.tan(FOV / 2))) * 1);
    gl!.uniform1f(U.focus, focus);
    gl!.uniform1f(U.fade, mix(1, 0.8, smooth(Math.max(0, scrollSmooth * 2 - 1))));
    gl!.uniform4f(U.ptr, ptr.x, ptr.z, ptr.energy, ptr.presence);
    gl!.uniform4f(U.ring, ringState.x, ringState.z, ringState.age, ringState.strength);
    gl!.drawArrays(gl!.POINTS, 0, count);
  }

  resize();

  return {
    setPointer(x, y = 0) {
      ptrNdc = x === null ? null : [x, y];
    },
    ring(x, y) {
      updateCamera();
      const hit = project(x, y);
      if (!hit) return;
      ringState.x = hit[0];
      ringState.z = hit[1];
      ringState.age = 0;
      ringState.strength = 1;
    },
    setScroll(p) {
      scroll = p;
    },
    resize,
    frame(time, dt) {
      void time;
      clock += dt;
      settle = Math.min(1, settle + dt / 3.4);
      scrollSmooth += (scroll - scrollSmooth) * (1 - Math.exp(-6 * dt));

      const hit = ptrNdc ? project(ptrNdc[0], ptrNdc[1]) : null;
      const k = 1 - Math.exp(-7 * dt);
      if (hit) {
        ptr.x += (hit[0] - ptr.x) * k;
        ptr.z += (hit[1] - ptr.z) * k;
      }
      const speed = Math.hypot(ptr.x - ptr.lastX, ptr.z - ptr.lastZ) / Math.max(dt, 0.001);
      ptr.lastX = ptr.x;
      ptr.lastZ = ptr.z;
      const targetEnergy = hit ? Math.min(1, speed * 0.16) : 0;
      ptr.energy += (targetEnergy - ptr.energy) * (1 - Math.exp(-(targetEnergy > ptr.energy ? 9 : 1.6) * dt));
      ptr.presence += ((hit ? 1 : 0) - ptr.presence) * (1 - Math.exp(-3 * dt));
      ringState.age += dt;

      draw();
      const ringNow = ringState.age < 3 ? Math.exp(-ringState.age * 1.2) * 0.35 : 0;
      const eased = 1 - Math.pow(1 - settle, 3);
      return Math.max(0, eased * (1 - ptr.energy * 0.42 - ringNow));
    },
    drawStill() {
      settle = 1;
      clock = 14;
      scrollSmooth = scroll;
      draw();
    },
    destroy() {
      gl.deleteBuffer(seedBuf);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(points);
      gl.deleteProgram(bg);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
