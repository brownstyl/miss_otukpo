import { useDeferredValue, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { ContestantCard } from "@/features/contestants/ContestantCard";
import type { PublicContestant } from "@/types/views";

type GalleryFilter = "all" | "finalists" | "trending";

const filters: Array<{ id: GalleryFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "finalists", label: "Finalists" },
  { id: "trending", label: "Trending" },
];

export function ContestantGallery({ contestants }: { contestants: PublicContestant[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase();
    return contestants.filter((contestant) => {
      const { profile, registration, isTrending } = contestant;
      if (filter === "finalists" && !["finalist", "winner"].includes(registration.status)) {
        return false;
      }
      if (filter === "trending" && !isTrending) return false;
      if (!term) return true;
      return (
        profile.displayName.toLowerCase().includes(term) ||
        profile.location.toLowerCase().includes(term)
      );
    });
  }, [contestants, deferredQuery, filter]);

  const clearFilters = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <Input
          label="Search contestants"
          placeholder="Name or location"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          containerClassName="w-full lg:max-w-sm"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter contestants">
          {filters.map((item) => (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant={filter === item.id ? "accent" : "outline"}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title="No contestants match your filters"
          description="Try another name or location, or clear the filters to see everyone."
          action={
            <Button type="button" variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((contestant) => (
            <ContestantCard key={contestant.contestantId} contestant={contestant} />
          ))}
        </div>
      )}
    </div>
  );
}
