import { Circle } from "lucide-react";
import type { Status } from "@/app/data";
import { cn } from "@/lib/utils";

/** Statuses that count as "live": they carry the lavender presence dot. */
export const LIVE_STATUSES: readonly Status[] = ["active", "on-going", "maintained"];

export const isLiveStatus = (status: Status) => LIVE_STATUSES.includes(status);

interface StatusTagProps {
  status: Status;
  /** `light` sits on bone-white surfaces, `dark` on black or over imagery. */
  tone?: "light" | "dark";
  className?: string;
}

export default function StatusTag({ status, tone = "light", className }: StatusTagProps) {
  const live = isLiveStatus(status);
  const color =
    tone === "light" ? (live ? "text-obsidian" : "text-obsidian/45") : live ? "text-bone-white" : "text-bone-white/60";

  return (
    // Joined by hand: tailwind-merge reads `text-caption` as a colour and would drop it next to `text-obsidian`.
    <span
      className={["inline-flex items-center gap-1.5 font-mono text-caption uppercase tracking-[0.086em]", color, className]
        .filter(Boolean)
        .join(" ")}
    >
      <Circle
        aria-hidden
        className={cn("size-2", live ? "fill-lavender text-lavender" : "fill-transparent text-current")}
      />
      {`[${status}]`}
    </span>
  );
}
