import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface SocialLinkProps {
  href: string
  label: string
  icon?: ReactNode
  className?: string
}

export default function SocialLink({
  href,
  label,
  icon,
  className,
}: SocialLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian dark:text-bone-white hover:opacity-70 transition-opacity no-underline",
        className
      )}
    >
      {icon ? <span className="[&_svg]:size-4">{icon}</span> : null}
      <span>{label}</span>
    </a>
  )
}
