import { useEffect, useState } from "react";
import { searchSunners } from "@/app/(main)/sun-kudos/write-kudo-actions";
import type { SunnerOption } from "@/lib/kudos/write-kudo-types";

const SEARCH_DEBOUNCE_MS = 200;

export function useSunnerSearch(query: string, enabled: boolean) {
  const [result, setResult] = useState<{ query: string; items: SunnerOption[] }>({ query: "", items: [] });
  const needle = query.trim();

  useEffect(() => {
    if (!enabled || !needle) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      let items: SunnerOption[] = [];
      try {
        items = await searchSunners(needle);
      } catch {
        items = [];
      }
      if (!cancelled) setResult({ query: needle, items });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [needle, enabled]);

  const settled = needle !== "" && result.query === needle;
  return { items: settled ? result.items : [], settled };
}
