import { useId, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  ariaLabel?: string;
  className?: string;
  onBeforeChange?: (nextId: string) => boolean;
}

export function Tabs({
  items,
  defaultValue,
  ariaLabel = "Tabs",
  className,
  onBeforeChange,
}: TabsProps) {
  const baseId = useId();
  const [selected, setSelected] = useState(defaultValue ?? items[0]?.id ?? "");
  const selectedIndex = Math.max(
    items.findIndex((item) => item.id === selected),
    0,
  );

  if (items.length === 0) return null;

  const selectedItem = items.find((item) => item.id === selected) ?? items[0];

  const select = (id: string) => {
    if (id === selectedItem?.id) return true;
    if (onBeforeChange?.(id) === false) return false;
    setSelected(id);
    return true;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const nextIndex =
      event.key === "ArrowRight"
        ? (selectedIndex + 1) % items.length
        : (selectedIndex - 1 + items.length) % items.length;
    const next = items[nextIndex];
    if (!next) return;
    if (select(next.id)) {
      document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
    }
  };

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
        className="flex flex-wrap gap-2 border-b border-line pb-2"
      >
        {items.map((item) => {
          const isSelected = item.id === selectedItem?.id;
          return (
            <button
              key={item.id}
              id={`${baseId}-tab-${item.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => select(item.id)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                isSelected
                  ? "bg-forest-900 text-ivory-50"
                  : "text-ink-600 hover:bg-forest-100 hover:text-forest-900",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {selectedItem ? (
        <div
          id={`${baseId}-panel-${selectedItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${selectedItem.id}`}
          tabIndex={0}
          className="pt-4 text-body text-ink-600"
        >
          {selectedItem.content}
        </div>
      ) : null}
    </div>
  );
}
