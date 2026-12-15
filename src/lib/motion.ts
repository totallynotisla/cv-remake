import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

if (typeof window !== "undefined") {
	gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, ScrambleTextPlugin);
}

export { gsap, ScrollTrigger, SplitText };

export const LOADER_DONE_EVENT = "loader:done";

export function prefersReducedMotion(): boolean {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Runs `cb` once the preloader has finished. Returns a remover. */
export function onLoaderDone(cb: () => void): () => void {
	if (document.documentElement.dataset.loaded === "true") {
		cb();
		return () => {};
	}
	window.addEventListener(LOADER_DONE_EVENT, cb, { once: true });
	return () => window.removeEventListener(LOADER_DONE_EVENT, cb);
}

/** Char-by-char masked rise. Call inside a gsap.context / matchMedia callback so revert() cleans the split. */
export function revealHeading(target: HTMLElement, opts: { start?: string; delay?: number } = {}): SplitText {
	return SplitText.create(target, {
		type: "lines,words,chars",
		mask: "lines",
		autoSplit: true,
		onSplit: (self) =>
			gsap.from(self.chars, {
				yPercent: 110,
				duration: 1,
				ease: "expo.out",
				stagger: 0.025,
				delay: opts.delay ?? 0,
				scrollTrigger: { trigger: target, start: opts.start ?? "top 85%", once: true },
			}),
	});
}
