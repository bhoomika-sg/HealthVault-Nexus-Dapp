import { cn } from "../../lib/utils";

export function Button({ className, variant = "primary", ...props }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-2xl px-4 py-2.5 text-sm font-semibold transition duration-200",
        "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-ink text-white shadow-panel hover:-translate-y-0.5",
        variant === "secondary" && "border border-white/30 bg-white/50 text-slate-900 hover:bg-white/70 dark:border-slate-700 dark:bg-slate-900/40 dark:text-white",
        variant === "ghost" && "text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/5",
        className
      )}
      {...props}
    />
  );
}

