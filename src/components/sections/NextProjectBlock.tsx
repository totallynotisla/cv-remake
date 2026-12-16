import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProjectType } from "@/app/data";

export default function NextProjectBlock({ project }: { project: ProjectType }) {
  return (
    <section aria-label="Next project" className="bg-bone-white text-obsidian">
      <div className="container py-14 md:py-20">
        <Link
          href={`/projects/${project.detailHref}`}
          className="group flex items-center gap-5 focus-visible:outline-obsidian focus-visible:outline-offset-4 active:opacity-75 md:gap-10"
        >
          <div className="relative hidden aspect-[8/5] w-1/5 shrink-0 overflow-hidden rounded-2xl md:block">
            <Image
              src={project.thumbnail}
              fill
              alt=""
              sizes="(min-width: 1280px) 252px, 20vw"
              className="object-cover duration-500 motion-safe:transition-transform motion-safe:group-hover:scale-[1.03]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <span className="font-mono text-xs text-obsidian/70">Next project</span>
            <h2 className="mt-3 min-w-0 text-balance break-words font-display text-[clamp(1.625rem,4.5vw,4.5rem)] leading-none tracking-[-0.04em]">
              {project.name}
            </h2>
          </div>
          <ArrowRight aria-hidden strokeWidth={1.4} className="size-9 shrink-0 duration-300 motion-safe:transition-transform motion-safe:group-hover:translate-x-1 md:size-16" />
        </Link>
      </div>
    </section>
  );
}
