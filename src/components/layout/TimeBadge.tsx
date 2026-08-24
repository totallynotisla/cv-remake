"use client";

import { useEffect, useState } from "react";

export default function TimeBadge() {
	const [time, setTime] = useState<string | null>(null);

	useEffect(() => {
		const fmt = () =>
			new Intl.DateTimeFormat("en-AU", {
				timeZone: "Australia/Melbourne",
				hour: "numeric",
				minute: "2-digit",
				hour12: true,
			}).format(new Date());
		setTime(fmt());
		const id = setInterval(() => setTime(fmt()), 30000);
		return () => clearInterval(id);
	}, []);

	return (
		<span className="bg-acid-lime text-obsidian rounded-full border border-obsidian px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.086em]">
			MEL(AU) {time ?? "--:--"}
		</span>
	);
}
