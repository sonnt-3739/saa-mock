export const DEFAULT_EVENT_START_AT = "2026-12-17T18:30:00+07:00";
const EVENT_TIME_ZONE = "Asia/Ho_Chi_Minh";

export function parseEventStartAt(value: string | undefined): Date {
  const parsed = value ? new Date(value) : null;
  return parsed && !Number.isNaN(parsed.getTime()) ? parsed : new Date(DEFAULT_EVENT_START_AT);
}

export function getEventStartAt(): Date {
  return parseEventStartAt(process.env.NEXT_PUBLIC_EVENT_START_AT);
}

export function formatEventDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: EVENT_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}
