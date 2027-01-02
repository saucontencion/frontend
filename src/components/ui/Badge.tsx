import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant = "brand" | "accent" | "neutral" | "success" | "warning" | "danger" | "info";

const variantClasses: Record<BadgeVariant, string> = {
  brand: "bg-brand-50 text-brand-800 border-brand-600/25",
  accent: "bg-terracota-50 text-terracota-800 border-terracota-600/25",
  neutral: "bg-carbon-50 text-carbon-700 border-carbon-200",
  success: "bg-success-soft text-success-strong border-success-border",
  warning: "bg-warning-soft text-warning-strong border-warning-border",
  danger: "bg-danger-soft text-danger-strong border-danger-border",
  info: "bg-info-soft text-info-strong border-info-border",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export default function Badge({
  className,
  variant = "brand",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
