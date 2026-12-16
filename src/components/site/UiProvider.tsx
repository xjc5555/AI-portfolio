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
  aiKeyboardOpen: boolean;
  setAiKeyboardOpen: (open: boolean) => void;
  pendingAiPrompt: string | null;
  consumePendingAiPrompt: () => void;
  openAi: (presetPrompt?: string) => void;
};

const SiteUiContext = createContext<SiteUiContextValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [aiOpen, setAiOpenState] = useState(false);
  const [aiKeyboardOpen, setAiKeyboardOpen] = useState(false);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);

  const setAiOpen = useCallback((open: boolean) => {
    setAiOpenState(open);
    if (!open) {
      setAiKeyboardOpen(false);
    }
  }, []);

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

  const consumePendingAiPrompt = useCallback(() => {
    setPendingAiPrompt(null);
  }, []);

  const openAi = useCallback(
    (presetPrompt?: string) => {
      if (typeof presetPrompt === "string" && presetPrompt.trim()) {
        setPendingAiPrompt(presetPrompt.trim());
      }
      setCommandOpen(false);
      setAiOpen(true);
    },
    [setAiOpen],
  );

  const value = useMemo(
    () => ({
      commandOpen,
      setCommandOpen,
      aiOpen,
      setAiOpen,
      aiKeyboardOpen,
      setAiKeyboardOpen,
      pendingAiPrompt,
      consumePendingAiPrompt,
      openAi,
    }),
    [aiKeyboardOpen, aiOpen, commandOpen, consumePendingAiPrompt, openAi, pendingAiPrompt, setAiOpen],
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
