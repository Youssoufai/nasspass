import Link from "next/link";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary: "bg-navy-900 text-white hover:bg-navy-800 active:bg-navy-950 shadow-sm",
  gold: "bg-gold-500 text-navy-950 hover:bg-gold-600 hover:text-white shadow-sm",
  secondary: "bg-white text-ink border border-line-strong hover:bg-navy-50 hover:border-navy-100",
  ghost: "text-ink-muted hover:text-ink hover:bg-navy-50",
  danger: "bg-white text-danger-700 border border-danger-700/30 hover:bg-danger-50",
  success: "bg-ok-700 text-white hover:bg-[#12502f] shadow-sm",
};

const SIZES = {
  sm: "h-8 px-3 text-[13px] gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-5 text-[15px] gap-2.5",
  xl: "h-14 px-6 text-base gap-3",
};

export function buttonClasses({ variant = "primary", size = "md", className } = {}) {
  return cn(
    "inline-flex items-center justify-center rounded-md font-semibold whitespace-nowrap transition-colors duration-150",
    "disabled:opacity-45 disabled:pointer-events-none select-none",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export function Button({ variant, size, className, icon: Icon, iconRight: IconRight, children, type = "button", ...props }) {
  const iconSize = size === "sm" ? 14 : size === "xl" ? 20 : 16;
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...props}>
      {Icon && <Icon size={iconSize} strokeWidth={2} aria-hidden />}
      {children}
      {IconRight && <IconRight size={iconSize} strokeWidth={2} aria-hidden />}
    </button>
  );
}

export function ButtonLink({ href, variant, size, className, icon: Icon, iconRight: IconRight, children, ...props }) {
  const iconSize = size === "sm" ? 14 : 16;
  return (
    <Link href={href} className={buttonClasses({ variant, size, className })} {...props}>
      {Icon && <Icon size={iconSize} strokeWidth={2} aria-hidden />}
      {children}
      {IconRight && <IconRight size={iconSize} strokeWidth={2} aria-hidden />}
    </Link>
  );
}
