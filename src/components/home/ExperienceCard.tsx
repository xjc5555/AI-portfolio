"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { ExperienceHeader } from "@/components/home/ExperienceHeader";
import { ExperienceDeepDive, pillSpring } from "@/components/home/ExperienceParts";
import { LogoMark } from "@/components/home/LogoMark";
import { OrchestrationPanel, GatePanel } from "@/components/home/MeituanTopicPanels";
import { ComparePanel, DataPipelinePanel } from "@/components/home/MideaTopicPanels";
import { AnknowPanel, MigraqPanel, MigrationPanel } from "@/components/home/TencentTopicPanels";
import type { ExperienceItem, ExperienceTopic } from "@/data/experience";

export function ExperienceCard({ item }: { item: ExperienceItem }) {
  const reduce = useReducedMotion() === true;
  const [topicId, setTopicId] = useState<string | null>(null);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [deepOpen, setDeepOpen] = useState(false);
  const topic = item.topics.find((entry) => entry.id === topicId);

  function toggleTopic(id: string) {
    setDeepOpen(false);
    setTopicId((current) => current === id ? null : id);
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
              onClick={() => toggleTopic(entry.id)}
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

      <div id={`${item.id}-details`} className="[overflow-anchor:none]">
        <AnimatePresence initial={false}>
          {topic && (
            <motion.div
              key="details"
              role="region"
              aria-labelledby={`${item.id}-trigger-${topic.id}`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-clip"
            >
              <motion.div
                key={topic.id}
                className="pt-5"
                initial={{ opacity: 0, y: reduce ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.2 }}
              >
                <p className="text-[15px] font-normal leading-[1.5] tracking-[-0.014em] text-ink">{topic.subtitle}</p>
                <TopicCanvas
                  topic={topic}
                  pick={picks[topic.id]}
                  onPick={(id) => setPicks((current) => ({ ...current, [topic.id]: id }))}
                  reduce={reduce}
                />
                {topic.deepDive && (
                  <ExperienceDeepDive
                    panelId={`${item.id}-deep-${topic.id}`}
                    deepDive={topic.deepDive}
                    open={deepOpen}
                    reduce={reduce}
                    onToggle={() => setDeepOpen((value) => !value)}
                  />
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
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
