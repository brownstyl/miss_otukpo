import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { RevenueSummaryPanel } from "@/features/admin/RevenueSummaryPanel";
import { VoteIntegrityPanel } from "@/features/admin/VoteIntegrityPanel";
import { VoteStandingsChart } from "@/features/admin/VoteStandingsChart";

describe("admin analytics panels", () => {
  it("shows a readable valid and invalid vote breakdown", () => {
    render(<VoteIntegrityPanel validVotes={80} invalidVotes={20} />);

    expect(
      screen.getByRole("img", {
        name: "Vote record breakdown: 80 valid votes and 20 invalid votes.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("80.0% of records")).toBeInTheDocument();
    expect(screen.getByText("20.0% of records")).toBeInTheDocument();
  });

  it("handles an empty vote history without a zero-width denominator", () => {
    render(<VoteIntegrityPanel validVotes={0} invalidVotes={0} />);

    expect(screen.getByText("No votes recorded yet.")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Vote record breakdown: 0 valid votes and 0 invalid votes.",
      }),
    ).toBeInTheDocument();
  });

  it("compares the collected and refunded mock totals", () => {
    render(<RevenueSummaryPanel revenueMinor={2_000_000} refundedMinor={500_000} />);

    expect(screen.getByRole("progressbar", { name: "Collected mock payments" })).toHaveAttribute(
      "aria-valuenow",
      "2000000",
    );
    expect(screen.getByRole("progressbar", { name: "Refunded mock payments" })).toHaveAttribute(
      "aria-valuenow",
      "500000",
    );
    expect(screen.getByText(/Sample totals only/)).toBeInTheDocument();
  });

  it("shows a labeled bar chart for the leading five finalists", () => {
    const rows = Array.from({ length: 6 }, (_, index) => ({
      contestantId: `contestant-${index + 1}`,
      displayName: `Contestant ${index + 1}`,
      avatarGradient: "forest-gold",
      votes: 100 - index * 10,
      rank: index + 1,
      isTrending: index === 0,
      meetsThreshold: true,
    }));

    render(
      <MemoryRouter>
        <VoteStandingsChart rows={rows} threshold={20} />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Votes by finalist" })).toBeInTheDocument();
    expect(
      within(screen.getByRole("list", { name: "Top finalist vote totals" })).getAllByRole(
        "progressbar",
      ),
    ).toHaveLength(5);
    expect(
      screen.getByRole("progressbar", {
        name: "Contestant 1, rank 1, valid votes",
      }),
    ).toHaveAttribute("aria-valuenow", "100");
    expect(screen.queryByText("Contestant 6")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View full leaderboard" })).toHaveAttribute(
      "href",
      "/admin/voting",
    );
  });

  it("explains when there are no eligible finalists to chart", () => {
    render(
      <MemoryRouter>
        <VoteStandingsChart rows={[]} threshold={20} />
      </MemoryRouter>,
    );

    expect(
      screen.getByText("No eligible finalists are available to chart yet."),
    ).toBeInTheDocument();
  });
});
