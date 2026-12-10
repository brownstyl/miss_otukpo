import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { RouteErrorPage } from "@/app/RouteErrorPage";

describe("RouteErrorPage", () => {
  it("shows a recoverable runtime error view instead of the not-found page", () => {
    render(
      <MemoryRouter>
        <RouteErrorPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Something went wrong." })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back home" })).toBeInTheDocument();
    expect(screen.queryByText("404")).not.toBeInTheDocument();
  });
});
