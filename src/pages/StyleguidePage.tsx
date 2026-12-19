import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { ActionsSection } from "@/features/styleguide/ActionsSection";
import { FeedbackSection } from "@/features/styleguide/FeedbackSection";
import { FormsSection } from "@/features/styleguide/FormsSection";
import { PrimitivesSection } from "@/features/styleguide/PrimitivesSection";
import { ThemeSection } from "@/features/styleguide/ThemeSection";
import { TokensSection } from "@/features/styleguide/TokensSection";

export function StyleguidePage() {
  return (
    <Container>
      <PageHeader
        eyebrow="Developer reference"
        title="Miss Otukpo style guide"
        description="Tokens, typography, primitives, and states used across the prototype. This page is the living contract for the public site, contestant area, and admin."
      />
      <div className="space-y-16 py-10 sm:space-y-20 sm:py-14">
        <TokensSection />
        <ThemeSection />
        <ActionsSection />
        <FormsSection />
        <PrimitivesSection />
        <FeedbackSection />
      </div>
    </Container>
  );
}
