"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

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

export default function Logo3D({ className }: { className?: string }) {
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
        const visibleH = 0.828 * camera.position.z; // 2 * z * tan(fov/2), fov 45
        const visibleW = visibleH * camera.aspect;
        const narrow = width < 768;
        baseX = narrow ? 0 : visibleW * 0.04;
        baseY = narrow ? visibleH * 0.14 : 0;
        mesh.position.x = baseX;
        mesh.position.y = baseY;
      }
    };

    resize();

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    fetch("/assets/logo-cv.svg")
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
          color: 0x0a0a0a,
          metalness: 0.55,
          roughness: 0.28,
          clearcoat: 0.9,
          clearcoatRoughness: 0.25,
        });

        mesh = new THREE.Mesh(geometry, material);
        // y-flip: SVG is y-down, three is y-up — without this the logo renders upside down
        mesh.scale.set(LOGO_SCALE * LOGO_WIDTH_FACTOR, -LOGO_SCALE, LOGO_SCALE);
        scene.add(mesh);
        const logo = mesh;
        resize();

        // Drag to rotate; auto-rotate pauses while dragging (desktop only — on touch we keep native page scroll)
        if (!("ontouchstart" in window)) {
          controls = new OrbitControls(camera, renderer!.domElement);
          controls.enableDamping = true;
          controls.dampingFactor = 0.08;
          controls.enablePan = false;
          controls.enableZoom = false;
          controls.minPolarAngle = Math.PI * 0.25;
          controls.maxPolarAngle = Math.PI * 0.75;
          controls.autoRotate = true;
          controls.autoRotateSpeed = 1.2;
          controls.addEventListener("start", () => {
            controls!.autoRotate = false;
          });
          controls.addEventListener("end", () => {
            controls!.autoRotate = true;
          });
        }

        const animate = () => {
          if (disposed) return;
          const t = clock.getElapsedTime();
          logo.position.x = baseX;
          logo.position.y = baseY + Math.sin(t * 0.8) * 0.15;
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
      controls?.dispose();
      resizeObserver?.disconnect();
      geometry?.dispose();
      material?.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={className ?? "absolute inset-0 z-[20]"}
      aria-hidden
    />
  );
}
