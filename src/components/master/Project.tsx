import type { ProjectType } from "@/app/data";
import { Button } from "../ui/button";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Props = {
    data: ProjectType;
};

export default function ProjectCard({ data }: Props) {
    return (
        <article data-reveal className="flex flex-col gap-3 w-full">
            <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-mono text-sm font-medium text-obsidian">{data.name}</h3>
                {data.year && <span className="font-mono text-sm font-medium text-obsidian/70">{data.year}</span>}
            </div>
            <Image src={data.thumbnail} width={800} height={600} alt={data.name} title={data.name} className="w-full h-auto rounded-image border border-pure-black" />
            <p className="font-sans text-body text-obsidian/70">{data.description}</p>
            <Button variant="outline" className="mr-auto">
                <Link href={`/projects/${data.detailHref}`} className="flex items-center gap-2">VIEW DETAILS <ArrowRight /></Link>
            </Button>
        </article>
    );
}
