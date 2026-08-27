import Link from "next/link";
import { Phone } from "lucide-react";

export default function FloatingCTA() {
	return (
		<Link
			href="/#contact"
			className="fixed right-4 bottom-4 z-[90] inline-flex items-center gap-2 rounded-[4px] border border-pure-black bg-bone-white px-4 py-1 font-mono text-[11px] font-semibold tracking-[0.086em] text-obsidian uppercase"
		>
			<span className="flex size-6 items-center justify-center bg-pure-black font-mono text-[9px] font-semibold text-bone-white">
			</span>
			BOOK A CALL <Phone className="size-3.5" />
		</Link>
	);
}