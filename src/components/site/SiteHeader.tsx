"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isNavActive, navItems } from "@/components/site/nav";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { useSiteUi } from "@/components/site/UiProvider";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

const SPY_SECTIONS = [
  { id: "overview", href: "/#overview" },
  { id: "experience", href: "/#experience" },
  { id: "projects", href: "/#projects" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { setCommandOpen, aiOpen, setAiOpen } = useSiteUi();
  const [hash, setHash] = useState("");
  const [spyHref, setSpyHref] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const scrollLockUntilRef = useRef(0);
  const reduce = useReducedMotion() === true;

  useEffect(() => {
    const updateScrollState = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (pathname !== "/") {
        setSpyHref(null);
        return;
      }

      if (Date.now() < scrollLockUntilRef.current) return;

      if (y + window.innerHeight >= document.documentElement.scrollHeight - 40) {
        setSpyHref("/#projects");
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
      setHash(window.location.hash);
      updateScrollState();
    };

    const rafId = window.requestAnimationFrame(onHashSync);
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("hashchange", onHashSync);
    window.addEventListener("popstate", onHashSync);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("hashchange", onHashSync);
      window.removeEventListener("popstate", onHashSync);
    };
  }, [pathname]);

  const activeHref =
    pathname === "/" && spyHref
      ? spyHref
      : (navItems.find((item) => isNavActive(item.href, pathname, hash))?.href ?? "/#overview");
  const pillHref = hovered ?? activeHref;

  return (
    <header className="no-print pointer-events-none fixed inset-x-0 bottom-[max(0.875rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-2.5 sm:top-4 sm:bottom-auto sm:px-6">
      <div
        data-scrolled={scrolled ? "true" : undefined}
        className="glass-nav-pill pointer-events-auto flex h-[50px] w-fit max-w-full items-center gap-1 rounded-full px-1.5 sm:h-[52px] sm:gap-2 sm:px-2.5"
      >
        <nav
          className="flex shrink-0 items-center gap-0.5 sm:gap-1"
          aria-label="页面分区"
          onPointerLeave={() => setHovered(null)}
        >
          {navItems.map((item) => {
            const active = item.href === activeHref;
            const highlighted = item.href === pillHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHovered(item.href);
                }}
                onClick={() => {
                  const index = item.href.indexOf("#");
                  const nextHash = index >= 0 ? item.href.slice(index) : "";
                  setHash(nextHash);
                  if (pathname === "/" && nextHash) {
                    scrollLockUntilRef.current = Date.now() + 700;
                    setSpyHref(item.href);
                  }
                }}
                className="relative shrink-0 rounded-full px-2 py-1.5 text-[13px] font-normal tracking-[-0.012em] transition-[color,transform] duration-150 active:scale-[0.95] sm:px-3.5 sm:text-[14px]"
              >
                {highlighted ? (
                  <motion.span
                    layoutId="nav-glass-pill"
                    aria-hidden="true"
                    className="absolute inset-0 bg-white/90 shadow-[0_1px_4px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,1)] dark:bg-white/[0.15] dark:shadow-[0_1px_4px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.22)]"
                    style={{ borderRadius: 999 }}
                    initial={false}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 460, damping: 36, mass: 0.72 }
                    }
                  />
                ) : null}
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
              "nav-dock-btn inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full pl-1 pr-2.5 text-[12.5px] font-normal tracking-[-0.01em] transition-[background-color,box-shadow,transform] duration-150 active:scale-95 sm:h-9 sm:gap-2 sm:pl-1.5 sm:pr-3.5 sm:text-[13.5px]",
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
