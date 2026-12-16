"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { CaseScreenshot, EvaluationScreenshots, migrationResult } from "@/components/home/CaseScreenshots";
import { LogoMark } from "@/components/home/LogoMark";
import {
  ChoiceButton,
  FadeSwap,
  FlowSteps,
  rovingKeyDown,
  type PanelProps,
} from "@/components/home/ExperienceParts";
import { TopicWorkbench, WorkbenchDiveCards } from "@/components/home/TopicWorkbench";
import { Badge } from "@/components/ui/badge";
import type { AnknowTopic, MigraqTopic, MigrationTopic } from "@/data/experience";
import { cn } from "@/lib/utils";

export function MigrationPanel({ topic, pick, onPick, reduce }: PanelProps<MigrationTopic>) {
  const keyDown = rovingKeyDown(
    topic.platforms.map((platform) => platform.id),
    onPick,
  );
  const selected = topic.platforms.find((platform) => platform.id === pick) ?? topic.platforms[0];
  const [boundaryLabel, setBoundaryLabel] = useState(topic.boundaries[0]?.label ?? "");
  const boundaryKeyDown = rovingKeyDown(
    topic.boundaries.map((boundary) => boundary.label),
    setBoundaryLabel,
  );
  const boundary = topic.boundaries.find((entry) => entry.label === boundaryLabel) ?? topic.boundaries[0];

  return (
    <TopicWorkbench
      lead={topic.lead}
      context={topic.problem}
      reduce={reduce}
      steps={[
        {
          id: "platforms",
          title: "来源平台",
          content: (
            <div>
              <div
                role="radiogroup"
                aria-label="迁移来源平台"
                className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
              >
                {topic.platforms.map((platform, index) => (
                  <ChoiceButton
                    key={platform.id}
                    active={platform.id === selected?.id}
                    onKeyDown={keyDown(index)}
                    onClick={() => onPick(platform.id)}
                    className="flex h-full flex-col items-center gap-2 rounded-[14px] px-2 py-3 text-center"
                  >
                    <LogoMark
                      src={platform.logo}
                      alt=""
                      width={48}
                      height={48}
                      className="size-12 p-1.5"
                      imageClassName="size-full"
                    />
                    <span className="text-[13px] font-semibold leading-tight tracking-[-0.01em] text-ink">{platform.name}</span>
                  </ChoiceButton>
                ))}
              </div>
              {selected ? (
                <FadeSwap swapKey={selected.id} reduce={reduce} className="mt-3 rounded-[14px] border border-line bg-parchment p-4 sm:p-5">
                  <div className="[container-type:inline-size]">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:flex sm:flex-nowrap sm:items-center sm:gap-3">
                      <RouteEnd logo={selected.logo} name={selected.name} />
                      <ArrowRight className="size-4 shrink-0 text-accent" aria-hidden="true" />
                      <RouteEnd logo={selected.targetLogo} name={selected.targetName} />
                    </div>
                  </div>
                  <p className="mt-4 text-[15px] leading-relaxed text-ink">{selected.description}</p>
                  {selected.id === "codex" && <CaseScreenshot shot={migrationResult} />}
                </FadeSwap>
              ) : null}
            </div>
          ),
        },
        {
          id: "boundaries",
          title: "迁移边界",
          content: (
            <div>
              <div role="radiogroup" aria-label="迁移边界" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {topic.boundaries.map((entry, index) => {
                  const active = entry.label === boundary?.label;
                  return (
                    <ChoiceButton
                      key={entry.label}
                      active={active}
                      onKeyDown={boundaryKeyDown(index)}
                      onClick={() => setBoundaryLabel(entry.label)}
                      className="rounded-full px-3 py-1.5 text-center sm:text-left"
                    >
                      <span
                        className={cn(
                          "text-[13px] leading-5 tracking-[-0.01em]",
                          active ? "font-semibold" : "font-normal",
                          entry.tone === "accent" && "text-accent",
                          entry.tone === "neutral" && "text-ink",
                          entry.tone === "muted" && "text-ink-muted-48",
                        )}
                      >
                        {entry.label}
                      </span>
                    </ChoiceButton>
                  );
                })}
              </div>
              {boundary ? (
                <FadeSwap
                  swapKey={boundary.label}
                  reduce={reduce}
                  className={cn(
                    "mt-3 rounded-[14px] border px-4 py-3.5",
                    boundary.tone === "accent" && "border-accent/30 bg-accent/[0.07]",
                    boundary.tone === "neutral" && "border-line bg-parchment",
                    boundary.tone === "muted" && "border-dashed border-line bg-transparent",
                  )}
                >
                  <h4
                    className={cn(
                      "text-[14px] font-semibold leading-5 tracking-[-0.01em]",
                      boundary.tone === "accent" && "text-accent",
                      boundary.tone === "neutral" && "text-ink",
                      boundary.tone === "muted" && "text-ink-muted-48",
                    )}
                  >
                    {boundary.label}
                  </h4>
                  <p
                    className={cn(
                      "mt-1.5 text-[14px] font-normal leading-[1.55]",
                      boundary.tone === "muted" ? "text-ink-muted-48" : "text-muted",
                    )}
                  >
                    {boundary.items}
                  </p>
                </FadeSwap>
              ) : null}
            </div>
          ),
        },
        {
          id: "arch",
          title: "架构与复盘",
          content: (
            <WorkbenchDiveCards
              items={topic.deepDive?.items ?? []}
              highlight={(label) => label.includes("上线复盘")}
            />
          ),
        },
      ]}
    />
  );
}

function RouteEnd({ logo, name }: { logo: string; name: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-1.5 text-center sm:flex-row sm:gap-2.5 sm:text-left">
      <LogoMark src={logo} alt="" width={40} height={40} className="size-9 p-1 sm:size-11 sm:p-1.5" imageClassName="size-full" />
      <div className="min-w-0 max-w-full">
        <p className="whitespace-nowrap text-[clamp(11px,4.2cqi,13.5px)] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-[14px] sm:leading-5">
          {name}
        </p>
      </div>
    </div>
  );
}

export function MigraqPanel({ topic, pick, onPick, reduce }: PanelProps<MigraqTopic>) {
  const keyDown = rovingKeyDown(
    topic.tiers.map((tier) => tier.id),
    onPick,
  );
  const selected = topic.tiers.find((tier) => tier.id === pick) ?? topic.tiers[0];

  return (
    <TopicWorkbench
      lead={topic.lead}
      context={topic.problem}
      reduce={reduce}
      steps={[
        {
          id: "tiers",
          title: "三层场景",
          content: (
            <div>
              <div role="radiogroup" aria-label={topic.caseTitle} className="grid gap-2 sm:grid-cols-3">
                {topic.tiers.map((tier, index) => {
                  const active = tier.id === selected?.id;
                  return (
                    <ChoiceButton
                      key={tier.id}
                      active={active}
                      onKeyDown={keyDown(index)}
                      onClick={() => onPick(tier.id)}
                      className="flex flex-wrap items-center gap-2 px-3 py-2.5"
                    >
                      <span className={cn("text-sm leading-5 text-ink", active ? "font-semibold" : "font-normal")}>{tier.task}</span>
                      <span className="text-xs font-normal text-muted">{tier.tierLabel}</span>
                    </ChoiceButton>
                  );
                })}
              </div>
              {selected ? (
                <FadeSwap swapKey={selected.id} reduce={reduce} className="mt-3 rounded-[14px] border border-line bg-parchment p-4">
                  <p className="text-[15px] font-semibold text-ink">{selected.question}</p>
                  <p className="mt-2 text-[15px] font-normal leading-relaxed text-muted">{selected.scenario}</p>
                </FadeSwap>
              ) : null}
            </div>
          ),
        },
        {
          id: "fde",
          title: "六步与演示",
          content: (
            <div>
              <FlowSteps steps={topic.sixSteps} label="企业 AI 落地六步法" />
              <ol className="mt-3 grid gap-2.5">
                {topic.fdeFlow.map((step) => (
                  <li key={step.step} className="rounded-[14px] border border-line bg-parchment p-3.5">
                    <h3 className="text-[14px] font-semibold leading-5 tracking-[-0.01em] text-ink">
                      <span className="mr-2 font-mono tabular-nums text-muted">{step.step}</span>
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[13.5px] font-normal leading-[1.55] text-muted">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          ),
        },
        {
          id: "sources",
          title: "资产与交付",
          content: <WorkbenchDiveCards items={topic.deepDive?.items ?? []} />,
        },
      ]}
    />
  );
}

export function AnknowPanel({ topic, pick, onPick, reduce }: PanelProps<AnknowTopic>) {
  const keyDown = rovingKeyDown(
    topic.traceLayers.map((layer) => layer.id),
    onPick,
  );
  const selected = topic.traceLayers.find((layer) => layer.id === pick) ?? topic.traceLayers[0];

  return (
    <TopicWorkbench
      lead={topic.lead}
      context={topic.problem}
      reduce={reduce}
      steps={[
        {
          id: "trace",
          title: "四层排障",
          content: (
            <div>
              <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink">{topic.traceCase.title}</h3>
              <div role="radiogroup" aria-label="工单排查步骤" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {topic.traceLayers.map((layer, index) => {
                  const active = selected?.id === layer.id;
                  return (
                    <ChoiceButton
                      key={layer.id}
                      active={active}
                      onKeyDown={keyDown(index)}
                      onClick={() => onPick(layer.id)}
                      className="px-3 py-2"
                    >
                      <span className={cn("block text-sm leading-5 text-ink", active ? "font-semibold" : "font-normal")}>
                        {layer.scope}
                      </span>
                      <span className="font-mono text-xs font-normal text-muted">{layer.label}</span>
                    </ChoiceButton>
                  );
                })}
              </div>
              {selected ? (
                <FadeSwap swapKey={selected.id} reduce={reduce} className="mt-3 rounded-[14px] border border-line bg-parchment p-4">
                  <p className="text-[15px] font-normal leading-relaxed text-ink">{selected.caseValue}</p>
                  {selected.id === "span" ? (
                    <p className="mt-2 text-sm font-normal leading-relaxed text-muted">{topic.traceCase.conclusion}</p>
                  ) : null}
                </FadeSwap>
              ) : null}
            </div>
          ),
        },
        {
          id: "retest",
          title: "沙箱复测",
          content: (
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-ink">改完配置，怎样复测？</h3>
                <Badge variant="accent">一期已上线</Badge>
              </div>
              <p className="mt-2 text-sm font-normal leading-relaxed text-muted">{topic.retest}</p>
              <EvaluationScreenshots />
            </div>
          ),
        },
        {
          id: "iterate",
          title: "规划与迭代",
          content: <WorkbenchDiveCards items={topic.deepDive?.items ?? []} />,
        },
      ]}
    />
  );
}
