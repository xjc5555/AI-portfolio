"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { HeroLiquidSilk, type HeroImpulse } from "@/components/home/HeroLiquidSilk";

export type HeroPortraitMood = "default" | "comic" | "real";

interface HeroAmbientContextValue {
  setCtaFocus: (active: boolean, anchor?: HTMLElement | null) => void;
  setPortraitMood: (mood: HeroPortraitMood, focused?: boolean) => void;
  triggerImpulse: (anchor?: HTMLElement | null, strength?: number) => void;
}

const HeroAmbientContext = createContext<HeroAmbientContextValue>({
  setCtaFocus: () => {},
  setPortraitMood: () => {},
  triggerImpulse: () => {},
});

export function useHeroAmbient() {
  return useContext(HeroAmbientContext);
}

interface HeroStageProps {
  children: ReactNode;
  className?: string;
}

export function HeroStage({ children, className }: HeroStageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const impulseSeqRef = useRef(0);

  const [ctaActive, setCtaActive] = useState(false);
  const [ctaAnchor, setCtaAnchor] = useState<{ x: number; y: number } | null>(null);
  const [portraitState, setPortraitState] = useState<{
    mood: HeroPortraitMood;
    focused: boolean;
  }>({ mood: "default", focused: false });
  const [impulse, setImpulse] = useState<HeroImpulse | null>(null);

  const normalizeAnchor = useCallback((anchor?: HTMLElement | null) => {
    const section = sectionRef.current;
    if (!section || !anchor) return null;
    const sectionRect = section.getBoundingClientRect();
    if (sectionRect.width <= 0 || sectionRect.height <= 0) return null;
    const rect = anchor.getBoundingClientRect();
    return {
      x: (rect.left - sectionRect.left + rect.width / 2) / sectionRect.width,
      y: (rect.top - sectionRect.top + rect.height / 2) / sectionRect.height,
    };
  }, []);

  const setCtaFocus = useCallback(
    (active: boolean, anchor?: HTMLElement | null) => {
      setCtaActive(active);
      if (active && anchor) {
        const pos = normalizeAnchor(anchor);
        if (pos) setCtaAnchor(pos);
      }
    },
    [normalizeAnchor],
  );

  const setPortraitMood = useCallback((mood: HeroPortraitMood, focused = false) => {
    setPortraitState((prev) =>
      prev.mood === mood && prev.focused === focused ? prev : { mood, focused },
    );
  }, []);

  const triggerImpulse = useCallback(
    (anchor?: HTMLElement | null, strength = 1.0) => {
      const pos = normalizeAnchor(anchor) ?? { x: 0.5, y: 0.5 };
      impulseSeqRef.current += 1;
      setImpulse({ x: pos.x, y: pos.y, strength, id: impulseSeqRef.current });
    },
    [normalizeAnchor],
  );

  const contextValue = useMemo(
    () => ({ setCtaFocus, setPortraitMood, triggerImpulse }),
    [setCtaFocus, setPortraitMood, triggerImpulse],
  );

  return (
    <HeroAmbientContext.Provider value={contextValue}>
      <section ref={sectionRef} className={className}>
        <div
          className="hero-silk-bg"
          data-cta={ctaActive ? "active" : "idle"}
          data-portrait={portraitState.mood}
          data-portrait-focused={portraitState.focused ? "true" : "false"}
          aria-hidden="true"
        >
          <div className="hero-silk-fallback" />
          <HeroLiquidSilk
            sectionRef={sectionRef}
            portraitMood={portraitState.mood}
            portraitFocused={portraitState.focused}
            ctaActive={ctaActive}
            ctaAnchor={ctaAnchor}
            impulse={impulse}
          />
        </div>
        {children}
      </section>
    </HeroAmbientContext.Provider>
  );
}
