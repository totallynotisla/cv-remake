"use client";

import { useEffect, useState } from "react";

export default function Loader() {
	const [done, setDone] = useState(false);

	useEffect(() => {
		const fallback = setTimeout(() => setDone(true), 3000);
		const onLoad = () => setDone(true);
		if (document.readyState === "complete") onLoad();
		else window.addEventListener("load", onLoad);
		return () => {
			clearTimeout(fallback);
			window.removeEventListener("load", onLoad);
		};
	}, []);

	useEffect(() => {
		document.body.style.overflow = done ? "" : "hidden";
	}, [done]);

	return (
		<div
			aria-hidden={done}
			className={`fixed inset-0 z-[200] flex items-center justify-center bg-pure-black transition-opacity duration-500 ${
				done ? "opacity-0 pointer-events-none" : "opacity-100"
			}`}
		>
			<div className="flex flex-col items-center gap-3">
				<span className="font-display text-3xl text-bone-white animate-pulse">AN</span>
				<span className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-bone-white/70">
					LOADING
				</span>
			</div>
		</div>
	);
}