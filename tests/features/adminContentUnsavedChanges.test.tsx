import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, Link, RouterProvider } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { AdminContentScreen } from "@/features/admin/AdminContentScreen";
import { freshSeed } from "../services/helpers";

afterEach(() => {
  vi.restoreAllMocks();
});

function renderContentScreen() {
  freshSeed();
  const router = createMemoryRouter(
    [
      {
        path: "/admin/content",
        element: (
          <>
            <AdminContentScreen actorId="usr_000" />
            <Link to="/next">Leave content</Link>
          </>
        ),
      },
      { path: "/next", element: <p>Next screen</p> },
    ],
    { initialEntries: ["/admin/content"] },
  );
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
}

describe("admin content unsaved-change protection", () => {
  it("warns before switching editor tabs and before leaving the route", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    renderContentScreen();

    fireEvent.click(await screen.findByRole("tab", { name: "Founder" }));
    fireEvent.change(await screen.findByLabelText("Name"), {
      target: { value: "Edited founder name" },
    });

    const beforeUnload = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(beforeUnload);
    expect(beforeUnload.defaultPrevented).toBe(true);

    fireEvent.click(screen.getByRole("tab", { name: "News" }));
    expect(confirm).toHaveBeenCalledWith("Discard unsaved changes?");
    expect(screen.getByRole("tab", { name: "Founder" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    confirm.mockReturnValue(true);
    fireEvent.click(screen.getByRole("tab", { name: "News" }));
    expect(screen.getByRole("tab", { name: "News" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    fireEvent.click(screen.getByRole("tab", { name: "Founder" }));
    fireEvent.change(await screen.findByLabelText("Name"), {
      target: { value: "Another edited founder name" },
    });
    confirm.mockReturnValue(false);
    fireEvent.click(screen.getByRole("link", { name: "Leave content" }));
    await waitFor(() =>
      expect(confirm).toHaveBeenCalledWith(
        "You have unsaved changes. Discard them and leave?",
      ),
    );
    expect(screen.queryByText("Next screen")).not.toBeInTheDocument();
  });
});
