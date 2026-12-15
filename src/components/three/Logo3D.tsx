"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { gsap, onLoaderDone, prefersReducedMotion } from "@/lib/motion";

// ─── 3D LOGO TUNING KNOBS ───
// Edit these to adjust the sculpture. Dev server hot-reloads — no rebuild needed.

/** Slab thickness (extrusion depth). Bigger = chunkier. */
const LOGO_DEPTH = 5.0;
/** Rounding radius on the front/back faces. */
const LOGO_BEVEL_THICKNESS = 1.6;
/** Rounding overhang on the silhouette edges (also widens slightly). */
const LOGO_BEVEL_SIZE = 1.15;
const LOGO_BEVEL_SEGMENTS = 6;
const LOGO_CURVE_SEGMENTS = 14;

/** Base size — the y (height) scale. 0.13 ≈ 70% of hero height. */
const LOGO_SCALE = 0.15;
/** Stroke width multiplier on top of base scale. 1.0 = true proportions. */
const LOGO_WIDTH_FACTOR = 1.2;

/** Camera distance → overall on-screen size. Closer (12) = bigger. */
const CAMERA_Z = 20;

export default function Logo3D({
  className,
  color = "white",
  progressRef,
}: {
  className?: string;
  color?: "dark" | "white";
  /** 0..1 scroll progress; adds up to 1.25 extra turns of Y rotation. */
  progressRef?: MutableRefObject<number>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let resizeObserver: ResizeObserver | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.ExtrudeGeometry | null = null;
    let material: THREE.MeshPhysicalMaterial | null = null;
    let offLoader: (() => void) | null = null;
    let onPointerMove: ((e: PointerEvent) => void) | null = null;

    const reduced = prefersReducedMotion();
    const state = {
      introY: reduced ? 0 : -Math.PI * 2,
      scale: reduced ? 1 : 0.001,
      tiltX: 0,
      tiltY: 0,
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = CAMERA_Z;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.6);
    rimLight.position.set(-6, -4, -8);
    scene.add(rimLight);

    const specular = new THREE.PointLight(0xffffff, 0.4, 50);
    specular.position.set(0, 3, 10);
    scene.add(specular);

    const clock = new THREE.Clock();

    let mesh: THREE.Mesh<
      THREE.ExtrudeGeometry,
      THREE.MeshPhysicalMaterial
    > | null = null;
    let controls: OrbitControls | null = null;
    let baseX = 0;
    let baseY = 0;

    const resize = () => {
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;

      renderer?.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      if (mesh) {
        baseX = 0;
        baseY = 0;
        mesh.position.x = baseX;
        mesh.position.y = baseY;
      }
    };

    resize();

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    fetch(
      color === "white" ? "/assets/logo-cv.svg" : "/assets/logo-cv-dark.svg",
    )
      .then((res) => res.text())
      .then((text) => {
        if (disposed) return;

        const loader = new SVGLoader();
        const data = loader.parse(text);

        const shapes: THREE.Shape[] = [];
        data.paths.forEach((path) => {
          path.toShapes().forEach((shape) => shapes.push(shape));
        });
        geometry = new THREE.ExtrudeGeometry(shapes, {
          depth: LOGO_DEPTH,
          bevelEnabled: true,
          bevelThickness: LOGO_BEVEL_THICKNESS,
          bevelSize: LOGO_BEVEL_SIZE,
          bevelSegments: LOGO_BEVEL_SEGMENTS,
          curveSegments: LOGO_CURVE_SEGMENTS,
        });
        geometry.center();

        material = new THREE.MeshPhysicalMaterial({
          color: color === "white" ? 0xffffff : 0x0a0a0a,
          metalness: 0.55,
          roughness: 0.28,
          clearcoat: 0.9,
          clearcoatRoughness: 0.25,
        });

        mesh = new THREE.Mesh(geometry, material);
        // y-flip: SVG is y-down, three is y-up — without this the logo renders upside down
        mesh.scale.set(LOGO_SCALE * LOGO_WIDTH_FACTOR, -LOGO_SCALE, LOGO_SCALE);
        const group = new THREE.Group();
        group.add(mesh);
        scene.add(group);
        const logo = mesh;
        resize();

        if (!reduced) {
          offLoader = onLoaderDone(() => {
            gsap.to(state, {
              introY: 0,
              scale: 1,
              duration: 1.8,
              ease: "expo.out",
            });
          });

          if (window.matchMedia("(pointer: fine)").matches) {
            const tiltXTo = gsap.quickTo(state, "tiltX", {
              duration: 1,
              ease: "power3",
            });
            const tiltYTo = gsap.quickTo(state, "tiltY", {
              duration: 1,
              ease: "power3",
            });
            onPointerMove = (e: PointerEvent) => {
              tiltXTo((e.clientY / window.innerHeight - 0.5) * 0.5);
              tiltYTo((e.clientX / window.innerWidth - 0.5) * 0.6);
            };
            window.addEventListener("pointermove", onPointerMove);
          }
        }

        // Drag to rotate; auto-rotate pauses while dragging (desktop only — on touch we keep native page scroll)
        if (!("ontouchstart" in window)) {
          controls = new OrbitControls(camera, renderer!.domElement);
          controls.enableDamping = true;
          controls.dampingFactor = 0.08;
          controls.enablePan = false;
          controls.enableZoom = false;
          controls.minPolarAngle = Math.PI * 0.25;
          controls.maxPolarAngle = Math.PI * 0.75;
          controls.autoRotate = !reduced;
          controls.autoRotateSpeed = 1.2;
          controls.addEventListener("start", () => {
            controls!.autoRotate = false;
          });
          controls.addEventListener("end", () => {
            controls!.autoRotate = !reduced;
          });
        }

        const bobAmplitude = reduced ? 0 : 0.15;
        const animate = () => {
          if (disposed) return;
          const t = clock.getElapsedTime();
          logo.position.x = baseX;
          logo.position.y = baseY + Math.sin(t * 0.8) * bobAmplitude;
          group.rotation.x = state.tiltX;
          group.rotation.y =
            state.introY +
            state.tiltY +
            (progressRef?.current ?? 0) * Math.PI * 1.25;
          group.scale.setScalar(state.scale);
          controls?.update();
          renderer?.render(scene, camera);
          rafId = requestAnimationFrame(animate);
        };
        animate();
      })
      .catch(() => {
        // logo failed to load — render nothing
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      gsap.killTweensOf(state);
      offLoader?.();
      if (onPointerMove) window.removeEventListener("pointermove", onPointerMove);
      controls?.dispose();
      resizeObserver?.disconnect();
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, [color, progressRef]);

  return (
    <div
      ref={containerRef}
      className={className ?? "absolute inset-0 z-[20]"}
      aria-hidden
    />
  );
}
