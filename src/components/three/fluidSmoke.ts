import * as THREE from "three";

/** Shared stable-fluids smoke: one solver for the footer and the hero. The caller owns the renderer
 *  and the canvas; this owns the fluid targets, the passes, the pointer trail and the idle autopilot. */

export const LAVENDER = new THREE.Color("#A594C4");

// Simulation: velocity + pressure on a coarse grid, dye on a slightly finer one.
const SIM_RES = 128;
/** Dye is kept coarse on purpose: linear upsampling blurs it into soft glowing smoke, not crisp ink. */
const DYE_RES = 256;
const PRESSURE_ITERATIONS = 20;
/** Pressure carried over between frames (0..1). */
const PRESSURE_KEEP = 0.8;
/** Vorticity confinement: how hard small eddies are spun up, which gives the smoke its curls. */
const CURL = 10;
/** Low velocity dissipation is what lets the smoke keep travelling after the cursor stops. */
const VELOCITY_DISSIPATION = 0.6;
const DYE_DISSIPATION = 1.6;
/** Base splat size relative to the canvas height (gaussian variance in uv²); cursor speed scales it
 *  from 0.35× (slow drag) to 1.65× (fast flick). */
const SPLAT_RADIUS = 0.0016;
/** Cursor movement (uv per frame) → velocity injected. MAX_STEP is the movement that counts as full
 *  speed; anything faster is capped so a dropped frame or a hard flick can't blow the field up. */
const SPLAT_FORCE = 3200;
const MAX_STEP = 0.02;
/** Dye per splat at full speed; a slow drag lays down about an eighth of it. */
const SPLAT_DYE = 0.22;
/** Milliseconds without real cursor movement before the autopilot starts stirring. */
const IDLE_AFTER = 2500;

const BASE_VERT = /* glsl */ `
  uniform vec2 texelSize;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  void main() {
    vUv = uv;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const HEAD = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
`;

const SPLAT_FRAG = /* glsl */ `${HEAD}
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;
  void main() {
    vec2 p = vUv - point;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + splat, 1.0);
  }
`;

const ADVECT_FRAG = /* glsl */ `${HEAD}
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 velTexel;
  uniform float dt;
  uniform float dissipation;
  void main() {
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * velTexel;
    gl_FragColor = texture2D(uSource, coord) / (1.0 + dissipation * dt);
  }
`;

const DIVERGENCE_FRAG = /* glsl */ `${HEAD}
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) L = -C.x;
    if (vR.x > 1.0) R = -C.x;
    if (vT.y > 1.0) T = -C.y;
    if (vB.y < 0.0) B = -C.y;
    gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
  }
`;

const CURL_FRAG = /* glsl */ `${HEAD}
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
  }
`;

const VORTICITY_FRAG = /* glsl */ `${HEAD}
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;
  void main() {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;
    vec2 velocity = texture2D(uVelocity, vUv).xy + force * dt;
    gl_FragColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
  }
`;

const SCALE_FRAG = /* glsl */ `${HEAD}
  uniform sampler2D uTexture;
  uniform float value;
  void main() {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`;

const PRESSURE_FRAG = /* glsl */ `${HEAD}
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    gl_FragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
  }
`;

const GRADIENT_FRAG = /* glsl */ `${HEAD}
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

// Smoke in lavender with a bright core. With a grid pitch it also draws a dot grid that lights up
// where the smoke passes; with pitch 0 it is smoke only.
const DISPLAY_FRAG = /* glsl */ `${HEAD}
  uniform sampler2D uDye;
  uniform vec3 uColor;
  uniform float uPitch;
  uniform float uDpr;
  uniform float uIntensity;
  void main() {
    float d = texture2D(uDye, vUv).r;
    float smoke = smoothstep(0.0, 0.9, d) * uIntensity;
    vec3 col = mix(uColor * 0.6, mix(uColor, vec3(1.0), 0.65), smoothstep(0.5, 1.4, d));

    float dots = 0.0;
    if (uPitch > 0.0) {
      vec2 cell = mod(gl_FragCoord.xy, uPitch * uDpr) - uPitch * uDpr * 0.5;
      float pip = 1.0 - smoothstep(0.6 * uDpr, 1.4 * uDpr, length(cell));
      dots = pip * (0.07 + smoke * 0.5);
    }

    // Premultiplied output: rgb already carries its own coverage.
    float a = clamp(smoke * 0.9 + dots, 0.0, 1.0);
    vec3 rgb = col * smoke * 0.9 + mix(vec3(1.0), uColor, smoke) * dots;
    gl_FragColor = vec4(rgb, a);
  }
`;

type DoubleTarget = { read: THREE.WebGLRenderTarget; write: THREE.WebGLRenderTarget; swap: () => void };

export type SmokeOptions = {
  /** Device pixel ratio the renderer is using (keeps the dot grid in CSS px). */
  dpr: number;
  /** Dot-grid pitch in CSS px that lights up under the smoke; omit for smoke only. */
  grid?: number;
  /** Scales how opaque the smoke is (default 1). */
  intensity?: number;
};

export type SmokePointer = {
  /** Cursor position in canvas uv (0..1, y up). */
  x: number;
  y: number;
  /** Movement accumulated since the last `drive`, in uv. */
  dx: number;
  dy: number;
  /** `performance.now()` of the last real cursor movement inside the canvas. */
  last: number;
  inside: boolean;
};

export type Smoke = {
  pointer: SmokePointer;
  /** Starts tracking the real cursor (window-level, so overlays and a canvas underneath still work). */
  listen: () => void;
  /** Sizes the targets to the canvas, in CSS px. */
  resize: (width: number, height: number) => void;
  /** Splats the cursor movement (or the idle autopilot) and advances the fluid one step.
   *  `onStroke` receives the cursor movement in CSS px when the cursor actually moved. */
  drive: (time: number, dt: number, onStroke?: (dxPx: number, dyPx: number) => void) => void;
  /** Clears the screen and draws the smoke into it. */
  draw: () => void;
  dispose: () => void;
};

/** Builds the fluid on an existing WebGL renderer, which stays owned by the caller. */
export function createSmoke(
  renderer: THREE.WebGLRenderer,
  container: HTMLElement,
  { dpr, grid = 0, intensity = 1 }: SmokeOptions,
): Smoke {
  // Passes read and write whole targets and the canvas is composed by the caller; nothing auto-clears.
  renderer.autoClear = false;

  const rtOpts = {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  };
  const target = () => new THREE.WebGLRenderTarget(4, 4, rtOpts);
  const double = (): DoubleTarget => {
    const t: DoubleTarget = {
      read: target(),
      write: target(),
      swap: () => {
        [t.read, t.write] = [t.write, t.read];
      },
    };
    return t;
  };
  const velocity = double();
  const dye = double();
  const pressure = double();
  const divergence = target();
  const curlTarget = target();
  const simTexel = new THREE.Vector2();
  const dyeTexel = new THREE.Vector2();

  const pass = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
    new THREE.ShaderMaterial({
      vertexShader: BASE_VERT,
      fragmentShader,
      uniforms: { texelSize: { value: simTexel }, ...uniforms },
      depthTest: false,
      depthWrite: false,
    });
  const splatPass = pass(SPLAT_FRAG, {
    uTarget: { value: null },
    aspectRatio: { value: 1 },
    color: { value: new THREE.Vector3() },
    point: { value: new THREE.Vector2() },
    radius: { value: SPLAT_RADIUS },
  });
  const advectPass = pass(ADVECT_FRAG, {
    uVelocity: { value: null },
    uSource: { value: null },
    velTexel: { value: simTexel },
    dt: { value: 0 },
    dissipation: { value: 0 },
  });
  const divergencePass = pass(DIVERGENCE_FRAG, { uVelocity: { value: null } });
  const curlPass = pass(CURL_FRAG, { uVelocity: { value: null } });
  const vorticityPass = pass(VORTICITY_FRAG, {
    uVelocity: { value: null },
    uCurl: { value: null },
    curl: { value: CURL },
    dt: { value: 0 },
  });
  const scalePass = pass(SCALE_FRAG, { uTexture: { value: null }, value: { value: PRESSURE_KEEP } });
  const pressurePass = pass(PRESSURE_FRAG, { uPressure: { value: null }, uDivergence: { value: null } });
  const gradientPass = pass(GRADIENT_FRAG, { uPressure: { value: null }, uVelocity: { value: null } });
  const display = new THREE.ShaderMaterial({
    vertexShader: BASE_VERT,
    fragmentShader: DISPLAY_FRAG,
    uniforms: {
      texelSize: { value: dyeTexel },
      uDye: { value: null },
      uColor: { value: LAVENDER.clone() },
      uPitch: { value: grid },
      uDpr: { value: dpr },
      uIntensity: { value: intensity },
    },
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  });
  const passes = [splatPass, advectPass, divergencePass, curlPass, vorticityPass, scalePass, pressurePass, gradientPass, display];

  const quad = new THREE.PlaneGeometry(2, 2);
  const quadMesh = new THREE.Mesh(quad, display);
  const quadScene = new THREE.Scene();
  quadScene.add(quadMesh);
  const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const blit = (material: THREE.ShaderMaterial, out: THREE.WebGLRenderTarget | null) => {
    quadMesh.material = material;
    renderer.setRenderTarget(out);
    renderer.render(quadScene, orthoCam);
  };

  /** Injects velocity (dx, dy) and dye at (x, y). `speed` (0..1) sizes the puff: a slow drag leaves a
   *  faint thin wisp, a fast flick a big dense plume. */
  const splat = (x: number, y: number, dx: number, dy: number, speed: number) => {
    const u = splatPass.uniforms;
    u.point.value.set(x, y);
    u.radius.value = SPLAT_RADIUS * (0.35 + 1.3 * speed);
    u.uTarget.value = velocity.read.texture;
    u.color.value.set(dx, dy, 0);
    blit(splatPass, velocity.write);
    velocity.swap();
    u.uTarget.value = dye.read.texture;
    const amount = SPLAT_DYE * (0.12 + 0.88 * speed);
    u.color.value.set(amount, amount, amount);
    blit(splatPass, dye.write);
    dye.swap();
  };

  const step = (dt: number) => {
    curlPass.uniforms.uVelocity.value = velocity.read.texture;
    blit(curlPass, curlTarget);

    vorticityPass.uniforms.uVelocity.value = velocity.read.texture;
    vorticityPass.uniforms.uCurl.value = curlTarget.texture;
    vorticityPass.uniforms.dt.value = dt;
    blit(vorticityPass, velocity.write);
    velocity.swap();

    divergencePass.uniforms.uVelocity.value = velocity.read.texture;
    blit(divergencePass, divergence);

    scalePass.uniforms.uTexture.value = pressure.read.texture;
    blit(scalePass, pressure.write);
    pressure.swap();

    pressurePass.uniforms.uDivergence.value = divergence.texture;
    for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
      pressurePass.uniforms.uPressure.value = pressure.read.texture;
      blit(pressurePass, pressure.write);
      pressure.swap();
    }

    gradientPass.uniforms.uPressure.value = pressure.read.texture;
    gradientPass.uniforms.uVelocity.value = velocity.read.texture;
    blit(gradientPass, velocity.write);
    velocity.swap();

    const a = advectPass.uniforms;
    a.dt.value = dt;
    a.uVelocity.value = velocity.read.texture;
    a.uSource.value = velocity.read.texture;
    a.dissipation.value = VELOCITY_DISSIPATION;
    blit(advectPass, velocity.write);
    velocity.swap();

    a.uVelocity.value = velocity.read.texture;
    a.uSource.value = dye.read.texture;
    a.dissipation.value = DYE_DISSIPATION;
    blit(advectPass, dye.write);
    dye.swap();
  };

  let width = 1;
  let height = 1;
  const sized = (res: number) => {
    const aspect = width / height;
    return aspect >= 1 ? [Math.round(res * aspect), res] : [res, Math.round(res / aspect)];
  };
  const resize = (w: number, h: number) => {
    width = w;
    height = h;
    const [sw, sh] = sized(SIM_RES);
    const [dw, dh] = sized(DYE_RES);
    for (const t of [velocity.read, velocity.write, pressure.read, pressure.write, divergence, curlTarget]) {
      t.setSize(sw, sh);
    }
    dye.read.setSize(dw, dh);
    dye.write.setSize(dw, dh);
    simTexel.set(1 / sw, 1 / sh);
    dyeTexel.set(1 / dw, 1 / dh);
    splatPass.uniforms.aspectRatio.value = width / height;
  };

  // Real cursor movement is accumulated per frame; an autopilot stirs while the cursor is idle.
  const pointer: SmokePointer = { x: 0.5, y: 0.5, dx: 0, dy: 0, last: -1e9, inside: false };
  const onPointer = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    const wasInside = pointer.inside;
    pointer.inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
    if (!pointer.inside) return;
    if (wasInside) {
      pointer.dx += x - pointer.x;
      pointer.dy += y - pointer.y;
    }
    pointer.x = x;
    pointer.y = y;
    pointer.last = performance.now();
  };
  const auto = { x: 0.5, y: 0.5 };

  const drive: Smoke["drive"] = (time, dt, onStroke) => {
    const t = time / 1000;
    if (pointer.dx !== 0 || pointer.dy !== 0) {
      const len = Math.hypot(pointer.dx, pointer.dy);
      const cap = len > MAX_STEP ? MAX_STEP / len : 1;
      const speed = Math.min(len / MAX_STEP, 1);
      splat(pointer.x, pointer.y, pointer.dx * cap * SPLAT_FORCE, pointer.dy * cap * SPLAT_FORCE, speed);
      onStroke?.(pointer.dx * width, pointer.dy * height);
    } else if (time - pointer.last > IDLE_AFTER) {
      const nx = 0.45 + Math.sin(t * 0.37) * 0.35 + Math.sin(t * 0.91) * 0.08;
      const ny = 0.5 + Math.cos(t * 0.29) * 0.28 + Math.sin(t * 0.73) * 0.06;
      const idleSpeed = Math.min(Math.hypot(nx - auto.x, ny - auto.y) / MAX_STEP, 1) * 0.5;
      splat(nx, ny, (nx - auto.x) * SPLAT_FORCE * 0.6, (ny - auto.y) * SPLAT_FORCE * 0.6, idleSpeed);
      auto.x = nx;
      auto.y = ny;
    }
    pointer.dx = 0;
    pointer.dy = 0;
    step(Math.min(dt, 2) / 60);
  };

  return {
    pointer,
    listen: () => window.addEventListener("pointermove", onPointer, { passive: true }),
    resize,
    drive,
    draw: () => {
      renderer.setRenderTarget(null);
      renderer.clear();
      display.uniforms.uDye.value = dye.read.texture;
      blit(display, null);
    },
    dispose: () => {
      window.removeEventListener("pointermove", onPointer);
      passes.forEach((m) => m.dispose());
      quad.dispose();
      for (const t of [velocity, dye, pressure]) {
        t.read.dispose();
        t.write.dispose();
      }
      divergence.dispose();
      curlTarget.dispose();
    },
  };
}
