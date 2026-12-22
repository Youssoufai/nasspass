import { CircleCheck, CircleSlash, Clock, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";

export const STATUS = {
  expected: { label: "Expected", icon: Clock, cls: "bg-info-50 text-info-700 ring-info-700/15" },
  checked_in: { label: "Checked In", icon: LogIn, cls: "bg-ok-50 text-ok-700 ring-ok-700/20" },
  checked_out: { label: "Checked Out", icon: CircleCheck, cls: "bg-navy-50 text-ink-muted ring-ink/10" },
  cancelled: { label: "Cancelled", icon: CircleSlash, cls: "bg-danger-50 text-danger-700 ring-danger-700/15" },
};

export function StatusBadge({ status, size = "sm", className }) {
  const s = STATUS[status];
  if (!s) return null;
  const Icon = s.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold ring-1 ring-inset whitespace-nowrap",
        size === "lg" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-xs",
        s.cls,
        className,
      )}
    >
      <Icon size={size === "lg" ? 15 : 12} strokeWidth={2.25} aria-hidden />
      {s.label}
    </span>
  );
}

const TONES = {
  neutral: "bg-navy-50 text-ink-muted ring-ink/10",
  navy: "bg-navy-900 text-white ring-navy-900",
  gold: "bg-gold-100 text-[#7a5d17] ring-gold-500/30",
  ok: "bg-ok-50 text-ok-700 ring-ok-700/20",
  warn: "bg-warn-50 text-warn-700 ring-warn-700/20",
  danger: "bg-danger-50 text-danger-700 ring-danger-700/15",
  info: "bg-info-50 text-info-700 ring-info-700/15",
};

export function Badge({ tone = "neutral", className, children }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset", TONES[tone], className)}>
      {children}
    </span>
  );
}
