import { useParams } from "react-router-dom";
import { ContestantProfileScreen } from "@/features/contestants/ContestantProfileScreen";
import { VotePanelCard } from "@/features/voting/VotePanel";

export function ContestantProfilePage() {
  const { id } = useParams<{ id: string }>();

  return (
    <ContestantProfileScreen
      contestantId={id}
      renderVotePanel={(edition, contestant, onVoted) => (
        <VotePanelCard edition={edition} contestant={contestant} onVoted={onVoted} />
      )}
    />
  );
}
