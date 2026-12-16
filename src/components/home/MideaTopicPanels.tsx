"use client";

import {
  ChoiceButton,
  FadeSwap,
  Field,
  rovingKeyDown,
  type PanelProps,
} from "@/components/home/ExperienceParts";
import { TopicWorkbench, WorkbenchDiveCards } from "@/components/home/TopicWorkbench";
import { Badge } from "@/components/ui/badge";
import type { CompareTopic, DataPipelineTopic, InsightCard } from "@/data/experience";
import { cn } from "@/lib/utils";

export function DataPipelinePanel({ topic, pick, onPick, reduce }: PanelProps<DataPipelineTopic>) {
  const keyDown = rovingKeyDown(
    topic.stages.map((stage) => stage.id),
    onPick,
  );
  const activeIndex = Math.max(
    0,
    topic.stages.findIndex((stage) => stage.id === pick),
  );
  const stage = topic.stages[activeIndex];

  return (
    <TopicWorkbench
      lead={topic.lead}
      context={topic.problem}
      reduce={reduce}
      steps={[
        {
          id: "stages",
          title: "四步管线",
          content: (
            <div>
              <div role="radiogroup" aria-label="数据管线阶段" className="grid grid-cols-2 gap-2 md:grid-cols-4">
                {topic.stages.map((entry, index) => {
                  const active = index === activeIndex;
                  return (
                    <ChoiceButton
                      key={entry.id}
                      active={active}
                      onKeyDown={keyDown(index)}
                      onClick={() => onPick(entry.id)}
                      className={cn("px-2.5 py-2.5 sm:px-3", index < activeIndex && "border-accent/30")}
                    >
                      <span className={cn("block whitespace-nowrap text-[clamp(12px,3.3vw,14px)] leading-5 tracking-[-0.014em] text-ink sm:text-[14px]", active ? "font-semibold" : "font-normal")}>
                        {entry.label}
                      </span>
                    </ChoiceButton>
                  );
                })}
              </div>
              {stage ? (
                <FadeSwap swapKey={stage.id} reduce={reduce} className="mt-3 rounded-[14px] border border-line bg-parchment p-4 sm:p-5">
                  <dl className="grid gap-3 md:grid-cols-3">
                    <Field kicker="输入" text={stage.input} />
                    <Field kicker="做法" text={stage.action} />
                    <Field kicker="产出" text={stage.output} />
                  </dl>
                </FadeSwap>
              ) : null}
            </div>
          ),
        },
        {
          id: "scale",
          title: "规模与回流",
          content: (
            <div>
              <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                {topic.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="min-w-0 rounded-[12px] border border-line px-2 py-2.5 [container-type:inline-size] sm:px-3 sm:py-3"
                  >
                    <p className="whitespace-nowrap font-mono text-[clamp(12.5px,19cqi,18px)] font-semibold leading-tight tracking-[-0.03em] text-ink tabular-nums sm:text-[20px]">
                      {stat.value}
                    </p>
                    <p className="mt-1.5 whitespace-nowrap text-[clamp(10.5px,12.5cqi,12px)] font-normal leading-4 text-muted sm:text-[12px]">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-3 rounded-[12px] border border-line bg-parchment px-4 py-3 text-[14px] font-normal leading-[1.55] text-muted">
                {topic.feedback}
              </p>
            </div>
          ),
        },
        {
          id: "qc-tradeoff",
          title: "质检取舍",
          content: <WorkbenchDiveCards items={topic.deepDive?.items ?? []} />,
        },
      ]}
    />
  );
}

function CompareCardBody({ card }: { card: InsightCard }) {
  return (
    <div>
      <dl className="grid gap-2.5 sm:grid-cols-2">
        {card.items.map((entry) => (
          <div
            key={entry.label}
            className={cn(
              "rounded-[12px] border px-3 py-2.5",
              entry.tone === "accent" ? "border-accent/30 bg-accent/[0.06]" : "border-line bg-canvas",
            )}
          >
            <dt className={cn("text-[14px] font-semibold leading-5 tracking-[-0.01em]", entry.tone === "accent" ? "text-accent" : "text-ink")}>
              {entry.label}
            </dt>
            <dd className="mt-1 text-[13px] font-normal leading-[1.55] tracking-[-0.01em] text-muted">{entry.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ComparePanel({ topic, pick, onPick, reduce }: PanelProps<CompareTopic>) {
  const keyDown = rovingKeyDown(
    topic.options.map((option) => option.id),
    onPick,
  );
  const fallback = topic.options.find((option) => option.chosen) ?? topic.options[0];
  const selected = topic.options.find((option) => option.id === pick) ?? fallback;
  const titles = topic.id === "midea-ssjft"
    ? ["检索对照", "图谱约束", "微调取舍"]
    : ["模型对照", "部署与论文", "经验迁移"];
  const card = topic.cards[0];

  return (
    <TopicWorkbench
      lead={topic.lead}
      context={topic.problem}
      reduce={reduce}
      steps={[
        {
          id: "compare",
          title: titles[0],
          content: (
            <div>
              {topic.constraints ? (
                <ul className="mb-3 flex flex-wrap gap-1.5" aria-label="部署约束">
                  {topic.constraints.map((constraint) => (
                    <li key={constraint}>
                      <Badge variant="dashed">{constraint}</Badge>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div role="radiogroup" aria-label={topic.compareLabel} className="grid grid-cols-2 gap-2">
                {topic.options.map((option, index) => {
                  const active = option.id === selected?.id;
                  return (
                    <ChoiceButton
                      key={option.id}
                      active={active}
                      onKeyDown={keyDown(index)}
                      onClick={() => onPick(option.id)}
                      className={cn(
                        "rounded-[12px] px-2.5 py-2 sm:px-3",
                        active ? "border-line bg-canvas dark:bg-surface" : "border-transparent hover:border-transparent",
                      )}
                    >
                      <span className={cn("block whitespace-nowrap text-[clamp(12px,3.4vw,14px)] leading-5 tracking-[-0.014em] text-ink sm:text-[14px]", active ? "font-semibold" : "font-normal")}>
                        {option.label}
                      </span>
                      <span className={cn("block text-[12px] font-normal leading-4", option.chosen ? "text-accent" : "text-muted")}>
                        {option.caption}
                      </span>
                    </ChoiceButton>
                  );
                })}
              </div>
              {selected ? (
                <FadeSwap
                  swapKey={selected.id}
                  reduce={reduce}
                  className={cn(
                    "mt-3 rounded-[14px] border p-4 sm:p-5",
                    selected.chosen ? "border-accent/30 bg-accent/[0.04]" : "border-line bg-parchment",
                  )}
                >
                  <dl className="divide-y divide-line">
                    {selected.rows.map((row) => (
                      <div key={row.label} className="grid gap-1 py-2.5 first:pt-0 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-4">
                        <dt className="text-[13px] font-semibold leading-5 tracking-[-0.01em] text-ink">{row.label}</dt>
                        <dd className="text-[14px] font-normal leading-[1.55] tracking-[-0.014em] text-muted">{row.text}</dd>
                      </div>
                    ))}
                  </dl>
                  <p
                    className={cn(
                      "mt-2 border-t border-line pt-3 text-[14px] leading-[1.55] tracking-[-0.014em]",
                      selected.chosen ? "font-semibold text-accent" : "font-normal text-ink",
                    )}
                  >
                    {selected.verdict}
                  </p>
                </FadeSwap>
              ) : null}
            </div>
          ),
        },
        {
          id: card?.id ?? "compare-card",
          title: titles[1],
          content: card ? <CompareCardBody card={card} /> : null,
        },
        {
          id: "compare-dive",
          title: titles[2],
          content: <WorkbenchDiveCards items={topic.deepDive?.items ?? []} />,
        },
      ]}
    />
  );
}
