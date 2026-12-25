import type { MetadataRoute } from "next";
import { localArticles } from "./lib/articles";
import { industries, industryPath } from "./lib/next-shift";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.bhaiyasingh.com";
  const routes = ["", "/about", "/projects", "/next-shift", ...industries.map((item) => industryPath(item.slug)), "/certifications", "/youtube", "/writing", "/lab", "/contact", ...localArticles.map((article) => article.url)];
  return routes.map((route) => ({
    url: baseUrl + route,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
