"use client";

import { useEffect, useState } from "react";

export default function TimeBadge() {
	const [time, setTime] = useState<string | null>(null);

	useEffect(() => {
		const fmt = () =>
			new Intl.DateTimeFormat("id-ID", {
				timeZone: "Asia/Makassar",
				hour: "numeric",
				minute: "2-digit",
				hour12: true,
			}).format(new Date());
		setTime(fmt());
		const id = setInterval(() => setTime(fmt()), 30000);
		return () => clearInterval(id);
	}, []);

	return (
		<span className="border border-bone-white/30 text-bone-white bg-transparent rounded-[4px] px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.086em]">
			WITA(ID) {time ?? "--:--"}
		</span>
	);
}
