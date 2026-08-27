import Image from "next/image"
import Link from "next/link"

import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

interface VideoWatchCardProps {
  label: string
  year: string
  thumbnail?: string
  href?: string
  className?: string
}

export default function VideoWatchCard({
  label,
  year,
  thumbnail,
  href,
  className,
}: VideoWatchCardProps) {
  return (
    <div
      className={cn(
        "w-[180px] rounded-ui border border-obsidian dark:border-bone-white overflow-hidden bg-transparent shadow-[0_2px_8px_rgba(0,0,0,0.08)]",
        className
      )}
    >
      {thumbnail ? (
        <Image
          src={thumbnail}
          alt={label}
          width={180}
          height={180}
          className="aspect-square object-cover"
        />
      ) : (
        <div className="bg-fog aspect-square" />
      )}
      <div className="flex items-center justify-between p-2">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.086em]">
          {`[${label}] [${year}]`}
        </span>
        {href ? (
          <Link
            href={href}
            className="font-mono text-[10px] font-medium uppercase tracking-[0.086em] inline-flex items-center gap-1"
          >
            [WATCH] <ArrowUpRight className="size-3" />
          </Link>
        ) : null}
      </div>
    </div>
  )
}
