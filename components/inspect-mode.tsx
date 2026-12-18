"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type InspectMode = "hover" | "tap";

type InspectContextValue = {
  mode: InspectMode;
  setMode: (mode: InspectMode) => void;
  toggleMode: () => void;
};

const InspectContext = createContext<InspectContextValue | null>(null);

const STORAGE_KEY = "bupah-inspect-mode";

function preferTap() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: none), (pointer: coarse)").matches;
}

function readStored(): InspectMode | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "hover" || value === "tap") return value;
  } catch {
    /* ignore */
  }
  return null;
}

export function InspectModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<InspectMode>("hover");

  useEffect(() => {
    setModeState(readStored() ?? (preferTap() ? "tap" : "hover"));
  }, []);

  const setMode = useCallback((next: InspectMode) => {
    setModeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((current) => {
      const next = current === "hover" ? "tap" : "hover";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ mode, setMode, toggleMode }),
    [mode, setMode, toggleMode],
  );

  return <InspectContext.Provider value={value}>{children}</InspectContext.Provider>;
}

export function useInspectMode() {
  const value = useContext(InspectContext);
  if (!value) {
    throw new Error("useInspectMode must be used within InspectModeProvider");
  }
  return value;
}
