import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "accent" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-50 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-on-brand hover:bg-forest-800",
  accent: "bg-gold-500 text-on-gold hover:bg-gold-300",
  outline:
    "border border-line bg-white text-ink-900 hover:border-gold-500 hover:text-accent-strong",
  ghost: "text-accent-strong hover:bg-accent-soft",
  // Light text on the dark-red fill: ivory on #A4362B measures 6.2:1.
  danger: "bg-status-danger text-content-on-inverse hover:bg-status-danger/90",
};

const sizes: Record<ButtonSize, string> = {
  // min-h-11 keeps every button a 44px-tall touch target.
  sm: "min-h-11 px-3.5 py-2 text-sm",
  md: "min-h-11 px-5 py-2.5 text-body",
  lg: "min-h-12 px-6 py-3 text-body-lg",
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function buttonVariants({
  variant = "primary",
  size = "md",
  className,
}: ButtonStyleOptions = {}): string {
  return cn(base, variants[variant], sizes[size], className);
}
