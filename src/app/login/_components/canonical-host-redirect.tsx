"use client";

import { useEffect } from "react";

export function CanonicalHostRedirect({ siteUrl }: { siteUrl: string }) {
  useEffect(() => {
    const site = new URL(siteUrl);
    if (window.location.host === site.host) return;
    const { pathname, search, hash } = window.location;
    window.location.replace(`${site.origin}${pathname}${search}${hash}`);
  }, [siteUrl]);

  return null;
}
