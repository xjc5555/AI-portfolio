"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ExperienceHeader } from "@/components/home/ExperienceHeader";
import { ExperienceDeepDive, pillSpring } from "@/components/home/ExperienceParts";
import { LogoMark } from "@/components/home/LogoMark";
import { OrchestrationPanel, GatePanel } from "@/components/home/MeituanTopicPanels";
import { ComparePanel, DataPipelinePanel } from "@/components/home/MideaTopicPanels";
import { AnknowPanel, MigraqPanel, MigrationPanel } from "@/components/home/TencentTopicPanels";
import type { ExperienceItem, ExperienceTopic } from "@/data/experience";
import { cn } from "@/lib/utils";

export function ExperienceCard({ item }: { item: ExperienceItem }) {
  const reduce = useReducedMotion() === true;
  const [topicId, setTopicId] = useState<string | null>(null);
  const [renderedTopicId, setRenderedTopicId] = useState<string | null>(null);
  const [openVisual, setOpenVisual] = useState(false);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [deepOpen, setDeepOpen] = useState(false);
  const openRafRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const anchorRaf1Ref = useRef<number | null>(null);
  const anchorRaf2Ref = useRef<number | null>(null);
  const renderedTopic = item.topics.find((entry) => entry.id === renderedTopicId);

  const clearPendingTimers = () => {
    if (openRafRef.current !== null) {
      window.cancelAnimationFrame(openRafRef.current);
      openRafRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (anchorRaf1Ref.current !== null) {
      window.cancelAnimationFrame(anchorRaf1Ref.current);
      anchorRaf1Ref.current = null;
    }
    if (anchorRaf2Ref.current !== null) {
      window.cancelAnimationFrame(anchorRaf2Ref.current);
      anchorRaf2Ref.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearPendingTimers();
    };
  }, []);

  function toggleTopic(id: string, triggerEl: HTMLButtonElement | null) {
    clearPendingTimers();
    setDeepOpen(false);

    const nextId = topicId === id ? null : id;
    if (nextId === null) {
      setTopicId(null);
      setOpenVisual(false);
      if (reduce) {
        setRenderedTopicId(null);
      } else {
        closeTimerRef.current = window.setTimeout(() => {
          closeTimerRef.current = null;
          setRenderedTopicId(null);
        }, 300);
      }
      return;
    }

    const beforeTop = triggerEl?.getBoundingClientRect().top ?? null;
    const wasOpen = topicId !== null;
    setTopicId(nextId);
    setRenderedTopicId(nextId);

    if (wasOpen || reduce) {
      setOpenVisual(true);
    } else {
      setOpenVisual(false);
      openRafRef.current = window.requestAnimationFrame(() => {
        openRafRef.current = null;
        setOpenVisual(true);
      });
    }

    anchorRaf1Ref.current = window.requestAnimationFrame(() => {
      anchorRaf1Ref.current = null;
      anchorRaf2Ref.current = window.requestAnimationFrame(() => {
        anchorRaf2Ref.current = null;
        if (!triggerEl || !triggerEl.isConnected || beforeTop === null) return;
        const drift = triggerEl.getBoundingClientRect().top - beforeTop;
        if (Math.abs(drift) > 4) {
          window.scrollBy({ top: drift, behavior: "instant" });
        }
      });
    });
  }

  return (
    <div data-experience={item.brand} className="p-6 sm:p-8">
      <ExperienceHeader item={item} />

      <p className="mt-4 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-ink">{item.summary}</p>

      <div role="group" aria-label={`${item.company}实习课题`} className="mt-6 grid gap-3 md:grid-cols-3">
        {item.topics.map((entry) => {
          const expanded = topicId === entry.id;
          return (
            <button
              key={entry.id}
              id={`${item.id}-trigger-${entry.id}`}
              type="button"
              aria-expanded={expanded}
              aria-controls={`${item.id}-details`}
              className="topic-trigger group relative flex min-h-16 w-full cursor-pointer items-center justify-center px-2 pb-1 md:min-h-24"
              onClick={(event) => toggleTopic(entry.id, event.currentTarget)}
            >
              <span className="flex items-center gap-[2.5cqi] whitespace-nowrap text-[clamp(11px,5.6cqi,17px)] font-semibold leading-snug">
                <LogoMark
                  src={entry.logo ?? item.logo}
                  alt=""
                  width={entry.logo ? 32 : 56}
                  height={32}
                  className={entry.logo ? "size-6 md:size-[min(11cqi,32px)]" : "h-6 w-[min(18cqi,54px)] rounded-none md:h-8"}
                  imageClassName={entry.logo ? "size-full" : item.brand === "meituan" ? "size-full dark:invert dark:hue-rotate-180" : "size-full dark:brightness-0 dark:invert"}
                />
                {entry.title}
              </span>
              <motion.span
                aria-hidden="true"
                className="absolute bottom-1 text-muted opacity-55 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-expanded:opacity-100 md:bottom-2"
                initial={false}
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={reduce ? { duration: 0 } : pillSpring}
              >
                <ChevronDown className="size-3.5" />
              </motion.span>
            </button>
          );
        })}
      </div>

      <div
        id={`${item.id}-details`}
        className={cn(
          "grid [overflow-anchor:none]",
          !reduce && "transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          openVisual && renderedTopic ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          {renderedTopic && (
            <div
              key={renderedTopic.id}
              role="region"
              aria-labelledby={`${item.id}-trigger-${renderedTopic.id}`}
              className="pt-5"
            >
              <p className="text-[15px] font-normal leading-[1.5] tracking-[-0.014em] text-ink">
                {renderedTopic.subtitle}
              </p>
              <TopicCanvas
                topic={renderedTopic}
                pick={picks[renderedTopic.id]}
                onPick={(id) => setPicks((current) => ({ ...current, [renderedTopic.id]: id }))}
                reduce={reduce}
              />
              {renderedTopic.deepDive && (
                <ExperienceDeepDive
                  panelId={`${item.id}-deep-${renderedTopic.id}`}
                  deepDive={renderedTopic.deepDive}
                  open={deepOpen}
                  reduce={reduce}
                  onToggle={() => setDeepOpen((value) => !value)}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TopicCanvas({
  topic,
  pick,
  onPick,
  reduce,
}: {
  topic: ExperienceTopic;
  pick: string | undefined;
  onPick: (id: string) => void;
  reduce: boolean;
}) {
  const shared = { pick, onPick, reduce };
  switch (topic.kind) {
    case "migration":
      return <MigrationPanel topic={topic} {...shared} />;
    case "migraq":
      return <MigraqPanel topic={topic} {...shared} />;
    case "anknow":
      return <AnknowPanel topic={topic} {...shared} />;
    case "orchestration":
      return <OrchestrationPanel topic={topic} {...shared} />;
    case "gate":
      return <GatePanel topic={topic} {...shared} />;
    case "data-pipeline":
      return <DataPipelinePanel topic={topic} {...shared} />;
    case "compare":
      return <ComparePanel topic={topic} {...shared} />;
  }
}
