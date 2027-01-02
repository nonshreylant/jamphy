export function getSiteUrl() {
  const explicit =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : null);

  const raw = (explicit || "https://www.jamphy.com").replace(/\/+$/, "");
  return raw.replace(/^https?:\/\/jamphy\.com$/i, "https://www.jamphy.com");
}
