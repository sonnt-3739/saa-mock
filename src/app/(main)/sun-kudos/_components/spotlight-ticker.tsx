import type { SpotlightData } from "@/lib/kudos/kudo-board-types";
import { formatReceiptTime } from "@/lib/kudos/spotlight-layout";

const VISIBLE_LINES = 5;
const OPACITIES = [0.2, 0.4, 0.6, 0.8, 1];

type SpotlightTickerProps = {
  receipts: SpotlightData["recentReceipts"];
  suffix: string;
};

export function SpotlightTicker({ receipts, suffix }: SpotlightTickerProps) {
  const lines = receipts.slice(0, VISIBLE_LINES).reverse();
  if (lines.length === 0) return null;
  const offset = OPACITIES.length - lines.length;
  return (
    <ul
      data-testid="spotlight-ticker"
      className="pointer-events-none absolute bottom-4 left-4 z-10 flex max-w-[calc(100%-4.5rem)] flex-col md:bottom-[20px] md:left-[49px] md:max-w-none"
    >
      {lines.map((receipt, index) => (
        <li
          key={receipt.kudoId}
          style={{ opacity: OPACITIES[index + offset] }}
          className="h-[19px] truncate text-sm leading-[19px] font-bold whitespace-nowrap text-white max-md:[&:not(:nth-last-child(-n+2))]:hidden md:text-base"
        >
          <span className="font-medium text-[#CCCCCC]">{formatReceiptTime(receipt.createdAt)}</span>{" "}
          <span className="text-base md:text-lg">{receipt.receiverName}</span> {suffix}
        </li>
      ))}
    </ul>
  );
}
