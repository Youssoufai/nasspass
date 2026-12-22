import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-md border bg-white px-3 text-[15px] text-ink placeholder:text-ink-subtle transition-colors " +
  "focus:outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15 disabled:bg-canvas disabled:text-ink-muted";

export function Field({ label, htmlFor, hint, error, optional, className, children }) {
  return (
    <div className={cn("flex flex-col", className)}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between text-[13px] font-semibold text-ink">
          <span>{label}</span>
          {optional && <span className="text-xs font-normal text-ink-subtle">Optional</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-[13px] text-danger-700" role="alert">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[13px] text-ink-subtle">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ className, invalid, icon: Icon, size = "md", ...props }) {
  const h = size === "lg" ? "h-14 text-lg" : "h-10";
  if (Icon) {
    return (
      <div className="relative">
        <Icon size={size === "lg" ? 20 : 16} className={cn("pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-subtle", size === "lg" ? "left-4" : "left-3")} aria-hidden />
        <input className={cn(control, h, size === "lg" ? "pl-12" : "pl-9", invalid ? "border-danger-700" : "border-line-strong", className)} aria-invalid={invalid || undefined} {...props} />
      </div>
    );
  }
  return <input className={cn(control, h, invalid ? "border-danger-700" : "border-line-strong", className)} aria-invalid={invalid || undefined} {...props} />;
}

export function Select({ className, invalid, children, ...props }) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <select className={cn(control, "h-10 min-w-0 appearance-none truncate pr-9", invalid ? "border-danger-700" : "border-line-strong")} aria-invalid={invalid || undefined} {...props}>
        {children}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-muted" aria-hidden />
    </div>
  );
}

export function Textarea({ className, invalid, ...props }) {
  return <textarea className={cn(control, "min-h-[84px] py-2.5", invalid ? "border-danger-700" : "border-line-strong", className)} {...props} />;
}

export function Checkbox({ label, description, className, ...props }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3", className)}>
      <input type="checkbox" className="mt-0.5 size-[18px] shrink-0 cursor-pointer rounded accent-navy-900" {...props} />
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-[13px] text-ink-muted">{description}</span>}
      </span>
    </label>
  );
}

export function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-start justify-between gap-6 py-4">
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        {description && <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn("relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-navy-900" : "bg-line-strong")}
      >
        <span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
      </button>
    </div>
  );
}

export function Segmented({ options, value, onChange, className }) {
  return (
    <div className={cn("inline-flex rounded-md border border-line-strong bg-white p-0.5", className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex items-center gap-1.5 rounded px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors",
            value === o.value ? "bg-navy-900 text-white" : "text-ink-muted hover:text-ink",
          )}
        >
          {o.label}
          {o.count !== undefined && (
            <span className={cn("rounded px-1 text-[11px] tabular-nums", value === o.value ? "bg-white/15" : "bg-navy-50")}>{o.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
