import type { ReactNode } from "react";

function safeHref(value: string): string | null {
  return /^https?:\/\//i.test(value) ? value : null;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern).filter(Boolean);

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const href = safeHref(link[2] ?? "");
      return href ? (
        <a key={key} href={href} target="_blank" rel="noreferrer noopener" className="font-semibold text-forest-800 underline">
          {link[1]}
        </a>
      ) : (
        <span key={key}>{link[1]}</span>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

/** A deliberately small, allow-listed Markdown subset: paragraphs, bold, italic, links. */
export function MarkdownBody({ body }: { body: string }) {
  const paragraphs = body.split(/\n{2,}/).filter((paragraph) => paragraph.trim().length > 0);

  return (
    <div className="space-y-4 text-body-lg text-ink-600">
      {paragraphs.map((paragraph, index) => (
        <p key={`paragraph-${index}`} className="whitespace-pre-line">
          {renderInline(paragraph, `p${index}`)}
        </p>
      ))}
    </div>
  );
}
