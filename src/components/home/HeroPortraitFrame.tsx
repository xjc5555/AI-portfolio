"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Layers } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useHeroAmbient } from "@/components/home/HeroStage";
import { cn } from "@/lib/utils";

type CardKey = "comic" | "real";

interface HeroPortraitFrameProps {
  name: string;
  realSrc: string;
  comicSrc: string;
}

interface CardMotionState {
  x: number;
  y: number;
  rotate: number;
  rotateY: number;
  scale: number;
  opacity: number;
  zIndex: number;
}

function getCardState(
  key: CardKey,
  focused: CardKey | null,
  hovered: CardKey | null,
): CardMotionState {
  if (focused !== null) {
    if (key === focused) {
      return {
        x: 0,
        y: 0,
        rotate: hovered === key ? (key === "comic" ? 1 : -1) : 0,
        rotateY: 0,
        scale: hovered === key ? 1.02 : 1,
        opacity: 1,
        zIndex: 30,
      };
    }
    return {
      x: 0,
      y: 4,
      rotate: key === "comic" ? 2 : -2,
      rotateY: 0,
      scale: 0.88,
      opacity: 0,
      zIndex: 5,
    };
  }

  if (hovered === "comic") {
    return key === "comic"
      ? { x: 24, y: 2, rotate: 0.5, rotateY: 0, scale: 1.05, opacity: 1, zIndex: 30 }
      : { x: -44, y: -18, rotate: -11, rotateY: 8, scale: 0.91, opacity: 0.96, zIndex: 10 };
  }

  if (hovered === "real") {
    return key === "real"
      ? { x: -24, y: -10, rotate: -1, rotateY: 0, scale: 1.05, opacity: 1, zIndex: 30 }
      : { x: 38, y: 18, rotate: 8, rotateY: -7, scale: 0.93, opacity: 0.96, zIndex: 10 };
  }

  return key === "comic"
    ? { x: 22, y: 12, rotate: 4, rotateY: -4, scale: 1, opacity: 1, zIndex: 20 }
    : { x: -36, y: -14, rotate: -8.5, rotateY: 6, scale: 0.93, opacity: 1, zIndex: 10 };
}

export function HeroPortraitFrame({ name, realSrc, comicSrc }: HeroPortraitFrameProps) {
  const [focused, setFocused] = useState<CardKey | null>(null);
  const [hovered, setHovered] = useState<CardKey | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() === true;
  const { setPortraitMood } = useHeroAmbient();

  useEffect(() => {
    const activeMood = focused ?? hovered ?? "default";
    setPortraitMood(activeMood, focused !== null);
  }, [focused, hovered, setPortraitMood]);

  useEffect(() => {
    return () => setPortraitMood("default", false);
  }, [setPortraitMood]);

  useEffect(() => {
    if (focused === null) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (stageRef.current && !stageRef.current.contains(event.target as Node)) {
        setFocused(null);
        setHovered(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFocused(null);
        setHovered(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [focused]);

  const spring = reduce
    ? { duration: 0 }
    : ({ type: "spring", stiffness: 320, damping: 26, mass: 0.85 } as const);

  const cards: Array<{ key: CardKey; src: string; alt: string; preload?: boolean }> = [
    { key: "real", src: realSrc, alt: `${name}个人照片` },
    { key: "comic", src: comicSrc, alt: `${name}漫画风形象`, preload: true },
  ];

  return (
    <div
      ref={stageRef}
      onPointerLeave={() => setHovered(null)}
      className="relative flex items-center justify-center px-7 py-5 [perspective:1100px] sm:px-9 sm:py-6"
    >
      <div className="relative aspect-[3/4] w-[204px] sm:w-[232px] md:w-[252px]">
        {cards.map(({ key, src, alt, preload }) => {
          const state = getCardState(key, focused, hovered);
          const isHidden = focused !== null && focused !== key;
          const isFocusedCard = focused === key;
          const isElevated =
            isFocusedCard || hovered === key || (focused === null && hovered === null && key === "comic");
          const showDimVeil = focused === null && hovered !== key && key === "real";

          return (
            <motion.button
              key={key}
              type="button"
              tabIndex={isHidden ? -1 : 0}
              aria-hidden={isHidden}
              aria-label={
                isFocusedCard
                  ? "点击恢复漫画与真人双卡叠放"
                  : key === "comic"
                    ? "查看漫画形象完整视图"
                    : "查看真人照片完整视图"
              }
              initial={false}
              animate={{
                x: state.x,
                y: state.y,
                rotate: state.rotate,
                rotateY: state.rotateY,
                scale: state.scale,
                opacity: state.opacity,
              }}
              transition={spring}
              style={{
                zIndex: state.zIndex,
                pointerEvents: isHidden ? "none" : "auto",
              }}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse" && !isHidden) {
                  setHovered(key);
                }
              }}
              onClick={() => {
                if (isHidden) return;
                if (isFocusedCard) {
                  setFocused(null);
                  setHovered(null);
                } else {
                  setFocused(key);
                }
              }}
              className={cn(
                "portrait-card absolute inset-0 cursor-pointer rounded-[22px] border border-black/[0.08] bg-white/95 p-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas dark:border-white/[0.14] dark:bg-[#1c1f26]/95",
                isElevated
                  ? "shadow-[0_20px_44px_-12px_rgba(15,23,42,0.28),0_4px_12px_rgba(15,23,42,0.08)] dark:shadow-[0_24px_52px_-12px_rgba(0,0,0,0.68),0_4px_14px_rgba(0,0,0,0.4)]"
                  : "shadow-[0_12px_28px_-10px_rgba(15,23,42,0.18)] dark:shadow-[0_14px_32px_-10px_rgba(0,0,0,0.48)]",
              )}
            >
              <span className="relative block size-full overflow-hidden rounded-[16px]">
                <Image
                  src={src}
                  alt={alt}
                  fill
                  preload={preload}
                  sizes="(max-width: 768px) 232px, 252px"
                  className={cn(
                    "object-cover object-top",
                    key === "comic" && "dark:brightness-[0.94] dark:contrast-[1.02]",
                  )}
                />

                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0 bg-black/[0.07] transition-opacity duration-200 dark:bg-black/[0.18]",
                    showDimVeil ? "opacity-100" : "opacity-0",
                  )}
                />

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[16px] ring-1 ring-inset ring-black/[0.06] dark:ring-white/[0.10]"
                />

                {isFocusedCard ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute top-2.5 right-2.5 z-20 flex size-7 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition-[opacity,transform] duration-200",
                      hovered === key
                        ? "scale-100 opacity-100"
                        : "scale-90 opacity-0 [@media(hover:none),(pointer:coarse)]:scale-100 [@media(hover:none),(pointer:coarse)]:opacity-85",
                    )}
                  >
                    <Layers className="size-3.5" aria-hidden="true" />
                  </span>
                ) : null}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
