import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { VotePanel } from "@/features/voting/VotePanel";
import { getCurrentEdition } from "@/services/editionService";
import { listPublicContestants } from "@/services/contestantService";
import { loadSnapshot } from "@/services/demoService";
import { freshSeed } from "../services/helpers";

describe("VotePanel", () => {
  it("verifies a phone and confirms a final vote", async () => {
    freshSeed();
    await loadSnapshot("voting");
    const edition = await getCurrentEdition();
    if (!edition) throw new Error("Expected a current edition.");
    const contestants = await listPublicContestants(edition.id);
    const contestant = contestants[0];
    if (!contestant) throw new Error("Expected a public finalist.");
    const onVoted = vi.fn();

    render(<VotePanel edition={edition} contestant={contestant} onVoted={onVoted} />);
    fireEvent.change(screen.getByLabelText("Phone number"), {
      target: { value: "08035550101" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(await screen.findByText("Demo code: 123456")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("One-time code"), {
      target: { value: "123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Verify code" }));

    expect(
      await screen.findByText(`Confirm your vote for ${contestant.profile.displayName}`),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm vote" }));

    expect(await screen.findByText("Vote confirmed")).toBeInTheDocument();
    expect(onVoted).toHaveBeenCalledOnce();
  });
});
