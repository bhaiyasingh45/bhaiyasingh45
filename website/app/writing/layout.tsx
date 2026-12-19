import ArticleEngagement from "../components/ArticleEngagement";
import { ReadingProgress } from "../components/Effects";

export default function WritingLayout({ children }: { children: React.ReactNode }) {
  return <><ReadingProgress />{children}<ArticleEngagement /></>;
}
