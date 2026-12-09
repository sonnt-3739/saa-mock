import type { AwardPrize } from "@/lib/awards/award-details";
import type { AwardsPageMessages } from "@/lib/i18n/awards-page-messages";
import { AwardMaskIcon } from "./award-mask-icon";

const LABEL = "text-2xl font-bold leading-8 text-[#FFEA9E]";
const DIVIDER = "h-px w-full border-0 bg-[#2E3940]";

export function AwardQuantityRow({ messages, quantity, unit }: { messages: AwardsPageMessages; quantity: string; unit: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div className="flex items-center gap-4">
        <AwardMaskIcon name="diamond" />
        <p className={LABEL}>{messages.quantityLabel}</p>
      </div>
      <div className="flex items-start gap-2 self-stretch">
        <p className="text-4xl font-bold leading-[44px] text-white">{quantity}</p>
        <p className="w-[60px] text-sm font-bold leading-5 tracking-[0.1px] text-white">{unit}</p>
      </div>
    </div>
  );
}

function AwardPrizeBlock({ messages, prize }: { messages: AwardsPageMessages; prize: AwardPrize }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <AwardMaskIcon name="license" />
        <p className={LABEL}>{messages.prizeLabel}</p>
      </div>
      <p className="text-4xl font-bold leading-[44px] text-white">{prize.amount}</p>
      {prize.note && <p className="text-sm font-bold leading-5 tracking-[0.1px] text-white">{prize.note}</p>}
    </div>
  );
}

export function AwardPrizes({ messages, prizes }: { messages: AwardsPageMessages; prizes: AwardPrize[] }) {
  return (
    <>
      {prizes.map((prize, index) => (
        <div key={prize.amount} className="flex flex-col gap-8">
          {index > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold leading-5 tracking-[0.1px] text-[#2E3940]">{messages.orLabel}</span>
              <hr className={`${DIVIDER} flex-1`} />
            </div>
          )}
          <AwardPrizeBlock messages={messages} prize={prize} />
        </div>
      ))}
    </>
  );
}

export function AwardDivider() {
  return <hr className={DIVIDER} />;
}
