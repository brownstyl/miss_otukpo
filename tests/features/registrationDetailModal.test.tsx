import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RegistrationDetailModal } from "@/features/admin/RegistrationDetailModal";
import { getCurrentEdition } from "@/services/editionService";
import { listAdminRegistrations } from "@/services/adminService";
import { freshSeed } from "../services/helpers";

describe("RegistrationDetailModal", () => {
  it("requires a reason before submitting a withdrawal", async () => {
    freshSeed();
    const edition = await getCurrentEdition();
    if (!edition) throw new Error("Expected a current edition.");
    const rows = await listAdminRegistrations(edition.id);
    const row = rows.find((item) => item.registration.status === "finalist");
    if (!row) throw new Error("Expected a finalist registration.");
    const onExit = vi.fn().mockResolvedValue(true);

    render(
      <RegistrationDetailModal
        row={row}
        open
        pending={false}
        onClose={vi.fn()}
        onExit={onExit}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Record withdrawal" }));
    expect(
      screen.getByText("Provide a reason of at least 10 characters."),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Reason (10+ characters)"), {
      target: { value: "A documented withdrawal reason." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Record withdrawal" }));

    await waitFor(() =>
      expect(onExit).toHaveBeenCalledWith(
        "withdrawn",
        "A documented withdrawal reason.",
      ),
    );
  });
});
