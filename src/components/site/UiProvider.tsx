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

type SiteUiContextValue = {
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  aiOpen: boolean;
  setAiOpen: (open: boolean) => void;
  openAi: () => void;
};

const SiteUiContext = createContext<SiteUiContextValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openAi = useCallback(() => {
    setCommandOpen(false);
    setAiOpen(true);
  }, []);

  const value = useMemo(
    () => ({ commandOpen, setCommandOpen, aiOpen, setAiOpen, openAi }),
    [aiOpen, commandOpen, openAi],
  );

  return <SiteUiContext.Provider value={value}>{children}</SiteUiContext.Provider>;
}

export function useSiteUi() {
  const context = useContext(SiteUiContext);
  if (!context) {
    throw new Error("useSiteUi 必须在 UiProvider 内使用");
  }
  return context;
}
