"use client"

import { Copy } from "lucide-react"

import { cn } from "@/lib/utils"

interface OutlinedActionButtonProps {
  value: string
  label?: string
  className?: string
}

export default function OutlinedActionButton({
  value,
  label,
  className,
}: OutlinedActionButtonProps) {
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(value).catch(() => {})
      }}
      className={cn(
        "inline-flex items-center gap-2 rounded-ui border border-obsidian dark:border-bone-white bg-transparent px-4 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian dark:text-bone-white hover:opacity-80 transition-opacity",
        className
      )}
    >
      {label ?? value}
      <Copy className="size-3.5" />
    </button>
  )
}
