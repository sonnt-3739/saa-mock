"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const TOAST_DURATION_MS = 3000;

type ShowToast = (message: string) => void;

const KudoToastContext = createContext<ShowToast | null>(null);

export function KudoToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback<ShowToast>((next) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(next);
    timer.current = setTimeout(() => setMessage(null), TOAST_DURATION_MS);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <KudoToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
      >
        {message ? (
          <p className="rounded-lg border border-[#998C5F] bg-[#00070C] px-6 py-3 text-base leading-6 font-bold text-white shadow-lg">
            {message}
          </p>
        ) : null}
      </div>
    </KudoToastContext.Provider>
  );
}

export function useKudoToast(): ShowToast {
  const show = useContext(KudoToastContext);
  if (!show) throw new Error("useKudoToast must be used inside <KudoToastProvider>");
  return show;
}
