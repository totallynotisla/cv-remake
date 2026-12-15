"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";

const REST_SCALE = 0.15;
const LINK_SCALE = 0.4;

export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const circle = circleRef.current;
    const label = labelRef.current;
    if (!root || !circle || !label) return;
    if (!window.matchMedia("(pointer: fine)").matches || prefersReducedMotion()) return;

    let magnet: HTMLElement | null = null;
    let visible = false;

    const ctx = gsap.context(() => {
      gsap.set(root, { display: "block", autoAlpha: 0 });
      gsap.set(circle, { scale: REST_SCALE });

      const xTo = gsap.quickTo(root, "x", { duration: 0.35, ease: "power3" });
      const yTo = gsap.quickTo(root, "y", { duration: 0.35, ease: "power3" });
      const tween = { duration: 0.4, ease: "power3.out", overwrite: "auto" } as const;

      const releaseMagnet = () => {
        if (!magnet) return;
        gsap.to(magnet, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)", overwrite: "auto" });
        magnet = null;
      };

      const onMove = (e: PointerEvent) => {
        if (!visible) {
          visible = true;
          // Snap to the pointer on first move so the dot does not fly in from the corner.
          gsap.set(root, { x: e.clientX, y: e.clientY });
          gsap.to(root, { autoAlpha: 1, duration: 0.3, overwrite: "auto" });
        }
        xTo(e.clientX);
        yTo(e.clientY);

        const target = e.target instanceof Element ? e.target : null;
        const m = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
        if (m !== magnet) releaseMagnet();
        if (m) {
          magnet = m;
          const rect = m.getBoundingClientRect();
          const dx = e.clientX - (rect.left + rect.width / 2);
          const dy = e.clientY - (rect.top + rect.height / 2);
          gsap.to(m, { x: dx * 0.3, y: dy * 0.3, duration: 0.4, ease: "power3.out", overwrite: "auto" });
        }
      };

      const onOver = (e: PointerEvent) => {
        const target = e.target instanceof Element ? e.target : null;
        const t = target?.closest<HTMLElement>("[data-cursor], a, button") ?? null;
        if (t?.dataset.cursor === "view") {
          gsap.to(circle, { scale: 1, ...tween });
          gsap.to(label, { autoAlpha: 1, ...tween });
        } else if (t) {
          gsap.to(circle, { scale: LINK_SCALE, ...tween });
          gsap.to(label, { autoAlpha: 0, ...tween });
        } else {
          gsap.to(circle, { scale: REST_SCALE, ...tween });
          gsap.to(label, { autoAlpha: 0, ...tween });
        }
      };

      const onLeave = () => {
        releaseMagnet();
        gsap.to(root, { autoAlpha: 0, duration: 0.3, overwrite: "auto" });
      };
      const onEnter = () => {
        if (visible) gsap.to(root, { autoAlpha: 1, duration: 0.3, overwrite: "auto" });
      };

      const html = document.documentElement;
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      html.addEventListener("pointerleave", onLeave);
      html.addEventListener("pointerenter", onEnter);

      return () => {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerover", onOver);
        html.removeEventListener("pointerleave", onLeave);
        html.removeEventListener("pointerenter", onEnter);
        if (magnet) gsap.set(magnet, { clearProps: "x,y" });
        magnet = null;
      };
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[150] hidden mix-blend-difference"
    >
      <div
        ref={circleRef}
        className="-ml-10 -mt-10 flex size-20 items-center justify-center rounded-full bg-bone-white"
      >
        <span
          ref={labelRef}
          className="font-mono text-caption font-semibold uppercase tracking-[0.086em] text-pure-black opacity-0"
        >
          View
        </span>
      </div>
    </div>
  );
}
