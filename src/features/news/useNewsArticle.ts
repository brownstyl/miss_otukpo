import { useCallback, useEffect, useState } from "react";
import { getNewsBySlug } from "@/services/newsService";
import { AppError } from "@/types/errors";
import type { NewsPost } from "@/types/models";

export function useNewsArticle(slug: string | undefined) {
  const [article, setArticle] = useState<NewsPost | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(Boolean(slug));
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      setArticle(await getNewsBySlug(slug));
    } catch (err) {
      if (err instanceof AppError && err.code === "NOT_FOUND") {
        setNotFound(true);
      } else {
        setError(err instanceof Error ? err.message : "Could not load this article.");
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { article, notFound, loading, error, reload };
}
