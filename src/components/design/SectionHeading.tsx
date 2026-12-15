import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface SectionHeadingProps {
  children: ReactNode
  size?: "lg" | "sm"
  as?: "h1" | "h2" | "h3"
  className?: string
}

export default function SectionHeading({
  children,
  size = "lg",
  as: Comp = "h2",
  className,
}: SectionHeadingProps) {
  return (
    <Comp
      className={cn(
        "font-display uppercase leading-none tracking-[0.042em] text-obsidian dark:text-bone-white",
        size === "lg" ? "text-heading" : "text-heading-sm",
        className
      )}
    >
      {children}
    </Comp>
  )
}
