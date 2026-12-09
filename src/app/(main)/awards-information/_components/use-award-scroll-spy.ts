"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getActiveAwardSlug, toAwardSlug } from "@/lib/awards/award-navigation";

const HEADER_HEIGHT = 80;
const SETTLE_MS = 150;

function scrollToSlug(slug: string, behavior: ScrollBehavior) {
  document.getElementById(slug)?.scrollIntoView({ behavior, block: "start" });
}

export function useAwardScrollSpy(slugs: string[]) {
  const [active, setActive] = useState(slugs[0]);
  const slugKey = slugs.join("|");
  const locked = useRef(false);
  const settleTimer = useRef<number | undefined>(undefined);
  const frame = useRef(0);
  const syncAfterSettle = useRef<() => void>(() => {});

  const lockUntilSettled = useCallback(() => {
    locked.current = true;
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      locked.current = false;
      syncAfterSettle.current();
    }, SETTLE_MS);
  }, []);

  useEffect(() => {
    const update = () => {
      frame.current = 0;
      const sections = slugKey.split("|").flatMap((slug) => {
        const element = document.getElementById(slug);
        return element ? [{ slug, top: element.getBoundingClientRect().top }] : [];
      });
      const next = getActiveAwardSlug(sections, HEADER_HEIGHT + window.innerHeight / 3);
      if (!next) return;
      setActive(next);
      if (window.location.hash && window.location.hash !== `#${next}`) {
        window.history.replaceState(null, "", `#${next}`);
      }
    };
    syncAfterSettle.current = () => {
      if (!frame.current) frame.current = requestAnimationFrame(update);
    };
    const onScroll = () => {
      if (locked.current) {
        lockUntilSettled();
        return;
      }
      if (!frame.current) frame.current = requestAnimationFrame(update);
    };

    const initial = toAwardSlug(window.location.hash);
    const initialFrame = requestAnimationFrame(() => {
      const target = initial ? document.getElementById(initial) : null;
      if (initial && target && target.getBoundingClientRect().top > window.innerHeight) {
        lockUntilSettled();
        scrollToSlug(initial, "auto");
        setActive(initial);
        return;
      }
      if (!locked.current) update();
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(initialFrame);
      cancelAnimationFrame(frame.current);
      window.clearTimeout(settleTimer.current);
      syncAfterSettle.current = () => {};
    };
  }, [slugKey, lockUntilSettled]);

  const select = useCallback(
    (slug: string) => {
      lockUntilSettled();
      setActive(slug);
      window.history.replaceState(null, "", `#${slug}`);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollToSlug(slug, reduced ? "auto" : "smooth");
    },
    [lockUntilSettled],
  );

  return { active, select };
}
