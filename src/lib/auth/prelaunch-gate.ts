import { AFTER_LOGIN_PATH, PRELAUNCH_PATH } from "./auth-routes";

export function isBeforeLaunch(now: Date, launchAt: Date): boolean {
  return now.getTime() < launchAt.getTime();
}

function isPrelaunchPath(pathname: string): boolean {
  return pathname === PRELAUNCH_PATH || pathname === `${PRELAUNCH_PATH}/`;
}

export function resolvePrelaunchRedirect(pathname: string, now: Date, launchAt: Date): string | null {
  if (isBeforeLaunch(now, launchAt)) return isPrelaunchPath(pathname) ? null : PRELAUNCH_PATH;
  return isPrelaunchPath(pathname) ? AFTER_LOGIN_PATH : null;
}
