import { AWARD_CATEGORIES } from "./award-categories";

const AWARD_SLUGS = new Set(AWARD_CATEGORIES.map((award) => award.slug));

export function getActiveAwardSlug(sections: { slug: string; top: number }[], activationLine: number): string | null {
  if (sections.length === 0) return null;
  const ordered = [...sections].sort((a, b) => a.top - b.top);
  let active = ordered[0].slug;
  for (const section of ordered) {
    if (section.top <= activationLine) active = section.slug;
  }
  return active;
}

export function toAwardSlug(hash: string): string | null {
  const slug = hash.startsWith("#") ? hash.slice(1) : hash;
  return AWARD_SLUGS.has(slug) ? slug : null;
}
