import Image from "next/image";
import { PrelaunchCountdown } from "@/app/prelaunch/_components/prelaunch-countdown";
import type { PrelaunchMessages } from "@/lib/i18n/prelaunch-messages";

type PrelaunchScreenProps = { launchAt: string; messages: PrelaunchMessages };

export function PrelaunchScreen({ launchAt, messages }: PrelaunchScreenProps) {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center overflow-hidden bg-[#00101A] px-4 pt-[calc(100svh*314/1077)] pb-24 text-white">
      <Image
        src="/images/prelaunch/keyvisual-background.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(13.3deg,#00101A_15.5%,rgba(0,18,29,0.46)_52.1%,rgba(0,19,32,0)_63.4%)]"
      />
      <h1 className="text-center text-2xl leading-8 font-bold md:text-4xl md:leading-12">{messages.title}</h1>
      <PrelaunchCountdown
        launchAt={launchAt}
        labels={{ days: messages.days, hours: messages.hours, minutes: messages.minutes }}
      />
    </main>
  );
}
