import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <header className="border-b border-line pb-8 pt-10 sm:pb-10 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          {eyebrow ? (
            <p className="text-label font-semibold uppercase tracking-[0.14em] text-forest-800">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-2 text-display-lg text-ink-900">{title}</h1>
          {description ? (
            <p className="mt-3 max-w-2xl text-body-lg text-ink-600">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </header>
  );
}
