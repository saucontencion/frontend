import { cn } from "@/lib/cn";

export interface ProgressProps {
  /** Valor presentacional entre 0 y 100. */
  value: number;
  /** Etiqueta accesible y visible (opcional). */
  label?: string;
  showValue?: boolean;
  className?: string;
}

export default function Progress({
  value,
  label,
  showValue = false,
  className,
}: ProgressProps) {
  const safeValue = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  const rounded = Math.round(safeValue);

  return (
    <div className={cn("w-full", className)}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-3">
          {label && (
            <span className="text-sm font-medium text-carbon-700">{label}</span>
          )}
          {showValue && (
            <span className="text-sm font-semibold tabular-nums text-brand-700">{rounded}%</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={rounded}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${rounded}%`}
        aria-label={label ?? "Progreso"}
        className="h-2.5 w-full overflow-hidden rounded-full bg-brand-100"
      >
        <div
          className="h-full rounded-full bg-brand-600 transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}
