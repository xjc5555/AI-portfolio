"use client";

import {
  ArrowUpRight,
  ImageIcon,
} from "lucide-react";
import { CaseImage } from "@/components/projects/CaseImage";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { BentoCard } from "@/components/bento/BentoCard";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const DRAG_THRESHOLD = 6;
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

function snapPadding(track: HTMLDivElement) {
  const value = Number.parseFloat(getComputedStyle(track).scrollPaddingInlineStart);
  return Number.isFinite(value) ? value : 0;
}

function cardScrollTarget(track: HTMLDivElement, card: HTMLAnchorElement, index: number, isLoop: boolean) {
  const alignment = !isLoop && index === 0 ? snapPadding(track) : (track.clientWidth - card.offsetWidth) / 2;
  return Math.max(0, Math.min(card.offsetLeft - alignment, track.scrollWidth - track.clientWidth));
}

function closestCardIndex(track: HTMLDivElement, cards: Array<HTMLAnchorElement | null>, isLoop: boolean) {
  let closest = 0;
  let best = Number.POSITIVE_INFINITY;

  cards.forEach((card, index) => {
    if (!card) return;
    const distance = Math.abs(cardScrollTarget(track, card, index, isLoop) - track.scrollLeft);
    if (distance < best) {
      best = distance;
      closest = index;
    }
  });

  return closest;
}

function getCycleWidth(cards: Array<HTMLAnchorElement | null>, count: number) {
  const first = cards[0];
  const secondCycleFirst = cards[count];
  if (!first || !secondCycleFirst) return 0;
  return secondCycleFirst.offsetLeft - first.offsetLeft;
}

function setScrollLeftImmediately(track: HTMLDivElement, left: number) {
  track.style.scrollSnapType = "none";
  track.scrollLeft = left;
  void track.offsetWidth;
  track.style.scrollSnapType = "";
}

function getLoopBounds(track: HTMLDivElement, cards: Array<HTMLAnchorElement | null>, count: number) {
  const cycleWidth = getCycleWidth(cards, count);
  const middleCard = cards[count];
  if (cycleWidth <= 0 || !middleCard) return null;

  const middleStart = cardScrollTarget(track, middleCard, count, true);
  const step = cycleWidth / count;
  const maxScroll = track.scrollWidth - track.clientWidth;
  const leftGuard = Math.max(step * 0.5, middleStart - cycleWidth * 0.4);
  const rightGuard = Math.min(maxScroll - step * 0.5, middleStart + cycleWidth * 1.4);

  if (rightGuard <= leftGuard) return null;
  return { cycleWidth, leftGuard, rightGuard };
}

export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const count = projects.length;
  const shouldLoop = count > 1;

  const renderedItems = useMemo(() => {
    const copies = shouldLoop ? [0, 1, 2] : [0];
    return copies.flatMap((copyIndex) =>
      projects.map((project, logicalIndex) => ({
        project,
        logicalIndex,
        copyIndex,
        rawIndex: copyIndex * count + logicalIndex,
      })),
    );
  }, [projects, count, shouldLoop]);

  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const didDragRef = useRef(false);
  const stopDragListeners = useRef<(() => void) | null>(null);
  const programmaticScrollingRef = useRef(false);
  const animRafRef = useRef<number | null>(null);
  const snapRestoreRafRef = useRef<number | null>(null);
  const isTouchingRef = useRef(false);
  const lastTrackWidthRef = useRef(0);
  const settleTimerRef = useRef<number | null>(null);
  const activeIndexRef = useRef(0);
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startScroll: 0,
    moved: false,
  });
  const [dragging, setDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const scheduleSnapRestore = useCallback((track: HTMLDivElement) => {
    if (snapRestoreRafRef.current !== null) {
      window.cancelAnimationFrame(snapRestoreRafRef.current);
      snapRestoreRafRef.current = null;
    }
    snapRestoreRafRef.current = window.requestAnimationFrame(() => {
      snapRestoreRafRef.current = null;
      if (!programmaticScrollingRef.current && !dragRef.current.active) {
        track.style.scrollSnapType = "";
      }
    });
  }, []);

  const shiftScrollSilentlyDeferred = useCallback(
    (track: HTMLDivElement, delta: number) => {
      if (delta === 0) return;
      if (snapRestoreRafRef.current !== null) {
        window.cancelAnimationFrame(snapRestoreRafRef.current);
        snapRestoreRafRef.current = null;
      }
      track.style.scrollSnapType = "none";
      track.scrollLeft += delta;
      scheduleSnapRestore(track);
    },
    [scheduleSnapRestore],
  );

  const setScrollLeftDeferred = useCallback(
    (track: HTMLDivElement, left: number) => {
      if (snapRestoreRafRef.current !== null) {
        window.cancelAnimationFrame(snapRestoreRafRef.current);
        snapRestoreRafRef.current = null;
      }
      track.style.scrollSnapType = "none";
      track.scrollLeft = left;
      scheduleSnapRestore(track);
    },
    [scheduleSnapRestore],
  );

  const cancelProgrammaticScroll = useCallback(() => {
    if (animRafRef.current !== null) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    if (snapRestoreRafRef.current !== null) {
      window.cancelAnimationFrame(snapRestoreRafRef.current);
      snapRestoreRafRef.current = null;
    }
    if (programmaticScrollingRef.current) {
      programmaticScrollingRef.current = false;
    }
    const track = trackRef.current;
    if (track && !dragRef.current.active) {
      track.style.scrollSnapType = "";
    }
  }, []);

  const recenterIfNeeded = useCallback(() => {
    if (!shouldLoop) return;
    const track = trackRef.current;
    if (!track) return;
    const cards = cardRefs.current.slice(0, renderedItems.length);
    const cycleWidth = getCycleWidth(cards, count);
    if (cycleWidth <= 0) return;

    const rawIndex = closestCardIndex(track, cards, true);
    if (rawIndex < count) {
      shiftScrollSilentlyDeferred(track, cycleWidth);
    } else if (rawIndex >= count * 2) {
      shiftScrollSilentlyDeferred(track, -cycleWidth);
    }
  }, [shouldLoop, count, renderedItems.length, shiftScrollSilentlyDeferred]);

  const scrollToRawIndex = useCallback(
    (rawIndex: number, targetLogical?: number) => {
      const track = trackRef.current;
      const card = cardRefs.current[rawIndex];
      if (!track || !card) return;

      cancelProgrammaticScroll();

      const logical = targetLogical ?? (shouldLoop ? rawIndex % count : rawIndex);
      activeIndexRef.current = logical;
      setActiveIndex(logical);

      const targetLeft = cardScrollTarget(track, card, rawIndex, shouldLoop);
      const startLeft = track.scrollLeft;
      const delta = targetLeft - startLeft;
      const reduced = scrollBehavior() === "auto";

      const finishScroll = () => {
        track.scrollLeft = targetLeft;
        if (shouldLoop) {
          const middleRaw = count + logical;
          const middleCard = cardRefs.current[middleRaw];
          if (middleCard) {
            track.scrollLeft = cardScrollTarget(track, middleCard, middleRaw, true);
          } else {
            const cards = cardRefs.current.slice(0, renderedItems.length);
            const cycleWidth = getCycleWidth(cards, count);
            if (cycleWidth > 0) {
              const currentRaw = closestCardIndex(track, cards, true);
              if (currentRaw < count) track.scrollLeft += cycleWidth;
              else if (currentRaw >= count * 2) track.scrollLeft -= cycleWidth;
            }
          }
        }
        programmaticScrollingRef.current = false;
        scheduleSnapRestore(track);
      };

      if (reduced || Math.abs(delta) < 1) {
        track.style.scrollSnapType = "none";
        finishScroll();
        return;
      }

      programmaticScrollingRef.current = true;
      track.style.scrollSnapType = "none";

      const duration = Math.min(440, Math.max(260, Math.abs(delta) * 0.45));
      const startTime = performance.now();

      const step = (now: number) => {
        if (!programmaticScrollingRef.current) return;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        track.scrollLeft = startLeft + delta * eased;

        if (progress < 1) {
          animRafRef.current = window.requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
          finishScroll();
        }
      };

      animRafRef.current = window.requestAnimationFrame(step);
    },
    [shouldLoop, count, renderedItems.length, cancelProgrammaticScroll, scheduleSnapRestore],
  );

  const scrollToLogicalIndex = useCallback(
    (targetLogical: number) => {
      cancelProgrammaticScroll();

      if (!shouldLoop) {
        scrollToRawIndex(targetLogical, targetLogical);
        return;
      }

      const track = trackRef.current;
      if (!track) return;

      const cards = cardRefs.current.slice(0, renderedItems.length);
      const candidates = [targetLogical, targetLogical + count, targetLogical + count * 2];
      let bestRaw = targetLogical + count;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const candidate of candidates) {
        const card = cards[candidate];
        if (!card) continue;
        const distance = Math.abs(cardScrollTarget(track, card, candidate, true) - track.scrollLeft);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestRaw = candidate;
        }
      }

      scrollToRawIndex(bestRaw, targetLogical);
    },
    [shouldLoop, count, renderedItems.length, cancelProgrammaticScroll, scrollToRawIndex],
  );

  useIsomorphicLayoutEffect(() => {
    cardRefs.current.length = renderedItems.length;
    const track = trackRef.current;
    if (!track || !shouldLoop) return;

    const targetCard = cardRefs.current[count];
    if (!targetCard) return;
    setScrollLeftImmediately(track, cardScrollTarget(track, targetCard, count, true));
    activeIndexRef.current = 0;
  }, [count, shouldLoop, renderedItems.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    lastTrackWidthRef.current = track.clientWidth;

    const clearSettleTimer = () => {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };

    const scheduleSettle = () => {
      clearSettleTimer();
      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null;
        if (!isTouchingRef.current && !dragRef.current.active && !programmaticScrollingRef.current) {
          recenterIfNeeded();
        }
      }, 220);
    };

    const sync = () => {
      if (programmaticScrollingRef.current) return;

      const cards = cardRefs.current.slice(0, renderedItems.length);
      const rawIndex = closestCardIndex(track, cards, shouldLoop);
      const nextLogical = shouldLoop ? rawIndex % count : rawIndex;
      activeIndexRef.current = nextLogical;
      setActiveIndex(nextLogical);

      if (!isTouchingRef.current && !dragRef.current.active) {
        scheduleSettle();
      }
    };

    const onTouchStart = () => {
      isTouchingRef.current = true;
      clearSettleTimer();
      if (programmaticScrollingRef.current) {
        cancelProgrammaticScroll();
      }
    };

    const onTouchEnd = () => {
      isTouchingRef.current = false;
      scheduleSettle();
    };

    const onWheel = () => {
      if (programmaticScrollingRef.current) {
        cancelProgrammaticScroll();
      }
    };

    const onScrollEnd = () => {
      clearSettleTimer();
      if (!isTouchingRef.current && !dragRef.current.active && !programmaticScrollingRef.current) {
        recenterIfNeeded();
      }
    };

    const onResize = () => {
      const nextWidth = track.clientWidth;
      if (Math.abs(nextWidth - lastTrackWidthRef.current) <= 1) return;
      lastTrackWidthRef.current = nextWidth;

      if (isTouchingRef.current || dragRef.current.active || programmaticScrollingRef.current) return;
      const cards = cardRefs.current.slice(0, renderedItems.length);
      if (shouldLoop) {
        const rawIndex = count + activeIndexRef.current;
        const targetCard = cards[rawIndex];
        if (targetCard) {
          setScrollLeftDeferred(track, cardScrollTarget(track, targetCard, rawIndex, true));
        }
      } else {
        const nextLogical = closestCardIndex(track, cards, false);
        activeIndexRef.current = nextLogical;
        setActiveIndex(nextLogical);
      }
    };

    track.addEventListener("scroll", sync, { passive: true });
    track.addEventListener("scrollend", onScrollEnd);
    track.addEventListener("touchstart", onTouchStart, { passive: true });
    track.addEventListener("touchend", onTouchEnd, { passive: true });
    track.addEventListener("touchcancel", onTouchEnd, { passive: true });
    track.addEventListener("wheel", onWheel, { passive: true });
    const observer = new ResizeObserver(onResize);
    observer.observe(track);

    return () => {
      clearSettleTimer();
      cancelProgrammaticScroll();
      track.removeEventListener("scroll", sync);
      track.removeEventListener("scrollend", onScrollEnd);
      track.removeEventListener("touchstart", onTouchStart);
      track.removeEventListener("touchend", onTouchEnd);
      track.removeEventListener("touchcancel", onTouchEnd);
      track.removeEventListener("wheel", onWheel);
      observer.disconnect();
    };
  }, [count, shouldLoop, renderedItems.length, recenterIfNeeded, cancelProgrammaticScroll, setScrollLeftDeferred]);

  useEffect(() => {
    return () => stopDragListeners.current?.();
  }, []);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;

    cancelProgrammaticScroll();
    if (shouldLoop) {
      recenterIfNeeded();
    }

    stopDragListeners.current?.();
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: track.scrollLeft,
      moved: false,
    };

    const onMove = (moveEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag.active || moveEvent.pointerId !== drag.pointerId) return;
      const dx = moveEvent.clientX - drag.startX;
      if (!drag.moved) {
        if (Math.abs(dx) <= DRAG_THRESHOLD) return;
        drag.moved = true;
        didDragRef.current = true;
        document.body.style.userSelect = "none";
        setDragging(true);
      }
      moveEvent.preventDefault();

      let next = drag.startScroll - dx;
      if (shouldLoop) {
        const cards = cardRefs.current.slice(0, renderedItems.length);
        const bounds = getLoopBounds(track, cards, count);
        if (bounds) {
          while (next < bounds.leftGuard) {
            next += bounds.cycleWidth;
            drag.startScroll += bounds.cycleWidth;
          }
          while (next > bounds.rightGuard) {
            next -= bounds.cycleWidth;
            drag.startScroll -= bounds.cycleWidth;
          }
        }
      }
      track.scrollLeft = next;
    };

    const onUp = (upEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag.active || upEvent.pointerId !== drag.pointerId) return;
      const moved = drag.moved;
      drag.active = false;
      drag.moved = false;
      document.body.style.userSelect = "";
      stopDragListeners.current?.();
      stopDragListeners.current = null;

      if (!moved) {
        didDragRef.current = false;
        return;
      }

      didDragRef.current = true;
      setDragging(false);
      const cards = cardRefs.current.slice(0, renderedItems.length);
      const rawIndex = closestCardIndex(track, cards, shouldLoop);
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 80);
      requestAnimationFrame(() => scrollToRawIndex(rawIndex));
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    stopDragListeners.current = () => {
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }

  function blockDragClick(event: { preventDefault: () => void; stopPropagation: () => void }) {
    if (!didDragRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    didDragRef.current = false;
  }

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1080px] items-center justify-between gap-4 px-4 sm:px-6">
        <h2 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[40px]">
          项目经历
        </h2>
      </div>

      <div
        ref={trackRef}
        data-loop={shouldLoop ? "true" : undefined}
        aria-label="项目画廊"
        onPointerDown={onPointerDown}
        onClickCapture={blockDragClick}
        className={cn(
          "apple-showcase-track no-scrollbar relative mt-2 flex w-full cursor-grab gap-5 overflow-x-auto pt-5 pb-4 select-none active:cursor-grabbing md:gap-6",
          dragging ? "snap-none cursor-grabbing [&_a]:cursor-grabbing" : "snap-x snap-mandatory",
        )}
      >
        {renderedItems.map(({ project, copyIndex, rawIndex }) => {
          const isClone = shouldLoop && copyIndex !== 1;
          return (
            <Link
              key={`${copyIndex}-${project.slug}`}
              ref={(node) => {
                cardRefs.current[rawIndex] = node;
              }}
              href={`/projects/${project.slug}`}
              tabIndex={isClone ? -1 : undefined}
              aria-hidden={isClone || undefined}
              draggable={false}
              onDragStart={(event) => event.preventDefault()}
              onClick={(event) => {
                if (!didDragRef.current) return;
                event.preventDefault();
                event.stopPropagation();
                didDragRef.current = false;
              }}
              className={cn(
                "group flex w-(--project-card-width) shrink-0 flex-col",
                shouldLoop || rawIndex !== 0 ? "snap-center" : "snap-start",
              )}
            >
              <BentoCard className="apple-showcase-card h-full w-full flex-1">
                <ShowcaseCard project={project} />
              </BentoCard>
            </Link>
          );
        })}
      </div>
      {projects.length > 1 && (
        <div className="mx-auto flex w-fit items-center" role="group" aria-label="项目分页">
          {projects.map((project, index) => {
            const active = activeIndex === index;
            return (
              <button
                key={project.slug}
                type="button"
                aria-label={`跳到${project.title}`}
                aria-current={active || undefined}
                onClick={() => scrollToLogicalIndex(index)}
                className="project-page-dot group grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span aria-hidden="true" className={cn(
                  "h-2 rounded-full transition-[width,background-color] duration-200 motion-reduce:transition-none",
                  active ? "w-7 bg-ink/85" : "w-2 bg-muted/65 group-hover:bg-muted",
                )} />
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

const previewMotionClass =
  "apple-showcase-preview h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]";

function ProjectPreview({ project }: { project: Project }) {
  const isVideo = project.slug === "thickening";
  const isCyberTaoke = project.slug === "cyber-taoke";
  const cover = isVideo ? "/images/thickening.jpg"
    : isCyberTaoke ? "/images/cyber-taoke/themes/light/cover.webp"
    : `/images/${project.slug}/cover.webp`;
  const alt = isVideo ? "浓密池三维监控画面和助手对底流浓度的分析"
    : isCyberTaoke ? "赛博淘客的二手商品搜索界面"
    : project.slug === "finbuddy" ? "财搭子的预算总览、心愿进度和风险对话"
    : project.slug === "gym-partner" ? "Gym Partner 项目的训练日程、逐组记录和动作菜单"
    : "Mini Codex 工作台，左侧调整需求，右侧试用周末骑行报名页";
  return (
    <div className={cn(previewMotionClass, "grid place-items-center bg-gradient-to-br from-[#e6f2ff] to-[#bdcde9] dark:from-[#27354b] dark:to-[#182132]")}>
      <CaseImage src={cover} darkSrc={isCyberTaoke ? "/images/cyber-taoke/themes/dark/cover.webp" : undefined}
        alt={alt}
        width={isVideo ? 1280 : 1920} height={isVideo ? 720 : isCyberTaoke ? 1500 : 1200} sizes="(max-width: 640px) 84vw, 480px"
        className="w-[90%] rounded-none shadow-[0_10px_24px_-6px_#15295370]" />
    </div>
  );
}

function ShowcaseCard({ project }: { project: Project }) {
  const isVideo = project.slug === "thickening";

  return (
    <div className="flex h-full min-h-full flex-1 flex-col p-5 sm:p-6">
      <div
        className={cn(
          "aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[12px] border border-line bg-parchment",
          project.isPlaceholder && "border-dashed",
        )}
      >
        {!project.isPlaceholder ? (
          <ProjectPreview project={project} />
        ) : (
          <div
            className={cn(
              previewMotionClass,
              "flex flex-col items-center justify-center gap-2 px-4 text-center text-muted",
            )}
          >
            <ImageIcon className="size-5" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-[12px] font-normal leading-5">项目 {project.slot} · 待填充</span>
          </div>
        )}
      </div>

      <h3 className="mt-4 text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-ink sm:text-[24px]">
        {project.isPlaceholder ? project.title.split("项目位")[0] : project.title}
      </h3>
      <p className="mt-2 mb-4 text-[15px] leading-[1.5] text-muted sm:text-[16px]">
        {project.isPlaceholder ? project.category : project.subtitle}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/70 pt-4">
        <span className="text-[15px] font-normal tracking-[-0.016em] text-accent">{isVideo ? "观看演示视频" : project.isPlaceholder ? "查看项目" : "查看产品设计"}</span>
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-parchment text-ink transition-[background-color,border-color,color,transform] duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
          <ArrowUpRight className="apple-showcase-arrow size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </div>
  );
}
