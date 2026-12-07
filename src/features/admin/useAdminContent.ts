import { useCallback, useEffect, useState } from "react";
import { getFounder, updateFounder } from "@/services/founderService";
import { listAllNews, saveNews } from "@/services/newsService";
import type { FounderInput, NewsInput } from "@/types/inputs";
import type { FounderProfile, NewsPost } from "@/types/models";

export function useAdminContent(actorId: string) {
  const [news, setNews] = useState<NewsPost[]>([]);
  const [founder, setFounder] = useState<FounderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [posts, profile] = await Promise.all([listAllNews(), getFounder()]);
      setNews(posts);
      setFounder(profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the content.");
    } finally {
      setLoading(false);
    }
  }, []);

  const savePost = useCallback(
    async (input: NewsInput): Promise<boolean> => {
      setSaving(true);
      setError(null);
      try {
        await saveNews(input, actorId);
        await reload();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not save the news post.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [actorId, reload],
  );

  const saveFounder = useCallback(
    async (input: FounderInput): Promise<boolean> => {
      setSaving(true);
      setError(null);
      try {
        await updateFounder(input, actorId);
        await reload();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not save the founder profile.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [actorId, reload],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return { news, founder, loading, saving, error, reload, savePost, saveFounder };
}
