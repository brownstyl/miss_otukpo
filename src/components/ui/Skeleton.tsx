import { cn } from "@/lib/cn";

type SkeletonVariant = "text" | "card" | "avatar" | "row";

interface SkeletonProps {
  variant?: SkeletonVariant;
  className?: string;
}

const variants: Record<SkeletonVariant, string> = {
  text: "h-4 w-full",
  card: "h-32 w-full rounded-card",
  avatar: "h-12 w-12 rounded-full",
  row: "h-10 w-full rounded-control",
};

export function Skeleton({ variant = "text", className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse bg-line/60", variants[variant], className)}
    />
  );
}
