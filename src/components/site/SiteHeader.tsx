"use client";

import { useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { isNavActive, navItems } from "@/components/site/nav";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { useSiteUi } from "@/components/site/UiProvider";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";
import { warmResumeForDevice } from "@/lib/warm-resume";

const SPY_SECTIONS = [
  { id: "overview", href: "/#overview" },
  { id: "experience", href: "/#experience" },
  { id: "projects", href: "/#projects" },
  { id: "extensions", href: "/#extensions" },
] as const;

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function SiteHeader() {
  const pathname = usePathname();
  const { setCommandOpen, aiOpen, setAiOpen, aiKeyboardOpen } = useSiteUi();
  const [hash, setHash] = useState("");
  const [spyHref, setSpyHref] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const scrollLockRef = useRef<{
    href: string;
    targetY: number;
    startedAt: number;
    expiresAt: number;
  } | null>(null);
  const prevPathnameRef = useRef<string | null>(null);
  const reduce = useReducedMotion() === true;

  const clearHomeHash = useCallback(() => {
    if (window.location.pathname === "/" && window.location.hash) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
    }
    setHash("");
  }, []);

  const scrollToSection = useCallback(
    (href: string, id: string, smooth: boolean) => {
      const element = document.getElementById(id);
      if (!element) return;

      const topOffset = window.innerWidth >= 640 ? 88 : 16;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const targetY =
        id === "overview"
          ? 0
          : Math.max(
              0,
              Math.min(
                maxScroll,
                Math.round(element.getBoundingClientRect().top + window.scrollY - topOffset),
              ),
            );

      setHovered(null);
      clearHomeHash();
      setSpyHref(href);
      const now = Date.now();
      scrollLockRef.current = { href, targetY, startedAt: now, expiresAt: now + 1800 };
      window.scrollTo({
        top: targetY,
        behavior: smooth && !reduce ? "smooth" : "instant",
      });
    },
    [clearHomeHash, reduce],
  );

  useEffect(() => {
    const updateScrollState = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (pathname !== "/") {
        scrollLockRef.current = null;
        setSpyHref(null);
        return;
      }

      const lock = scrollLockRef.current;
      if (lock) {
        if (Math.abs(y - lock.targetY) <= 2 && Date.now() - lock.startedAt > 120) {
          scrollLockRef.current = null;
          setSpyHref(lock.href);
          return;
        }
        if (Date.now() < lock.expiresAt) return;
        scrollLockRef.current = null;
      }

      if (y + window.innerHeight >= document.documentElement.scrollHeight - 40) {
        setSpyHref("/#extensions");
        return;
      }

      const anchor = y + window.innerHeight * 0.35;
      let current: string = "/#overview";
      for (const section of SPY_SECTIONS) {
        const element = document.getElementById(section.id);
        if (!element) continue;
        const top = element.getBoundingClientRect().top + y;
        if (top <= anchor) {
          current = section.href;
        }
      }
      setSpyHref(current);
    };

    const onHashSync = () => {
      const currentHash = window.location.hash;
      if (
        pathname === "/" &&
        (currentHash === "#overview" ||
          currentHash === "#experience" ||
          currentHash === "#projects" ||
          currentHash === "#extensions")
      ) {
        const id = currentHash.slice(1);
        const targetHref = `/${currentHash}`;
        scrollToSection(targetHref, id, false);
        return;
      }
      setHash(currentHash);
      updateScrollState();
    };

    const onUserInteract = (event: Event) => {
      if (event.target instanceof Node && navRef.current?.contains(event.target)) return;
      scrollLockRef.current = null;
    };

    const onScrollEnd = () => {
      const lock = scrollLockRef.current;
      if (!lock) return;
      if (Date.now() - lock.startedAt < 120) return;
      scrollLockRef.current = null;
      if (Math.abs(window.scrollY - lock.targetY) <= 48) {
        setSpyHref(lock.href);
      } else {
        updateScrollState();
      }
    };

    const rafId = window.requestAnimationFrame(() => {
      const currentHash = window.location.hash;
      const navEntry = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      const isHomeReload = prevPathnameRef.current === null && navEntry?.type === "reload";
      prevPathnameRef.current = pathname;

      setHash(currentHash);
      if (
        pathname === "/" &&
        (currentHash === "#overview" ||
          currentHash === "#experience" ||
          currentHash === "#projects" ||
          currentHash === "#extensions")
      ) {
        if (isHomeReload) {
          clearHomeHash();
          window.scrollTo({ top: 0, behavior: "instant" });
          setSpyHref("/#overview");
          return;
        }

        const id = currentHash.slice(1);
        const targetHref = `/${currentHash}`;
        if (id === "overview") {
          clearHomeHash();
          if (window.scrollY > 0) {
            window.scrollTo({ top: 0, behavior: "instant" });
          }
          setSpyHref("/#overview");
          return;
        }

        const element = document.getElementById(id);
        if (element) {
          const topOffset = window.innerWidth >= 640 ? 88 : 16;
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const targetY = Math.max(
            0,
            Math.min(
              maxScroll,
              Math.round(element.getBoundingClientRect().top + window.scrollY - topOffset),
            ),
          );
          setSpyHref(targetHref);
          if (Math.abs(window.scrollY - targetY) > 48) {
            scrollToSection(targetHref, id, false);
            return;
          }
          clearHomeHash();
        }
      }
      updateScrollState();
    });

    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("touchstart", onUserInteract, { passive: true });
    window.addEventListener("wheel", onUserInteract, { passive: true });
    window.addEventListener("hashchange", onHashSync);
    window.addEventListener("popstate", onHashSync);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("touchstart", onUserInteract);
      window.removeEventListener("wheel", onUserInteract);
      window.removeEventListener("hashchange", onHashSync);
      window.removeEventListener("popstate", onHashSync);
    };
  }, [clearHomeHash, pathname, scrollToSection]);

  const activeHref =
    pathname === "/" && spyHref
      ? spyHref
      : (navItems.find((item) => isNavActive(item.href, pathname, hash))?.href ?? "/#overview");
  const pillHref = hovered ?? activeHref;

  useIsomorphicLayoutEffect(() => {
    let active = true;
    const measure = () => {
      if (!active) return;
      const target = linkRefs.current[pillHref];
      if (!target) return;
      const nextLeft = target.offsetLeft;
      const nextWidth = target.offsetWidth;
      setPill((prev) =>
        prev.ready && prev.left === nextLeft && prev.width === nextWidth
          ? prev
          : { left: nextLeft, width: nextWidth, ready: true },
      );
    };

    measure();
    void document.fonts?.ready.then(() => {
      measure();
    });

    const navEl = navRef.current;
    if (!navEl || typeof ResizeObserver === "undefined") {
      return () => {
        active = false;
      };
    }
    const observer = new ResizeObserver(measure);
    observer.observe(navEl);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [pillHref]);

  return (
    <header
      className={cn(
        "no-print pointer-events-none fixed inset-x-0 bottom-[max(0.875rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-1.5 sm:top-4 sm:bottom-auto sm:px-6",
        aiOpen && aiKeyboardOpen && "max-sm:hidden",
      )}
    >
      <div
        data-scrolled={scrolled ? "true" : undefined}
        className="glass-nav-pill pointer-events-auto flex h-[50px] w-fit max-w-full flex-nowrap items-center gap-0.5 rounded-full px-1 sm:h-[52px] sm:gap-2 sm:px-2.5"
      >
        <nav
          ref={navRef}
          className="relative flex shrink-0 items-center gap-0 sm:gap-1"
          aria-label="页面分区"
          onPointerLeave={() => setHovered(null)}
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 rounded-full bg-white/90 shadow-[0_1px_4px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,1)] dark:bg-white/[0.15] dark:shadow-[0_1px_4px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.22)]",
              reduce || !pill.ready
                ? "transition-none"
                : "transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            )}
            style={{
              transform: `translate3d(${pill.left}px, 0, 0)`,
              width: pill.width,
              opacity: pill.ready ? 1 : 0,
            }}
          />
          {navItems.map((item) => {
            const active = item.href === activeHref;
            const highlighted = item.href === pillHref;
            return (
              <Link
                key={item.href}
                ref={(node) => {
                  linkRefs.current[item.href] = node;
                }}
                href={item.href}
                prefetch={item.href === "/cv" ? true : undefined}
                aria-current={active ? "page" : undefined}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHovered(item.href);
                  if (item.href === "/cv") warmResumeForDevice();
                }}
                onTouchStart={() => {
                  if (item.href === "/cv") warmResumeForDevice();
                }}
                onClick={(event) => {
                  setHovered(null);
                  const index = item.href.indexOf("#");
                  const nextHash = index >= 0 ? item.href.slice(index) : "";
                  if (
                    pathname === "/" &&
                    item.href.startsWith("/#") &&
                    !event.metaKey &&
                    !event.ctrlKey &&
                    !event.shiftKey &&
                    !event.altKey &&
                    event.button === 0
                  ) {
                    event.preventDefault();
                    scrollToSection(item.href, item.href.slice(2), true);
                    return;
                  }
                  setHash(nextHash);
                }}
                className="relative shrink-0 whitespace-nowrap rounded-full px-1.5 py-1.5 text-[12px] font-normal tracking-[-0.012em] transition-[color,transform] duration-150 active:scale-[0.95] sm:px-3.5 sm:text-[14px]"
              >
                <span className={cn("relative z-10", highlighted ? "text-ink" : "text-muted")}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <span
          aria-hidden="true"
          className="mx-0.5 h-5 w-px shrink-0 bg-black/[0.09] sm:mx-1 dark:bg-white/[0.13]"
        />

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <button
            type="button"
            className="nav-dock-btn hidden h-9 shrink-0 cursor-pointer items-center rounded-full px-2.5 text-muted transition-[background-color,color,transform] duration-150 hover:bg-black/[0.06] hover:text-ink active:scale-95 sm:inline-flex dark:hover:bg-white/[0.1]"
            aria-label="打开快捷指令"
            title="⌘K"
            onClick={() => setCommandOpen(true)}
          >
            <kbd className="font-mono text-[11px]">⌘K</kbd>
          </button>

          <ThemeToggle className="size-8 sm:size-9" />

          <button
            type="button"
            className={cn(
              "nav-dock-btn inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full pl-0.5 pr-2 text-[12px] font-normal tracking-[-0.01em] transition-[background-color,box-shadow,transform] duration-150 active:scale-95 sm:h-9 sm:gap-2 sm:pl-1.5 sm:pr-3.5 sm:text-[13.5px]",
              aiOpen
                ? "bg-ink text-canvas"
                : "bg-[#0071e3] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(0,113,227,0.3)] hover:bg-[#0077ed] dark:bg-[#0a84ff] dark:hover:bg-[#2997ff]",
            )}
            aria-expanded={aiOpen}
            aria-controls="ai-resume-drawer"
            onClick={() => setAiOpen(!aiOpen)}
          >
            <Image
              src={profile.comicAvatar}
              alt=""
              width={22}
              height={22}
              className="size-5 shrink-0 rounded-full object-cover ring-1 ring-white/70 sm:size-[22px] dark:ring-white/45"
            />
            <span>AI 分身</span>
          </button>
        </div>
      </div>
    </header>
  );
}
