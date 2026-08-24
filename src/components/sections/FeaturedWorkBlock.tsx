import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

import HeroImage from "@/public/assets/hero-image.png";
import type { ProjectType } from "@/app/data";

import BracketTag from "@/components/design/BracketTag";
import ProjectEntry from "@/components/design/ProjectEntry";
import SectionHeading from "@/components/design/SectionHeading";

type Props = {
	featured: ProjectType;
	entries: ProjectType[];
};

export default function FeaturedWorkBlock({ featured, entries }: Props) {
	return (
		<section id="projects" className="bg-bone-white py-20">
			<div className="container flex flex-col gap-16">
				<div className="flex flex-col gap-4" data-reveal>
					<SectionHeading as="h2">FEATURED WORK</SectionHeading>
					<BracketTag>SELECTED PROJECTS</BracketTag>
				</div>

				<div className="flex flex-col gap-8">
					<div className="grid grid-cols-2 gap-8 phone:grid-cols-1">
						<div className="bg-fog rounded-image p-4" data-reveal>
							<Image
								src={HeroImage}
								alt="Hero"
								title="profile"
								className="w-full h-auto rounded-image"
							/>
						</div>
						<div className="relative" data-reveal data-reveal-delay="100">
							<Image
								src={featured.thumbnail}
								alt={featured.name}
								width={480}
								height={480}
								className="w-full h-auto rounded-image border border-pure-black"
							/>
							<div className="bg-obsidian/90 absolute bottom-2 left-2 right-2 p-3 flex items-center justify-between">
								<span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white">
									{featured.name}
								</span>
								<span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white">
									{featured.status}
								</span>
							</div>
						</div>
					</div>

					<div
						className="flex justify-between items-end gap-8 phone:flex-col phone:items-start"
						data-reveal
						data-reveal-delay="200"
					>
						<div className="flex flex-col gap-4">
							<p className="font-sans text-body text-obsidian/70 max-w-prose">
								{featured.description}
							</p>
							<Link
								href={`/projects/${featured.detailHref}`}
								className="font-mono text-[11px] font-semibold uppercase tracking-[0.109em] text-obsidian hover:opacity-70"
							>
								READ FULL CASE STUDY ↗
							</Link>
						</div>
						<div className="flex items-center gap-2">
							<span className="size-1.5 rounded-full bg-obsidian/40" />
							<span className="size-1.5 rounded-full bg-obsidian" />
							<span className="size-1.5 rounded-full bg-obsidian/40" />
						</div>
					</div>
				</div>

				<div className="flex flex-col gap-16">
					{entries.map((project, index) => (
						<ProjectEntry key={project.detailHref} data={project} index={index + 1} />
					))}
				</div>

				<div className="flex justify-center" data-reveal>
					<Button asChild>
						<Link href="/projects">VIEW ALL PROJECTS</Link>
					</Button>
				</div>
			</div>
		</section>
	);
}