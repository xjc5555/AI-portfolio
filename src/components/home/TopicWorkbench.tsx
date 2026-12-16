"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { FadeSwap } from "@/components/home/ExperienceParts";
import type { LabeledText } from "@/data/experience";
import { cn } from "@/lib/utils";

export function WorkbenchDiveCards({
  items,
  highlight,
}: {
  items: LabeledText[];
  highlight?: (label: string) => boolean;
}) {
  return (
    <div className="grid gap-3">
      {items.map((item) => {
        const accent = highlight?.(item.label) ?? false;
        return (
          <article
            key={item.label}
            className={cn(
              "rounded-[14px] border p-4",
              accent ? "border-accent/30 bg-accent/[0.04]" : "border-line bg-parchment",
            )}
          >
            <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink">{item.label}</h3>
            <p className="mt-1.5 text-[13.5px] font-normal leading-[1.55] text-muted">{item.text}</p>
          </article>
        );
      })}
    </div>
  );
}

export type WorkbenchStep = {
  id: string;
  title: string;
  content: ReactNode;
};

export function TopicWorkbench({
  lead,
  context,
  steps,
  reduce,
}: {
  lead: string;
  context: string;
  steps: WorkbenchStep[];
  reduce: boolean;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const count = steps.length;
  const safeIndex = count === 0 ? 0 : Math.min(Math.max(stepIndex, 0), count - 1);
  const activeStep = steps[safeIndex];
  if (!activeStep) return null;

  function onTabKeyDown(index: number) {
    return (event: KeyboardEvent<HTMLButtonElement>) => {
      let next: number | null = null;
      if (event.key === "ArrowRight") next = (index + 1) % count;
      else if (event.key === "ArrowLeft") next = (index - 1 + count) % count;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = count - 1;
      if (next === null) return;
      event.preventDefault();
      setStepIndex(next);
      const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(":scope > button");
      tabs?.[next]?.focus();
    };
  }

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-7">
      <div className="lg:col-span-4 lg:pt-0.5">
        <p className="text-[15.5px] font-semibold leading-[1.5] tracking-[-0.015em] text-ink">{lead}</p>
        <p className="mt-2.5 text-[13.5px] font-normal leading-[1.6] text-muted">{context}</p>
      </div>

      <div className="min-w-0 lg:col-span-8">
        <div role="tablist" aria-label="课题拆解步骤" className="grid grid-cols-3 gap-1 rounded-[12px] border border-line bg-parchment p-1">
          {steps.map((step, index) => {
            const active = index === safeIndex;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                id={`workbench-tab-${step.id}`}
                aria-selected={active}
                aria-controls={`workbench-panel-${step.id}`}
                tabIndex={active ? 0 : -1}
                className={cn(
                  "workbench-plain-btn cursor-pointer whitespace-nowrap rounded-[9px] px-2 py-2 text-center text-[12px] leading-snug transition-colors sm:text-[13px]",
                  active
                    ? "border border-line bg-canvas font-semibold text-ink shadow-xs dark:bg-surface"
                    : "border border-transparent font-normal text-muted hover:text-ink",
                )}
                onClick={() => setStepIndex(index)}
                onKeyDown={onTabKeyDown(index)}
              >
                {step.title}
              </button>
            );
          })}
        </div>

        <FadeSwap swapKey={activeStep.id} reduce={reduce} className="mt-3.5 min-w-0">
          <div
            role="tabpanel"
            id={`workbench-panel-${activeStep.id}`}
            aria-labelledby={`workbench-tab-${activeStep.id}`}
          >
            {activeStep.content}
          </div>
        </FadeSwap>
      </div>
    </div>
  );
}
