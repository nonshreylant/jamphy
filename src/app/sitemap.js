import { getSiteUrl } from "../lib/seo";
import { getAllPyqSlugs } from "../lib/pyqPages";

export default function sitemap() {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const coreRoutes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" },
    { path: "/pyq", priority: 0.95, changeFrequency: "weekly" },
    { path: "/questions", priority: 0.95, changeFrequency: "daily" },
    { path: "/formulas", priority: 0.9, changeFrequency: "weekly" },
    { path: "/analytics", priority: 0.85, changeFrequency: "weekly" },
    { path: "/sprint", priority: 0.8, changeFrequency: "weekly" },
    { path: "/tests", priority: 0.75, changeFrequency: "weekly" },
    { path: "/vault", priority: 0.7, changeFrequency: "weekly" },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
  ];

  const pyqRoutes = getAllPyqSlugs().map((slug) => ({
    path: `/pyq/${slug}`,
    priority: slug === "2026" || slug === "2025" || slug === "tifr-jest" ? 0.92 : 0.85,
    changeFrequency: "monthly",
  }));

  return [...coreRoutes, ...pyqRoutes].map((r) => ({
    url: `${siteUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
