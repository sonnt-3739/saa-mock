import Image from "next/image";
import type { Locale } from "@/lib/i18n/locale";
import type { LoginMessages } from "@/lib/i18n/login-messages";
import { GoogleLoginButton } from "./google-login-button";
import { LoginFooter } from "./login-footer";
import { LoginHeader } from "./login-header";

type LoginScreenProps = {
  locale: Locale;
  messages: LoginMessages;
  showError: boolean;
};

export function LoginScreen({ locale, messages, showError }: LoginScreenProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#00101A]">
      <Image
        src="/images/login/keyvisual-background.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-top"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-[138px] h-[1093px] bg-[linear-gradient(to_bottom,rgba(0,19,32,0)_48.2%,#00101A_77.5%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_right,#00101A_0%,#00101A_25.41%,rgba(0,16,26,0)_100%)]"
      />

      <LoginHeader locale={locale} messages={messages} />

      <main className="relative flex flex-1 flex-col px-4 pb-16 pt-[120px] md:px-12 md:pb-24 md:pt-[184px] xl:px-36">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col">
          <Image
            src="/images/login/root-further-logo.png"
            alt="Root Further"
            width={451}
            height={200}
            priority
            className="mt-2 h-auto w-[240px] md:mt-[104.5px] md:w-[451px]"
          />
          <div className="mt-10 flex max-w-[496px] flex-col gap-6 pl-4 md:mt-20">
            <p className="text-xl font-bold leading-10 tracking-[0.5px] text-white">
              {messages.introLine1}
              <br />
              {messages.introLine2}
            </p>
            <GoogleLoginButton label={messages.loginWithGoogle} errorMessage={showError ? messages.loginFailed : null} />
          </div>
        </div>
      </main>

      <LoginFooter copyright={messages.copyright} />
    </div>
  );
}
