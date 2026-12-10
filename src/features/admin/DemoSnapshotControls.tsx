import { demoPhases } from "@/features/admin/demoPhases";
import type { DemoPhase } from "@/types/views";

export function DemoSnapshotControls({
  disabled,
  onSelect,
}: {
  disabled: boolean;
  onSelect: (phase: DemoPhase) => void;
}) {
  return (
    <div className="mt-1 flex flex-col gap-2">
      {demoPhases.map((item) => (
        <button
          key={item.phase}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(item.phase)}
          className="rounded-control border border-line bg-white px-3 py-2 text-left transition hover:border-gold-500 disabled:opacity-60"
        >
          <span className="block text-caption font-semibold text-ink-900">{item.label}</span>
          <span className="block text-[0.7rem] text-ink-600">{item.hint}</span>
        </button>
      ))}
    </div>
  );
}
