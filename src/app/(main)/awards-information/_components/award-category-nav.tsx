"use client";

import { useEffect, useMemo, useRef } from "react";
import type { AwardDetail } from "@/lib/awards/award-details";
import { AwardMaskIcon } from "./award-mask-icon";
import { useAwardScrollSpy } from "./use-award-scroll-spy";

function getLineJoiners(navName: string, lines: string[]): string[] {
  let position = 0;
  return lines.map((line, index) => {
    position = navName.indexOf(line, position) + line.length;
    const next = lines[index + 1];
    if (next === undefined) return "";
    const nextStart = navName.indexOf(next, position);
    if (nextStart < 0) return " ";
    const joiner = navName.slice(position, nextStart);
    position = nextStart;
    return joiner;
  });
}

const ITEM_BASE =
  "flex w-fit items-center gap-1 whitespace-nowrap rounded border-b border-transparent p-4 text-sm font-bold leading-5 tracking-[0.25px] text-white transition-colors duration-200 hover:bg-[#FFEA9E1A] focus-visible:outline-2 focus-visible:outline-white motion-reduce:transition-none";
const ITEM_ACTIVE =
  "border-[#FFEA9E] text-[#FFEA9E] [text-shadow:0_0_6px_#FAE287]";

export function AwardCategoryNav({ label, details }: { label: string; details: AwardDetail[] }) {
  const slugs = useMemo(() => details.map((detail) => detail.slug), [details]);
  const { active, select } = useAwardScrollSpy(slugs);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    if (!list || !link || list.scrollWidth <= list.clientWidth) return;
    const listBox = list.getBoundingClientRect();
    const linkBox = link.getBoundingClientRect();
    const left = list.scrollLeft + linkBox.left - listBox.left - (listBox.width - linkBox.width) / 2;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, [active]);

  return (
    <nav
      aria-label={label}
      className="sticky top-20 z-30 -mx-4 bg-[#00101A] px-4 py-2 md:-mx-12 md:px-12 lg:top-[104px] lg:mx-0 lg:w-[178px] lg:shrink-0 lg:self-start lg:bg-transparent lg:p-0"
    >
      <ul ref={listRef} className="flex gap-2 overflow-x-auto py-1 lg:flex-col lg:items-start lg:gap-4 lg:overflow-visible">
        {details.map((detail) => {
          const joiners = getLineJoiners(detail.navName, detail.navLines);
          const isActive = detail.slug === active;
          return (
            <li key={detail.slug} className="shrink-0">
              <a
                href={`#${detail.slug}`}
                aria-label={detail.navName}
                aria-current={isActive ? "true" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  select(detail.slug);
                }}
                className={`${ITEM_BASE} ${isActive ? ITEM_ACTIVE : ""}`}
              >
                <AwardMaskIcon name="target" className={isActive ? "[filter:drop-shadow(0_0_6px_#FAE287)]" : ""} />
                <span>
                  {detail.navLines.map((line, index) => (
                    <span key={line}>
                      {line}
                      {index < detail.navLines.length - 1 && (
                        <>
                          <span className="sr-only">{joiners[index]}</span>
                          <br />
                        </>
                      )}
                    </span>
                  ))}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
