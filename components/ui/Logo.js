import { cn } from "@/lib/utils";

/** NassPass mark: a shield with a pass slot. Simple, geometric, prints well in one colour. */
export function LogoMark({ size = 32, className, tone = "light" }) {
  const shield = tone === "light" ? "#0B1930" : "#FFFFFF";
  const slot = tone === "light" ? "#FFFFFF" : "#0B1930";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M16 1.5 3.5 6v9.2c0 7.4 5.2 13.3 12.5 15.3 7.3-2 12.5-7.9 12.5-15.3V6L16 1.5Z" fill={shield} />
      <path d="M16 1.5 3.5 6v9.2c0 7.4 5.2 13.3 12.5 15.3 7.3-2 12.5-7.9 12.5-15.3V6L16 1.5Z" fill="none" stroke="#C9A34A" strokeWidth="1.4" />
      <rect x="10" y="10.5" width="12" height="9" rx="1.2" fill={slot} />
      <rect x="12" y="13" width="4.5" height="1.4" rx=".7" fill="#C9A34A" />
      <rect x="12" y="15.6" width="8" height="1.2" rx=".6" fill={shield} opacity=".35" />
    </svg>
  );
}

export function Logo({ tone = "light", size = 32, subtitle = true, className }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark size={size} tone={tone} />
      <div className="leading-none">
        <span className={cn("font-serif text-[19px] font-semibold tracking-tight", tone === "light" ? "text-navy-900" : "text-white")}>
          Nass<span className="text-gold-500">Pass</span>
        </span>
        {subtitle && (
          <span className={cn("mt-1 block text-[10px] font-semibold tracking-[0.16em] uppercase", tone === "light" ? "text-ink-subtle" : "text-white/50")}>
            Visitor Access
          </span>
        )}
      </div>
    </div>
  );
}
