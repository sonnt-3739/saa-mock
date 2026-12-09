"use client";

import { useEffect, useState } from "react";
import { computeCountdown, toTwoDigits, type Countdown } from "@/lib/event/compute-countdown";

type EventCountdownProps = {
  eventStartAt: string;
  comingSoon: string;
  labels: { days: string; hours: string; minutes: string };
};

const MINUTE_MS = 60_000;

function DigitPair({ value, testId, label }: { value: string; testId: string; label: string }) {
  return (
    <div className="flex flex-col gap-3.5">
      <div data-testid={testId} className="flex gap-2 md:gap-3.5">
        {value.split("").map((digit, index) => (
          <span
            key={index}
            className="flex h-16 w-10 items-center justify-center rounded-lg border-[0.5px] border-[#FFEA9E] bg-gradient-to-b from-white/50 to-white/5 font-digital text-4xl text-white backdrop-blur-[16px] md:h-[81.92px] md:w-[51.2px] md:text-[49.152px]"
          >
            {digit}
          </span>
        ))}
      </div>
      <span className="text-base font-bold leading-8 text-white md:text-2xl">{label}</span>
    </div>
  );
}

export function EventCountdown({ eventStartAt, comingSoon, labels }: EventCountdownProps) {
  const [countdown, setCountdown] = useState<Countdown | null>(null);

  useEffect(() => {
    const target = new Date(eventStartAt);
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = Date.now();
      const next = computeCountdown(target, new Date(now - (now % MINUTE_MS)));
      setCountdown(next);
      if (!next.isOver) timer = setTimeout(tick, MINUTE_MS - (now % MINUTE_MS));
    };
    tick();
    return () => clearTimeout(timer);
  }, [eventStartAt]);

  const showComingSoon = countdown !== null && !countdown.isOver;
  const pair = (value: number | undefined) => (value === undefined ? "00" : toTwoDigits(value));

  return (
    <div className="flex flex-col gap-4">
      {showComingSoon ? <p className="text-2xl font-bold leading-8 text-white">{comingSoon}</p> : null}
      <div className="flex gap-4 md:gap-10">
        <DigitPair value={pair(countdown?.days)} testId="countdown-days" label={labels.days} />
        <DigitPair value={pair(countdown?.hours)} testId="countdown-hours" label={labels.hours} />
        <DigitPair value={pair(countdown?.minutes)} testId="countdown-minutes" label={labels.minutes} />
      </div>
    </div>
  );
}
