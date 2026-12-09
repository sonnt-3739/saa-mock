"use client";

import { useId, useState } from "react";
import { formatKudoTime } from "@/lib/kudos/format-kudo-time";
import type { SpotlightRecipient } from "@/lib/kudos/kudo-board-types";
import type { NamePosition } from "@/lib/kudos/spotlight-layout";

type SpotlightNameButtonProps = {
  recipient: SpotlightRecipient;
  position: NamePosition;
  fontSize: number;
  match: boolean | null;
  receivedAtLabel: string;
  onOpen: (recipient: SpotlightRecipient) => void;
};

export function SpotlightNameButton({
  recipient,
  position,
  fontSize,
  match,
  receivedAtLabel,
  onOpen,
}: SpotlightNameButtonProps) {
  const tooltipId = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const showTooltip = hovered || focused;
  const tone = match === true ? "text-[#F17676]" : "text-white";
  const dim = match === false ? "opacity-30" : "opacity-100";

  return (
    <span
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${position.left}%`, top: `${position.top}%`, zIndex: showTooltip ? 30 : 1 }}
    >
      <button
        type="button"
        data-testid="spotlight-name"
        data-match={match === null ? undefined : String(match)}
        aria-describedby={showTooltip ? tooltipId : undefined}
        onClick={() => onOpen(recipient)}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{ fontSize }}
        className={`cursor-pointer rounded p-1 leading-none font-bold tracking-[0.21px] whitespace-nowrap transition-[color,opacity,transform] duration-200 ease-out hover:text-[#F17676] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-[#FFEA9E] motion-reduce:transition-none ${tone} ${dim}`}
      >
        {recipient.name}
      </button>
      {showTooltip ? (
        <span
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none absolute top-full left-1/2 mt-1 flex -translate-x-1/2 flex-col items-center rounded-lg border border-[#998C5F] bg-[#00101A] px-3 py-2 text-xs leading-4 font-bold whitespace-nowrap text-white shadow-lg"
        >
          <span>{recipient.name}</span>
          <span className="font-medium text-[#FFEA9E]">
            {receivedAtLabel} {formatKudoTime(recipient.lastReceivedAt)}
          </span>
        </span>
      ) : null}
    </span>
  );
}
