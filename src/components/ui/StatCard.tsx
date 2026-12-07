import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface StatCardProps {
  label: string;
  value: ReactNode;
  caption?: string;
  className?: string;
}

export function StatCard({ label, value, caption, className }: StatCardProps) {
  return (
    <div className={cn("rounded-card border border-line bg-white p-5 shadow-soft", className)}>
      <p className="text-label font-semibold uppercase tracking-[0.1em] text-ink-400">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-ink-900">{value}</p>
      {caption ? <p className="mt-1 text-caption text-ink-600">{caption}</p> : null}
    </div>
  );
}
