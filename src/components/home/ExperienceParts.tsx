"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import type { DeepDive, InsightCard } from "@/data/experience";
import { cn } from "@/lib/utils";

export type PanelProps<T> = {
  topic: T;
  pick: string | undefined;
  onPick: (id: string) => void;
  reduce: boolean;
};

export const pillSpring = { type: "spring", stiffness: 460, damping: 36, mass: 0.7 } as const;

function moveIndex(current: number, count: number, key: string) {
  if (count <= 0) return null;
  if (key === "ArrowRight" || key === "ArrowDown") return (current + 1) % count;
  if (key === "ArrowLeft" || key === "ArrowUp") return (current - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

export function rovingKeyDown(ids: string[], onSelect: (id: string) => void) {
  return (index: number) => (event: KeyboardEvent<HTMLButtonElement>) => {
    const next = moveIndex(index, ids.length, event.key);
    if (next === null) return;
    const id = ids[next];
    if (id === undefined) return;
    event.preventDefault();
    onSelect(id);
    const siblings = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(":scope > button");
    siblings?.[next]?.focus();
  };
}

export function ProblemCallout({ text }: { text: string }) {
  return (
    <p className="mt-4 rounded-[12px] border border-line bg-parchment px-4 py-3 text-[15px] font-normal leading-[1.55] tracking-[-0.014em] text-muted">
      <span className="font-semibold text-ink">问题</span>
      <span className="mx-1.5 text-ink-muted-48">·</span>
      {text}
    </p>
  );
}

export function FlowSteps({ steps, label }: { steps: string[]; label: string }) {
  return (
    <ol
      className="mt-3 flex flex-col sm:mt-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-1.5 sm:gap-y-2"
      aria-label={label}
    >
      {steps.map((step, index) => (
        <li
          key={step}
          className="relative flex items-start gap-2.5 pb-2 last:pb-0 sm:items-center sm:gap-1.5 sm:pb-0"
        >
          {index < steps.length - 1 ? (
            <span
              className="pointer-events-none absolute top-[14px] bottom-[-14px] left-[3.5px] w-px bg-line sm:hidden"
              aria-hidden="true"
            />
          ) : null}
          <span
            className="relative z-10 mt-[10px] size-2 shrink-0 rounded-full border border-accent/60 bg-canvas sm:hidden"
            aria-hidden="true"
          />
          <span className="rounded-full border border-line bg-canvas px-3 py-1 text-[13px] font-normal leading-5 text-ink">
            {step}
          </span>
          {index < steps.length - 1 ? (
            <span className="hidden font-mono text-[12px] text-ink-muted-48 sm:inline" aria-hidden="true">
              →
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="mt-5 text-[13px] font-semibold tracking-[-0.01em] text-ink">{children}</p>;
}

export function Field({ kicker, text }: { kicker: string; text: string }) {
  return (
    <div>
      <dt className="text-[12px] font-semibold text-muted">{kicker}</dt>
      <dd className="mt-1 text-[14px] font-normal leading-[1.55] tracking-[-0.014em] text-muted">{text}</dd>
    </div>
  );
}

export function FadeSwap({
  swapKey,
  reduce,
  className,
  children,
}: {
  swapKey: string;
  reduce: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      key={swapKey}
      aria-live="polite"
      className={cn("[overflow-anchor:none]", className)}
      initial={reduce ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.16, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

export function ChoiceButton({
  active,
  className,
  children,
  onClick,
  onKeyDown,
}: {
  active: boolean;
  className?: string;
  children: ReactNode;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      tabIndex={active ? 0 : -1}
      className={cn(
        "cursor-pointer rounded-[12px] border text-left transition-colors duration-150",
        active ? "border-accent bg-accent/[0.07]" : "border-line hover:border-line-hover",
        className,
      )}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      {children}
    </button>
  );
}

export function InsightCardGrid({ cards }: { cards: InsightCard[] }) {
  return (
    <div className={cn("mt-4 grid grid-cols-1 gap-4", cards.length > 1 && "md:grid-cols-2")}>
      {cards.map((card) => (
        <article key={card.id} className="rounded-[14px] border border-line bg-parchment p-4 sm:p-5">
          <h4 className="text-[16px] font-semibold leading-snug tracking-[-0.015em] text-ink">{card.title}</h4>
          <p className="mt-1 text-[13px] font-normal leading-[1.5] text-muted">{card.subtitle}</p>
          <dl className={cn("mt-3 grid gap-2.5", cards.length === 1 && card.items.length > 2 && "sm:grid-cols-3")}>
            {card.items.map((entry) => (
              <div
                key={entry.label}
                className={cn(
                  "rounded-[10px] border px-3 py-2.5",
                  entry.tone === "accent" ? "border-accent/30 bg-accent/[0.06]" : "border-line bg-canvas",
                )}
              >
                <dt
                  className={cn(
                    "text-[14px] font-semibold leading-5 tracking-[-0.01em]",
                    entry.tone === "accent" ? "text-accent" : "text-ink",
                  )}
                >
                  {entry.label}
                </dt>
                <dd className="mt-1 text-[13px] font-normal leading-[1.55] tracking-[-0.01em] text-muted">
                  {entry.text}
                </dd>
              </div>
            ))}
          </dl>
        </article>
      ))}
    </div>
  );
}

export function ExperienceDeepDive({
  panelId,
  deepDive,
  open,
  reduce,
  onToggle,
}: {
  panelId: string;
  deepDive: DeepDive;
  open: boolean;
  reduce: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="mt-5 [overflow-anchor:none]">
      <button
        type="button"
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[11px] border border-line bg-parchment px-4 py-2.5 text-left text-[14px] font-normal leading-snug tracking-[-0.016em] text-ink transition-[border-color,transform] duration-150 hover:border-line-hover active:scale-[0.99]"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className="min-w-0">查看「{deepDive.title}」</span>
        <ChevronDown
          className={cn("size-4 shrink-0 text-muted", !reduce && "transition-transform duration-200", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key={panelId}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <dl className="mt-3 space-y-3 rounded-[12px] border border-dashed border-line bg-parchment p-4">
              {deepDive.items.map((entry) => (
                <div key={entry.label}>
                  <dt className="text-[14px] font-semibold leading-5 tracking-[-0.014em] text-ink">{entry.label}</dt>
                  <dd className="mt-1 text-[14px] font-normal leading-[1.55] tracking-[-0.014em] text-muted">
                    {entry.text}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
