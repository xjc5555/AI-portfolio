"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { buttonVariants, type ButtonVariantProps } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

type RippleTone = "white" | "blue";

type RippleMark = {
  id: number;
  x: number;
  y: number;
};

let rippleSeq = 0;

function restingTranslation(node: HTMLElement) {
  const transform = window.getComputedStyle(node).transform;
  if (!transform || transform === "none") return { x: 0, y: 0 };
  const matrix = new DOMMatrix(transform);
  return { x: matrix.m41, y: matrix.m42 };
}

function useMagneticPull<T extends HTMLElement>(ref: RefObject<T | null>) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const reset = () => {
      if (node.dataset.pulled !== "1") return;
      node.dataset.pulled = "0";
      node.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
      node.style.transform = "translate3d(0, 0, 0)";
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduce.matches) {
        reset();
        return;
      }

      const shift = restingTranslation(node);
      const rect = node.getBoundingClientRect();
      const cx = rect.left + rect.width / 2 - shift.x;
      const cy = rect.top + rect.height / 2 - shift.y;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const outsideX = Math.max(0, Math.abs(dx) - rect.width / 2);
      const outsideY = Math.max(0, Math.abs(dy) - rect.height / 2);
      const outside = Math.hypot(outsideX, outsideY);
      const influence = 34;

      if (outside > influence) {
        reset();
        return;
      }

      const amount = (1 - outside / influence) * 4.5;
      const distance = Math.hypot(dx, dy) || 1;
      node.dataset.pulled = "1";
      node.style.transition = "transform 0.18s ease-out";
      node.style.transform = `translate3d(${(dx / distance) * amount}px, ${(dy / distance) * amount}px, 0)`;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      node.style.transform = "";
      node.style.transition = "";
      delete node.dataset.pulled;
    };
  }, [ref]);
}

function useRipple(tone: RippleTone) {
  const [ripples, setRipples] = useState<RippleMark[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  function onPointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    rippleSeq += 1;
    const id = rippleSeq;
    setRipples((current) => [
      ...current.slice(-4),
      { id, x: event.clientX - rect.left, y: event.clientY - rect.top },
    ]);
    const timer = window.setTimeout(() => {
      setRipples((current) => current.filter((item) => item.id !== id));
    }, 600);
    timers.current.push(timer);
  }

  const rippleNodes = ripples.map((ripple) => (
    <span
      key={ripple.id}
      className={tone === "blue" ? "ripple-wave ripple-wave-blue" : "ripple-wave"}
      style={{ left: ripple.x, top: ripple.y }}
    />
  ));

  return { onPointerDown, rippleNodes };
}

type MagneticButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> &
  ButtonVariantProps & {
    children?: ReactNode;
    ripple?: RippleTone;
  };

export function MagneticButton({
  children,
  className,
  variant,
  size,
  ripple = "white",
  type = "button",
  onPointerDown,
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const rippleState = useRipple(ripple);
  useMagneticPull(ref);

  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), "relative overflow-hidden", className)}
      onPointerDown={(event) => {
        rippleState.onPointerDown(event);
        onPointerDown?.(event);
      }}
      {...props}
    >
      {rippleState.rippleNodes}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">{children}</span>
    </button>
  );
}

type MagneticLinkProps = ButtonVariantProps & {
  href: string;
  children: ReactNode;
  className?: string;
  ripple?: RippleTone;
  prefetch?: boolean;
  onPointerEnter?: () => void;
  onTouchStart?: () => void;
};

export function MagneticLink({
  href,
  children,
  className,
  variant = "secondary",
  size = "md",
  ripple = "blue",
  prefetch,
  onPointerEnter,
  onTouchStart,
}: MagneticLinkProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const rippleState = useRipple(ripple);
  useMagneticPull(ref);

  return (
    <Link
      href={href}
      prefetch={prefetch}
      ref={ref}
      className={cn(buttonVariants({ variant, size }), "relative overflow-hidden", className)}
      onPointerDown={rippleState.onPointerDown}
      onPointerEnter={onPointerEnter}
      onTouchStart={onTouchStart}
    >
      {rippleState.rippleNodes}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">{children}</span>
    </Link>
  );
}
