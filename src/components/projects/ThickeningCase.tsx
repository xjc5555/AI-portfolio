import type { Project } from "@/lib/projects";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CaseChapterNav, CasePager, CaseSpecList, type NextProject } from "./ProductCase";

const overview: [string, string][] = [
  ["场景与痛点", "矿山 6 号浓密机底流浓度偏低时，操作员需在三维监控与多路实时读数间定位异常原因，排障链路长且直接改参数风险高。"],
  ["核心思路与取舍", "将问答助手直接嵌在三维监控画面旁，结合实时设备读数与控制范围列出可能原因及追问后的调整建议，不替代原监控主界面。"],
  ["AI 与交互边界", "AI 负责异常归因、候选原因排序与参数建议；涉及实际设备调控动作前强制触发人工确认（HITL），由操作员核对后执行。"],
  ["当前状态", "站内收录 1 分 07 秒无声实操演示视频，展示监控旁提问、控制范围对照与确认边界交互。"],
];

const steps: {
  title: string;
  intro: string;
  notes: [string, string][];
}[] = [
  {
    title: "异常识别",
    intro: "6 号浓密机底流浓度偏低时，操作员在三维监控画面旁直接提问：该先查什么。",
    notes: [
      ["交互设计", "问答嵌在监控画面旁边。操作员对着当前画面和实时读数把问题说出来，不必离开监控再打开另一套工具。"],
      ["设计取舍", "助手不替换原有监控主界面。这一步只把异常问清楚，先进入原因对照，而不是直接改参数。"],
    ],
  },
  {
    title: "归因排查",
    intro: "助手对照当前读数和控制范围列出可能原因；操作员追问之后，再给出调整建议。",
    notes: [
      ["交互设计", "原因对照控制范围展开。追问之后才补充调整建议，而不是一次把全部操作倒出来。"],
      ["设计取舍", "先给出候选原因，建议停留在可读、可追问的一层。设备参数仍由人决定要不要动。"],
    ],
  },
  {
    title: "人工确认",
    intro: "调整建议涉及实际设备调控时，执行前请求操作员确认。",
    notes: [
      ["交互设计", "建议给出之后先停下，请操作员核对读数和建议，再决定是否执行。"],
      ["设计取舍", "AI 负责归因、原因排序和参数建议。真正的调控动作留在人工确认之后。"],
    ],
  },
];

export function ThickeningCase({ project, nextProject }: { project: Project; nextProject?: NextProject }) {
  const chapters = steps.map((step, index) => ({
    id: `scene-${String(index + 1).padStart(2, "0")}`,
    title: step.title,
  }));

  return (
    <article className="mx-auto max-w-[1080px] px-5 pt-8 pb-28 sm:px-10 sm:pt-32 sm:pb-24">
      <Link className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent" href="/#projects">
        <ArrowLeft size={16} />
        项目经历
      </Link>
      <header className="mt-8 mb-9">
        <h1 className="text-5xl font-semibold tracking-[-0.05em] sm:text-7xl">{project.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">{project.subtitle}</p>
      </header>
      <figure>
        <video
          className="aspect-video w-full bg-black"
          width={1280}
          height={720}
          aria-label="浓密脱水智能助手操作演示"
          controls
          playsInline
          preload="none"
          poster="/images/thickening.jpg"
          src={project.demoUrl}
        />
        <figcaption className="mt-3 flex justify-between gap-4 text-sm text-muted">
          <span>操作演示 · 1 分 07 秒 · 无声</span>
          <a className="text-accent" href={project.demoUrl}>
            单独打开视频
          </a>
        </figcaption>
      </figure>
      <div className="mt-8">
        <CaseSpecList rows={overview} />
      </div>
      <div className="mt-12 mb-6 sm:mt-16">
        <CaseChapterNav chapters={chapters} />
      </div>
      {steps.map((step, index) => (
        <section
          key={step.title}
          id={`scene-${String(index + 1).padStart(2, "0")}`}
          className="scroll-mt-20 border-t border-line py-12 sm:scroll-mt-28 sm:py-16"
        >
          <h2 className="flex items-baseline gap-3 text-[22px] font-semibold leading-snug tracking-tight sm:gap-5 sm:text-[34px]">
            <span className="shrink-0 font-mono tabular-nums text-muted">{String(index + 1).padStart(2, "0")}</span>
            <span>{step.title}</span>
          </h2>
          <p className="mt-4 mb-7 text-base leading-8 text-muted sm:text-lg">{step.intro}</p>
          <div className="mt-6 grid gap-5 md:grid-cols-2 md:gap-10">
            {step.notes.map(([label, body], noteIndex) => (
              <div key={label}>
                <h3 className="font-semibold">
                  <span className="mr-2 text-accent">{noteIndex === 0 ? "①" : "②"}</span>
                  {label}
                </h3>
                <p className="mt-2 text-[15px] leading-7 text-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
      <CasePager nextProject={nextProject} />
    </article>
  );
}
