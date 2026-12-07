import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type CardVariant = "default" | "feature" | "muted";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

const variants: Record<CardVariant, string> = {
  default: "border border-line bg-white text-ink-900 shadow-soft",
  feature: "border border-forest-700 bg-forest-900 text-ivory-50 shadow-lift",
  muted: "border border-line bg-ivory-100 text-ink-900",
};

export function Card({ variant = "default", className, ...props }: CardProps) {
  return <div className={cn("rounded-card p-6", variants[variant], className)} {...props} />;
}
