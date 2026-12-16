"use client";

import { CaseScreenshot } from "@/components/home/CaseScreenshots";
import {
  ChoiceButton,
  FadeSwap,
  FlowSteps,
  rovingKeyDown,
  type PanelProps,
} from "@/components/home/ExperienceParts";
import { TopicWorkbench, WorkbenchDiveCards } from "@/components/home/TopicWorkbench";
import type { GateTopic, InsightCard, OrchestrationTopic } from "@/data/experience";
import { cn } from "@/lib/utils";

const safetyFlow = {
  src: "/images/meituan-cases/content-safety-flow.webp",
  width: 1960,
  height: 730,
  caption: "内容过滤与审核报告生成 · Refly.ai 示意",
};

export function OrchestrationPanel({ topic, pick, onPick, reduce }: PanelProps<OrchestrationTopic>) {
  const keyDown = rovingKeyDown(
    topic.paths.map((path) => path.id),
    onPick,
  );
  const selected = topic.paths.find((path) => path.id === pick) ?? topic.paths[0];

  return (
    <TopicWorkbench
      lead={topic.lead}
      context={topic.problem}
      reduce={reduce}
      steps={[
        {
          id: "paths",
          title: "四路径编排",
          content: (
            <div>
              <div role="radiogroup" aria-label="编排路径" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
                  <p className="text-[14px] font-normal leading-[1.55] text-ink">{selected.handling}</p>
                  <dl className="mt-3 divide-y divide-line border-t border-line pt-1">
                    {selected.example.map((entry) => (
                      <div key={entry.label} className="grid gap-1 py-2 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-3">
                        <dt className="text-[13px] font-semibold leading-5 text-ink">{entry.label}</dt>
                        <dd className="text-[13.5px] font-normal leading-[1.55] text-muted">{entry.text}</dd>
                      </div>
                    ))}
                  </dl>
                </FadeSwap>
              ) : null}
            </div>
          ),
        },
        {
          id: "canvas",
          title: "画布示意",
          content: (
            <div className="[&>figure]:mx-auto [&>figure]:max-w-4xl [&_.case-preview>img]:max-h-none [&>figure>figcaption]:text-center">
              <FlowSteps steps={topic.pipeline} label="主 Agent 编排流程" />
              <CaseScreenshot shot={safetyFlow} />
            </div>
          ),
        },
        {
          id: "disclosure",
          title: "设计取舍",
          content: <WorkbenchDiveCards items={topic.deepDive?.items ?? []} />,
        },
      ]}
    />
  );
}

function GateCardBody({ card }: { card: InsightCard }) {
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

export function GatePanel({ topic, reduce }: PanelProps<GateTopic>) {
  const titles = topic.id === "meituan-eval-agent"
    ? ["双层准入", "出题配置", "分级取舍"]
    : ["沙箱判定", "稳定性门禁", "校准与闭环"];
  const first = topic.cards[0];
  const second = topic.cards[1];

  return (
    <TopicWorkbench
      lead={topic.lead}
      context={topic.problem}
      reduce={reduce}
      steps={[
        {
          id: first?.id ?? "gate-1",
          title: titles[0],
          content: first ? <GateCardBody card={first} /> : null,
        },
        {
          id: second?.id ?? "gate-2",
          title: titles[1],
          content: second ? <GateCardBody card={second} /> : null,
        },
        {
          id: "gate-dive",
          title: titles[2],
          content: (
            <WorkbenchDiveCards
              items={topic.deepDive?.items ?? []}
              highlight={(label) => label.includes("不打加权总分") || label.includes("近 200 条样本")}
            />
          ),
        },
      ]}
    />
  );
}
