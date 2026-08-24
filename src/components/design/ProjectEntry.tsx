import Image from "next/image"
import Link from "next/link"

import type { ProjectType } from "@/app/data"
import { cn } from "@/lib/utils"

interface ProjectEntryProps {
  data: ProjectType
  index: number
  featured?: boolean
  className?: string
}

export default function ProjectEntry({
  data,
  index,
  featured = false,
  className,
}: ProjectEntryProps) {
  const stackNames = data.Techstacks.slice(0, 3)
    .map((t) => t.name)
    .join(" / ")

  return (
    <article
      data-reveal
      className={cn(
        "flex flex-col gap-6 py-16 border-t border-pure-black",
        className
      )}
    >
      {featured ? (
        <div className="grid grid-cols-2 gap-4 phone:grid-cols-1">
          <div className="bg-fog rounded-t-image rounded-b-image p-4">
            <Image
              src={data.thumbnail}
              width={800}
              height={1000}
              alt={data.name}
              className="w-full h-auto rounded-image"
            />
          </div>
          <div className="relative">
            <Image
              src={data.image || data.thumbnail}
              width={800}
              height={600}
              alt={data.name}
              className="w-full h-auto rounded-image border border-pure-black"
            />
            <div className="absolute bottom-3 left-3 right-3 bg-obsidian/90 p-3 flex items-center justify-between rounded-ui">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white">
                {data.name}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.086em] text-bone-white/70">
                {data.status}
              </span>
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex items-baseline justify-between gap-4">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.109em] text-obsidian">
          {`0${index + 1} — TODAY`}
        </span>
        {data.year ? (
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.086em] text-obsidian/60">
            {data.year}
          </span>
        ) : null}
      </div>

      <h3 className="font-display text-heading uppercase leading-none tracking-[0.042em] text-obsidian">
        {data.name}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <p className="font-sans text-body leading-relaxed text-obsidian/70 max-w-prose">
          {data.description}
        </p>
        {stackNames ? (
          <div className="flex flex-wrap gap-2 justify-end md:justify-self-end">
            <span className="rounded-full bg-acid-lime text-obsidian px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.086em]">
              {stackNames}
            </span>
          </div>
        ) : null}
      </div>

      <Link
        href={`/projects/${data.detailHref}`}
        className="font-mono text-[11px] font-semibold uppercase tracking-[0.109em] text-obsidian hover:opacity-70 transition self-start"
      >
        Read full case study ↗
      </Link>
    </article>
  )
}
