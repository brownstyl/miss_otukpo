import { useCallback, useEffect, useState } from "react";
import { listPublishedNews } from "@/services/newsService";
import { useContentStore } from "@/store/contentStore";

export function useNewsList() {
  const news = useContentStore((state) => state.news);
  const setNews = useContentStore((state) => state.setNews);
  const [loading, setLoading] = useState(news.length === 0);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setNews(await listPublishedNews());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the news.");
    } finally {
      setLoading(false);
    }
  }, [setNews]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { news, loading, error, reload };
}
