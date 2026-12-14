"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useSyncExternalStore } from "react";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import type { KudoFilterOption } from "@/lib/kudos/kudo-board-types";
import { WriteKudoDialog } from "./write-kudo-dialog";

type WriteKudoLauncherProps = { messages: WriteKudoMessages; hashtagOptions: KudoFilterOption[] };

const subscribeNothing = () => () => undefined;

function ComposeGate(props: WriteKudoLauncherProps) {
  const params = useSearchParams();
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  return hydrated && params.get("compose") === "1" ? <WriteKudoDialog {...props} /> : null;
}

export function WriteKudoLauncher(props: WriteKudoLauncherProps) {
  return (
    <Suspense fallback={null}>
      <ComposeGate {...props} />
    </Suspense>
  );
}
