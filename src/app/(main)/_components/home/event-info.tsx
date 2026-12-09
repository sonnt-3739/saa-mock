import type { HomeMessages } from "@/lib/i18n/home-messages";

type EventInfoProps = {
  messages: HomeMessages;
  eventDateLabel: string;
};

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-base font-bold leading-6 tracking-[0.15px] text-white">{label}</span>
      <span className="text-2xl font-bold leading-8 text-[#FFEA9E]">{value}</span>
    </div>
  );
}

export function EventInfo({ messages, eventDateLabel }: EventInfoProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <InfoItem label={messages.timeLabel} value={eventDateLabel} />
        <InfoItem label={messages.venueLabel} value={messages.venue} />
      </div>
      <p className="text-base font-bold leading-6 tracking-[0.5px] text-white">{messages.livestreamNote}</p>
    </div>
  );
}
