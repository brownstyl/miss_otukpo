import { useState } from "react";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

type AvatarSize = "sm" | "md" | "lg" | "xl";

const sizes: Record<AvatarSize, string> = {
  sm: "h-10 w-10 text-sm",
  md: "h-14 w-14 text-lg",
  lg: "h-24 w-24 text-2xl",
  xl: "h-40 w-40 text-4xl",
};

const gradients: Record<string, string> = {
  "jade-gold": "from-forest-700 via-forest-100 to-gold-300",
  "forest-sand": "from-forest-900 via-warning/50 to-ivory-100",
  "emerald-ivory": "from-success via-forest-100 to-ivory-50",
  "gold-forest": "from-gold-500 via-warning/60 to-forest-900",
  "jade-ivory": "from-forest-700 via-forest-100 to-ivory-50",
  "sand-gold": "from-warning/70 via-gold-300 to-gold-500",
  "emerald-gold": "from-success via-gold-300 to-gold-500",
  "forest-ivory": "from-forest-900 via-forest-100 to-ivory-50",
  "gold-jade": "from-gold-500 via-gold-300 to-forest-700",
  "ivory-forest": "from-ivory-100 via-forest-100 to-forest-900",
  "jade-sand": "from-forest-700 via-forest-100 to-warning/40",
  "ivory-jade": "from-ivory-100 via-forest-100 to-forest-700",
  "sand-forest": "from-warning/50 via-gold-300 to-forest-900",
};

interface AvatarProps {
  name: string;
  gradient?: string;
  /** Optional portrait photo. Falls back to the initials gradient if it fails. */
  src?: string | null;
  size?: AvatarSize;
  /** Overrides derived initials, e.g. the founder's "FO" placeholder. */
  initialsOverride?: string;
  /** Set when the name is adjacent so screen readers do not repeat it. */
  decorative?: boolean;
  className?: string;
}

export function Avatar({
  name,
  gradient = "forest-gold",
  src,
  size = "md",
  initialsOverride,
  decorative = false,
  className,
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(src) && !failed;

  return (
    <span
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br font-display font-semibold text-on-brand drop-shadow",
        sizes[size],
        gradients[gradient] ?? gradients["forest-gold"],
        className,
      )}
    >
      {showPhoto ? (
        <img
          src={src ?? undefined}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initialsOverride ?? initials(name)}</span>
      )}
    </span>
  );
}
