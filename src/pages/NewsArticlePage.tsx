import { useParams } from "react-router-dom";
import { NewsArticleScreen } from "@/features/news/NewsArticleScreen";

export function NewsArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  return <NewsArticleScreen slug={slug} />;
}
