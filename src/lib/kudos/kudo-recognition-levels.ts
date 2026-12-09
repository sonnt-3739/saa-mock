export type HeroTitle = "new" | "rising" | "super" | "legend";

export function heroTitleForDistinctSenders(count: number): HeroTitle | null {
  if (!(count >= 1)) return null;
  if (count <= 4) return "new";
  if (count <= 9) return "rising";
  if (count <= 20) return "super";
  return "legend";
}

export function starCountForReceivedKudos(count: number): 0 | 1 | 2 | 3 {
  if (count >= 50) return 3;
  if (count >= 20) return 2;
  if (count >= 10) return 1;
  return 0;
}
