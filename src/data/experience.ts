export type ExperienceMetric = {
  value: string;
  label: string;
  note: string;
};

export type LabeledText = {
  label: string;
  text: string;
};

export type DeepDive = {
  title: string;
  items: LabeledText[];
};

type TopicBase = {
  id: string;
  badge: string;
  title: string;
  logo?: string;
  subtitle: string;
  deepDive?: DeepDive;
};

export type MigrationPlatform = {
  id: string;
  name: string;
  subtitle: string;
  logo: string;
  roleBadge: string;
  targetLogo: string;
  targetName: string;
  description: string;
};

export type MigrationBoundary = {
  label: string;
  tone: "accent" | "neutral" | "muted";
  items: string;
};

export type MigrationTopic = TopicBase & {
  kind: "migration";
  problem: string;
  pipeline: string[];
  platforms: MigrationPlatform[];
  boundaries: MigrationBoundary[];
};

export type CapabilityTier = {
  id: string;
  task: string;
  tierLabel: string;
  question: string;
  scenario: string;
};

export type FdeStep = {
  step: string;
  title: string;
  text: string;
};

export type MigraqTopic = TopicBase & {
  kind: "migraq";
  problem: string;
  sixSteps: string[];
  caseTitle: string;
  assetSources: string;
  productThinking: string;
  tiers: CapabilityTier[];
  responsibility: string;
  fdeFlow: FdeStep[];
};

export type TraceLayer = {
  id: string;
  label: string;
  scope: string;
  caseValue: string;
};

export type AnknowTopic = TopicBase & {
  kind: "anknow";
  problem: string;
  traceLayers: TraceLayer[];
  traceCase: { title: string; conclusion: string };
  retest: string;
  plan: string;
};

export type OrchestrationPath = {
  id: string;
  label: string;
  hint: string;
  trigger: string;
  handling: string;
  example: LabeledText[];
};

export type OrchestrationTopic = TopicBase & {
  kind: "orchestration";
  problem: string;
  pipeline: string[];
  paths: OrchestrationPath[];
};

export type InsightCard = {
  id: string;
  title: string;
  subtitle: string;
  items: (LabeledText & { tone?: "accent" | "neutral" })[];
};

export type GateTopic = TopicBase & {
  kind: "gate";
  problem: string;
  pipeline: string[];
  cards: InsightCard[];
};

export type PipelineStage = {
  id: string;
  label: string;
  input: string;
  action: string;
  output: string;
};

export type DataPipelineTopic = TopicBase & {
  kind: "data-pipeline";
  problem: string;
  stages: PipelineStage[];
  stats: { value: string; label: string }[];
  feedback: string;
};

export type CompareOption = {
  id: string;
  label: string;
  caption: string;
  chosen: boolean;
  rows: LabeledText[];
  verdict: string;
};

export type CompareTopic = TopicBase & {
  kind: "compare";
  problem: string;
  pipeline: string[];
  constraints?: string[];
  compareLabel: string;
  options: CompareOption[];
  cards: InsightCard[];
};

export type ExperienceTopic =
  | MigrationTopic
  | MigraqTopic
  | AnknowTopic
  | OrchestrationTopic
  | GateTopic
  | DataPipelineTopic
  | CompareTopic;

export type ExperienceItem = {
  id: string;
  brand: "tencent" | "meituan" | "midea";
  isPlaceholder: boolean;
  slotLabel: string;
  company: string;
  department: string;
  role: string;
  period: string;
  logo: string;
  subLogo?: string;
  summary: string;
  metrics: ExperienceMetric[];
  topics: ExperienceTopic[];
  tags: string[];
};

const WORKBUDDY_LOGO = "/images/logos/workbuddy.svg";

export const experiences: ExperienceItem[] = [
  {
    id: "tencent-tech-pm",
    brand: "tencent",
    isPlaceholder: false,
    slotLabel: "01 · 腾讯技术产品",
    company: "腾讯",
    department: "云产品技术支持部",
    role: "技术产品实习生",
    period: "2026.07 – 2026.10",
    logo: "/images/logos/tencent.png",
    subLogo: "/images/logos/tencent-cloud.svg",
    summary:
      "负责 Agent 跨平台迁移、企业 AI 应用场景图谱及多 Agent 平台测评。",
    metrics: [
      { value: "3–5 min", label: "单次迁移耗时", note: "由 20–30 分钟大幅压缩" },
      {
        value: "1000+ 家 / 2000+ 次",
        label: "服务客户 / 专家调用",
        note: "Skill 版与 WorkBuddy 迁移专家累计",
      },
      { value: "10+ 项", label: "平台需求上线", note: "AnKnow 迭代与灯塔运营看板接入" },
    ],
    topics: [
      {
        kind: "migration",
        id: "workbuddy-migration",
        badge: "01",
        title: "WorkBuddy 跨平台迁移",
        logo: WORKBUDDY_LOGO,
        subtitle: "WorkBuddy 已上线「Agent 迁移专家」，通过一个 Skill 统一支持 Claude、Codex、Gemini CLI 等平台的资产迁移。",
        problem:
          "B 端企业与重度用户切换 Agent 平台时，原有规则、Skill、MCP 与历史工作区难以复用，手动重配耗时且易中断业务。",
        pipeline: ["8 类资产盘点", "四分类迁移边界", "SKILL + Refs + Scripts", "Dry-run 与实机校验"],
        platforms: [
          {
            id: "codex",
            name: "Codex",
            subtitle: "OpenAI Codex CLI",
            logo: "/images/logos/codex.svg",
            roleBadge: "独立研发",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy",
            description: "Codex 的项目规则、自定义 Skill、MCP 配置和历史会话均可迁入 WorkBuddy。Excel 分析 Skill 的模板路径修正后，已用已知结果的样表验证计算和报告生成。",
          },
          {
            id: "gemini-cli",
            name: "Gemini CLI",
            subtitle: "Google Gemini 生态",
            logo: "/images/logos/gemini-cli.svg",
            roleBadge: "独立研发",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy",
            description: "迁移工具将 Gemini CLI 的指令和插件配置转换为 WorkBuddy 支持的格式，并提示需要补齐的依赖。",
          },
          {
            id: "claude",
            name: "Claude",
            subtitle: "Claude Code / Cowork",
            logo: "/images/logos/claude.svg",
            roleBadge: "统一入口融合",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy",
            description: "Claude 原有的迁移能力已接入 WorkBuddy 迁移专家。选择 Claude 后，专家会调用对应的 Skill。",
          },
          {
            id: "trae",
            name: "Trae",
            subtitle: "AI 编码工作台",
            logo: "/images/logos/trae.svg",
            roleBadge: "生成框架扩展",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy",
            description: "Trae 迁移沿用通用流程，通过目录映射将项目规则和自定义技能迁入 WorkBuddy。",
          },
          {
            id: "hermes",
            name: "Hermes",
            subtitle: "Hermes Agent",
            logo: "/images/logos/hermes.svg",
            roleBadge: "生成框架扩展",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy",
            description: "Hermes 的配置和历史资产使用独立的映射规则，仅在选择 Hermes 时加载。",
          },
          {
            id: "workbuddy-enterprise",
            name: "WorkBuddy 跨端",
            subtitle: "个人版 → 企业版 · 跨设备 · VPC",
            logo: WORKBUDDY_LOGO,
            roleBadge: "ToB 合规承接",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy 企业空间",
            description: "从个人版转到企业版或更换设备时，迁移专家会核对账号、会话和工作目录的对应关系，避免重复导入。",
          },
        ],
        boundaries: [
          {
            label: "无损迁移",
            tone: "accent",
            items: "会话正文 · 工具调用记录 · 文件快照 · 用户自有 Skill · cwd 项目归属",
          },
          {
            label: "等效替代",
            tone: "neutral",
            items: "Browser / ImageGen / 文档运行时等内置工具，匹配 WorkBuddy 能力或 MCP",
          },
          {
            label: "需要重建",
            tone: "neutral",
            items: "会话 JSONL 事件注册 · 工作区注册 · 自动化任务 · MCP 连接与鉴权",
          },
          {
            label: "明确不迁",
            tone: "muted",
            items: "运行缓存 · 本地日志 · 界面偏好及源平台专属桌面组件",
          },
        ],
        deepDive: {
          title: "Skill 构建四步法与 ToB 产品取舍",
          items: [
            {
              label: "Skill 构建四步法",
              text: "① 先写准头部 description 划定触发边界保路由准确；② 拆为 SKILL.md（主流程与确认卡点）+ References（按需加载各平台差异规则保上下文干净）+ Scripts（固化扫描/转换/校验确定性动作）；③ 真实复杂样本跑通并将缺依赖/路径变化/无权限转为清晰操作指引；④ 多平台向上收拢统一入口、底层独立维护。",
            },
            {
              label: "为什么企业客户不能直接让员工各自用 Codex 迁移？",
              text: "① Codex 不掌握目标端 WorkBuddy 的私有规范（规则生效层级、MCP JSON 结构、跨设备映射），临场摸索易转错格式或覆盖企业默认配置导致任务中断；② 企业成批推坐席包含大量不懂命令行的销售、运营人员及旧工具订阅到期人员，统一入口才能让员工 3–5 分钟稳妥接续工作、控制大盘交付风险。",
            },
          ],
        },
      },
      {
        kind: "migraq",
        id: "migraq-atlas",
        badge: "02",
        title: "MigraQ 企业升级图谱",
        logo: WORKBUDDY_LOGO,
        subtitle: "企业迁入 WorkBuddy 后，员工已经能用 AI 处理零散任务，团队负责人还需要判断哪些用法值得推广。MigraQ 将企业 AI 落地六步法整理成可按行业、岗位和转型阶段筛选的场景卡。售前点击卡片即可带着任务打开 WorkBuddy 演示，会后客户也能从同一入口自行试用。",
        problem:
          "客户迁入 WorkBuddy 后常卡在“个人会简单对话，但团队不知如何沉淀标准流程、何时接入企业知识库与经营系统”的冷启动阶段。",
        sixSteps: [
          "01 个人提效",
          "02 团队协同",
          "03 连接知识库",
          "04 接入经营系统",
          "05 深度定制",
          "06 人机边界重构",
        ],
        caseTitle: "销售团队怎么选场景",
        assetSources: "常用场景复用 WorkBuddy 现有的提示词、Skill 和专家配置。招投标等复杂场景来自脱敏后的售前案例。盘点发现的缺口由团队补充，例如用于编写客户背调流程的 SOP 搭建 Skill。",
        productThinking:
          "团队已经沉淀了企业 AI 落地六步法，但销售看完文档，仍然要自己判断从哪件事开始。我把场景按行业、岗位和转型阶段组织成可筛选的图谱，并负责网站的制作、部署和维护，让六步法从一份文档变成前场可以直接拿去对客演示的工具。",
        tiers: [
          {
            id: "prompt",
            task: "整理拜访纪要",
            tierLabel: "Prompt",
            question: "拜访结束后，下次要跟客户确认什么？",
            scenario: "销售把拜访笔记交给 WorkBuddy，提取客户诉求、待确认的问题和下次跟进事项。",
          },
          {
            id: "skill",
            task: "统一客户背调流程",
            tierLabel: "Skill",
            question: "新人做客户背调，具体要查什么、怎样算完成？",
            scenario: "从图谱打开 SOP 搭建 Skill 后，先确认所用工具、触发条件和常见异常，每轮最多问三个问题。生成的流程会把“核查资质”写成“在企查查核对注册资本与涉诉记录”，并附上验收清单。",
          },
          {
            id: "expert",
            task: "准备投标方案",
            tierLabel: "专家团",
            question: "收到招标书，哪些需求有案例支撑，哪些报价需要复核？",
            scenario: "需求专家拆解招标要求，方案专家通过 MCP 查询历史中标案例和报价，合规专家核对商务红线。标书初稿交给售前复核。",
          },
        ],
        responsibility: "参与场景资产建设，设计并调优 SOP 搭建 Skill，独立完成图谱网站的开发、部署和维护。",
        fdeFlow: [
          {
            step: "01",
            title: "锁定业务事",
            text: "按客户所属行业、岗位与当前转型阶段快速筛选，锁定一件具体的业务事。",
          },
          {
            step: "02",
            title: "讲清演进路径",
            text: "顺着三层导航带销售负责人看懂演进路径：个人拜访纪要 / 邮件晨报用 Prompt → 全员统一客户背景调研用带模板 Skill → 结合招标书、案例库与产品资料出方案用专家与专家团。",
          },
          {
            step: "03",
            title: "当场跑出效果",
            text: "点击场景卡片带预置任务直接拉起本地 WorkBuddy 客户端当场跑出效果，会后留给客户团队自助上手。",
          },
        ],
      },
      {
        kind: "anknow",
        id: "anknow-eval",
        badge: "03",
        title: "AnKnow 可观测与测评",
        logo: "/images/logos/anknow.png",
        subtitle: "AnKnow 是腾讯云内部的多 Agent 平台。负责 Trace 排障和批量测评两个模块的方案与交互设计，让研发和运营能查到回答出错的环节，改完配置后自行复测。",
        problem: "运营查询支付模块的高优工单，随后追问“只看还没关闭的”，结果里却出现了已关闭工单。",
        traceCase: {
          title: "工单助手为什么返回了已关闭的工单？",
          conclusion: "这次应调整工具的状态参数说明。如果参数正确、接口却返回无权限，则应检查账号授权。",
        },
        traceLayers: [
          { id: "agent", label: "Agent ID", scope: "助手版本", caseValue: "从工单助手看板选中出错时使用的配置版本，查看该版本的调用记录。" },
          { id: "session", label: "Session ID", scope: "对话上下文", caseValue: "在同一段会话里，第一问限定了支付模块和优先级，第二问才追加“未关闭”的条件。" },
          { id: "trace", label: "Trace ID", scope: "单次请求", caseValue: "打开第二次提问的执行记录，找到查询工单的工具调用。" },
          { id: "span", label: "Span ID", scope: "工具入参", caseValue: "工单接口在 100 毫秒内正常返回，但传入的状态是 closed，与用户要求的“未关闭”相反。" },
        ],
        retest: "调整参数说明后，运营可以从历史对话选题或导入 Excel，用同一批问题对比两个版本的回答、工具调用和耗时。查询照常执行；派单、关单等写操作使用模拟接口或只校验参数。遇到异常结果，可以回到对应的 Trace 复查。",
        plan: "历史对话起初缺少标准答案，一期先由运营对照结果，把符合预期的回答标为参考。二期计划用规则核对工具和参数，再用模型评估回答，把判断存疑或版本退化的题交给人工复核，并将已确认的错例加入后续回归测试。",
      },
    ],
    tags: [],
  },
  {
    id: "meituan-ai-pm",
    brand: "meituan",
    isPlaceholder: false,
    slotLabel: "02 · 美团 AI 产品",
    company: "美团",
    department: "内容安全策略",
    role: "AI 产品经理实习生",
    period: "2026.03 – 2026.07",
    logo: "/images/logos/meituan.png",
    summary:
      "参与内容安全 Agent 平台建设，负责工作流编排与资产复用设计，参与测评与上线准入。",
    metrics: [
      { value: "80+ 资产池", label: "MCP / Skill 与成熟流程", note: "两步渐进加载低成本检索复用" },
      { value: "85%+ 一致率", label: "核心场景人机判定校准", note: "规则 + LLM Judge + 专家抽检对齐" },
      { value: "双层准入门禁", label: "单 Skill + Flow N+1", note: "权限边界与误处罚一票否决" },
    ],
    topics: [
      {
        kind: "orchestration",
        id: "meituan-orchestration",
        badge: "01",
        title: "主 Agent 编排与资产复用",
        subtitle: "一句自然语言需求 → 先找现成资产，再决定复用、改造、融合或新建",
        problem:
          "产运跨机审、人审、处置多系统搭治理流程靠人工配置或研发排期慢；而平台已有 80+ 工具与存量流程，完整配置极长，盲目新建既慢又浪费现成 SOP。",
        pipeline: ["摘要初筛 / 画布框选直跳", "按需读节点分支与字段", "复用 / 改造 / 融合 / 新建", "缺口标注与画布草稿局部纠偏"],
        paths: [
          {
            id: "fuse",
            label: "融合",
            hint: "典型场景",
            trigger: "需求横跨多条存量流程，单条流程都只覆盖其中一段。",
            handling:
              "分别锁定可复用的流程片段，保留各自已验证的分支逻辑，在衔接处补齐缺失字段并显式标注缺口，生成画布草稿供用户确认。",
            example: [
              { label: "用户需求", text: "“帮我搭一条商家图片审核流程，不确定的交给人工，确认违规后再处置”" },
              { label: "锁定资产", text: "摘要初筛命中「图片审核」+「违规处置」两条存量流程，再按需读取节点分支与字段" },
              { label: "保留逻辑", text: "沿用图片审核流程中已验证的“不确定转人工”分支，不重新设计" },
              { label: "缺口标注", text: "处置流程需要的「商家 ID」字段在审核流程输出中缺失，标注为待补字段而不是静默跳过" },
              { label: "局部纠偏", text: "用户追加“这次先只输出审核结果，暂不接处置”：只裁掉处置尾段，已确认的审核节点原样保留" },
            ],
          },
          {
            id: "reuse",
            label: "复用",
            hint: "零改动",
            trigger: "存量流程的节点、分支与输出字段已完全满足需求。",
            handling: "直接引用现成流程并展示来源与关键节点，不重复新建，避免同一 SOP 在平台上出现多个分叉版本。",
            example: [
              { label: "用户需求", text: "“搭一条商家图片审核流程，不确定的转人工”" },
              { label: "命中结果", text: "摘要初筛命中「图片审核」流程，节点与“不确定转人工”分支均已覆盖" },
              { label: "输出", text: "直接引用并展示来源，用户确认后即可使用" },
            ],
          },
          {
            id: "adapt",
            label: "改造",
            hint: "局部修改",
            trigger: "存量流程主体一致，只是阈值、分支或输出字段与需求不同。",
            handling: "以存量流程为底稿，只改动有差异的节点，其余节点与已验证分支保持原样，并在画布上高亮改动范围。",
            example: [
              { label: "用户需求", text: "“用现有的图片审核流程，但结果里要额外带上命中原因”" },
              { label: "改动范围", text: "仅调整输出节点的字段配置，审核与转人工节点保持不变" },
              { label: "输出", text: "画布草稿高亮被改动的节点，便于用户核对" },
            ],
          },
          {
            id: "create",
            label: "新建",
            hint: "兜底",
            trigger: "资产池中没有相近流程，摘要初筛匹配度低。",
            handling: "从原子 MCP / Skill 组装新流程，工具缺失处标注为能力缺口，草稿与发布解耦，由用户确认后再发布。",
            example: [
              { label: "用户需求", text: "一个资产池里尚无对应流程的新治理场景" },
              { label: "组装方式", text: "按需读取相关工具说明，用原子能力拼出节点与分支" },
              { label: "输出", text: "带缺口标注的画布草稿，不直接发布上线" },
            ],
          },
        ],
        deepDive: {
          title: "两阶段渐进式披露与画布协同设计",
          items: [
            {
              label: "第一阶段只读摘要，第二阶段才读节点细节",
              text: "80+ 资产的完整配置一次性塞进上下文既贵又容易让模型抓错重点。主 Agent 先只看每个资产的摘要做初筛，锁定候选后再按需读取节点分支与字段，以较低成本完成检索复用。",
            },
            {
              label: "画布框选直接跳过初筛",
              text: "用户已经在画布上框选了想用的流程时，说明意图已经明确，主 Agent 直接进入第二阶段读取细节，不再做一轮摘要筛选。",
            },
            {
              label: "草稿与发布解耦",
              text: "主 Agent 产出的只是画布草稿，用户可以用自然语言或直接在画布上局部纠偏，确认后才发布，避免模型的一次误判直接影响线上治理流程。",
            },
          ],
        },
      },
      {
        kind: "gate",
        id: "meituan-eval-agent",
        badge: "02",
        title: "分层评测与 Eval Agent 配置",
        subtitle: "单 Skill 准入 + Flow N+1 回归双层门禁，Eval Agent 从原始需求出题",
        problem:
          "新接入功能相近的审核 Skill 可能带偏存量路由，且若顺着已生成的 Flow 出测试题，Flow 漏画的人审分支也会同步漏测，存在误罚商家高风险。",
        pipeline: ["单 Skill 准入 + Flow N+1 回归", "SOP 拆解 × 历史异常补齐", "Eval Agent 轻量三件套出题", "一票否决 vs 质量诊断分级"],
        cards: [
          {
            id: "admission",
            title: "双层准入与二元分级标准",
            subtitle: "先单点准入，再放进流程整体回归",
            items: [
              { label: "单 Skill 准入", text: "新 Skill 单独验证能力边界、权限范围与输出格式，达标后才允许接入编排。" },
              {
                label: "Flow N+1 集成回归",
                text: "把新 Skill 放进已有 Flow 后整体回归，检查它是否抢走了存量 Skill 的路由，或改变了原有分支走向。",
              },
              {
                label: "一票否决红线",
                text: "越权调用、误处罚商家、跳过必经人审等任一命中即不准入，不与其他得分相互抵消。",
                tone: "accent",
              },
              { label: "质量诊断项", text: "表述完整度、格式规范等记录为诊断问题，用于排定迭代优先级，不阻断上线。" },
            ],
          },
          {
            id: "eval-agent",
            title: "Eval Agent 轻量配置三件套",
            subtitle: "不顺着 Flow 出题，而是回到业务源头",
            items: [
              {
                label: "固定四份输入",
                text: "原始业务需求、业务 SOP、当前 Flow 结构与历史异常案例；四份冲突时以原始业务需求为最高优先级，避免 Flow 漏画的分支被同步漏测。",
              },
              {
                label: "系统提示词定三类发散规则",
                text: "围绕正常主路径、边界模糊样本、历史异常与红线场景三类方向发散出题，覆盖面可控。",
              },
              {
                label: "Few-shot 定死输出表头",
                text: "示例固定测试题的输出表头，必须写明必经步骤与禁止动作，让测试题可以直接进入判定。",
              },
            ],
          },
        ],
        deepDive: {
          title: "为什么不做综合加权总分而做二元红线分级？",
          items: [
            {
              label: "加权总分会掩盖红线",
              text: "一个 Skill 可能在格式、完整度上得分很高，但只要误罚一次商家就不能上线。加权平均会把这类致命问题稀释成“总分略降”，二元红线则让它直接不准入。",
            },
            {
              label: "二元检查点更容易对齐",
              text: "“是否跳过人审”这类是 / 否判断，业务、研发与评测模型更容易给出一致结论；打分区间则容易因人而异，难以作为验收口径。",
            },
            {
              label: "诊断项负责指导迭代",
              text: "非红线问题保留为质量诊断项，按出现频次排序，告诉团队下一轮先改什么，而不是卡住发布。",
            },
          ],
        },
      },
      {
        kind: "gate",
        id: "meituan-sandbox-gate",
        badge: "03",
        title: "沙箱混合判定与回归门禁",
        subtitle: "处置动作只在隔离沙箱里跑，三层判定兜住“调用正常但结论被改写”",
        problem:
          "商家下架与处罚不可直接在线上环境试跑，且存在“接口调用本身正常，但 Agent 最终总结篡改工具结论原意”的隐蔽偏差。",
        pipeline: ["隔离沙箱模拟处置接口", "规则 + LLM Judge + 专家校准", "多次 Trial 观测 Pass^k", "Trace 定首偏步与回归门禁"],
        cards: [
          {
            id: "hybrid-judge",
            title: "隔离沙箱与三层混合判定",
            subtitle: "能用规则判的不交给模型，模型判的再由专家校准",
            items: [
              {
                label: "隔离沙箱",
                text: "下架、处罚等处置接口在沙箱中模拟执行，只记录调用与参数，不触达真实商家。",
              },
              { label: "程序规则", text: "校验工具调用顺序、关键参数与必经人审节点等可以确定判断的项目。" },
              {
                label: "LLM Judge",
                text: "核对最终总结是否忠于工具结论，例如捕捉把“疑似违规”改写成“已确认违规”的偏差。",
                tone: "accent",
              },
              { label: "专家校准", text: "专家抽检与 Judge 结论对齐，核心场景人机判定一致率提升至 85%+ 后再放量使用。" },
            ],
          },
          {
            id: "pass-k",
            title: "Pass^k 稳定性观测与准入门禁",
            subtitle: "一次通过不代表稳定，k 次全过才算",
            items: [
              { label: "多次 Trial", text: "同一测试题重复运行多次，观测 Pass^k，暴露偶发的路由抖动与总结偏差。" },
              {
                label: "Trace 定首偏步",
                text: "失败样本沿 Trace 找到第一个偏离预期的步骤，区分是路由、参数还是总结出了问题。",
              },
              {
                label: "回归门禁",
                text: "红线项零容忍，修复后的失败样本补入回归集，回归通过才允许发布。",
                tone: "accent",
              },
            ],
          },
        ],
        deepDive: {
          title: "评测可信度校准与上线门禁闭环",
          items: [
            {
              label: "先校准评测，再相信评测",
              text: "LLM Judge 上线前先用专家标注样本对齐，一致率达标前它只做辅助参考；达标后才用于大规模判定，专家改为抽检。",
            },
            {
              label: "为什么看 Pass^k 而不是单次通过率",
              text: "处置类 Agent 偶发一次误判就可能误罚商家。要求多次运行全部通过，才能把“碰巧答对”和“稳定答对”区分开。",
            },
            {
              label: "门禁闭环",
              text: "失败样本 → Trace 定位首偏步 → 修复 → 补入回归集 → 下次发版自动回归，同类问题不会在后续版本里悄悄复发。",
            },
          ],
        },
      },
    ],
    tags: ["Vibe Agent", "渐进式披露", "Eval Agent", "N+1 回归", "Pass^k", "混合判定门禁"],
  },
  {
    id: "midea-ai-research",
    brand: "midea",
    isPlaceholder: false,
    slotLabel: "03 · 美的算法工程",
    company: "美的集团",
    department: "AI 研究院",
    role: "算法工程师实习生",
    period: "2025.06 – 2025.12",
    logo: "/images/logos/midea.png",
    summary:
      "面向工业知识问答场景，开展 RAG 检索优化、模型微调与边缘端部署。",
    metrics: [
      { value: "69.13%", label: "首条答案命中率", note: "由 54.92% 提升 +14.21pp · Recall@10 77.54%" },
      { value: "5× / ~2GB", label: "推理提速与显存占用", note: "微调 0.6B 替代 4B 落地边缘端" },
      { value: "3.1万 / 6000题", label: "合成 QA 与离线评测集", note: "覆盖 7 类意图 · SCI 一区一作在审" },
    ],
    topics: [
      {
        kind: "data-pipeline",
        id: "midea-data-pipeline",
        badge: "01",
        title: "数据管线与 7 类意图评测集",
        subtitle: "从原始工业文档到可信训练数据与离线评测集",
        problem:
          "工厂内网的工业安全文档缺少现成问答数据，直接人工标注成本高、覆盖窄，也无法支撑按意图拆分的离线评测。",
        stages: [
          {
            id: "parse",
            label: "原始文档解析",
            input: "工业安全标准、规程等原始文档",
            action: "解析版面与条款结构，保留章节层级与条款编号",
            output: "结构化的条款文本，作为合成与检索的统一语料",
          },
          {
            id: "synthesize",
            label: "大模型合成问答",
            input: "结构化条款文本",
            action: "按意图类型设计合成提示，让大模型围绕条款生成问答对",
            output: "覆盖多种提问方式的候选 QA",
          },
          {
            id: "judge",
            label: "LLM Judge 质检过滤",
            input: "候选 QA",
            action: "检查答案是否忠于原条款、问题是否可回答，过滤低质与幻觉样本",
            output: "通过质检的 QA 数据",
          },
          {
            id: "review",
            label: "人工抽检",
            input: "通过质检的 QA 数据",
            action: "人工抽检校准质检标准，问题样本反馈回合成与质检环节",
            output: "3.1 万条高质量 QA 与 7 类意图 6000 题离线评测集",
          },
        ],
        stats: [
          { value: "3.1 万条", label: "高质量合成 QA" },
          { value: "6000 题", label: "离线评测集" },
          { value: "7 类", label: "意图覆盖" },
        ],
        feedback: "评测中的 Badcase 按意图类型归因，回流到合成提示与质检标准，形成数据飞轮。",
        deepDive: {
          title: "合成数据质检与评测集设计取舍",
          items: [
            {
              label: "为什么合成之后还要两道质检",
              text: "大模型合成的问答容易出现答案偏离原条款的幻觉。LLM Judge 负责大批量初筛，人工抽检负责校准 Judge 的判断标准，两者结合才能在规模与可信度之间取得平衡。",
            },
            {
              label: "评测集按意图拆分",
              text: "把 6000 题按 7 类意图组织，能看出模型在哪类问题上掉分，Badcase 归因也能直接对应到具体的合成环节。",
            },
          ],
        },
      },
      {
        kind: "compare",
        id: "midea-ssjft",
        badge: "02",
        title: "KG 引导 SS-JFT 联合微调",
        subtitle: "用知识图谱把层级与互斥规则显式注入检索模型",
        problem:
          "工业安全标准的术语与编号高度相似，但对应规则可能相互排斥；仅靠语义相似度检索，容易把相近但不适用的条款排在前面。",
        pipeline: ["构建标准知识图谱", "抽取层级与互斥关系", "结构—语义联合微调", "离线评测验证"],
        compareLabel: "检索方式对照",
        options: [
          {
            id: "semantic",
            label: "通用语义检索",
            caption: "仅依赖文本相似度",
            chosen: false,
            rows: [
              { label: "检索依据", text: "文本语义相似度" },
              { label: "相似术语 / 编号", text: "表述接近的条款容易被一起召回，排序难以区分" },
              { label: "互斥规则", text: "没有显式约束，可能召回不适用的条款" },
            ],
            verdict: "相似术语误召回是首条命中率上不去的主要原因。",
          },
          {
            id: "ssjft",
            label: "KG 引导 SS-JFT",
            caption: "结构 + 语义联合微调",
            chosen: true,
            rows: [
              { label: "检索依据", text: "语义相似度 + 知识图谱中的层级结构" },
              { label: "相似术语 / 编号", text: "借助所属标准与章节层级区分表述相近的条款" },
              { label: "互斥规则", text: "互斥关系在训练中显式注入，降低误召回" },
            ],
            verdict: "首条答案命中率 54.92% → 69.13%（+14.21pp），Recall@10 达到 77.54%。",
          },
        ],
        cards: [
          {
            id: "injection",
            title: "知识图谱引导的规则注入",
            subtitle: "把文档里隐含的结构变成训练信号",
            items: [
              { label: "层级结构", text: "标准、章节与条款的隶属关系作为结构信号，帮助模型区分编号相近的条款。" },
              { label: "互斥规则", text: "图谱中的互斥关系显式注入训练，让模型学会不把相互排斥的条款同时排在前面。", tone: "accent" },
              { label: "联合优化", text: "结构目标与语义目标联合微调，在保留语义理解的同时补上结构约束。" },
            ],
          },
        ],
        deepDive: {
          title: "为什么选择微调而不是只调 Prompt 或换更大模型",
          items: [
            {
              label: "问题出在检索排序",
              text: "误召回发生在检索阶段，生成端的 Prompt 再怎么改，也拿不到被排在后面的正确条款。",
            },
            {
              label: "更大的模型放不进边缘端",
              text: "工厂内网部署受显存与时延约束，换更大的模型不可行；把领域规则注入轻量模型，才能同时满足效果与部署条件。",
            },
          ],
        },
      },
      {
        kind: "compare",
        id: "midea-edge-deploy",
        badge: "03",
        title: "0.6B 边缘端取舍与离线部署",
        subtitle: "工厂内网纯离线、低时延、显存有限，在约束下选模型",
        problem: "工厂内网要求纯离线运行，问答需要低时延响应，而边缘端可用显存有限，通用大模型难以直接落地。",
        pipeline: ["明确部署约束", "4B vs 0.6B 对比评测", "SS-JFT 微调 0.6B", "边缘端离线 Demo"],
        constraints: ["工厂内网纯离线", "低时延响应", "边缘端显存有限"],
        compareLabel: "模型方案对照",
        options: [
          {
            id: "4b",
            label: "4B 模型",
            caption: "原方案",
            chosen: false,
            rows: [
              { label: "推理速度", text: "基准 1×" },
              { label: "显存占用", text: "难以放进边缘端有限显存" },
              { label: "部署形态", text: "难以满足纯离线边缘端部署" },
            ],
            verdict: "能力够用，但时延与显存不满足现场部署条件。",
          },
          {
            id: "0-6b",
            label: "0.6B + SS-JFT 微调",
            caption: "最终方案",
            chosen: true,
            rows: [
              { label: "推理速度", text: "约 5× 提速" },
              { label: "显存占用", text: "约 2GB" },
              { label: "部署形态", text: "边缘端离线 Demo 部署" },
              { label: "首条命中率", text: "54.92% → 69.13%（+14.21pp）· Recall@10 77.54%" },
            ],
            verdict: "用领域微调补齐小模型的能力差距，换来可落地的时延与显存。",
          },
        ],
        cards: [
          {
            id: "paper",
            title: "成果沉淀",
            subtitle: "工程落地与研究产出并行",
            items: [
              { label: "离线部署", text: "微调后的 0.6B 模型完成边缘端离线 Demo 部署。" },
              { label: "论文", text: "第一作者论文投稿 SCI 一区期刊，目前在审。", tone: "accent" },
            ],
          },
        ],
        deepDive: {
          title: "算法工程经历对 AI 产品经理的底层加成",
          items: [
            {
              label: "判断问题该在哪一层解决",
              text: "亲手做过检索微调，能分辨效果问题出在数据、检索还是生成，避免把所有问题都丢给 Prompt 或更大的模型。",
            },
            {
              label: "把成本与约束放进方案",
              text: "经历过 4B 与 0.6B 的取舍，写方案时会把时延、显存与部署环境当作和效果同等重要的约束。",
            },
            {
              label: "用评测说话",
              text: "从合成数据、质检到按意图拆分的离线评测，形成了先建评测再做优化的习惯，这也是后来在平台侧做分层评测与门禁的基础。",
            },
          ],
        },
      },
    ],
    tags: ["RAG 检索优化", "SS-JFT 微调", "知识图谱", "合成数据飞轮", "0.6B 边缘部署", "SCI 一区在审"],
  },
];
