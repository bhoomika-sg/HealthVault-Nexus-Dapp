import { cn } from "../../lib/utils";

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        "w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm outline-none transition",
        "placeholder:text-slate-400 focus:border-aurora focus:ring-2 focus:ring-aurora/20 dark:border-slate-700 dark:bg-slate-900/60 dark:text-white",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm outline-none transition",
        "placeholder:text-slate-400 focus:border-aurora focus:ring-2 focus:ring-aurora/20 dark:border-slate-700 dark:bg-slate-900/60 dark:text-white",
        className
      )}
      {...props}
    />
  );
}

