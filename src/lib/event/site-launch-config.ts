export const DEFAULT_SITE_LAUNCH_AT = "2000-01-01T00:00:00+07:00";

export function parseSiteLaunchAt(value: string | undefined): Date {
  const parsed = value?.trim() ? new Date(value) : null;
  return parsed && !Number.isNaN(parsed.getTime()) ? parsed : new Date(DEFAULT_SITE_LAUNCH_AT);
}

export function getSiteLaunchAt(): Date {
  return parseSiteLaunchAt(process.env.SITE_LAUNCH_AT);
}
