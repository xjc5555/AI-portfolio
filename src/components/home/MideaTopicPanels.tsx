"use client";

import {
  ChoiceButton,
  FadeSwap,
  Field,
  FlowSteps,
  InsightCardGrid,
  ProblemCallout,
  SectionLabel,
  rovingKeyDown,
  type PanelProps,
} from "@/components/home/ExperienceParts";
import { Badge } from "@/components/ui/badge";
import type { CompareTopic, DataPipelineTopic } from "@/data/experience";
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
    <div>
      <ProblemCallout text={topic.problem} />

      <SectionLabel>数据管线</SectionLabel>
      <div role="radiogroup" aria-label="数据管线阶段" className="mt-2.5 grid grid-cols-2 gap-2 md:grid-cols-4">
        {topic.stages.map((entry, index) => {
          const active = index === activeIndex;
          return (
            <ChoiceButton
              key={entry.id}
              active={active}
              onKeyDown={keyDown(index)}
              onClick={() => onPick(entry.id)}
              className={cn("px-3 py-2.5", index < activeIndex && "border-accent/30")}
            >
              <span className={cn("block text-[14px] leading-5 tracking-[-0.014em] text-ink", active ? "font-semibold" : "font-normal")}>
                {entry.label}
              </span>
            </ChoiceButton>
          );
        })}
      </div>

      {stage ? (
        <FadeSwap swapKey={stage.id} reduce={reduce} className="mt-3 rounded-[14px] border border-line bg-parchment p-4 sm:p-5">
          <dl className="grid gap-3 md:grid-cols-3">
            <Field kicker="input · 输入" text={stage.input} />
            <Field kicker="action · 处理" text={stage.action} />
            <Field kicker="output · 产出" text={stage.output} />
          </dl>
        </FadeSwap>
      ) : null}

      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {topic.stats.map((stat) => (
          <div key={stat.label} className="rounded-[12px] border border-line px-3 py-3">
            <p className="font-mono text-[18px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[20px]">
              {stat.value}
            </p>
            <p className="mt-1.5 text-[12px] font-normal leading-4 text-muted">{stat.label}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 rounded-[12px] border border-accent/30 bg-accent/[0.06] px-4 py-3 text-[14px] font-normal leading-[1.55] tracking-[-0.014em] text-ink">
        <span className="font-semibold text-accent">Badcase 回流 · </span>
        {topic.feedback}
      </p>
    </div>
  );
}

export function ComparePanel({ topic, pick, onPick, reduce }: PanelProps<CompareTopic>) {
  const keyDown = rovingKeyDown(
    topic.options.map((option) => option.id),
    onPick,
  );
  const selected =
    topic.options.find((option) => option.id === pick) ??
    topic.options.find((option) => option.chosen) ??
    topic.options[0];

  return (
    <div>
      <ProblemCallout text={topic.problem} />
      {topic.constraints ? (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="部署约束">
          {topic.constraints.map((constraint) => (
            <li key={constraint}>
              <Badge variant="dashed">{constraint}</Badge>
            </li>
          ))}
        </ul>
      ) : null}
      <FlowSteps steps={topic.pipeline} label={`${topic.title}流程`} />

      <SectionLabel>{topic.compareLabel}</SectionLabel>
      <div
        role="radiogroup"
        aria-label={topic.compareLabel}
        className="mt-2.5 grid grid-cols-2 gap-2"
      >
        {topic.options.map((option, index) => {
          const active = option.id === selected?.id;
          return (
            <ChoiceButton
              key={option.id}
              active={active}
              onKeyDown={keyDown(index)}
              onClick={() => onPick(option.id)}
              className={cn(
                "rounded-[11px] px-3 py-2",
                active ? "border-line bg-canvas dark:bg-surface" : "border-transparent hover:border-transparent",
              )}
            >
              <span className={cn("block text-[14px] leading-5 tracking-[-0.014em] text-ink", active ? "font-semibold" : "font-normal")}>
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

      <InsightCardGrid cards={topic.cards} />
    </div>
  );
}
