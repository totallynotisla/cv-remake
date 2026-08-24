import { Cog, Paintbrush, Palette } from "lucide-react";

import Techstacks from "@/components/master/Techstacks";
import BracketTag from "@/components/design/BracketTag";
import SectionHeading from "@/components/design/SectionHeading";

export default function ServicesBlock() {
	return (
		<section id="techstacks" className="bg-fog py-20">
			<div className="container flex flex-col gap-12">
				<div className="flex flex-col gap-4" data-reveal>
					<SectionHeading as="h2">SERVICES</SectionHeading>
					<BracketTag>TECHSTACKS & TOOLS</BracketTag>
				</div>
				<Techstacks />
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6" data-reveal>
					<div className="border border-pure-black rounded-image bg-bone-white p-6 flex flex-col gap-3">
						<Palette className="size-6 text-obsidian" />
						<span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian">
							Developer
						</span>
						<p className="font-sans text-body text-obsidian/70">
							I create dynamic web applications using React, Next.js, and Node.js, building full-featured
							applications from scratch.
						</p>
					</div>
					<div className="border border-pure-black rounded-image bg-bone-white p-6 flex flex-col gap-3">
						<Paintbrush className="size-6 text-obsidian" />
						<span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian">
							Design
						</span>
						<p className="font-sans text-body text-obsidian/70">
							I craft visually appealing and user-friendly interfaces, ensuring a seamless user experience.
						</p>
					</div>
					<div className="border border-pure-black rounded-image bg-bone-white p-6 flex flex-col gap-3">
						<Cog className="size-6 text-obsidian" />
						<span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian">
							Algorithm
						</span>
						<p className="font-sans text-body text-obsidian/70">
							I excel in problem-solving and algorithm design, optimizing code for performance and efficiency.
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}