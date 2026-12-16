import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ProjectType } from "@/app/data";
import StatusTag from "@/components/design/StatusTag";
import { cn } from "@/lib/utils";

const MAX_TECH = 4;

interface ProjectTileProps {
  project: ProjectType;
  /** Display number, already padded (e.g. "01"). */
  index: string;
  className?: string;
}

/** Grid card for the projects index: rounded media on top, editorial meta underneath. */
export default function ProjectTile({ project, index, className }: ProjectTileProps) {
  const extra = project.Techstacks.length - MAX_TECH;

  return (
    <Link
      href={`/projects/${project.detailHref}`}
      data-cursor="view"
      className={cn("group flex flex-col gap-5", className)}
    >
      <div className="pi-media relative aspect-[4/3] overflow-hidden rounded-image bg-fog">
        <Image
          src={project.thumbnail}
          alt={project.name}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-pure-black/50 via-transparent to-transparent" />

        <span className="absolute left-6 top-6 font-mono text-caption uppercase tracking-[0.086em] tabular-nums text-bone-white/80">
          {index}
        </span>
        <StatusTag status={project.status} tone="dark" className="absolute right-6 top-6" />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-[clamp(1.5rem,2.4vw,2.25rem)] leading-[0.95] tracking-[-0.04em] text-obsidian">
            {project.name}
          </h3>
          <span
            aria-hidden
            className="mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-obsidian/15 text-obsidian transition-colors duration-300 group-hover:border-obsidian group-hover:bg-obsidian group-hover:text-bone-white"
          >
            <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" />
          </span>
        </div>

        <p className="line-clamp-2 max-w-prose font-sans text-body text-obsidian/60">{project.description}</p>

        <ul className="flex flex-wrap items-center gap-2">
          {project.Techstacks.slice(0, MAX_TECH).map((t) => (
            <li
              key={t.name}
              className="rounded-full border border-obsidian/15 px-3 py-1 font-mono text-caption uppercase tracking-[0.086em] text-obsidian/70"
            >
              {t.name}
            </li>
          ))}
          {extra > 0 && (
            <li className="px-1 font-mono text-caption uppercase tracking-[0.086em] text-obsidian/45">+{extra}</li>
          )}
        </ul>
      </div>
    </Link>
  );
}
