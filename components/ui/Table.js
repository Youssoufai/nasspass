import { cn } from "@/lib/utils";

export function Table({ className, children }) {
  return (
    <div className={cn("relative overflow-x-auto", className)}>
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function THead({ children }) {
  return (
    <thead>
      <tr className="border-b border-line bg-canvas/70">{children}</tr>
    </thead>
  );
}

export function TH({ className, children, align = "left" }) {
  return (
    <th scope="col" className={cn("px-4 py-2.5 text-[11px] font-semibold tracking-wider text-ink-muted uppercase whitespace-nowrap first:pl-5 last:pr-5", align === "right" && "text-right", className)}>
      {children}
    </th>
  );
}

export function TR({ className, onClick, children, selected }) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        "border-b border-line last:border-0 transition-colors",
        onClick && "cursor-pointer hover:bg-navy-50/60",
        selected && "bg-gold-100/40",
        className,
      )}
    >
      {children}
    </tr>
  );
}

export function TD({ className, children, align = "left" }) {
  return <td className={cn("px-4 py-3 align-middle first:pl-5 last:pr-5", align === "right" && "text-right", className)}>{children}</td>;
}
