import { useCallback, useEffect, useState } from "react";
import { getCurrentEdition } from "@/services/editionService";
import { getLeaderboard } from "@/services/leaderboardService";
import { listPublishedNews } from "@/services/newsService";
import { getFounder } from "@/services/founderService";
import { useEditionStore } from "@/store/editionStore";
import { useContentStore } from "@/store/contentStore";
import type { Edition, FounderProfile, NewsPost } from "@/types/models";
import type { LeaderboardRow } from "@/types/views";

export function useHomeData() {
  const [edition, setEditionState] = useState<Edition | null>(null);
  const [featured, setFeatured] = useState<LeaderboardRow[]>([]);
  const [news, setNews] = useState<NewsPost[]>([]);
  const [founder, setFounderState] = useState<FounderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [standingsError, setStandingsError] = useState<string | null>(null);
  const setCurrentEdition = useEditionStore((state) => state.setCurrentEdition);
  const setFounder = useContentStore((state) => state.setFounder);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await getCurrentEdition();
      setEditionState(current);
      setCurrentEdition(current);
      setStandingsError(null);
      if (!current) {
        setFeatured([]);
        setNews([]);
        return;
      }
      const [leaderboard, published, founderProfile] = await Promise.all([
        getLeaderboard(current.id),
        listPublishedNews(),
        getFounder(),
      ]);
      setFeatured(leaderboard.slice(0, 4));
      setNews(published.slice(0, 2));
      setFounderState(founderProfile);
      setFounder(founderProfile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the home page.");
    } finally {
      setLoading(false);
    }
  }, [setCurrentEdition, setFounder]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const editionId = edition?.id ?? null;
  const refreshStandings = useCallback(async () => {
    if (!editionId) return;
    try {
      const leaderboard = await getLeaderboard(editionId);
      setFeatured(leaderboard.slice(0, 4));
      setStandingsError(null);
    } catch (err) {
      setStandingsError(
        err instanceof Error ? err.message : "Could not refresh the public standings.",
      );
    }
  }, [editionId]);

  useEffect(() => {
    if (!editionId) return;
    const timer = window.setInterval(() => void refreshStandings(), 30_000);
    return () => window.clearInterval(timer);
  }, [editionId, refreshStandings]);

  return { edition, featured, news, founder, loading, error, standingsError, reload };
}
