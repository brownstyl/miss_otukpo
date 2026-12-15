import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-white px-6 py-14 text-center",
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold-500/15 text-gold-600 dark:bg-gold-500/20 dark:text-gold-300">
        {icon ?? <Sparkles className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h3 className="text-heading-md text-ink-900">{title}</h3>
      {description ? <p className="mt-2 max-w-md text-body text-ink-600">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
