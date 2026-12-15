"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type KudoHeartState = { liked: boolean; count: number };

type KudoHeartStore = {
  states: Record<string, KudoHeartState>;
  setState: (kudoId: string, state: KudoHeartState) => void;
  pending: Set<string>;
};

const KudoHeartStoreContext = createContext<KudoHeartStore | null>(null);

export function KudoHeartStoreProvider({ resetKey, children }: { resetKey: string; children: ReactNode }) {
  const [store, setStore] = useState({ resetKey, states: {} as Record<string, KudoHeartState> });
  const [pending] = useState(() => new Set<string>());
  if (store.resetKey !== resetKey) setStore({ resetKey, states: {} });

  const setState = useCallback((kudoId: string, state: KudoHeartState) => {
    setStore((prev) => ({ ...prev, states: { ...prev.states, [kudoId]: state } }));
  }, []);

  const value = useMemo(() => ({ states: store.states, setState, pending }), [store.states, setState, pending]);
  return <KudoHeartStoreContext.Provider value={value}>{children}</KudoHeartStoreContext.Provider>;
}

export function useKudoHeartStore(): KudoHeartStore {
  const store = useContext(KudoHeartStoreContext);
  if (!store) throw new Error("useKudoHeartStore must be used inside KudoHeartStoreProvider");
  return store;
}
