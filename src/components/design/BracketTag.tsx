import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface BracketTagProps {
  children: ReactNode
  className?: string
}

export default function BracketTag({ children, className }: BracketTagProps) {
  return (
    <span
      className={cn(
        "font-mono text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian dark:text-bone-white",
        className
      )}
    >
      {`[${children}]`}
    </span>
  )
}
