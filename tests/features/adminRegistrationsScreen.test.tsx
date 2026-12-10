import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { AdminRegistrationsScreen } from "@/features/admin/AdminRegistrationsScreen";
import { listEditions } from "@/services/editionService";
import { freshSeed } from "../services/helpers";

describe("AdminRegistrationsScreen", () => {
  it("switches the registrations and draw context to the selected edition", async () => {
    freshSeed();
    const editions = await listEditions();
    const historical = editions.find((edition) => !edition.isCurrent);
    if (!historical) throw new Error("Expected a historical edition.");

    render(
      <ToastProvider>
        <AdminRegistrationsScreen actorId="usr_000" />
      </ToastProvider>,
    );
    const editionFilter = await screen.findByLabelText("Edition filter");
    fireEvent.change(editionFilter, { target: { value: historical.id } });

    await waitFor(() => {
      expect(editionFilter).toHaveValue(historical.id);
      expect(screen.getByText(new RegExp(`manage entries for ${historical.name}`)))
        .toBeInTheDocument();
    });
  });
});
