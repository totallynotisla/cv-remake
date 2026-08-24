import Link from "next/link";

export default function FloatingCTA() {
	return (
		<Link
			href="/#contact"
			className="fixed bottom-4 right-4 z-[90] inline-flex items-center gap-2 rounded-pill-lg bg-pure-black text-bone-white border border-bone-white/20 px-4 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] shadow-[0_4px_12px_rgba(0,0,0,0.15)]"
		>
			<span className="flex size-6 items-center justify-center rounded-full bg-bone-white font-mono text-[9px] font-semibold text-obsidian">
				AM
			</span>
			BOOK A CALL ↗
		</Link>
	);
}
