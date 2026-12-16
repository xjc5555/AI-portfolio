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
  lead: string;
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
  productThinking: string;
  tiers: CapabilityTier[];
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
  pipeline: string[];
  traceLayers: TraceLayer[];
  traceCase: { title: string; conclusion: string };
  retest: string;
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
  subBrand?: string;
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
        subtitle:
          "核心标准是“迁完之后用户手头的活能直接接着干”。一个 Skill 统一迁入规则、Skill、MCP 与历史工作区，单次从 20–30 分钟缩短到 3–5 分钟；Skill 版累计服务 1000+ 家客户，WorkBuddy 迁移专家调用 2000+ 次。",
        lead: "用一个统一入口把外部 Agent 平台的规则、Skill、MCP 和历史工作区迁入 WorkBuddy，迁完手头的活直接接着干。",
        problem:
          "换平台若只拷静态配置，写死的旧路径、规则作用域、MCP 鉴权和本地目录会对不上。上线后单次迁移从 20–30 分钟压到 3–5 分钟，Skill 版服务 1000+ 家客户，内置迁移专家调用 2000+ 次。",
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
            description:
              "规则分清全局级和项目级，冲突项列出确认。Skill 改掉写死的旧路径并检查依赖，Excel 分析 Skill 改完模板路径后，用已知结果样表验过计算和报告；MCP 从 TOML 转成 JSON，重新鉴权后实际调接口确认连通。",
          },
          {
            id: "gemini-cli",
            name: "Gemini CLI",
            subtitle: "Google Gemini 生态",
            logo: "/images/logos/gemini-cli.svg",
            roleBadge: "独立研发",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy",
            description: "指令和插件转成 WorkBuddy 的格式，并点名缺依赖或仍指向旧电脑的路径。",
          },
          {
            id: "claude",
            name: "Claude",
            subtitle: "Claude Code / Cowork",
            logo: "/images/logos/claude.svg",
            roleBadge: "统一入口融合",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy",
            description: "原有迁移能力已接进迁移专家，选中 Claude 后调用对应 Skill，按同一套规则作用域、路径和鉴权处理。",
          },
          {
            id: "trae",
            name: "Trae",
            subtitle: "AI 编码工作台",
            logo: "/images/logos/trae.svg",
            roleBadge: "生成框架扩展",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy",
            description: "沿用通用目录映射迁入项目规则和自定义技能，先分清全局级和项目级，冲突项列出确认，不直接覆盖。",
          },
          {
            id: "hermes",
            name: "Hermes",
            subtitle: "Hermes Agent",
            logo: "/images/logos/hermes.svg",
            roleBadge: "生成框架扩展",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy",
            description: "配置和历史资产用独立映射，只在选中 Hermes 时加载，会话和项目目录单独去重。",
          },
          {
            id: "workbuddy-enterprise",
            name: "WorkBuddy 跨端",
            subtitle: "个人版 → 企业版 · 跨设备 · VPC",
            logo: WORKBUDDY_LOGO,
            roleBadge: "ToB 合规承接",
            targetLogo: WORKBUDDY_LOGO,
            targetName: "WorkBuddy 企业空间",
            description: "个人版转到企业版或换设备时，核对跨设备账号、会话和本地 cwd 的对应关系并去重。",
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
              label: "Skill 三层结构",
              text: "头部 description 划定触发边界；SKILL.md 写主流程与冲突确认卡点；References 按平台存差异规则并在选定来源后加载；Scripts 固化扫描、TOML 转 JSON 和去重，原始数据只读。",
            },
            {
              label: "为什么不让员工各自用 Codex 迁移",
              text: "Codex 即使联网也不掌握 WorkBuddy 的规则层级、MCP JSON 结构和跨设备映射，很容易漏改路径或覆盖企业配置；成批推广面向大量不懂命令行的销售和运营，需要统一低门槛入口。",
            },
            {
              label: "上线复盘：重做第一版改两处",
              text: "第一版全量搬静态配置，用户迁完还要自己查失效 MCP。重做会把有效性校验前移到扫描期直接过滤失效项并列清缺鉴权服务；数据上补盯「迁入资产首次调用成功率」，按卡点反推提示。",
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
        subtitle:
          "按行业、岗位和转型阶段筛选场景卡，串起两段链路：售前 FDE 现场唤起演示打单，售后客户从同一入口自助冷启动。",
        lead: "把“企业 AI 落地六步法”做成可按行业、岗位和阶段筛选的场景图谱网站，点卡片就能带着任务拉起本地 WorkBuddy 客户端。",
        problem:
          "客户迁入后个人会简单对话，但团队负责人不知道下一步怎么沉淀标准流程。同一套图谱既供售前 FDE 现场演示，也留给客户团队会后自助上手。",
        sixSteps: [
          "01 个人提效",
          "02 团队协同",
          "03 连接知识库",
          "04 接入经营系统",
          "05 深度定制",
          "06 人机边界重构",
        ],
        caseTitle: "销售团队怎么选场景",
        productThinking:
          "团队已经沉淀了企业 AI 落地六步法，但销售看完文档，仍然要自己判断从哪件事开始。我把场景按行业、岗位和转型阶段组织成可筛选的图谱，并负责网站的制作、部署和维护，让六步法从一份文档变成前场可以直接拿去对客演示的工具。",
        tiers: [
          {
            id: "prompt",
            task: "整理拜访纪要",
            tierLabel: "Prompt",
            question: "拜访结束后，下次要跟客户确认什么？",
            scenario: "把拜访笔记交给 WorkBuddy，抽出客户诉求、待确认问题和下次跟进。",
          },
          {
            id: "skill",
            task: "统一客户背调流程",
            tierLabel: "Skill",
            question: "新人做客户背调，具体要查什么、怎样算完成？",
            scenario:
              "「SOP 搭建」Skill 先最多问 3 个并附选项，补齐触发条件、工具和常见异常；再按需加载模板，把“核查资质”写成“去企查查核对注册资本与涉诉记录”，附上“是/否”验收清单；末尾给出可复用的协作提示词。",
          },
          {
            id: "expert",
            task: "准备投标方案",
            tierLabel: "专家团",
            question: "收到招标书，哪些需求有案例支撑，哪些报价需要复核？",
            scenario: "需求专家拆招标要求，方案专家用 MCP 查历史中标和报价，合规专家核对商务红线，初稿交售前复核。",
          },
        ],
        fdeFlow: [
          {
            step: "01",
            title: "锁定业务事",
            text: "按行业、岗位和转型阶段筛出一件具体的业务事。",
          },
          {
            step: "02",
            title: "讲清演进路径",
            text: "个人纪要用 Prompt，全员背调用带模板的 Skill，投标方案用需求、方案和合规专家团。",
          },
          {
            step: "03",
            title: "当场跑出效果",
            text: "点场景卡带预置任务拉起本地 WorkBuddy，售前当场演示，会后同一入口留给客户自助上手。",
          },
        ],
        deepDive: {
          title: "场景资产来源与负责范围",
          items: [
            {
              label: "场景资产来源",
              text: "官方库和内部广场直接复用；标杆客户售前案例脱敏后补深水区；空白高频场景自建，例如 SOP 搭建 Skill。",
            },
            {
              label: "负责范围",
              text: "参与盘点并调优 SOP 搭建 Skill。图谱网站的制作、部署和维护独立完成。",
            },
          ],
        },
      },
      {
        kind: "anknow",
        id: "anknow-eval",
        badge: "03",
        title: "AnKnow 可观测与测评",
        logo: "/images/logos/anknow.png",
        subtitle: "AnKnow 是腾讯云内部的多 Agent 平台。负责 Trace 排障和批量测评两个模块的方案与交互设计，让研发和运营能查到回答出错的环节，改完配置后自行复测。",
        lead: "在内部多 Agent 平台主导 Trace 排障与沙箱批量测评，让运营自己定位偏差环节、改完配置自主回归。",
        problem: "以前回答出错看不见中间调用，改完提示词想跑一批题每次都要找研发写脚本。累计推进 10+ 项需求上线并接入灯塔运营看板。",
        pipeline: ["Agent 版本定位", "Session 上下文", "Trace 单次请求", "Span 工具入参", "沙箱批量复测"],
        traceCase: {
          title: "工单助手为什么返回了已关闭的工单？",
          conclusion:
            "这次应调整工具的状态参数说明。参数正确却无权限时，首错节点会自动展开，并把状态码译成参数格式错误、鉴权过期、下游超时等可读异常；密钥与鉴权字段默认掩码，仅创建与协作团队可见。",
        },
        traceLayers: [
          { id: "agent", label: "Agent ID", scope: "助手版本", caseValue: "在工单助手看板上选中出错时的配置版本，看这一版的调用记录。" },
          { id: "session", label: "Session ID", scope: "对话上下文", caseValue: "同一段会话里，第一问限定支付模块和高优，第二问才加上“未关闭”。" },
          { id: "trace", label: "Trace ID", scope: "单次请求", caseValue: "打开第二次提问，找到查工单的那次调用。引擎在调用前后用 Hook 异步落库，不拖慢线上。" },
          { id: "span", label: "Span ID", scope: "工具入参", caseValue: "接口 100 毫秒内正常返回，但传入状态是 closed，和“未关闭”相反。" },
        ],
        retest: "改完参数说明后，从历史对话勾选或导入 Excel，用同一批题对比两个版本的回答、调用和耗时。查询照常执行；派单、关单走模拟接口或只校验参数。异常可以跳回对应 Trace。",
        deepDive: {
          title: "上线跟进与二期规划",
          items: [
            {
              label: "二期规划 · 分层判分与错题回归",
              text: "一期由运营把合格回答标成参考。二期先用规则核对工具和参数，再用 Judge 按检查点判，人工只看退化题、边界题和抽检题，确认过的错例进回归。",
            },
            {
              label: "一期上线后的数据跟进与迭代",
              text: "模板导入流失高，多半是表头填错。于是改了校验提示，并把“从历史对话勾选导题”放到前面，导题成功率明显上来；同时按 Trace 高频报错反推配置门槛。",
            },
          ],
        },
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
    subBrand: "核心本地商业",
    department: "内容安全与策略",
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
        lead: "产运提一句自然语言需求，主 Agent 先在 80+ 存量工具与流程里找现成能力，再决定复用、改造、融合或新建。",
        problem:
          "内容安全搭一条治理流程要跨机审、人审和处置系统，找研发排期慢；把存量完整配置全塞进上下文又太长，所以拆成“先读摘要初筛、再按需读节点字段”两步。",
        pipeline: ["摘要初筛 / 画布框选直跳", "按需读节点分支与字段", "复用 / 改造 / 融合 / 新建", "缺口标注与画布草稿局部纠偏"],
        paths: [
          {
            id: "fuse",
            label: "融合",
            hint: "典型场景",
            trigger: "需求横跨多条存量流程。",
            handling: "需求横跨多条流程时，各取已验证片段，衔接处补上缺失字段并标出缺口，生成画布草稿。",
            example: [
              { label: "需求", text: "搭商家图片审核：不确定的转人工，确认违规后再处置。" },
              { label: "命中", text: "摘要命中「图片审核」和「违规处置」，再按需读节点字段。" },
              { label: "衔接", text: "沿用“不确定转人工”；处置要的商家 ID 审核输出里没有，标成待补字段。" },
              { label: "改口", text: "改口只出审核结果：裁掉处置尾段，已确认的审核节点不动。" },
            ],
          },
          {
            id: "reuse",
            label: "复用",
            hint: "零改动",
            trigger: "节点、分支和输出已经够用。",
            handling: "节点、分支和输出都对得上时，直接引用现成流程并标出来源。",
            example: [
              { label: "需求", text: "搭商家图片审核，不确定的转人工。" },
              { label: "命中", text: "「图片审核」的节点和转人工分支都已覆盖。" },
              { label: "输出", text: "直接引用并标出来源，确认后就能用。" },
            ],
          },
          {
            id: "adapt",
            label: "改造",
            hint: "局部修改",
            trigger: "主体一样，只差阈值、分支或字段。",
            handling: "主体能用、只差局部时，以存量流程为底稿，只改有差异的节点并在画布上标出。",
            example: [
              { label: "需求", text: "用现有图片审核，结果里要带上命中原因。" },
              { label: "改动", text: "只改输出字段，审核和转人工节点不动。" },
              { label: "输出", text: "画布草稿高亮改过的节点。" },
            ],
          },
          {
            id: "create",
            label: "新建",
            hint: "兜底",
            trigger: "资产池里没有相近流程。",
            handling: "没有相近流程时，用原子 MCP 和 Skill 拼新流程，缺工具处标成缺口，确认后才发布。",
            example: [
              { label: "需求", text: "资产池里还没有对应流程的新治理场景。" },
              { label: "命中", text: "摘要匹配度低，按需读工具说明来拼节点。" },
              { label: "输出", text: "带缺口标注的画布草稿，不直接发布。" },
            ],
          },
        ],
        deepDive: {
          title: "两阶段渐进式披露与画布协同设计",
          items: [
            {
              label: "摘要初筛，按需再读节点",
              text: "80+ 资产的完整配置一次塞进上下文又贵又容易抓错重点。先只看摘要初筛，锁定候选后再读节点分支和字段。",
            },
            {
              label: "画布框选跳过初筛",
              text: "用户已经在画布上框选了流程，意图明确，直接读节点细节，不再做一轮摘要筛选。",
            },
            {
              label: "HTML 原型对齐，草稿与发布解耦",
              text: "主 Agent 只出画布草稿，确认后才发布，局部改口不会直接改线上流程。可交互 HTML 原型用来和产运对体验、和研发对连线与字段。",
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
        lead: "新 Skill 接入先单测边界再进流程回归，Eval Agent 从原始业务需求出题，一票否决直接拦住越权和误处罚。",
        problem:
          "功能相近的审核 Skill 容易抢走存量路由；如果顺着已生成的 Flow 出测试题，Flow 漏画的人审分支也会一起漏测。",
        pipeline: ["单 Skill 准入 + Flow N+1 回归", "SOP 拆解 × 历史异常补齐", "Eval Agent 轻量三件套出题", "一票否决 vs 质量诊断分级"],
        cards: [
          {
            id: "admission",
            title: "双层准入与二元分级标准",
            subtitle: "先单点准入，再放进流程整体回归",
            items: [
              { label: "单 Skill 准入", text: "单独验能力边界、权限范围和输出格式，过了才允许接入编排。" },
              {
                label: "Flow N+1 集成回归",
                text: "放进已有 Flow 再整体回归，看它有没有抢走存量路由或改掉原有分支。",
              },
              {
                label: "一票否决红线",
                text: "人审已判定不违规，流程却调处罚接口：越权或误处罚直接拦住发版。",
                tone: "accent",
              },
              { label: "质量诊断项", text: "结果没错，但同一查询重复查库两次：只记诊断、用来排迭代，不卡上线。" },
            ],
          },
          {
            id: "eval-agent",
            title: "Eval Agent 出题配置",
            subtitle: "不顺着 Flow 出题，回到原始业务需求",
            items: [
              {
                label: "固定四份输入",
                text: "原始业务需求、业务 SOP、当前 Flow、历史异常。冲突时以原始需求为准，避免顺着漏画的人审分支把题也漏掉。",
              },
              {
                label: "三类发散",
                text: "按正常主路径、边界模糊样本、历史异常与红线三类出题。",
              },
              {
                label: "定死表头",
                text: "表头固定为测试场景、模拟输入、必经步骤、禁止动作、红线等级。产出候选用例草稿，由产运核对后入库。",
              },
            ],
          },
        ],
        deepDive: {
          title: "为什么不做综合加权总分而做二元红线分级？",
          items: [
            {
              label: "不打加权总分",
              text: "格式和完整度分再高，误罚一次商家就不能上线。加权平均会把致命问题稀释成“总分略降”，二元红线则直接不准入。",
            },
            {
              label: "二元检查点好对齐",
              text: "“是否跳过人审”这种是/否，业务、研发和评测模型更容易结论一致；打分区间因人而异，当不了验收口径。",
            },
            {
              label: "诊断项排迭代",
              text: "非红线按出现频次排序，告诉下一轮先改什么，不卡住发布。",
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
        lead: "下架和处罚动作只在沙箱模拟跑，靠规则、Judge 与约 200 条专家样本校准把一致率提到 85%+，核心红线跑 Pass^k。",
        problem:
          "处置类动作不能在真实商家上试跑；接口调用正常时，Agent 最后的总结仍可能把“疑似违规”改写成“已确认违规”。",
        pipeline: ["隔离沙箱模拟处置接口", "规则 + LLM Judge + 专家校准", "多次 Trial 观测 Pass^k", "Trace 定首偏步与回归门禁"],
        cards: [
          {
            id: "hybrid-judge",
            title: "隔离沙箱与三层判定",
            subtitle: "能用规则判的不交给模型",
            items: [
              { label: "隔离沙箱", text: "下架、处罚只在沙箱里模拟，记下调用和参数，不碰到真实商家。" },
              { label: "程序规则", text: "能确定的先用规则：调用顺序、关键参数、必经人审节点。" },
              {
                label: "LLM Judge",
                text: "核对总结有没有改写工具结论，比如把“疑似违规”写成“已确认违规”。",
                tone: "accent",
              },
              {
                label: "专家校准",
                text: "约 200 条专家样本上，把工具原始结果喂给裁判并写清这两类边界，一致率从 60%+ 提到 85%+ 再放量。",
              },
            ],
          },
          {
            id: "pass-k",
            title: "Pass^k 与回归门禁",
            subtitle: "核心红线要次次通过",
            items: [
              {
                label: "核心红线",
                text: "只对 20–30 条核心红线设 k=3~5，每次都要通过；普通回归跑 1 次。",
              },
              {
                label: "首偏步",
                text: "失败样本沿 Trace 找第一个偏离的步骤，分清是路由、参数还是总结。",
              },
              {
                label: "回归门禁",
                text: "红线零容忍。修好的失败样本补进回归集，通过才允许发布。",
                tone: "accent",
              },
            ],
          },
        ],
        deepDive: {
          title: "评测可信度校准与上线门禁闭环",
          items: [
            {
              label: "近 200 条样本校准到 85%+",
              text: "把沙箱里工具返回的原始结果喂给裁判，并写清“疑似违规”和“已确认违规”。一致率从 60%+ 到 85%+ 之前只作参考，达标后改为抽检。",
            },
            {
              label: "为什么只对核心红线跑 Pass^k",
              text: "全量重跑太贵。处置类偶发误判就可能误罚商家，所以 20–30 条核心红线要求 k=3~5 次次通过，普通题跑 1 次，把碰巧答对和稳定答对分开。",
            },
            {
              label: "失败样本回流闭环",
              text: "失败样本沿 Trace 定位首偏步，修好后补入回归集，下次发版自动再跑。",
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
    subBrand: "AI 研究院",
    department: "",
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
        lead: "从原始工业安全文档解析条款结构，经大模型合成、Judge 质检和人工抽检，产出 3.1 万条 QA 与 6000 题离线评测集。",
        problem:
          "工厂内网缺现成问答，全靠人工标注既贵又盖不全，也没法按概念定义、故障诊断等 7 类业务意图分别验效果。",
        stages: [
          {
            id: "parse",
            label: "原始文档解析",
            input: "工业安全标准与规程",
            action: "解析版面，保留章节层级和条款编号",
            output: "结构化条款文本",
          },
          {
            id: "synthesize",
            label: "大模型合成问答",
            input: "结构化条款文本",
            action: "按 7 类意图围绕条款生成问答",
            output: "候选 QA",
          },
          {
            id: "judge",
            label: "LLM Judge 质检过滤",
            input: "候选 QA",
            action: "核对答案是否忠于原条款，滤掉答非所问和幻觉",
            output: "通过质检的 QA",
          },
          {
            id: "review",
            label: "人工抽检",
            input: "通过质检的 QA",
            action: "抽检校准质检标准，错题退回合成和质检",
            output: "3.1 万条 QA，以及按 7 类意图组织的 6000 题评测集",
          },
        ],
        stats: [
          { value: "3.1 万条", label: "高质量合成 QA" },
          { value: "6000 题", label: "离线评测集" },
          { value: "7 类", label: "意图覆盖" },
        ],
        feedback: "评测暴露的错题按 7 类意图归因，直接改回对应的合成提示和质检标准。",
        deepDive: {
          title: "合成数据质检与评测集设计取舍",
          items: [
            {
              label: "为什么要做两道质检",
              text: "合成问答容易答偏原条款。Judge 负责大批量初筛，人工抽检用来校准它的标准，规模和可信度才都顾得上。",
            },
            {
              label: "为什么按 7 类意图拆评测集",
              text: "6000 题按概念定义、故障诊断等意图拆开，才能看出哪一类掉分。错题也能回到对应的合成提示，而不是只看一个总分。",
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
        lead: "用标准知识图谱把章节层级和互斥关系注入检索模型，首条命中率从 54.92% 提到 69.13%（+14.21pp），Recall@10 达 77.54%。",
        problem:
          "工业文档里常见字面极像但规则相反的条款（两个标准号只差一位数字，阈值却互斥），通用向量检索很容易把错的那条排到前面。",
        pipeline: ["构建标准知识图谱", "抽取层级与互斥关系", "结构—语义联合微调", "离线评测验证"],
        compareLabel: "检索方式对照",
        options: [
          {
            id: "semantic",
            label: "通用语义检索",
            caption: "仅依赖文本相似度",
            chosen: false,
            rows: [
              { label: "检索依据", text: "只看文本相似度" },
              { label: "相似编号", text: "差一位的标准号会被排到一起" },
              { label: "互斥规则", text: "没有显式约束，可能召回不适用的条款" },
            ],
            verdict: "相似编号分不开，错条款容易排到前面。",
          },
          {
            id: "ssjft",
            label: "KG 引导 SS-JFT",
            caption: "结构 + 语义联合微调",
            chosen: true,
            rows: [
              { label: "检索依据", text: "语义相似度，加上图谱里的章节层级" },
              { label: "相似编号", text: "用所属标准和章节把相近条款分开" },
              { label: "互斥规则", text: "互斥关系写进训练，避免两条相反规则同时靠前" },
            ],
            verdict: "首条命中率从 54.92% 提到 69.13%（+14.21pp），Recall@10 达 77.54%。",
          },
        ],
        cards: [
          {
            id: "injection",
            title: "知识图谱引导的规则注入",
            subtitle: "把文档里隐含的结构变成训练信号",
            items: [
              { label: "层级结构", text: "标准、章节、条款的隶属，用来分开编号相近的条款。" },
              { label: "互斥规则", text: "互斥关系写进训练，不让相反条款同时排在前面。", tone: "accent" },
              { label: "联合优化", text: "结构目标和语义目标一起微调，语义理解还在，结构约束补上。" },
            ],
          },
        ],
        deepDive: {
          title: "为什么选择微调而不是只调 Prompt 或换更大模型",
          items: [
            {
              label: "为什么不在生成层调 Prompt",
              text: "错召回发生在检索排序。生成端 Prompt 改得再好，也拿不到被排到后面的正确条款。",
            },
            {
              label: "为什么不直接换大模型",
              text: "工厂内网显存和时延有限，更大的模型放不进去。把领域规则写进检索模型，才同时顾得上效果和部署。",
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
        lead: "工厂内网要求纯离线、低时延、显存有限，用 SS-JFT 微调 0.6B 模型替代 4B，提速约 5×、显存压到约 2GB。",
        problem: "4B 模型能力够用但放不进现场边缘端显存，时延也超标；必须把领域约束压进更小的模型里。",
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
              { label: "显存占用", text: "放不进现场边缘端" },
              { label: "部署形态", text: "满足不了纯离线、低时延" },
            ],
            verdict: "能力够用，但时延和显存放不进现场。",
          },
          {
            id: "0-6b",
            label: "0.6B + SS-JFT 微调",
            caption: "最终方案",
            chosen: true,
            rows: [
              { label: "推理速度", text: "约 5× 提速" },
              { label: "显存占用", text: "约 2GB" },
              { label: "部署形态", text: "工厂内网边缘端离线 Demo" },
            ],
            verdict: "用领域微调补上小模型的能力差距，换来能落地的时延和显存。",
          },
        ],
        cards: [
          {
            id: "paper",
            title: "成果沉淀",
            subtitle: "工程落地与研究产出并行",
            items: [
              { label: "离线部署", text: "微调后的 0.6B 在工厂内网边缘端跑通离线 Demo。" },
              { label: "论文", text: "第一作者论文投稿 SCI 一区期刊，目前在审。", tone: "accent" },
            ],
          },
        ],
        deepDive: {
          title: "算法工程经历对 AI 产品经理的底层加成",
          items: [
            {
              label: "先分清哪一层出问题",
              text: "做过检索微调之后，能分清问题在数据、检索还是生成，不会一律丢给 Prompt 或更大的模型。",
            },
            {
              label: "把显存和时延写进方案",
              text: "选过 4B 和 0.6B，写方案时会把时延、显存和部署环境当成和效果一样硬的约束。",
            },
            {
              label: "先建评测再做优化",
              text: "从合成、质检到按意图拆开的离线评测，养成先有评测再优化的习惯。后来做分层评测和上线门禁，也是同一套做法。",
            },
          ],
        },
      },
    ],
    tags: ["RAG 检索优化", "SS-JFT 微调", "知识图谱", "合成数据飞轮", "0.6B 边缘部署", "SCI 一区在审"],
  },
];
