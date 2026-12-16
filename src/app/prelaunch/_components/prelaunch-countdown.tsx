"use client";

import { useEffect, useState } from "react";
import { AFTER_LOGIN_PATH } from "@/lib/auth/auth-routes";
import { computeCountdown, toCappedTwoDigits, toTwoDigits, type Countdown } from "@/lib/event/compute-countdown";

type PrelaunchCountdownProps = {
  launchAt: string;
  labels: { days: string; hours: string; minutes: string };
};

const SECOND_MS = 1_000;

function DigitGroup({ value, testId, label }: { value: string; testId: string; label: string }) {
  return (
    <div className="flex flex-col gap-3 md:gap-[21px]">
      <div data-testid={testId} aria-label={`${value} ${label}`} className="flex gap-2 md:gap-[21px]">
        {value.split("").map((digit, index) => (
          <span
            key={index}
            aria-hidden="true"
            className="flex h-[70px] w-11 items-center justify-center rounded-lg border-[0.75px] border-[#FFEA9E]/50 bg-linear-to-b from-white/50 to-white/5 font-digital text-[42px] text-white backdrop-blur-[25px] md:h-[122.88px] md:w-[76.8px] md:rounded-xl md:text-[73.728px]"
          >
            {digit}
          </span>
        ))}
      </div>
      <span className="text-base leading-6 font-bold text-white md:text-4xl md:leading-12">{label}</span>
    </div>
  );
}

export function PrelaunchCountdown({ launchAt, labels }: PrelaunchCountdownProps) {
  const [countdown, setCountdown] = useState<Countdown | null>(null);

  useEffect(() => {
    const target = new Date(launchAt);
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = Date.now();
      const next = computeCountdown(target, new Date(now));
      setCountdown(next);
      timer = next.isOver
        ? setTimeout(() => window.location.replace(AFTER_LOGIN_PATH), SECOND_MS)
        : setTimeout(tick, SECOND_MS - (now % SECOND_MS));
    };
    tick();
    return () => clearTimeout(timer);
  }, [launchAt]);

  return (
    <div className="mt-6 flex gap-4 md:gap-[60px]">
      <DigitGroup value={toCappedTwoDigits(countdown?.days ?? 0)} testId="prelaunch-days" label={labels.days} />
      <DigitGroup value={toTwoDigits(countdown?.hours ?? 0)} testId="prelaunch-hours" label={labels.hours} />
      <DigitGroup value={toTwoDigits(countdown?.minutes ?? 0)} testId="prelaunch-minutes" label={labels.minutes} />
    </div>
  );
}
