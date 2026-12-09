export function getSiteUrl(): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) throw new Error("Missing NEXT_PUBLIC_SITE_URL");
  return siteUrl.replace(/\/$/, "");
}

export function toSiteUrl(path: string): URL {
  return new URL(path, getSiteUrl());
}
