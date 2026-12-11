"use client";

import { CaseScreenshot } from "@/components/home/CaseScreenshots";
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
import type { GateTopic, OrchestrationTopic } from "@/data/experience";
import { cn } from "@/lib/utils";

export function OrchestrationPanel({ topic, pick, onPick, reduce }: PanelProps<OrchestrationTopic>) {
  const keyDown = rovingKeyDown(
    topic.paths.map((path) => path.id),
    onPick,
  );
  const selected = topic.paths.find((path) => path.id === pick) ?? topic.paths[0];

  return (
    <div className="[&>figure]:mx-auto [&>figure]:max-w-4xl [&_.case-preview>img]:max-h-none [&>figure>figcaption]:text-center">
      <ProblemCallout text={topic.problem} />
      <FlowSteps steps={topic.pipeline} label="主 Agent 编排流程" />

      <SectionLabel>内容安全工作流编排示意</SectionLabel>
      <CaseScreenshot shot={{
        src: "/images/meituan-cases/content-safety-flow.webp",
        width: 1960,
        height: 730,
        caption: "内容过滤与审核报告生成 · Refly.ai 示意",
      }} />

      <SectionLabel>四路径编排决策</SectionLabel>
      <div role="radiogroup" aria-label="编排路径" className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {topic.paths.map((path, index) => {
          const active = path.id === selected?.id;
          return (
            <ChoiceButton
              key={path.id}
              active={active}
              onKeyDown={keyDown(index)}
              onClick={() => onPick(path.id)}
              className="px-3 py-2.5"
            >
              <span className={cn("block text-[15px] leading-5 tracking-[-0.014em] text-ink", active ? "font-semibold" : "font-normal")}>
                {path.label}
              </span>
              <span className={cn("mt-0.5 block text-[12px] font-normal leading-4", active ? "text-accent" : "text-muted")}>
                {path.hint}
              </span>
            </ChoiceButton>
          );
        })}
      </div>

      {selected ? (
        <FadeSwap swapKey={selected.id} reduce={reduce} className="mt-3 rounded-[14px] border border-line bg-parchment p-4 sm:p-5">
          <dl className="grid gap-3 md:grid-cols-2">
            <Field kicker="trigger · 触发条件" text={selected.trigger} />
            <Field kicker="handling · 处理逻辑" text={selected.handling} />
          </dl>
          <p className="mt-4 border-t border-line pt-3.5 font-mono text-[12px] text-accent">example · 示例</p>
          <ol className="mt-2 space-y-2">
            {selected.example.map((entry, index) => (
              <li key={entry.label} className="flex gap-3">
                <span className="flex shrink-0 flex-col items-center">
                  <span className="flex size-5 items-center justify-center rounded-full border border-accent/30 bg-accent/[0.07] font-mono text-[10px] text-accent">
                    {index + 1}
                  </span>
                  {index < selected.example.length - 1 ? (
                    <span className="mt-1 w-px flex-1 bg-line" aria-hidden="true" />
                  ) : null}
                </span>
                <span className="min-w-0 pb-1">
                  <span className="block text-[13px] font-semibold leading-5 tracking-[-0.01em] text-ink">{entry.label}</span>
                  <span className="block text-[14px] font-normal leading-[1.55] tracking-[-0.014em] text-muted">
                    {entry.text}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </FadeSwap>
      ) : null}
    </div>
  );
}

export function GatePanel({ topic }: PanelProps<GateTopic>) {
  return (
    <div>
      <ProblemCallout text={topic.problem} />
      <FlowSteps steps={topic.pipeline} label="评测与门禁流程" />
      <InsightCardGrid cards={topic.cards} />
    </div>
  );
}
