import { cn } from "../../lib/utils";

export function Badge({ className, tone = "neutral", children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        tone === "neutral" && "bg-slate-900/8 text-slate-700 dark:bg-white/10 dark:text-slate-200",
        tone === "success" && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
        tone === "warning" && "bg-amber-500/15 text-amber-700 dark:text-amber-300",
        tone === "danger" && "bg-rose-500/15 text-rose-700 dark:text-rose-300",
        tone === "info" && "bg-sky-500/15 text-sky-700 dark:text-sky-300",
        className
      )}
    >
      {children}
    </span>
  );
}

