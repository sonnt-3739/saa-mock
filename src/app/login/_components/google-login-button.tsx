"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { signInWithGoogle } from "@/app/login/login-actions";

type GoogleLoginButtonProps = {
  label: string;
  errorMessage: string | null;
};

export function GoogleLoginButton({ label, errorMessage }: GoogleLoginButtonProps) {
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setSubmitted(false);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  return (
    <>
      <form action={signInWithGoogle} onSubmit={() => setSubmitted(true)}>
        <button
          type="submit"
          disabled={submitted}
          aria-busy={submitted}
          className="flex h-[60px] min-w-[305px] max-w-full whitespace-nowrap items-center justify-center gap-2 rounded-lg bg-[#FFEA9E] px-6 py-4 text-[22px] font-bold leading-7 text-[#00101A] transition-[background-color,box-shadow] duration-200 hover:bg-[#FFE27A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-70"
        >
          <span>{label}</span>
          {submitted ? (
            <span
              aria-hidden
              className="size-6 animate-spin rounded-full border-2 border-[#00101A] border-t-transparent"
            />
          ) : (
            <Image src="/icons/google-icon.svg" alt="" width={24} height={24} />
          )}
        </button>
      </form>
      {errorMessage ? (
        <p role="alert" className="text-base font-medium leading-6 text-[#FF8A80]">
          {errorMessage}
        </p>
      ) : null}
    </>
  );
}
