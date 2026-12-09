import Image from "next/image";
import type { Locale } from "@/lib/i18n/locale";
import type { KudosBoardMessages } from "@/lib/i18n/kudos-board-messages";
import type { MyKudoSummary } from "@/lib/kudos/kudo-board-types";

type KudoStatsPanelProps = { summary: MyKudoSummary; messages: KudosBoardMessages; locale: Locale };

function StatRow({ label, value, badge }: { label: string; value: string; badge?: React.ReactNode }) {
  return (
    <div className="flex h-10 items-center gap-0">
      <span className="text-lg leading-7 font-bold text-white md:text-[22px]">{label}</span>
      {badge}
      <span className="ml-auto text-[32px] leading-10 font-bold text-[#FFEA9E]">{value}</span>
    </div>
  );
}

function SpecialDayBadge() {
  return (
    <span aria-hidden="true" className="relative ml-1 block h-10 w-[34px] shrink-0">
      <Image src="/sun-kudos/special-day-flame.png" alt="" width={34} height={40} className="h-10 w-[34px]" />
      <span className="absolute bottom-0 left-[-5px] w-[27px] text-center text-[17.5px] leading-[23px] font-bold text-white [-webkit-text-stroke:1px_#000]">
        x2
      </span>
    </span>
  );
}

export function KudoStatsPanel({ summary, messages, locale }: KudoStatsPanelProps) {
  const format = new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US");
  return (
    <div
      data-testid="kudo-stats"
      className="flex shrink-0 flex-col gap-4 rounded-[17px] border border-[#998C5F] bg-[#00070C] p-6"
    >
      <StatRow label={messages.statsReceived} value={format.format(summary.receivedCount)} />
      <StatRow label={messages.statsSent} value={format.format(summary.sentCount)} />
      <StatRow
        label={messages.statsHearts}
        value={format.format(summary.heartsReceived)}
        badge={summary.isSpecialDay ? <SpecialDayBadge /> : null}
      />
      <div className="h-px w-full bg-[#2E3940]" />
      <StatRow label={messages.statsBoxesOpened} value={format.format(summary.openedBoxCount)} />
      <StatRow label={messages.statsBoxesUnopened} value={format.format(summary.unopenedBoxCount)} />
      <button
        type="button"
        className="flex h-[60px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#FFEA9E] p-4 text-[22px] leading-7 font-bold text-[#00101A] transition-[background-color,transform] duration-200 ease-out hover:bg-[#FFF3C4] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {messages.openSecretBox}
        <Image src="/sun-kudos/icon-open-gift.svg" alt="" width={24} height={24} aria-hidden="true" />
      </button>
    </div>
  );
}
