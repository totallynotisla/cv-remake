import { ArrowDown } from "lucide-react";

export default function ScrollIndicator() {
	return (
		<div className="flex justify-center pb-4">
			<span className="font-mono text-[10px] font-semibold uppercase tracking-[0.109em] text-obsidian dark:text-bone-white inline-flex items-center gap-1.5">
				SCROLL <ArrowDown className="size-3" />
			</span>
		</div>
	);
}
