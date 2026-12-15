"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, LOADER_DONE_EVENT, prefersReducedMotion } from "@/lib/motion";

export default function Loader() {
	const rootRef = useRef<HTMLDivElement>(null);
	const countRef = useRef<HTMLSpanElement>(null);
	const barRef = useRef<HTMLSpanElement>(null);
	const [done, setDone] = useState(false);

	useEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		const reduced = prefersReducedMotion();
		document.body.style.overflow = "hidden";
		let cancelled = false;
		let fallback: ReturnType<typeof setTimeout> | undefined;
		let onLoad: (() => void) | undefined;

		const ctx = gsap.context(() => {
			const counter = { v: 0 };
			const render = () => {
				if (countRef.current) countRef.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
				gsap.set(barRef.current, { scaleX: counter.v / 100 });
			};

			const fill = reduced
				? null
				: gsap.to(counter, { v: 90, duration: 1.6, ease: "power2.inOut", onUpdate: render });

			const loaded = new Promise<void>((resolve) => {
				fallback = setTimeout(resolve, 3000);
				onLoad = () => resolve();
				if (document.readyState === "complete") resolve();
				else window.addEventListener("load", onLoad, { once: true });
			});
			const filled = fill ? new Promise<void>((resolve) => fill.eventCallback("onComplete", resolve)) : Promise.resolve();

			const finish = () => {
				document.body.style.overflow = "";
				setDone(true);
			};
			const markLoaded = () => {
				document.documentElement.dataset.loaded = "true";
				window.dispatchEvent(new Event(LOADER_DONE_EVENT));
			};

			Promise.all([loaded, filled]).then(() => {
				if (cancelled) return;
				const tl = gsap.timeline({ onComplete: finish });
				if (reduced) {
					tl.add(markLoaded).to(root, { autoAlpha: 0, duration: 0.3 });
					return;
				}
				tl.to(counter, { v: 100, duration: 0.4, ease: "power2.out", onUpdate: render })
					.to(".ld-mask > *", { yPercent: -110, duration: 0.6, ease: "expo.in", stagger: 0.05 })
					.add(markLoaded)
					.to(root, { yPercent: -100, duration: 1, ease: "expo.inOut" });
			});
		}, root);

		return () => {
			cancelled = true;
			if (fallback) clearTimeout(fallback);
			if (onLoad) window.removeEventListener("load", onLoad);
			document.body.style.overflow = "";
			ctx.revert();
		};
	}, []);

	return (
		<>
			<noscript>
				<style>{"[data-loader]{display:none}"}</style>
			</noscript>
			{done ? null : (
				<div
					ref={rootRef}
					data-loader
					aria-hidden
					className="fixed inset-0 z-[200] bg-pure-black text-bone-white"
				>
					<span className="ld-mask absolute left-4 top-4 block overflow-hidden md:left-8 md:top-6">
						<span className="block font-mono text-caption font-semibold uppercase tracking-[0.086em]">
							[TOTALLYNOTISLA]
						</span>
					</span>
					<span className="ld-mask absolute bottom-6 left-4 block overflow-hidden md:bottom-8 md:left-8">
						<span
							ref={countRef}
							className="block pr-[0.1em] font-display text-[clamp(5rem,16vw,14rem)] leading-[0.8] tracking-[-0.06em] tabular-nums"
						>
							000
						</span>
					</span>
					<span className="ld-mask absolute bottom-6 right-4 block overflow-hidden md:bottom-8 md:right-8">
						<span className="block font-mono text-caption uppercase tracking-[0.086em] text-bone-white/60">
							Loading…
						</span>
					</span>
					<div className="absolute inset-x-0 bottom-0 h-px bg-bone-white/15">
						<span ref={barRef} className="block h-full origin-left scale-x-0 bg-bone-white" />
					</div>
				</div>
			)}
		</>
	);
}
