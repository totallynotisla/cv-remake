"use client";

import { usePathname } from "next/navigation";

export default function CornerTab() {
	if (usePathname() !== "/") return null;

	return (
		<aside className="pointer-events-none fixed right-0 top-1/2 z-[90] -translate-y-1/2 phone:hidden">
			<div className="rotate-90 origin-center border-l border-bone-white/20 py-2 pl-2 font-mono text-caption text-bone-white/40">
				W. HONORS
			</div>
		</aside>
	);
}
