"use client";

import { Data } from "../../data";
import { redirect } from "next/navigation";
import Image from "next/image";
import TechItem from "@/components/master/TechItem";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Gallery from "@/components/master/Gallery";
import BracketTag from "@/components/design/BracketTag";
import SectionHeading from "@/components/design/SectionHeading";

const ProjectDetail = ({ params }: { params: { detail: string } }) => {
	const { detail } = params;
	const data = Data.find((project) => project.detailHref === detail);
	if (!data) redirect("/projects");

	return (
		<main className="pt-32 pb-20 px-4 flex flex-col gap-12">
			<div data-reveal="" className="flex flex-col gap-4">
				<BracketTag>PROJECT</BracketTag>
				<h1 className="font-display text-heading uppercase leading-none tracking-[0.042em] text-obsidian">
					{data.name}
				</h1>
				<p className="font-sans text-body text-obsidian/70">{data.description}</p>
				<p className="font-sans text-body text-obsidian/70">{data.longDescription}</p>
			</div>

			<div data-reveal="" data-reveal-delay="100">
				<Image
					className="w-full max-w-[40rem] h-auto rounded-image border border-pure-black"
					alt={data.name}
					src={data.thumbnail}
					width={500}
					height={500}
				/>
			</div>

			<div data-reveal="" data-reveal-delay="200" className="grid grid-cols-1 md:grid-cols-3 gap-8">
				<div className="flex flex-col gap-1">
					<span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em]">
						STATUS
					</span>
					<span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em]">
						{data.status}
					</span>
				</div>
				<div className="flex flex-col gap-1">
					<span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em]">
						TECHSTACKS
					</span>
					<div className="flex flex-wrap gap-2">
						{data.Techstacks.map((e) => (
							<TechItem key={e.name} title={e.name}>
								{e.icon}
							</TechItem>
						))}
					</div>
				</div>
				<div className="flex flex-col gap-1">
					<span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em]">
						SOURCE
					</span>
					{data.href === "PRIVATE" ? (
						<span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em]">
							PRIVATE
						</span>
					) : (
						<Button variant="outline" asChild>
							<Link href={data.href} target="_blank" className="inline-flex items-center gap-1.5">
								OPEN <ArrowUpRight className="size-4" />
							</Link>
						</Button>
					)}
				</div>
			</div>

			<div data-reveal="" data-reveal-delay="200" className="flex flex-col gap-6">
				<SectionHeading as="h2" size="sm">
					GALLERY
				</SectionHeading>
				<Gallery data={data.gallery.map((e, i) => ({ src: e, alt: `${data.name}-${i + 1}` }))} />
			</div>
		</main>
	);
};

export default ProjectDetail;
