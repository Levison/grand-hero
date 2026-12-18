"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type InspectMode = "hover" | "tap";

type InspectContextValue = {
  mode: InspectMode;
};

const InspectContext = createContext<InspectContextValue | null>(null);

function preferTap() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: none), (pointer: coarse)").matches;
}

export function InspectModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<InspectMode>("hover");

  useEffect(() => {
    setMode(preferTap() ? "tap" : "hover");
  }, []);

  const value = useMemo(() => ({ mode }), [mode]);

  return <InspectContext.Provider value={value}>{children}</InspectContext.Provider>;
}

export function useInspectMode() {
  const value = useContext(InspectContext);
  if (!value) {
    throw new Error("useInspectMode must be used within InspectModeProvider");
  }
  return value;
}
