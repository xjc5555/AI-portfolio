import type { Project } from "@/lib/projects";
import { ProductCase, type NextProject, type Scene } from "./ProductCase";

const scenes: Scene[] = [
  {
    title: "从一份能改的需求开始",
    intro: "选择报名表模板后，用户可以直接在示例需求里补充活动信息。",
    images: [["start", "选择表单流程原型后，输入框填入可编辑的报名需求", 55]],
    notes: [["场景示例", "答题、待办、表单分别展示三种交互。点选只填入文字，用户可以先读、先改。"], ["确认后生成", "把活动改成周末骑行，补上集合地点、骑行经验和报名凭证，再点击「开始创作」。"]],
  },
  {
    title: "把最大的一块空间留给试用",
    intro: "左侧保留原始需求，右侧直接试填报名表，方便对照需求边试边改。",
    images: [["first", "初版工作台，左侧是需求，右侧是带山景插画的骑行报名页", 89]],
    notes: [["对照需求", "逐项核对日期、地点和姓名。初版字段纵向排列，提交按钮落在首屏之外，下一轮便要求改成两列。"], ["切换预览", "在自适应、桌面和手机尺寸之间切换。需要排查实现细节时，再打开代码面板。"]],
  },
  {
    title: "生成时，告诉用户现在走到哪一步",
    intro: "左侧显示生成进度和耗时，右侧提示何时可以试用。",
    images: [["progress", "生成初版时的阶段进度、计时和等待画布", 0]],
    notes: [["显示当前阶段", "生成初版、基础检查、整理结果依次显示。出现问题时，流程中会增加修复步骤。"], ["允许中止", "需求写错时可以停止生成。只有拿到完整候选，画布才会切换到可试用的网页。"]],
  },
  {
    title: "两次修复后，仍有问题怎么办？",
    intro: "加入人数上限和姓名校验后，页面能启动，但两轮自动修复后仍有待处理项。",
    images: [["done", "自动修复达到两次上限，左下角提示保留候选，右侧展开执行详情", 0]],
    notes: [["给修复设上限", "两次尝试后停止自动重试，保留完整候选和问题提示。用户可以检查当前效果，再决定怎样改。"], ["说明检查范围", "执行详情分别列出文档结构、运行限制和启动观察。启动时没有捕获异常，不能证明提交按钮一定有效。"]],
  },
  {
    title: "新版本准备好了，旧页面先别动",
    intro: "生成报名统计栏时，旧表单仍可试用，用户可以自行决定何时切换。",
    images: [["next", "新候选就绪，旧预览保持可用，点击查看候选版本后再切换", 92],["history", "从版本栏查看早期的双列表单，并可恢复为当前版本", 78]],
    notes: [["查看与采用分开", "先查看新候选，核对统计栏和表单，再采用它作为下一轮修改的起点。"], ["恢复也留记录", "选回旧版后点击「恢复为当前」，工作台会新增一条恢复记录。之后仍能找回带统计栏的版本。"]],
  },
  {
    title: "用一次真实提交验收报名流程",
    intro: "第 5 版只在下载后能生成凭证。修改提交按钮后，我重新测试了预览和下载两个入口。",
    images: [["check", "检查功能面板，按版本记录各项操作是否符合预期", 75],["pass", "第 8 版预览提交后显示报名凭证，名额由 20 减为 19", 84]],
    notes: [["逐项试用", "检查面板按版本记录结果。没有试过的功能保留未确认状态，用户仍可下载当前查看的版本。"], ["核对交付结果", "第 8 版在工作台和下载的 HTML 中都生成了凭证。各提交一名新手后，两边都显示已报名 1 人、剩余 19 人。"]],
  },
  {
    title: "把可复用的规则和外部资料分开",
    intro: "常用的交互规范存为 Skill，项目专属资料通过 MCP 按需获取。",
    images: [["rules", "Skill 管理中的交互完整性规范与版本", 50],["mcp", "MCP 连接管理要求先与本地服务配对", 50]],
    notes: [["Skill · 固定规范", "可以导入 Markdown 或编辑本地规范。选定版本后，同一轮生成、检查和修复沿用同一份指令。"], ["MCP · 按需取用", "管理连接前先配对本地服务。这里展示的是配对入口，骑行案例没有使用外部资料。"]],
  },
];

const overview: [string, string][] = [
  ["场景与痛点", "快速验证产品想法与限时演示时，常被“生成即报错（先折腾本地环境）”和“临时改需求越改越坏”打断。"],
  ["核心思路与取舍", "主动舍弃完整 IDE 与本地构建环境，统一输出单文件 Web App（HTML/CSS/JS 内联、CDN 依赖），把最大空间留给即时试用与独立版本对比。"],
  ["AI 与交互边界", "代码生成后在隔离 iframe 真实运行，自动捕获脚本运行时异常、未处理的 Promise rejection 与外部 CDN 资源加载失败三类报错并回传自修复，最多重试 2 次；超时未修好保留上一可用版本兜底，多轮修改基于上一可运行版本增量改写并由用户决定是否采纳。"],
  ["当前状态", "已跑通从自然语言需求、自检预览、多轮改版到单文件 HTML 下载的完整原型，并整理了 5 类 50 题评测集与预设验收目标。"],
];

export function MiniCodexCase({ project, nextProject }: { project: Project; nextProject?: NextProject }) {
  return (
    <ProductCase
      project={project}
      scenes={scenes}
      coverAlt="Mini Codex 工作台与周末骑行报名原型"
      coverFocus={84}
      overview={overview}
      extraChapters={[{ id: "scene-08", title: "自修复边界与 50 题评测设计" }]}
      nextProject={nextProject}
    >
      <section id="scene-08" className="scroll-mt-20 border-t border-line py-12 sm:scroll-mt-28 sm:py-16">
        <h2 className="flex items-baseline gap-3 text-[22px] font-semibold leading-snug tracking-tight sm:gap-5 sm:text-[34px]">
          <span className="shrink-0 font-mono tabular-nums text-muted">08</span>
          <span>自修复边界与 50 题评测设计</span>
        </h2>
        <p className="mt-4 text-base leading-8 text-muted sm:text-lg">
          自建覆盖 5 类单文件 Web App 场景、每类 10 题共 50 题评测集；每题按“1 轮首次生成 + 2 轮连续修改”实测运行自修复与多轮功能保留率（以下为预设调优验收标准，非线上大盘均值）。
        </p>
        <dl className="mt-7 divide-y divide-line border-y border-line">
          {[
            ["三类异常捕获与兜底", "在隔离 iframe 中捕获脚本运行异常、未处理 Promise rejection 与外部 CDN 资源加载失败，回传堆栈最多自动修复 2 次；超时或未修好保留上一可用版本。"],
            ["5 类原型场景（共 50 题）", "① 效率小工具（番茄钟、拖拽看板、JSON 格式化）；② 数据看板原型（时间筛选、ECharts / Chart.js 外部 CDN 加载验证）；③ 后台配置台与多步表单（条件校验、弹窗编辑与筛选）；④ Canvas 动态交互与轻量小游戏（2048、抽奖转盘、贪吃蛇坐标与空指针检查）；⑤ 本地文件解析与异步模拟工具页（CSV 统计、防抖搜索与 Promise rejection 覆盖）。"],
            ["连续两轮修改测法", "以“带时间筛选和柱状图的销售看板”为例：跑通后第 1 轮追改“加地区筛选下拉框”，第 2 轮要求“改深色主题并增加导出按钮”；三轮跑完后除验证新导出功能，还要回点最初的时间筛选和地区下拉框确认老功能完整保留。"],
            ["三项验收标准（预设目标）", "页面成功运行率 ≥ 90%、报错自动修复率 ≥ 60%、多轮连续修改原有功能保留率 ≥ 85%。"],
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
