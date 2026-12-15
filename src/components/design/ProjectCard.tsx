import type { ReactNode } from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"

interface ProjectCardProps {
  name: string
  year: string
  image?: string
  alt?: string
  children?: ReactNode
  className?: string
}

export default function ProjectCard({
  name,
  year,
  image,
  alt,
  children,
  className,
}: ProjectCardProps) {
  return (
    <div className={cn(className)}>
      <div className="flex items-baseline justify-between gap-1">
        <span className="font-mono text-sm font-medium">{name}</span>
        <span className="font-mono text-sm font-medium">{year}</span>
      </div>
      {image ? (
        <Image
          src={image}
          alt={alt ?? name}
          width={800}
          height={600}
          className="w-full h-auto rounded-image border border-pure-black"
        />
      ) : null}
      {children}
    </div>
  )
}
