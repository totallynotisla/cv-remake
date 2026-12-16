import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ProjectType } from "@/app/data";
import StatusTag from "@/components/design/StatusTag";

interface ProjectRowProps {
  project: ProjectType;
  /** Display number, already padded (e.g. "01"). */
  index: string;
}

/** Editorial table row for the projects index list view. `data-preview` drives the hover thumbnail. */
export default function ProjectRow({ project, index }: ProjectRowProps) {
  const stack = project.Techstacks.slice(0, 3)
    .map((t) => t.name)
    .join(", ");

  return (
    <Link
      href={`/projects/${project.detailHref}`}
      data-preview={project.detailHref}
      className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-4 py-6 md:grid-cols-[4rem_minmax(0,1fr)_minmax(0,14rem)_10rem_2.25rem] md:py-8"
    >
      <span className="font-mono text-caption uppercase tracking-[0.086em] tabular-nums text-obsidian/40">{index}</span>

      <span className="flex min-w-0 flex-col gap-2">
        <span className="font-display text-[clamp(1.5rem,3.4vw,3rem)] leading-[0.95] tracking-[-0.04em] text-obsidian transition-transform duration-500 ease-out group-hover:translate-x-3">
          {project.name}
        </span>
        <StatusTag status={project.status} className="md:hidden" />
      </span>

      <span className="hidden truncate font-mono text-caption uppercase tracking-[0.086em] text-obsidian/50 md:block">
        {stack}
      </span>

      <StatusTag status={project.status} className="hidden md:inline-flex" />

      <span
        aria-hidden
        className="inline-flex size-9 items-center justify-center justify-self-end rounded-[4px] border border-obsidian/15 text-obsidian transition-colors duration-300 group-hover:border-obsidian group-hover:bg-obsidian group-hover:text-bone-white"
      >
        <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" />
      </span>
    </Link>
  );
}
