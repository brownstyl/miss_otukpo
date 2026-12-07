import type { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function SectionHeading({ eyebrow, title, description, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="text-label font-semibold uppercase tracking-[0.14em] text-forest-800">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="mt-2 text-display-lg text-ink-900">{title}</h2>
        {description ? <p className="mt-2 text-body text-ink-600">{description}</p> : null}
      </div>
      {action ? <div className="flex flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}
