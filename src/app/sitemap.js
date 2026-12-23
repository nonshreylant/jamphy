import { getSiteUrl } from "../lib/seo";

export default function sitemap() {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const routes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" },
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

  return routes.map((r) => ({
    url: `${siteUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
