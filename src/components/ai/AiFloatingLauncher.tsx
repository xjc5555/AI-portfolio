"use client";

import Image from "next/image";
import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "ai-launcher-pos-v1";
const DEFAULT_SIDE: Side = "right";
const DEFAULT_Y_RATIO = 0.65;
const DRAG_THRESHOLD_PX = 6;

type Side = "left" | "right";

type StoredPos = {
  side: Side;
  yRatio: number;
};

interface AiFloatingLauncherProps {
  open: boolean;
  onOpen: () => void;
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function readStoredPos(): StoredPos {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { side: DEFAULT_SIDE, yRatio: DEFAULT_Y_RATIO };
    const parsed = JSON.parse(raw) as Partial<StoredPos>;
    const side: Side = parsed.side === "left" || parsed.side === "right" ? parsed.side : DEFAULT_SIDE;
    const yRatio =
      typeof parsed.yRatio === "number" && Number.isFinite(parsed.yRatio)
        ? clamp(parsed.yRatio, 0.1, 0.9)
        : DEFAULT_Y_RATIO;
    return { side, yRatio };
  } catch {
    return { side: DEFAULT_SIDE, yRatio: DEFAULT_Y_RATIO };
  }
}

function saveStoredPos(pos: StoredPos) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pos));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function getMetrics() {
  const vw = window.innerWidth;
  const vh = window.visualViewport?.height ?? window.innerHeight;
  const isMobile = vw < 640;
  const size = isMobile ? 48 : 52;
  const edgeMargin = isMobile ? 12 : 20;
  const minY = isMobile ? 16 : 84;
  const maxY = Math.max(minY, vh - size - (isMobile ? 84 : 20));
  return { vw, vh, size, edgeMargin, minY, maxY };
}

export function AiFloatingLauncher({ open, onOpen }: AiFloatingLauncherProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({
    x: 0,
    y: 0,
    side: DEFAULT_SIDE as Side,
    yRatio: DEFAULT_Y_RATIO,
  });
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startClientX: 0,
    startClientY: 0,
    startX: 0,
    startY: 0,
    dragged: false,
  });
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);

  const applyTransform = (x: number, y: number, animate: boolean) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    wrap.style.transition =
      animate && !reduced
        ? "transform 360ms cubic-bezier(0.22, 1.15, 0.36, 1), opacity 200ms ease"
        : "opacity 200ms ease";
    wrap.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    posRef.current.x = x;
    posRef.current.y = y;
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const placeFromSaved = (saved: StoredPos) => {
      const { vw, vh, size, edgeMargin, minY, maxY } = getMetrics();
      const x = saved.side === "left" ? edgeMargin : vw - size - edgeMargin;
      const y = clamp(saved.yRatio * vh - size * 0.5, minY, maxY);
      posRef.current.side = saved.side;
      posRef.current.yRatio = saved.yRatio;
      applyTransform(x, y, false);
    };

    placeFromSaved(readStoredPos());
    wrap.style.opacity = "1";

    const handleResize = () => {
      if (dragRef.current.active) return;
      placeFromSaved({
        side: posRef.current.side,
        yRatio: posRef.current.yRatio,
      });
    };

    const viewport = window.visualViewport;
    window.addEventListener("resize", handleResize, { passive: true });
    viewport?.addEventListener("resize", handleResize);

    return () => {
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
      window.removeEventListener("resize", handleResize);
      viewport?.removeEventListener("resize", handleResize);
    };
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (open) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: posRef.current.x,
      startY: posRef.current.y,
      dragged: false,
    };

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events without active pointer capture.
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.startClientX;
    const dy = event.clientY - drag.startClientY;

    if (!drag.dragged) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      drag.dragged = true;
      if (wrapRef.current) wrapRef.current.dataset.dragging = "true";
      event.currentTarget.dataset.dragging = "true";
      event.currentTarget.style.scale = "1.05";
    }

    const { vw, size, edgeMargin, minY, maxY } = getMetrics();
    const nextX = clamp(drag.startX + dx, edgeMargin, vw - size - edgeMargin);
    const nextY = clamp(drag.startY + dy, minY, maxY);
    applyTransform(nextX, nextY, false);
  };

  const finishDrag = (
    event: ReactPointerEvent<HTMLButtonElement>,
    cancelled: boolean,
  ) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore capture cleanup failures.
    }

    const wasDragged = drag.dragged;
    drag.active = false;
    drag.dragged = false;
    if (wrapRef.current) wrapRef.current.dataset.dragging = "false";
    event.currentTarget.dataset.dragging = "false";
    event.currentTarget.style.scale = "";

    if (!wasDragged) return;

    if (!cancelled) {
      suppressClickRef.current = true;
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
      suppressTimerRef.current = window.setTimeout(() => {
        suppressClickRef.current = false;
        suppressTimerRef.current = null;
      }, 300);
    }

    const { vw, vh, size, edgeMargin, minY, maxY } = getMetrics();
    const side: Side = posRef.current.x + size * 0.5 < vw * 0.5 ? "left" : "right";
    const targetX = side === "left" ? edgeMargin : vw - size - edgeMargin;
    const targetY = clamp(posRef.current.y, minY, maxY);
    const yRatio = clamp((targetY + size * 0.5) / Math.max(vh, 1), 0.1, 0.9);

    posRef.current.side = side;
    posRef.current.yRatio = yRatio;
    saveStoredPos({ side, yRatio });
    applyTransform(targetX, targetY, true);
  };

  return (
    <div
      ref={wrapRef}
      className={cn(
        "no-print fixed top-0 left-0 z-[75] will-change-transform",
        open && "pointer-events-none",
      )}
      style={{ opacity: 0 }}
    >
      <button
        type="button"
        tabIndex={open ? -1 : 0}
        aria-hidden={open}
        aria-label="打开 AI 简历分身"
        aria-expanded={open}
        aria-controls="ai-resume-drawer"
        title="点击打开 AI 分身，拖拽可移动位置"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finishDrag(event, false)}
        onPointerCancel={(event) => finishDrag(event, true)}
        onClick={() => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          onOpen();
        }}
        className={cn(
          "relative block size-12 touch-none select-none cursor-grab rounded-full p-0 ring-2 ring-accent/80 shadow-[0_8px_24px_rgba(0,102,204,0.28)] transition-[opacity,transform,box-shadow] duration-200 hover:scale-105 data-[dragging=true]:cursor-grabbing motion-reduce:transition-none sm:size-[52px] dark:ring-accent/90 dark:shadow-[0_8px_26px_rgba(41,151,255,0.32)]",
          open ? "pointer-events-none scale-90 opacity-0" : "opacity-100",
        )}
      >
        <span className="relative block size-full overflow-hidden rounded-full bg-surface">
          <Image
            src={profile.comicAvatar}
            alt={`${profile.name} AI 分身`}
            fill
            sizes="52px"
            loading="eager"
            draggable={false}
            className="pointer-events-none object-cover dark:brightness-[0.95]"
          />
        </span>
        <span
          className="pointer-events-none absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full bg-live ring-2 ring-canvas"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
