export type Countdown = { days: number; hours: number; minutes: number; isOver: boolean };

const MINUTE_MS = 60_000;
const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

export function computeCountdown(target: Date, now: Date): Countdown {
  const remainingMs = target.getTime() - now.getTime();
  if (remainingMs <= 0) return { days: 0, hours: 0, minutes: 0, isOver: true };

  const totalMinutes = Math.floor(remainingMs / MINUTE_MS);
  return {
    days: Math.floor(totalMinutes / MINUTES_PER_DAY),
    hours: Math.floor((totalMinutes % MINUTES_PER_DAY) / MINUTES_PER_HOUR),
    minutes: totalMinutes % MINUTES_PER_HOUR,
    isOver: false,
  };
}

export function toTwoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

const MAX_TWO_DIGITS = 99;

export function toCappedTwoDigits(value: number): string {
  return toTwoDigits(Math.min(value, MAX_TWO_DIGITS));
}
