import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { PHOTO_OPTIONS } from "@/features/contestants/profileSchema";

export function PhotoPlaceholderPicker({
  selected,
  onToggle,
  disabled = false,
}: {
  selected: string[];
  onToggle: (id: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {PHOTO_OPTIONS.map((option) => {
        const isSelected = selected.includes(option.id);
        return (
          <button
            key={option.id}
            type="button"
            disabled={disabled}
            aria-pressed={isSelected}
            onClick={() => onToggle(option.id)}
            className={cn(
              "relative flex items-center gap-2 rounded-control border p-2 text-left transition",
              isSelected ? "border-gold-500 bg-gold-300/20" : "border-line bg-white hover:border-gold-500",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <span
              aria-hidden="true"
              className={cn("h-10 w-10 shrink-0 rounded-control bg-gradient-to-br", option.className)}
            />
            <span className="text-caption font-semibold text-ink-900">{option.label}</span>
            {isSelected ? (
              <Check className="ml-auto h-4 w-4 text-forest-800" aria-hidden="true" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
