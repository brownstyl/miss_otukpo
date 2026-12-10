import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { AdminEditionScreen } from "@/features/admin/AdminEditionScreen";
import { getCurrentEdition, listEditions } from "@/services/editionService";
import { freshSeed } from "../services/helpers";

const DAY = 86_400_000;

function futureInput(days: number): string {
  return new Date(Date.now() + days * DAY).toISOString().slice(0, 16);
}

describe("AdminEditionScreen", () => {
  it("creates an audited draft edition without replacing the current edition", async () => {
    freshSeed();
    const originalCurrent = await getCurrentEdition();
    if (!originalCurrent) throw new Error("Expected a current edition.");

    render(
      <ToastProvider>
        <AdminEditionScreen actorId="usr_000" />
      </ToastProvider>,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Create edition" }));

    fireEvent.change(screen.getByLabelText("Edition name"), {
      target: { value: "New Test Edition" },
    });
    fireEvent.change(screen.getByLabelText("Year"), {
      target: { value: String(new Date().getFullYear()) },
    });
    fireEvent.change(screen.getByLabelText("Slug"), {
      target: { value: "new-test-edition" },
    });
    fireEvent.change(screen.getByLabelText("Registration opens"), {
      target: { value: futureInput(1) },
    });
    fireEvent.change(screen.getByLabelText("Registration closes"), {
      target: { value: futureInput(5) },
    });
    fireEvent.change(screen.getByLabelText("Voting opens"), {
      target: { value: futureInput(6) },
    });
    fireEvent.change(screen.getByLabelText("Voting closes"), {
      target: { value: futureInput(9) },
    });
    fireEvent.change(screen.getByLabelText("Contest date"), {
      target: { value: futureInput(10) },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create edition" }));

    expect(await screen.findByText("Edition created")).toBeInTheDocument();
    await waitFor(async () => {
      const editions = await listEditions();
      expect(editions.some((item) => item.slug === "new-test-edition" && item.status === "draft"))
        .toBe(true);
    });
    expect((await getCurrentEdition())?.id).toBe(originalCurrent.id);
  });
});
