"use client";

import { ArrowRight } from "lucide-react";
import { CaseScreenshot, EvaluationScreenshots, migrationResult } from "@/components/home/CaseScreenshots";
import { LogoMark } from "@/components/home/LogoMark";
import {
  ChoiceButton,
  FadeSwap,
  SectionLabel,
  rovingKeyDown,
  type PanelProps,
} from "@/components/home/ExperienceParts";
import { Badge } from "@/components/ui/badge";
import type { AnknowTopic, MigraqTopic, MigrationTopic } from "@/data/experience";
import { cn } from "@/lib/utils";

export function MigrationPanel({ topic, pick, onPick, reduce }: PanelProps<MigrationTopic>) {
  const keyDown = rovingKeyDown(
    topic.platforms.map((platform) => platform.id),
    onPick,
  );
  const selected = topic.platforms.find((platform) => platform.id === pick) ?? topic.platforms[0];

  return (
    <div>
      <SectionLabel>来源平台</SectionLabel>
      <div
        role="radiogroup"
        aria-label="迁移来源平台"
        className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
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
          <div className="flex flex-wrap items-center gap-3">
            <RouteEnd logo={selected.logo} name={selected.name} />
            <ArrowRight className="size-4 shrink-0 text-accent" aria-hidden="true" />
            <RouteEnd logo={selected.targetLogo} name={selected.targetName} />
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-ink">{selected.description}</p>
          {selected.id === "codex" && <CaseScreenshot shot={migrationResult} />}
        </FadeSwap>
      ) : null}

      <SectionLabel>迁移边界</SectionLabel>
      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {topic.boundaries.map((boundary) => (
          <article
            key={boundary.label}
            className={cn(
              "rounded-[12px] border px-3 py-3",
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
                "mt-1.5 text-[13px] font-normal leading-[1.5]",
                boundary.tone === "muted" ? "text-ink-muted-48" : "text-muted",
              )}
            >
              {boundary.items}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

function RouteEnd({ logo, name }: { logo: string; name: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <LogoMark src={logo} alt="" width={40} height={40} className="size-11 p-1.5" imageClassName="size-full" />
      <div className="min-w-0">
        <p className="text-[14px] font-semibold leading-5 tracking-[-0.01em] text-ink">{name}</p>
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
    <div>
      <SectionLabel>{topic.caseTitle}</SectionLabel>
      <div role="radiogroup" aria-label={topic.caseTitle} className="mt-2.5 grid gap-2 sm:grid-cols-3">
        {topic.tiers.map((tier, index) => (
          <ChoiceButton key={tier.id} active={tier.id === selected?.id} onKeyDown={keyDown(index)}
            onClick={() => onPick(tier.id)} className="flex flex-wrap items-center gap-2 px-3 py-2.5">
            <span className="text-sm font-medium text-ink">{tier.task}</span>
            <span className="text-xs text-muted">{tier.tierLabel}</span>
          </ChoiceButton>
        ))}
      </div>
      {selected && (
        <FadeSwap swapKey={selected.id} reduce={reduce} className="mt-3 rounded-[14px] border border-line bg-parchment p-4">
          <p className="text-[15px] font-semibold text-ink">{selected.question}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{selected.scenario}</p>
        </FadeSwap>
      )}
      <details className="mt-4 border-y border-line py-3 text-sm">
        <summary className="cursor-pointer font-medium text-ink">图谱里的场景从哪里来？</summary>
        <p className="mt-2 leading-relaxed text-muted">{topic.assetSources}</p>
      </details>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        <span className="font-medium text-ink">负责范围：</span>{topic.responsibility}
      </p>
    </div>
  );
}

export function AnknowPanel({ topic, pick, onPick, reduce }: PanelProps<AnknowTopic>) {
  const keyDown = rovingKeyDown(
    topic.traceLayers.map((layer) => layer.id),
    onPick,
  );
  const selected = topic.traceLayers.find((layer) => layer.id === pick) ?? topic.traceLayers[0];

  return (
    <div>
      <SectionLabel>{topic.traceCase.title}</SectionLabel>
      <p className="mt-2 text-sm leading-relaxed text-muted">{topic.problem}</p>
      <div role="radiogroup" aria-label="工单排查步骤" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {topic.traceLayers.map((layer, index) => (
          <ChoiceButton key={layer.id} active={selected?.id === layer.id} onKeyDown={keyDown(index)}
            onClick={() => onPick(layer.id)} className="px-3 py-2">
            <span className="block text-sm font-medium text-ink">{layer.scope}</span>
            <span className="font-mono text-xs text-muted">{layer.label}</span>
          </ChoiceButton>
        ))}
      </div>
      {selected && (
        <FadeSwap swapKey={selected.id} reduce={reduce} className="mt-3 rounded-[14px] border border-line bg-parchment p-4">
          <p className="text-[15px] leading-relaxed text-ink">{selected.caseValue}</p>
          {selected.id === "span" && <p className="mt-2 text-sm leading-relaxed text-muted">{topic.traceCase.conclusion}</p>}
        </FadeSwap>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <h4 className="text-base font-semibold text-ink">改完配置，怎样复测？</h4>
        <Badge variant="accent">一期已上线</Badge>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">{topic.retest}</p>
      <EvaluationScreenshots />
      <details className="mt-4 border-t border-line pt-3 text-sm">
        <summary className="cursor-pointer font-medium text-ink">二期规划 · 自动判分与错题回归</summary>
        <p className="mt-2 leading-relaxed text-muted">{topic.plan}</p>
      </details>
    </div>
  );
}
