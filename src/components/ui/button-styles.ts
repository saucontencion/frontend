import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "accent";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-action-primary text-white border border-action-primary-border hover:bg-action-primary-hover active:bg-action-primary-active",
  secondary:
    "bg-marfil-50 text-carbon-800 border border-brand-600/30 hover:bg-brand-50 active:bg-brand-100",
  ghost:
    "bg-transparent text-carbon-800 border border-transparent hover:bg-carbon-800/5 active:bg-carbon-800/10",
  danger:
    "bg-danger text-danger-foreground border border-[#8F1B13] hover:bg-[#8F1B13] active:bg-[#74150F]",
  accent:
    "bg-terracota-500 text-carbon-900 border border-terracota-700 hover:bg-terracota-600 hover:text-white active:bg-terracota-700 dark:text-[#141815] dark:hover:text-[#141815]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 py-1.5 text-sm gap-1.5",
  md: "min-h-11 px-5 py-2.5 text-sm gap-2",
  lg: "min-h-12 px-6 py-3 text-base gap-2",
};

export function buttonClasses(options?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}) {
  const { variant = "primary", size = "md", className } = options ?? {};
  return cn(
    "inline-flex items-center justify-center rounded-brand font-semibold leading-none transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-marfil-100",
    "disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
    variantClasses[variant],
    sizeClasses[size],
    className
  );
}
