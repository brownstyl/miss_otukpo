import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

const placeholders = [
  "from-forest-700 via-gold-300 to-ivory-100",
  "from-gold-500 via-ivory-100 to-forest-900",
  "from-forest-900 via-success to-gold-300",
  "from-warning/60 via-gold-300 to-forest-100",
];

function gradientAt(index: number): string {
  return placeholders[index % placeholders.length] ?? placeholders[0]!;
}

export function PhotoGallery({ name, photos }: { name: string; photos: string[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const total = photos.length;

  if (total === 0) return null;

  const move = (direction: number) => {
    setOpenIndex((current) => {
      if (current === null) return current;
      return (current + direction + total) % total;
    });
  };

  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        {photos.map((_, index) => (
          <button
            key={`${name}-photo-${index}`}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`Open ${name} photo ${index + 1}`}
            className={`aspect-[3/4] rounded-card bg-gradient-to-br ${gradientAt(index)} transition hover:opacity-90`}
          />
        ))}
      </div>

      <Modal
        open={openIndex !== null}
        onClose={() => setOpenIndex(null)}
        title={openIndex === null ? name : `${name} — photo ${openIndex + 1}`}
        description="Sample photo placeholder. No real contestant photos are used in the prototype."
        footer={
          total > 1 ? (
            <>
              <Button type="button" variant="outline" size="sm" onClick={() => move(-1)}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => move(1)}>
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </>
          ) : undefined
        }
      >
        <div
          aria-hidden="true"
          className={`aspect-[3/4] w-full rounded-card bg-gradient-to-br ${gradientAt(openIndex ?? 0)}`}
        />
      </Modal>
    </>
  );
}
