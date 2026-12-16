"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, type ComponentType } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** Where the shape sits inside the canvas, in CSS px. */
export type SwarmLayout = (width: number, height: number) => { cx: number; cy: number; size: number };

export type ShapeSwarmHandle = {
  /** Morphs the swarm into `shapes[index]`; `-1` scatters it into a loose drifting cloud. */
  setShape: (index: number) => void;
};

type ShapeSwarmProps = {
  /** Components that each render one <svg>: lucide icons are stroked, filled paths (e.g. a logo) are filled. */
  shapes: ComponentType[];
  layout: SwarmLayout;
  /** Particle count at >= 1024 px wide; narrower canvases get half. */
  count?: number;
  color?: string;
  className?: string;
};

/** Raster size the icon strokes are sampled at. */
const RASTER = 240;
/** Stroke width per 24 viewBox units; thicker than lucide's own 2 so the swarm reads as a silhouette. */
const STROKE = 2.6;
/** Share of particles that drift as loose dust around the shape instead of sitting on it. */
const DUST = 0.1;
const MOUSE_RADIUS = 110;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Current and previous targets, normalised to the shape box (-0.5..0.5). */
  nx: number;
  ny: number;
  ox: number;
  oy: number;
  /** Time (ms) this particle leaves its previous target for the new one. */
  release: number;
  seed: number;
  /** Swirl direction while flying, so the flock arcs instead of travelling in straight lines. */
  dir: 1 | -1;
};

const ShapeSwarm = forwardRef<ShapeSwarmHandle, ShapeSwarmProps>(function ShapeSwarm(
  { shapes, layout, count = 3600, color = "#A594C4", className },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const iconsRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<ShapeSwarmHandle>({ setShape: () => {} });
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  useImperativeHandle(ref, () => ({ setShape: (i) => apiRef.current.setShape(i) }), []);

  useEffect(() => {
    // Reduced motion: freeze into the first shape, no animation loop.
    const still = prefersReducedMotion();
    const canvas = canvasRef.current;
    const icons = iconsRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !icons || !ctx) return;

    const targets = [...icons.querySelectorAll("svg")].map(sampleIcon);
    const cloud = (n: number) => {
      const pts = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(-2 * Math.log(Math.random() + 1e-6)) * 0.22;
        pts[i * 2] = Math.cos(a) * r * 1.3;
        pts[i * 2 + 1] = Math.sin(a) * r;
      }
      return pts;
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let box = { cx: 0, cy: 0, size: 0 };
    let particles: Particle[] = [];
    let shape = -1;

    const pick = (pts: Float32Array, n: number, i: number) => {
      // Dust: a loose halo around the silhouette, like stragglers from the flock.
      if (i < n * DUST) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.35 + Math.random() * 0.4;
        return [Math.cos(a) * r, Math.sin(a) * r * 0.8];
      }
      const k = Math.floor(Math.random() * (pts.length / 2)) * 2;
      return [pts[k] + (Math.random() - 0.5) * 0.006, pts[k + 1] + (Math.random() - 0.5) * 0.006];
    };

    const assign = (index: number, now: number, stagger: boolean) => {
      const n = particles.length;
      const pts = index >= 0 && targets[index] ? targets[index] : cloud(n);
      particles.forEach((p, i) => {
        const [x, y] = pick(pts, n, i);
        p.ox = p.nx;
        p.oy = p.ny;
        p.nx = x;
        p.ny = y;
        // Peel off left to right with some noise, so the flock leaves as a sweeping wave.
        p.release = stagger ? now + (p.ox + 0.5) * 420 + p.seed * 260 : now;
        p.dir = Math.random() < 0.5 ? 1 : -1;
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      box = layoutRef.current(width, height);
      const n = width >= 1024 ? count : Math.round(count / 2);
      if (particles.length !== n) {
        particles = Array.from({ length: n }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0,
          vy: 0,
          nx: 0,
          ny: 0,
          ox: 0,
          oy: 0,
          release: 0,
          seed: Math.random(),
          dir: 1,
        }));
        assign(shape, 0, false);
        particles.forEach((p) => {
          p.ox = p.nx;
          p.oy = p.ny;
        });
      }
    };

    const mouse = { x: -1e4, y: -1e4, active: false };
    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      // Three alpha buckets keep the fill-style changes to three per frame.
      for (let b = 0; b < 3; b++) {
        ctx.globalAlpha = 0.4 + b * 0.3;
        for (let i = b; i < particles.length; i += 3) {
          const p = particles[i];
          ctx.fillRect(p.x, p.y, 1.8, 1.8);
        }
      }
      ctx.globalAlpha = 1;
    };

    const snap = () => {
      particles.forEach((p) => {
        p.x = box.cx + p.nx * box.size;
        p.y = box.cy + p.ny * box.size;
      });
      draw();
    };

    let raf = 0;
    let last = 0;
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min((now - (last || now)) / 16.667, 3);
      last = now;
      const t = now / 1000;
      const { cx, cy, size } = box;
      const scattered = shape < 0;
      const r2 = MOUSE_RADIUS * MOUSE_RADIUS;
      const waveAmp = scattered ? Math.min(Math.max(size * 0.07, 16), 36) : Math.min(Math.max(size * 0.012, 3), 6.5);
      const wanderAmp = scattered ? waveAmp * 0.7 : waveAmp * 0.4;
      const damp = Math.pow(0.86, dt);

      const dustCount = particles.length * DUST;
      const dustAmp = Math.min(Math.max(size * 0.06, 14), 32);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const leaving = now < p.release;
        const ux = leaving ? p.ox : p.nx;
        const uy = leaving ? p.oy : p.ny;
        // Idle drift: a travelling wave shared by neighbours (so the silhouette sways as one body)
        // plus a smaller per-particle wander. The cloud and the dust halo roam far more than a formed shape.
        const loose = scattered || i < dustCount;
        const wave = scattered ? waveAmp : loose ? dustAmp * 0.6 : waveAmp;
        const wander = scattered ? wanderAmp : loose ? dustAmp : wanderAmp;
        const sx = p.seed * 40;
        const sy = p.seed * 25;
        const wf = 0.45 + p.seed * 0.5;
        const dxo =
          Math.sin(t * 0.55 + uy * 3.4 + ux * 1.6) * wave +
          Math.sin(t * wf + sx) * wander;
        const dyo =
          Math.cos(t * 0.48 + ux * 3.1 - uy * 1.8) * wave +
          Math.cos(t * (wf * 0.9) + sy) * wander;
        const tx = cx + ux * size + dxo;
        const ty = cy + uy * size + dyo;
        const dx = tx - p.x;
        const dy = ty - p.y;
        const dist = Math.hypot(dx, dy);
        const flying = Math.min(dist / 180, 1);

        let ax = dx * 0.011 - dy * 0.006 * p.dir * flying;
        let ay = dy * 0.011 + dx * 0.006 * p.dir * flying;
        // Shared flow field: neighbours get similar pushes, which reads as flocking.
        ax += Math.sin(p.y * 0.006 + t * 1.3) * 0.35 * flying;
        ay += Math.cos(p.x * 0.006 + t * 1.1) * 0.35 * flying;

        if (mouse.active) {
          const mx = p.x - mouse.x;
          const my = p.y - mouse.y;
          const m2 = mx * mx + my * my;
          if (m2 < r2 && m2 > 0.01) {
            const m = Math.sqrt(m2);
            const f = (1 - m / MOUSE_RADIUS) * 2.4;
            ax += (mx / m) * f;
            ay += (my / m) * f;
          }
        }

        p.vx = (p.vx + ax * dt) * damp;
        p.vy = (p.vy + ay * dt) * damp;
        const sp = Math.hypot(p.vx, p.vy);
        if (sp > 16) {
          p.vx *= 16 / sp;
          p.vy *= 16 / sp;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      draw();
    };

    const start = () => {
      if (still || raf) return;
      last = 0;
      raf = requestAnimationFrame(step);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    if (still) {
      shape = 0;
      assign(0, 0, false);
      snap();
    }

    apiRef.current = {
      setShape: (index) => {
        if (still || index === shape) return;
        shape = index;
        assign(index, performance.now(), true);
      },
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (still) snap();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    if (!still) {
      io.observe(canvas);
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      apiRef.current = { setShape: () => {} };
    };
  }, [count, color]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className={className} />
      <div ref={iconsRef} hidden aria-hidden>
        {shapes.map((Icon, i) => (
          <Icon key={i} />
        ))}
      </div>
    </>
  );
});

export default ShapeSwarm;

/** Draws a rendered <svg> onto a canvas and returns its inked pixels, normalised to -0.5..0.5. */
function sampleIcon(svg: SVGSVGElement): Float32Array {
  const c = document.createElement("canvas");
  c.width = RASTER;
  c.height = RASTER;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return new Float32Array(0);

  // Each element is filled and/or stroked the way its computed style says, so stroke icons and
  // filled marks both sample correctly.
  const fills = new Path2D();
  const strokes = new Path2D();
  for (const el of svg.querySelectorAll("path, circle, ellipse, rect, line, polyline, polygon")) {
    const n = (a: string) => Number(el.getAttribute(a) ?? 0);
    const sub = new Path2D();
    switch (el.tagName) {
      case "path":
        sub.addPath(new Path2D(el.getAttribute("d") ?? ""));
        break;
      case "circle":
        sub.arc(n("cx"), n("cy"), n("r"), 0, Math.PI * 2);
        break;
      case "ellipse":
        sub.ellipse(n("cx"), n("cy"), n("rx"), n("ry"), 0, 0, Math.PI * 2);
        break;
      case "rect":
        sub.roundRect(n("x"), n("y"), n("width"), n("height"), n("rx"));
        break;
      case "line":
        sub.moveTo(n("x1"), n("y1"));
        sub.lineTo(n("x2"), n("y2"));
        break;
      default: {
        const pts = (el.getAttribute("points") ?? "").trim().split(/[\s,]+/).map(Number);
        for (let i = 0; i + 1 < pts.length; i += 2) {
          if (i === 0) sub.moveTo(pts[i], pts[i + 1]);
          else sub.lineTo(pts[i], pts[i + 1]);
        }
        if (el.tagName === "polygon") sub.closePath();
      }
    }
    const style = getComputedStyle(el);
    if (style.fill !== "none") fills.addPath(sub);
    if (style.stroke !== "none") strokes.addPath(sub);
  }

  const vb = svg.viewBox.baseVal;
  const span = Math.max(vb?.width || 24, vb?.height || 24);
  const pad = span / 24;
  const k = RASTER / (span + pad * 2);
  g.setTransform(k, 0, 0, k, (pad - (vb?.x ?? 0)) * k, (pad - (vb?.y ?? 0)) * k);
  g.fill(fills);
  g.lineWidth = (STROKE * span) / 24;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.stroke(strokes);

  const data = g.getImageData(0, 0, RASTER, RASTER).data;
  const out: number[] = [];
  for (let y = 0; y < RASTER; y++) {
    for (let x = 0; x < RASTER; x++) {
      if (data[(y * RASTER + x) * 4 + 3] > 128) out.push(x / RASTER - 0.5, y / RASTER - 0.5);
    }
  }
  return new Float32Array(out);
}
