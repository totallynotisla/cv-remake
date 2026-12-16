"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/motion";
import { createSmoke } from "./fluidSmoke";

/** The footer's fluid smoke on its own, as a backdrop: no coil, no dot grid (the hero already has one).
 *  Static layouts get nothing: reduced motion and missing WebGL leave the plain dotted black. */
export default function HeroSmoke({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    } catch {
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const smoke = createSmoke(renderer, container, { dpr, intensity: 0.85 });

    const resize = () => {
      const r = container.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      renderer.setSize(r.width, r.height, false);
      smoke.resize(r.width, r.height);
    };

    let raf = 0;
    let last = 0;
    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((time - (last || time)) / 16.667, 3);
      last = time;
      smoke.drive(time, dt);
      smoke.draw();
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return stop();
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    });
    io.observe(container);
    smoke.listen();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      smoke.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={containerRef} aria-hidden className={className} />;
}
