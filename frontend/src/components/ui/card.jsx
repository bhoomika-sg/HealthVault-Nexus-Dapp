import { cn } from "../../lib/utils";

export function Card({ className, children }) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-white/40 bg-white/55 p-5 shadow-panel dark:border-slate-800 dark:bg-slate-950/60",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className, children }) {
  return <h3 className={cn("text-lg font-semibold text-slate-900 dark:text-white", className)}>{children}</h3>;
}

export function CardCopy({ className, children }) {
  return <p className={cn("text-sm text-slate-600 dark:text-slate-300", className)}>{children}</p>;
}

