import { Container } from "@/components/layout/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export function PageSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <Container className="py-10">
      <div aria-busy="true" aria-label="Loading page">
        <p className="sr-only">Loading page</p>
        <Skeleton variant="text" className="h-9 w-2/3" />
        <Skeleton variant="text" className="mt-3 w-1/2" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: cards }).map((_, index) => (
            <Skeleton key={index} variant="card" className="h-56" />
          ))}
        </div>
      </div>
    </Container>
  );
}
