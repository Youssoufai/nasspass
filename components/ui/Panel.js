import { cn } from "@/lib/utils";

export function Panel({ className, children, as: Tag = "section", ...props }) {
  return (
    <Tag className={cn("rounded-lg border border-line bg-white", className)} {...props}>
      {children}
    </Tag>
  );
}

export function PanelHeader({ title, description, actions, icon: Icon, className }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4", className)}>
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md bg-navy-50 text-navy-700">
            <Icon size={16} aria-hidden />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">{eyebrow}</p>}
        <h1 className="font-serif text-[28px] leading-tight font-semibold text-navy-900 sm:text-[32px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[15px] text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function StatCard({ label, value, hint, icon: Icon, accent = false, onClick, active }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={cn(
        "group relative flex flex-col rounded-lg border bg-white p-5 text-left transition-colors",
        active ? "border-navy-700 ring-1 ring-navy-700" : "border-line",
        onClick && "hover:border-line-strong cursor-pointer",
      )}
    >
      {accent && <span className="absolute inset-x-0 top-0 h-0.5 rounded-t-lg bg-gold-500" aria-hidden />}
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-ink-muted">{label}</span>
        {Icon && <Icon size={17} className="text-ink-subtle" aria-hidden />}
      </div>
      <span className="mt-3 font-serif text-[34px] leading-none font-semibold text-navy-900 tabular-nums">{value}</span>
      {hint && <span className="mt-2 text-xs text-ink-subtle">{hint}</span>}
    </Tag>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-14 text-center", className)}>
      {Icon && (
        <span className="mb-4 grid size-11 place-items-center rounded-full bg-navy-50 text-navy-600">
          <Icon size={20} aria-hidden />
        </span>
      )}
      <p className="text-[15px] font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function DescriptionList({ items, className, columns = 2 }) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-4", columns === 2 ? "sm:grid-cols-2" : columns === 3 ? "sm:grid-cols-3" : "", className)}>
      {items.filter(Boolean).map(({ label, value, wide }) => (
        <div key={label} className={cn(wide && "sm:col-span-full")}>
          <dt className="text-xs font-medium uppercase tracking-wide text-ink-subtle">{label}</dt>
          <dd className="mt-1 text-[15px] text-ink">{value || <span className="text-ink-subtle">—</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Avatar({ name, size = 32, tone = "navy" }) {
  const letters = (name || "")
    .replace(/^(Sen\.|Hon\.|Engr\.|Dr\.|Sgt\.|Insp\.|Cpl\.)\s+/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-semibold",
        tone === "navy" ? "bg-navy-100 text-navy-800" : "bg-gold-100 text-[#7a5d17]",
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      aria-hidden
    >
      {letters}
    </span>
  );
}
