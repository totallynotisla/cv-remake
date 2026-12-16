"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { prefersReducedMotion } from "@/lib/motion";
import { LAVENDER, createSmoke } from "./fluidSmoke";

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

// ── rings: each one is a damped angular spring the cursor can pluck ──
const SPRING_K = 0.05;
const SPRING_DAMP = 0.1;
/** Peak tilt kick (radians) for a fast crossing. */
const PLUCK = 0.045;
/** Neighbouring rings pick the pluck up one after another: delay per ring and falloff per step. */
const PLUCK_DELAY = 70;
const PLUCK_FALLOFF = 0.55;
const PLUCK_REACH = 3;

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

    // Smoke trail + dot grid: the solver shared with the hero.
    const smoke = createSmoke(renderer, container, { dpr, grid: GRID });
    const pointer = smoke.pointer;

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
    const resize = () => {
      const r = container.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      width = r.width;
      height = r.height;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      smoke.resize(width, height);
      place();
    };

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

      if (!reduced) smoke.drive(time, dt, (dxPx, dyPx) => detectCrossings(time, dxPx, dyPx));
      smoke.draw();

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
      smoke.listen();
    }

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      smoke.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progressRef]);

  return <div ref={containerRef} aria-hidden className={className} />;
}
