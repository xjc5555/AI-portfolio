import type { Project } from "@/lib/projects";
import { ProductCase, type NextProject, type Scene } from "./ProductCase";

const scenes: Scene[] = [
  {
    title: "从一周的计划进入今天的训练",
    intro: "以 Full Body 模板安排一周训练。即使今天是休息日，也可以主动开始另一项已有训练。",
    images: [["plan", "openGym 的全身训练安排与每周日程", 50]],
    notes: [
      ["一周安排一目了然", "在日程里确认哪天训练、哪天休息。开始时可以选用一套现有计划。"],
      ["把长期计划和单次训练分开", "临时选做其他训练日的动作时，用户仍有原来的周计划可回看。"],
    ],
  },
  {
    title: "训练进行到哪一步，以实际记录为准",
    intro: "从 Full Body A 开始，记录第一组后，页面显示已完成 1 组并启动休息计时。",
    images: [["logged", "Full Body A 的逐组记录、已完成组数和休息计时", 50]],
    notes: [
      ["保留计划和实际结果", "动作页同时显示计划组次和逐组记录。用户可以看到自己做到哪里，也可以继续手动记录。"],
      ["识别已经开始的动作", "拟议的调整流程以单次训练的实际记录为依据。只要一个动作已有完成组，该动作就整项保留。"],
    ],
  },
  {
    title: "现场变化时，现有入口支持手动调整",
    intro: "动作菜单已经提供更换、移除和调整顺序的入口，用户可以逐项修改。",
    images: [["manual", "openGym 训练中的手动动作菜单，提供更换动作和调整顺序", 50]],
    notes: [
      ["先看清现有能力", "时间紧时，可以由用户判断哪些动作先做。器械被占用时，可以从动作菜单进入更换流程。"],
      ["把多步操作合成一个提案", "设计从「只剩 20 分钟」这样的约束出发，把涉及的动作和理由放到同一张预览里。"],
    ],
  },
];

const overview: [string, string][] = [
  ["场景与痛点", "健身房现场突发只剩 20 分钟或下一台器械被占用时，逐项手动改动作繁琐，且容易打乱长期周计划或丢掉已练记录。"],
  ["核心思路与取舍", "从实际已完成的逐组记录出发，把多步跳过、重排或替换合成一张带理由与估计用时的预览提案卡片，不直接静默改动课表。"],
  ["AI 与交互边界", "AI 提案仅作用于「仅本次」剩余动作且已有完成组的动作整项保留；点击应用时重检当前进度（若刚新完成一组则旧提案失效），应用后训练未推进前支持一键撤销。"],
  ["当前状态", "基于 openGym 1.4.2 跑通本地训练与手动调整流程并整理开发基线，AI 现场调整方案处于第一阶段交互设计。"],
];

export function GymPartnerCase({ project, nextProject }: { project: Project; nextProject?: NextProject }) {
  return (
    <ProductCase
      project={project}
      scenes={scenes}
      coverAlt="openGym 的每周计划、逐组训练记录与动作调整菜单"
      overview={overview}
      extraChapters={[{ id: "scene-04", title: "让用户先看清改动，再决定是否应用" }]}
      nextProject={nextProject}
    >
      <section id="scene-04" className="scroll-mt-20 border-t border-line py-12 sm:scroll-mt-28 sm:py-16">
        <h2 className="flex items-baseline gap-3 text-[22px] font-semibold leading-snug tracking-tight sm:gap-5 sm:text-[34px]">
          <span className="shrink-0 font-mono tabular-nums text-muted">04</span>
          <span>让用户先看清改动，再决定是否应用</span>
        </h2>
        <p className="mt-4 text-base leading-8 text-muted sm:text-lg">第一阶段交互设计。示例场景是训练只剩 20 分钟，下一台器械被占用。</p>
        <dl className="mt-7 divide-y divide-line border-y border-line">
          {[
            ["读取当前训练", "用已完成组和当前进度判断哪些动作还没开始。无法确定哪台器械被占用时，先问一个具体问题。"],
            ["预览剩余安排", "逐项展示建议跳过、重排或替换的动作，以及调整原因、估计用时和「仅本次」的作用范围。"],
            ["确认后应用", "点击应用时重新检查训练进度。期间如果用户又完成了一组，旧提案失效，按新进度重新生成。"],
            ["保留撤销机会", "应用后，如果训练没有继续推进，可以撤销本次变更。长期计划与已完成记录始终保留。"],
          ].map(([label, body]) => (
            <div key={label} className="grid gap-2 py-4 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-8">
              <dt className="font-semibold">{label}</dt>
              <dd className="leading-7 text-muted">{body}</dd>
            </div>
          ))}
        </dl>
      </section>
    </ProductCase>
  );
}
