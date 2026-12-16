"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { FadeSwap } from "@/components/home/ExperienceParts";
import { useSiteUi } from "@/components/site/UiProvider";
import type { ExtensionItem } from "@/data/extensions";

export function ExtensionModal({
  items,
  activeId,
  onActiveId,
  onClose,
}: {
  items: ExtensionItem[];
  activeId: string | null;
  onActiveId: (id: string) => void;
  onClose: (options?: { restoreFocus?: boolean }) => void;
}) {
  const reduce = useReducedMotion() === true;
  const { openAi } = useSiteUi();
  const scrollRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const index = items.findIndex((entry) => entry.id === activeId);
  const item = index >= 0 ? items[index] : null;

  const open = item !== null;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!item) {
      wasOpen.current = false;
      return;
    }
    if (!wasOpen.current) dialogRef.current?.focus();
    wasOpen.current = true;
  }, [item]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      const next = items[(index + delta + items.length) % items.length];
      if (next) onActiveId(next.id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, item, items, onActiveId, onClose]);

  function shift(delta: number) {
    const next = items[(index + delta + items.length) % items.length];
    if (next) onActiveId(next.id);
  }

  function askAboutThis() {
    if (!item) return;
    const prompt = item.aiPrompt;
    onClose({ restoreFocus: false });
    openAi(prompt);
  }

  return (
    <AnimatePresence>
      {item ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.16 }}
        >
          <button
            type="button"
            aria-label="关闭阅读"
            className="modal-backdrop absolute inset-0 bg-[#1d1d1f]/25 backdrop-blur-sm dark:bg-black/60"
            onClick={() => onClose()}
          />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="extension-modal-title"
            tabIndex={-1}
            className="relative z-10 flex w-full max-w-[720px] max-h-[min(84dvh,760px)] flex-col overflow-hidden rounded-[20px] border border-line bg-surface shadow-2xl outline-none"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: 8 }}
            transition={{ duration: reduce ? 0 : 0.18, ease: "easeOut" }}
          >
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-3.5">
              <span className="text-[13px] font-semibold tracking-[-0.01em] text-muted">个人延伸</span>
              <button
                type="button"
                aria-label="关闭"
                className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-line-hover"
                onClick={() => onClose()}
              >
                <X className="size-4" />
              </button>
            </header>
            <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7">
              <FadeSwap swapKey={item.id} reduce={reduce}>
                <h2 id="extension-modal-title" className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-ink">
                  {item.title}
                </h2>
                <p className="mt-3 text-[17px] font-normal leading-[1.55] text-muted">{item.summary}</p>
                <div className="mt-8 space-y-7">
                  {item.sections.map((section) => (
                    <section key={section.heading}>
                      <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-ink">{section.heading}</h3>
                      <p className="mt-2 text-[16px] font-normal leading-[1.7] text-muted">{section.body}</p>
                    </section>
                  ))}
                </div>
              </FadeSwap>
            </div>
            <footer className="flex shrink-0 flex-col gap-2.5 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-3.5">
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2">
                <button
                  type="button"
                  className="cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-center text-[13.5px] font-normal text-ink transition-colors hover:text-accent"
                  onClick={() => shift(-1)}
                >
                  ← 上一篇
                </button>
                <button
                  type="button"
                  className="cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-center text-[13.5px] font-normal text-ink transition-colors hover:text-accent"
                  onClick={() => shift(1)}
                >
                  下一篇 →
                </button>
              </div>
              <button
                type="button"
                className="w-full cursor-pointer rounded-full bg-accent px-4 py-2 text-center text-[14px] font-semibold text-white sm:w-auto sm:py-1.5"
                onClick={askAboutThis}
              >
                就这个话题问 AI 分身 →
              </button>
            </footer>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
