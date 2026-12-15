"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { prefersReducedMotion } from "@/lib/motion";

/** Where the ring coil sits in the canvas, in CSS px: centre and outer radius, plus an optional
 *  opacity (default 1) for layouts where the coil sits behind text. */
export type CoilAnchor = (
  width: number,
  height: number,
) => { x: number; y: number; radius: number; opacity?: number };

type FooterSceneProps = {
  anchor: CoilAnchor;
  /** 0..1 entrance progress (scrubbed by the parent); swings and grows the coil in. */
  progressRef?: MutableRefObject<number>;
  className?: string;
};

const RINGS = 10;
/** Outer ring radius in world units; the coil is scaled so this lands on `anchor().radius`. */
const OUTER = 2;
/** Innermost ring radius as a fraction of OUTER. With RINGS and DEPTH this sets the gap between
 *  bands: ~5% of the outer radius per step on screen, packed tight like the reference. */
const INNER = 0.6;
/** How far the outer ring stands in front of the inner one (world units): rings recede like a tunnel. */
const DEPTH = 2.2;
/** Plank cross-section in world units: thin radially, deep along z, so each ring is a short wall
 *  (a slice of a pipe) whose broad inner and outer faces show as the coil is seen from the side. */
const PLANK_WIDTH = OUTER * 0.012;
const PLANK_DEPTH = OUTER * 0.1;
/** Dot-grid pitch in CSS px. */
const GRID = 22;

// ── smoke: stable-fluids simulation (velocity + pressure on a coarse grid, dye on a slightly finer one) ──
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

// ── rings: each one is a damped angular spring the cursor can pluck ──
const SPRING_K = 0.05;
const SPRING_DAMP = 0.1;
/** Peak tilt kick (radians) for a fast crossing. */
const PLUCK = 0.045;
/** Neighbouring rings pick the pluck up one after another: delay per ring and falloff per step. */
const PLUCK_DELAY = 70;
const PLUCK_FALLOFF = 0.55;
const PLUCK_REACH = 3;

const LAVENDER = new THREE.Color("#A594C4");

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

// Smoke in lavender with a bright core, plus a dot grid that lights up where the smoke passes.
const DISPLAY_FRAG = /* glsl */ `${HEAD}
  uniform sampler2D uDye;
  uniform vec3 uColor;
  uniform float uPitch;
  uniform float uDpr;
  void main() {
    float d = texture2D(uDye, vUv).r;
    float smoke = smoothstep(0.0, 0.9, d);
    vec3 col = mix(uColor * 0.6, mix(uColor, vec3(1.0), 0.65), smoothstep(0.5, 1.4, d));

    vec2 cell = mod(gl_FragCoord.xy, uPitch * uDpr) - uPitch * uDpr * 0.5;
    float pip = 1.0 - smoothstep(0.6 * uDpr, 1.4 * uDpr, length(cell));
    float dots = pip * (0.07 + smoke * 0.5);

    // Premultiplied output: rgb already carries its own coverage.
    float a = clamp(smoke * 0.9 + dots, 0.0, 1.0);
    vec3 rgb = col * smoke * 0.9 + mix(vec3(1.0), uColor, smoke) * dots;
    gl_FragColor = vec4(rgb, a);
  }
`;

type DoubleTarget = { read: THREE.WebGLRenderTarget; write: THREE.WebGLRenderTarget; swap: () => void };

type Ring = {
  mesh: THREE.Mesh;
  phase: number;
  radius: number;
  /** Which side of the ring's circle the cursor was on last frame (-1 inside, 1 outside). */
  side: number;
  /** Spring tilt (radians) and its velocity, per axis. */
  wx: number;
  wy: number;
  vx: number;
  vy: number;
  /** Plucks waiting to land: [time ms, kick x, kick y]. */
  queued: [number, number, number][];
};

export default function FooterScene({ anchor, progressRef, className }: FooterSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef(anchor);
  anchorRef.current = anchor;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduced = prefersReducedMotion();

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.autoClear = false;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    // ── fluid ──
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
        uPitch: { value: GRID },
        uDpr: { value: dpr },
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

    // ── coil: thick concentric rings stepping back into a tunnel, seen from the side so they
    //    spread apart on one edge and crowd together on the other ──
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 12;

    const glow = new THREE.PointLight(LAVENDER, 25, 14, 1.4);
    glow.position.set(0, 0, 4);
    scene.add(glow);
    scene.add(new THREE.AmbientLight(0xffffff, 0.1));

    const coil = new THREE.Group();
    scene.add(coil);
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const rings: Ring[] = [];
    const plum = new THREE.Color("#140f1a");
    for (let i = 0; i < RINGS; i++) {
      const t = i / (RINGS - 1);
      // A square-edged band (an extruded annulus) that is deep along z: a bent plank standing on edge.
      const radius = OUTER * (INNER + (1 - INNER) * t);
      const band = new THREE.Shape().absarc(0, 0, radius + PLANK_WIDTH / 2, 0, Math.PI * 2, false);
      band.holes.push(new THREE.Path().absarc(0, 0, radius - PLANK_WIDTH / 2, 0, Math.PI * 2, true));
      const geo = new THREE.ExtrudeGeometry(band, { depth: PLANK_DEPTH, bevelEnabled: false, curveSegments: 180 });
      geo.translate(0, 0, -PLANK_DEPTH / 2);
      // Dark body; the clearcoat catches the room light as bright streaks along each band.
      const mat = new THREE.MeshPhysicalMaterial({
        color: plum.clone().lerp(LAVENDER, 0.06 + 0.16 * t),
        metalness: 0.9,
        roughness: 0.38,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 0.9,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = t * DEPTH;
      coil.add(mesh);
      geometries.push(geo);
      materials.push(mat);
      rings.push({ mesh, phase: t * Math.PI * 1.5, radius, side: 0, wx: 0, wy: 0, vx: 0, vy: 0, queued: [] });
    }

    // ── sizing ──
    let width = 1;
    let height = 1;
    const place = () => {
      const { x, y, radius, opacity = 1 } = anchorRef.current(width, height);
      const transparent = opacity < 1;
      for (const m of materials) {
        if (m.transparent !== transparent) {
          m.transparent = transparent;
          m.needsUpdate = true;
        }
        m.opacity = opacity;
      }
      const viewH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const perPx = viewH / height;
      coil.position.set((x - width / 2) * perPx, -(y - height / 2) * perPx, 0);
      // The outer ring sits DEPTH closer to the camera, so it renders larger than its world radius.
      const nearGain = camera.position.z / (camera.position.z - DEPTH);
      coil.userData.scale = (radius * perPx) / (OUTER * nearGain);
    };
    const sized = (res: number) => {
      const aspect = width / height;
      return aspect >= 1 ? [Math.round(res * aspect), res] : [res, Math.round(res / aspect)];
    };
    const resize = () => {
      const r = container.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      width = r.width;
      height = r.height;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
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
      place();
    };

    // ── pointer: real cursor movement is accumulated per frame; an autopilot stirs while idle ──
    const pointer = { x: 0.5, y: 0.5, dx: 0, dy: 0, last: -1e9, inside: false };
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

    // ── ring plucking ──
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const invWorld = new THREE.Matrix4();
    const localRay = new THREE.Ray();

    /** Plucks every ring whose circle the cursor crossed since the last frame; neighbours follow in turn. */
    const detectCrossings = (now: number, dxPx: number, dyPx: number) => {
      ndc.set(pointer.x * 2 - 1, pointer.y * 2 - 1);
      raycaster.setFromCamera(ndc, camera);
      const speed = Math.hypot(dxPx, dyPx);
      const strength = PLUCK * Math.min(speed / 30, 1);
      rings.forEach((r, i) => {
        invWorld.copy(r.mesh.matrixWorld).invert();
        localRay.copy(raycaster.ray).applyMatrix4(invWorld);
        if (Math.abs(localRay.direction.z) < 1e-6) return;
        const k = -localRay.origin.z / localRay.direction.z;
        const x = localRay.origin.x + localRay.direction.x * k;
        const y = localRay.origin.y + localRay.direction.y * k;
        const side = Math.sign(Math.hypot(x, y) - r.radius);
        if (r.side !== 0 && side !== r.side && speed > 0) {
          // Tilt the ring the way the cursor was travelling, then pass a weaker kick outward.
          const kx = (-dyPx / speed) * strength;
          const ky = (dxPx / speed) * strength;
          for (let step = 0; step <= PLUCK_REACH; step++) {
            const f = Math.pow(PLUCK_FALLOFF, step);
            for (const j of step === 0 ? [i] : [i - step, i + step]) {
              rings[j]?.queued.push([now + step * PLUCK_DELAY, kx * f, ky * f]);
            }
          }
        }
        r.side = side;
      });
    };

    const renderFrame = (time: number, dt: number) => {
      const t = time / 1000;
      const p = progressRef?.current ?? 1;

      // Smoke
      if (!reduced) {
        const moved = pointer.dx !== 0 || pointer.dy !== 0;
        if (moved) {
          const len = Math.hypot(pointer.dx, pointer.dy);
          const cap = len > MAX_STEP ? MAX_STEP / len : 1;
          const speed = Math.min(len / MAX_STEP, 1);
          splat(pointer.x, pointer.y, pointer.dx * cap * SPLAT_FORCE, pointer.dy * cap * SPLAT_FORCE, speed);
          detectCrossings(time, pointer.dx * width, pointer.dy * height);
        } else if (time - pointer.last > 2500) {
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
      }

      renderer.setRenderTarget(null);
      renderer.clear();
      display.uniforms.uDye.value = dye.read.texture;
      blit(display, null);

      // Coil: turned side-on, swings in on entry, leans with the cursor; rings rock and spring back when plucked
      const s = (coil.userData.scale as number) * (0.8 + 0.2 * p);
      coil.scale.setScalar(s);
      coil.rotation.y = -0.55 - (1 - p) * 0.9 + Math.sin(t * 0.25) * 0.06 - (pointer.x - 0.5) * 0.2;
      coil.rotation.x = 0.22 + Math.cos(t * 0.21) * 0.05 + (pointer.y - 0.5) * 0.18;
      const damp = Math.pow(1 - SPRING_DAMP, dt);
      for (const r of rings) {
        r.queued = r.queued.filter(([at, kx, ky]) => {
          if (at > time) return true;
          r.vx += kx;
          r.vy += ky;
          return false;
        });
        r.vx = (r.vx - r.wx * SPRING_K * dt) * damp;
        r.vy = (r.vy - r.wy * SPRING_K * dt) * damp;
        r.wx += r.vx * dt;
        r.wy += r.vy * dt;
        r.mesh.rotation.x = Math.sin(t * 0.5 + r.phase) * 0.05 + r.wx;
        r.mesh.rotation.y = Math.cos(t * 0.4 + r.phase) * 0.04 + r.wy;
      }
      const viewH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      glow.position.set((pointer.x - 0.5) * viewH * camera.aspect, (pointer.y - 0.5) * viewH, 3);
      renderer.clearDepth();
      renderer.render(scene, camera);
    };

    let raf = 0;
    let last = 0;
    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((time - (last || time)) / 16.667, 3);
      last = time;
      renderFrame(time, dt);
    };
    const start = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) renderFrame(0, 0);
    });
    ro.observe(container);

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    if (reduced) {
      renderFrame(0, 0);
    } else {
      io.observe(container);
      window.addEventListener("pointermove", onPointer, { passive: true });
    }

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      passes.forEach((m) => m.dispose());
      quad.dispose();
      for (const t of [velocity, dye, pressure]) {
        t.read.dispose();
        t.write.dispose();
      }
      divergence.dispose();
      curlTarget.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progressRef]);

  return <div ref={containerRef} aria-hidden className={className} />;
}
