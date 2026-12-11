import { experiences, type ExperienceItem, type ExperienceTopic } from "@/data/experience";
import { profile } from "@/data/profile";

export const aiPresets = [
  "简单做一下自我介绍",
  "聊聊腾讯和美团的 Agent 实践",
  "怎么选脚本、RAG、工作流和 Agent？",
] as const;

export const aiIntro =
  "你好，我是徐佳聪的 AI 简历分身（由 DeepSeek 驱动）。所有回答严格基于他的真实履历、三段实习（腾讯 / 美团 / 美的）、站内项目与 AI 产品方法论，不会编造指标。可以直接点下方高频面试问题，也可以自由追问或直接贴一段岗位 JD 评估匹配度；用英文提问会自动用英文回答。";

type TopicOf<K extends ExperienceTopic["kind"]> = Extract<ExperienceTopic, { kind: K }>;

function byBrand(brand: ExperienceItem["brand"]) {
  return experiences.find((item) => item.brand === brand);
}

function topicOf<K extends ExperienceTopic["kind"]>(item: ExperienceItem | undefined, kind: K) {
  return item?.topics.find((topic): topic is TopicOf<K> => topic.kind === kind);
}

function roleLine(item: ExperienceItem | undefined) {
  if (!item) return "";
  return `${item.company} ${item.department} · ${item.role}（${item.period}）`;
}

function lines(...parts: string[]) {
  return parts.filter(Boolean).join("\n");
}

const tencent = byBrand("tencent");
const meituan = byBrand("meituan");
const midea = byBrand("midea");

function toolStack() {
  return profile.tools.map((group) => `${group.category}（${group.items.join("、")}）`).join("；");
}

function answerSelfIntroZh() {
  const master = profile.education[0];
  const bachelor = profile.education[1];
  return lines(
    `面试官您好，我是${profile.name}，${master?.school ?? "东北大学"}${master?.major ?? "人工智能"}${master?.degree ?? "硕士"}（2027 届），本科就读于${bachelor?.school ?? "山东理工大学"}${bachelor?.major ?? "地理信息科学"}专业。我的经历是一条从算法到平台产品的路径：`,
    `· ${roleLine(midea)}：用合成数据管线构建 3.1 万条 QA 与覆盖 7 类意图的 6000 题评测集，通过知识图谱引导的 SS-JFT 联合微调把首条答案命中率从 54.92% 提升到 69.13%（+14.21pp），并用微调后的 0.6B 模型替代 4B 完成边缘端离线部署（约 5× 提速、显存约 2GB）；第一作者论文 SCI 一区在审。`,
    `· ${roleLine(meituan)}：主导主 Agent 自然语言编排与 80+ 资产复用交互设计，参与构建单 Skill 准入 + Flow N+1 双层门禁与沙箱混合判定，核心场景人机判定一致率 85%+。`,
    `· ${roleLine(tencent)}：负责 WorkBuddy 跨平台 Agent 资产迁移（单次迁移由 20–30 分钟降至 3–5 分钟，Skill 版服务 1000+ 家客户、迁移专家调用 2000+ 次）、MigraQ 企业升级图谱，以及 AnKnow 四层 Trace 可观测与批量测评。`,
    "另外我独立做了 Mini Codex：一个单文件 Web App 原型生成与自修复工具，设计了覆盖 5 类场景的 50 题评测方案。",
    "我的复合优势有三点：① 亲手做过检索微调，能判断问题该在数据、检索还是生成层解决；② 经历过 4B 与 0.6B 的取舍，会把时延、显存和成本当作与效果同等重要的约束；③ 习惯先建评测再优化，这也是我后来在平台侧做分层评测与门禁的基础。",
    `工具栈：${toolStack()}。`,
    "求职方向：AI 平台、Agent 基础设施与 B 端企业级落地。",
  );
}

function answerSelfIntroEn() {
  return lines(
    `Hi, I'm ${profile.englishName}, a master's student in Artificial Intelligence at Northeastern University (Shenyang, China), graduating in 2027. My path runs from algorithms to platform products:`,
    "· Midea Group AI Research Institute, Algorithm Engineer Intern (2025.06 – 2025.12): built a synthetic-data pipeline producing 31k QA pairs and a 6,000-question eval set across 7 intents; KG-guided SS-JFT fine-tuning lifted top-1 answer hit rate from 54.92% to 69.13% (+14.21pp, Recall@10 77.54%); replaced a 4B model with a fine-tuned 0.6B model for offline edge deployment (about 5× faster, about 2GB VRAM). First-author paper under review at an SCI Q1 journal.",
    "· Meituan, AI Product Manager Intern (2026.03 – 2026.07): led main-agent natural-language orchestration on the Vibe Agent (AVA) platform, reusing 80+ MCP / Skill assets via two-stage progressive disclosure; helped build two-layer admission gates (single-Skill + Flow N+1), an Eval Agent, and sandboxed hybrid judging with 85%+ human-model agreement and Pass^k stability checks.",
    "· Tencent Cloud, Technical Product Intern (2026.07 – 2026.10): drove WorkBuddy cross-platform agent asset migration, cutting migration time from 20–30 minutes to 3–5 minutes (1000+ enterprise customers, 2000+ expert calls); productized the MigraQ enterprise AI upgrade atlas; worked on AnKnow four-layer tracing and batch evaluation.",
    "I also built Mini Codex independently: a single-file web app prototype generator with sandboxed self-repair and a proposed 50-task benchmark.",
    "My edge is combining algorithm depth with platform product thinking: I can tell which layer a quality problem lives in, I treat latency and cost as first-class constraints, and I build evaluation before optimizing. I'm looking for roles in AI platforms, agent infrastructure and enterprise B2B deployment.",
  );
}

function answerSelection() {
  const steps = profile.methodologySteps.map((step, index) => `${"①②③④"[index] ?? step.step} ${step.title}：${step.description}。`);
  return lines(
    "我用一个四档选型法则，从“最确定”往“最灵活”逐档升级，能用低一档解决就不上高一档：",
    ...steps,
    "什么时候不用 AI：规则明确、输入输出可穷举的事（格式转换、红线校验、字段映射）直接写代码，零幻觉、无推理时延，也最好验收。",
    "实际项目里通常是组合使用，而不是四选一：",
    "· 腾讯 WorkBuddy 迁移 Skill：外层根据盘点结果决定迁什么，扫描、格式转换、校验固化在 Scripts 里，平台差异放 References 按需加载。",
    "· 美的工厂问答：私域工业条款走 RAG；遇到相似术语互斥混淆、边缘端算力受限，再配合 0.6B 轻量模型 SS-JFT 微调。",
    "· 美团 AVA：已验证的治理 SOP 沉淀为固定 Flow，主 Agent 只负责找资产、决定复用 / 改造 / 融合 / 新建，红线校验交给程序规则。",
    "判断顺序：先问规则能不能写死，再问知识是不是私域且常变，再问步骤是不是固定，最后才问是否必须根据中间反馈决定下一步。",
  );
}

function answerCodexMigrate() {
  return lines(
    "为什么企业客户不能直接让员工各自用 Codex 迁移？核心原因有两层：",
    "① 能力层：Codex 不掌握目标端 WorkBuddy 的私有规范——规则生效层级、MCP 的 JSON 结构、跨设备的账号 / 会话 / 目录映射。临场摸索很容易转错格式或覆盖企业默认配置，导致迁完任务中断。",
    "② 交付层：企业是成批推坐席，其中有大量不懂命令行的销售、运营同事，以及旧工具订阅即将到期的人员。统一的「Agent 迁移专家」入口能让员工 3–5 分钟稳妥接续工作，控制大盘交付风险。",
    "所以我们把迁移沉淀为 Skill：确定性的扫描、转换、校验固化成脚本，原始数据只读不改、重复执行安全，冲突项显式确认后再写入。",
  );
}

function answerSkillFourSteps() {
  return lines(
    "我在 WorkBuddy 迁移中总结的 Skill 构建四步法：",
    "① 先写准头部 description：划定触发边界，保证路由准确——多个子 Skill 并存时，description 就是路由依据。",
    "② 三层拆分：SKILL.md 放主流程与确认卡点；References 按需加载各平台差异规则，保持上下文干净；Scripts 固化扫描、转换、校验等确定性动作。",
    "③ 用真实复杂样本跑通：把缺依赖、路径变化、无权限等失败情况转成清晰的操作指引，而不是一句报错。",
    "④ 向上收拢统一入口、底层独立维护：多平台子 Skill 收口到「Agent 迁移专家」总入口，自动意图识别与渐进式路由分发。",
    "这套骨架后来改造成迁移 Skill 生成框架，累计沉淀 6 个独立迁移 Skill；接入 Trae、Hermes 这类新平台时，只需把差异下沉到 references/，不必重搭整套流程。",
  );
}

function answerMigraq() {
  const migraq = topicOf(tencent, "migraq");
  if (!migraq) return answerFallback();
  const tiers = migraq.tiers.map((tier) => `${tier.tierLabel}（${tier.task}）`).join(" → ");
  const fde = migraq.fdeFlow.map((step) => step.title).join(" → ");
  return lines(
    `MigraQ 企业升级图谱要解决的问题：${migraq.problem}`,
    `六步法：${migraq.sixSteps.join(" → ")}。`,
    `三层能力形态（${migraq.caseTitle}）：${tiers}。`,
    `产品化思路：${migraq.productThinking}`,
    `前场 FDE 演示三步：${fde}——点击场景卡片带预置任务直接拉起本地 WorkBuddy 客户端当场跑出效果，会后交接给客户团队自助上手。`,
  );
}

function answerWorkbuddyCompare() {
  return lines(
    "这个回答基于我在迁移与对客演示中的一线体会，不涉及模型能力的横向评测。",
    "千问、豆包这类通用助手的强项是个人对话、搜索与内容生成；WorkBuddy 的差异在于面向企业工作流落地：",
    "① 在工作区里接着干活：沿用项目规则、Skill 与历史会话，迁完手头活能直接续上；",
    "② 可沉淀、可复用：Prompt → 带模板的 Skill → 专家与专家团三层能力形态，把个人经验变成团队标准流程；",
    "③ 连接企业系统：通过 MCP 接入知识库与经营系统；",
    "④ 企业级交付与治理：个人版升级企业空间、跨设备迁移、专有云 VPC 环境，帮助企业把员工分散使用的“影子 AI”收拢到可管理的统一平台。",
    "所以两者不是同一维度的替代：通用助手解决“问一个问题”，WorkBuddy 解决“把一类工作稳定交给 AI 并在团队里复用”。",
  );
}

function answerTencentAnknow() {
  const anknow = topicOf(tencent, "anknow");
  if (!anknow) return answerFallback();
  const layers = anknow.traceLayers.map((layer) => `· ${layer.label}：${layer.scope}`);
  const spanCase = anknow.traceLayers.find((layer) => layer.id === "span")?.caseValue ?? "";
  return lines(
    `${roleLine(tencent)}。AnKnow 是腾讯云内部多 Agent 平台，问题是：${anknow.problem}`,
    "四层 Trace，从大盘逐层下钻：",
    ...layers,
    `${anknow.traceCase.title}：沿四层下钻到${spanCase}${anknow.traceCase.conclusion}`,
    "采集方式：统一引擎前后 Hook 自动截取每一步调用并异步落库，不拖慢回答速度；流式输出记录 TTFT 首字响应时间。",
    "批量测评一期（已上线）：业务自助勾选线上高频历史对话或按模板导题，新旧版本 / 不同底层模型并排对比；读写隔离——查询类只读工具正常调用，派单、关单等带写副作用的 MCP 工具走模拟接口或停在参数校验，保护线上单据；合格回答一键标为参考基准。",
    "二期（规划）：规则初筛 → LLM Judge 按场景模板拆成“是 / 否”检查点（全量前先用十几题试跑对齐）→ 人工复核只聚焦退化题、边界题与随机抽检题；线上 Trace 一键加入错题集，发版报告高亮“修复几条历史错题、新增几条退化”。",
    "为什么一期不做自动判分：当时历史对话缺少明确预期标准，先让业务沉淀参考基准，避免在没有真实基准时引入不可信的评分。",
  );
}

function answerTencentMigration() {
  const migration = topicOf(tencent, "migration");
  if (!migration) return answerFallback();
  const platforms = migration.platforms.map((platform) => `${platform.name}（${platform.roleBadge}）`).join("、");
  const boundaries = migration.boundaries.map((boundary) => boundary.label).join(" / ");
  return lines(
    `${roleLine(tencent)}。WorkBuddy 跨平台迁移：${migration.problem}`,
    `流程：${migration.pipeline.join(" → ")}；迁移边界分四类：${boundaries}。`,
    `覆盖来源：${platforms}。`,
    "结果：单次迁移由 20–30 分钟降至 3–5 分钟，Skill 版服务 1000+ 家客户，迁移专家调用 2000+ 次。",
    "可以继续问：为什么不让员工直接用 Codex 迁、Skill 构建四步法、WorkBuddy 相比通用助手的优势。",
  );
}

function answerTencentOverview() {
  if (!tencent) return answerFallback();
  const metrics = tencent.metrics.map((metric) => `${metric.value} ${metric.label}（${metric.note}）`).join("；");
  const topics = tencent.topics.map((topic) => `${topic.badge} ${topic.title}`).join("、");
  return lines(
    `${roleLine(tencent)}。${tencent.summary}`,
    `量化锚点：${metrics}。`,
    `三个课题：${topics}。`,
    "可以继续问：Trace 四层设计、批量测评、MigraQ 六步法、Skill 构建四步法。",
  );
}

function answerTencent(question: string) {
  if (/anknow|trace|测评|工单/i.test(question)) return answerTencentAnknow();
  if (/workbuddy|迁移/i.test(question)) return answerTencentMigration();
  return answerTencentOverview();
}

function answerMeituanOverview() {
  return lines(
    `${roleLine(meituan)}。`,
    "① 主 Agent 渐进式编排：一句自然语言需求进来，先找现成资产再决定怎么做，四条路径——复用（零改动直接引用）、改造（只改有差异的节点）、融合（跨多条存量流程拼接，衔接处显式标注缺口）、新建（兜底，从原子 MCP / Skill 组装）。",
    "② 两阶段渐进式披露：80+ 资产完整配置一次塞进上下文既贵又容易抓错重点，第一阶段只读摘要初筛，第二阶段再按需读节点分支与字段；用户在画布框选时直接跳过初筛。草稿与发布解耦，确认后才上线。",
    "③ 双层准入：单 Skill 准入（能力边界、权限范围、输出格式）+ Flow N+1 集成回归（检查新 Skill 是否抢走存量路由或改变原有分支）。",
    "④ Eval Agent 三件套：固定四份输入（原始业务需求、业务 SOP、当前 Flow、历史异常案例），冲突时以原始业务需求为最高优先级，避免顺着 Flow 出题导致漏画的人审分支被同步漏测；系统提示词定三类发散规则；Few-shot 定死输出表头。",
    "⑤ 沙箱混合门禁：越权调用、误处罚商家、跳过必经人审任一命中即一票否决；处置接口只在隔离沙箱模拟执行，程序规则校验调用顺序与关键参数，LLM Judge 捕捉把“疑似违规”改写成“已确认违规”的总结偏差，专家校准到核心场景人机一致率 85%+ 后再放量；同题多次 Trial 观测 Pass^k，失败样本沿 Trace 定首偏步并补入回归集。",
  );
}

function answerMeituanEval() {
  return lines(
    `${roleLine(meituan)}。`,
    "Eval Agent 不顺着已生成的 Flow 出题，而是回到业务源头：固定四份输入（原始业务需求、业务 SOP、当前 Flow 结构、历史异常案例），四份冲突时以原始业务需求为最高优先级；系统提示词围绕正常主路径、边界模糊样本、历史异常与红线场景三类方向发散；Few-shot 定死输出表头，必须写明必经步骤与禁止动作。",
    "为什么用二元红线分级而不是加权总分：",
    "① 加权总分会掩盖红线——格式、完整度得分再高，误罚一次商家就不能上线，加权平均会把致命问题稀释成“总分略降”；",
    "② “是否跳过人审”这类是 / 否检查点，业务、研发与评测模型更容易给出一致结论；",
    "③ 非红线问题保留为质量诊断项，按出现频次排序指导下一轮迭代，不卡发布。",
  );
}

function answerMeituanSandbox() {
  return lines(
    `${roleLine(meituan)}。`,
    "隔离沙箱：下架、处罚等处置接口只在沙箱中模拟执行，记录调用与参数，不触达真实商家。",
    "三层混合判定：能用规则判的不交给模型——程序规则校验调用顺序、关键参数与必经人审节点；LLM Judge 核对最终总结是否忠于工具结论，捕捉“疑似违规 → 已确认违规”这类改写；专家抽检与 Judge 对齐，核心场景人机一致率达到 85%+ 前 Judge 只做辅助参考。",
    "为什么看 Pass^k：处置类 Agent 偶发一次误判就可能误罚商家，同题多次 Trial 全部通过才能区分“碰巧答对”和“稳定答对”。",
    "门禁闭环：失败样本 → Trace 定位首偏步 → 修复 → 补入回归集 → 下次发版自动回归，红线项零容忍。",
  );
}

function answerMeituan(question: string) {
  if (/编排|渐进|复用|融合|新建|改造/.test(question)) return answerMeituanOverview();
  if (/eval\s*agent|一票否决|红线|rubric|加权|二元|出题/i.test(question)) return answerMeituanEval();
  if (/pass|judge|沙箱|校准|混合判定|门禁/i.test(question)) return answerMeituanSandbox();
  return answerMeituanOverview();
}

function answerMidea() {
  return lines(
    `${roleLine(midea)}，场景是工厂内网知识问答。`,
    "问题：工业安全标准的术语与编号高度相似，但对应规则可能相互排斥，纯语义检索容易把相近但不适用的条款排在前面；同时工厂内网要求纯离线、低时延，边缘端显存有限。",
    "① 合成数据与 Benchmark：原始文档解析 → 大模型按意图合成问答 → LLM Judge 质检过滤 → 人工抽检校准，产出 3.1 万条高质量 QA 与覆盖 7 类意图的 6000 题离线评测集；Badcase 按意图归因，回流到合成提示与质检标准。",
    "② KG 引导 SS-JFT 联合微调：用知识图谱抽取标准、章节、条款的层级与互斥关系，作为结构信号与语义目标联合微调，专门解决相似术语互斥误召回。首条答案命中率 54.92% → 69.13%（+14.21pp），Recall@10 77.54%。",
    "③ 0.6B 边缘端取舍：4B 能力够用，但时延与显存不满足现场条件；SS-JFT 微调 0.6B 后约 5× 提速、显存约 2GB，完成边缘端离线 Demo 部署。",
    "为什么不只调 Prompt 或换更大模型：误召回发生在检索阶段，生成端 Prompt 拿不到被排在后面的正确条款；更大的模型又放不进边缘端。",
    "成果：第一作者论文投稿 SCI 一区期刊，目前在审。这段经历让我习惯判断问题在哪一层解决、把成本约束放进方案、先建评测再优化。",
  );
}

function answerMiniCodex() {
  return lines(
    "Mini Codex 是我独立做的 0→1 原型工具（2026.05 – 2026.06），面向快速验证想法和限时演示原型。",
    "产品取舍：主动舍弃完整 IDE 与本地环境配置，统一输出单文件 Web App（HTML / CSS / JS 内联、依赖走 CDN），生成后立刻能交互预览。",
    "防“生成即报错”：代码在隔离 iframe 中真实运行，自动捕获三类前端错误——① 脚本运行时异常；② 未处理的 Promise rejection；③ 外部 CDN / 资源加载失败，把报错与堆栈回传给 Agent 自动修复。最多自修 2 次，仍有问题就保留候选，交由用户决定是否采用，控制等待时间、避免无限修复循环。",
    "防“越改越坏”：多轮对话历史进入上下文，同时以上一个通过自检的可运行版本为基准做增量改写，只改本轮需求涉及的部分；没跑通的改动不会覆盖好版本。",
    "评测方案与目标（非实测结果）：5 类场景（效率小工具、数据看板原型、后台配置台与多步表单、Canvas 动态交互与轻量小游戏、本地文件解析与异步模拟页）× 10 题 = 50 题，每题 1 轮首次生成 + 2 轮连续修改。页面成功运行率 ≥ 90%，前端报错自动修复率 ≥ 60%，原有功能保留率 ≥ 85%。",
    "示例：“带时间筛选和柱状图的销售看板” → “加一个按地区筛选的下拉框” → “改成深色主题并增加导出按钮”，第 3 轮后同时回归检查时间筛选和地区下拉框是否仍然可用。",
    "复盘：有上限的修复 + 可回退的版本，比追求一次生成 100% 正确更重要。七组产品设计截图见项目页 /projects/mini-codex。",
  );
}

function answerSuperAgent() {
  return lines(
    "设计 Super-Agent（长时运行、统筹多任务的总控 Agent）时，把日常调度交给系统，人来定规矩、批例外、做取舍：",
    "① 三级事件过滤：监听 GitHub、飞书等事件写入不可修改日志后分三层过滤——Source 层按监听范围筛选并排除系统自身回传；Gate 层核验身份与权限，区分明确请求与推断需求；模型层结合话题上下文判断是否需要跟进；",
    "② Router 分发：常驻调度会话根据规则、事件与已有工单上下文，判断归入已有工单、新建工单或停止任务，并统一对外回复；",
    "③ 事务化工单 + 不可变授权：新建工单时在同一事务中写入工单、不可修改授权记录（授权人、依据与操作范围）及话题订阅，中断后只重试未完成步骤；",
    "④ 隔离的 Worker 工作区：每张工单分配专属会话与工作目录，进度与产物写回共享工单方便同事接手与跨天恢复，Worker 仅向系统汇报状态；",
    "⑤ Watchdog 停滞检测与恢复：独立监控工单状态、等待时长与产物变化，区分正常等待评审与异常卡死，自动核对重试、重启 Worker 或通过 Router 请求人工介入。",
    "价值衡量：看中间少了几次人工催办、有多少进度更新还需打断人，以及新人接手能否直接看懂并接着做。",
  );
}

function answerMultiAgent() {
  return lines(
    "我的默认选择是单 Agent + MCP + Skill：一个 Agent 负责决策，工具通过 MCP 接入，领域流程沉淀为 Skill 按需加载（就像 WorkBuddy 迁移专家用 description 路由到各平台子 Skill）。上下文统一、链路短，Trace 也好排查。",
    "只有两种情况才拆多 Agent：",
    "① 子任务彼此独立、可以并行，拆开能明显缩短耗时；",
    "② 工具或规则复杂到单个 Agent 开始混淆（选错工具、规则互相干扰），需要按职责隔离上下文。",
    "拆分的代价是交接信息损失、协调开销和排障难度上升，所以要配套清晰的交接格式与逐层 Trace。",
  );
}

function answerGoodProduct() {
  return lines(
    "我用六条标准判断一个 AI 产品好不好：",
    "① 解决真实问题：有明确的用户、场景和高频痛点，不是为了用 AI 而用 AI；",
    "② 明显更好：相比原有方案（人工、规则、传统软件）在效率、质量或成本上有可感知的提升；",
    "③ 结果可用：输出能直接进入下一步工作，而不是还要大量返工；",
    "④ 出错可靠：会出错但可发现、可纠正、可兜底，例如引用溯源、置信提示、人工确认、版本回退；",
    "⑤ 融入工作流：嵌进用户已有的系统和习惯，而不是让用户换一个地方工作；",
    "⑥ 商业可持续：效果、时延与推理成本之间算得过账，能规模化。",
  );
}

function answerEvaluate() {
  return lines(
    "我会把三层指标放在一起看，单看任何一层都会误判：",
    "① 用户指标：使用率、留存、任务完成率、采纳率 / 编辑率、人工接管率、负反馈；",
    "② 模型指标：准确率与召回率、幻觉率、格式正确率、关键工具与参数正确率，以及时延（如 TTFT）和稳定性（如 Pass^k）；",
    "③ 业务指标：效率提升、成本节省、转化或营收贡献，以及风险事件数。",
    "落地方式：先建分层评测集（正常主路径、边界样本、历史异常与红线），规则能判的交给程序，语义判断用 LLM Judge 并先用专家样本校准，红线项一票否决；上线后看线上数据，Badcase 回流成回归用例。这也是我在美团做 Eval Agent 与混合门禁、在腾讯做 AnKnow 批量测评时的思路。",
  );
}

function answerHallucination() {
  return lines(
    "先定位，再对症下药。",
    "定位根因：是检索没召回到正确资料（检索问题）、提示词约束不清（Prompt 问题）、模型本身能力不足（模型问题），还是用户问题超出知识范围或表述模糊（Query 问题）。用 Trace 把每一步的输入输出摊开看。",
    "对应手段：",
    "· 引用溯源：回答附来源，用户可以核对；",
    "· 意图校验：问题模糊或超范围时先澄清，而不是硬答；",
    "· 高风险拒答：涉及政策、金额、合规的问题，置信不足时明确拒答或转人工；",
    "· 人在回路（HITL）：关键结论交人工确认；",
    "· 优化 RAG：切分、召回、重排与知识更新——我在美的遇到的相似术语误召回，就是通过 KG 引导微调在检索层解决的；",
    "· 区分事实型与创作型：事实型场景严格约束、必须有来源，创作型场景允许发散。",
  );
}

function answerTravel() {
  return lines(
    "以旅行 App 的“行程临时变化”为例（如下午下雨、同行家人走累了，晚上还有固定返程车次）：",
    "用户痛点：原行程被打乱时，要自己重新查室内活动、开放与预约情况、交通耗时，还要考虑是否回酒店取行李，反复核对负担很重。",
    "① 区分固定约束与偏好：已订车次、酒店、预约是固定约束；“换成室内、少走路”是可权衡偏好。给出 2–3 个可执行方案并说明时间、成本与取舍，确认后更新；",
    "② 自然语言入口：在已有行程页提供自然语言调整入口（“下午换成室内，少走路，别影响返程”），保留上下文；",
    "③ 技术方案：大模型负责理解需求与解释方案，结构化状态保存预约与订单，调用地图、天气、营业与库存接口获取真实事实，再用规则与排程算法校验时间冲突；查不到事实明确标注，无法同时满足时请用户放宽某项条件；",
    "④ 第一版 MVP 先做单城市、当天行程局部调整，验证调整耗时缩短与方案采纳率后再扩展。",
  );
}

function answerMvp() {
  return lines(
    "两个研发、两周：原则是收缩范围，但保留完整、可验证的端到端闭环，而不是每个环节都做一半。",
    "以行程临时调整为例：",
    "① 只做单城市；",
    "② 只做用户主动触发的当天行程调整，不做自动监测与跨天重排；",
    "③ 复用已接入的数据（地图、天气、已有行程），不新接复杂数据源；",
    "④ 提前定义验证指标（调整方案可执行率、用户采纳率），小范围验证后再决定是否扩展。",
  );
}

function answerLowUsage() {
  return lines(
    "上线后使用率低，我会按四步排查：",
    "① 先核对口径：使用率的定义、分母（全部用户还是看得到入口的用户）、埋点是否正确上报——先排除“数据错了”；",
    "② 漏斗拆解 + 分群：曝光 → 点击 → 首次使用 → 得到结果 → 采纳 → 复用，看在哪一步流失，再按用户类型、场景、渠道分群对比；",
    "③ 日志 + 访谈：看真实对话与 Trace，配合用户访谈，区分是入口不显眼、不知道能做什么、结果不好用，还是本来就不是高频需求；",
    "④ 针对性迭代或转向：问题在入口就优化曝光与引导，问题在效果就回到评测集与 Badcase；如果需求本身不成立，及时转向。",
  );
}

function answerResearch() {
  return lines(
    "做 AI 助手的需求调研，我以观察真实工作为主、访谈为辅，重点看五件事：",
    "① 触发点：用户什么时候、因为什么开始做这件事；",
    "② 涉及系统：要在哪些系统之间来回切换；",
    "③ 复制粘贴瓶颈：哪些步骤只是在系统之间搬运信息；",
    "④ 判断点：哪里需要人做判断，依据是什么；",
    "⑤ 出错代价：每一步做错的后果有多严重。",
    "然后把步骤映射为三类：适合 AI 的（理解、总结、生成）、适合规则的（明确判断、格式校验）、必须人在回路的（高风险判断）。同时记录现状基线（耗时、错误率），在 PRD 里写成可度量的目标，上线后才有对比依据。",
  );
}

function answerKnowledgeBase() {
  return lines(
    "新旧政策冲突，根源通常是“谁都能往知识库里放内容，但没人管过期”。我会这样设计：",
    "① 归属与审批：每类知识有明确负责人，发布需审批；",
    "② 元数据：适用型号、地区、渠道、生效与失效日期、版本号，检索时按元数据过滤；",
    "③ 发布前校验与回归：新政策上线前跑一遍相关问题的回归集，确认不会与旧条目冲突；",
    "④ 冲突优先级规则：同时命中时按生效时间、适用范围精确度等规则决定以哪条为准，并在回答中注明依据的版本；",
    "⑤ 用户反馈先审核再入库：用户纠错不直接写进知识库，由负责人审核后才生效。",
  );
}

function answerPlaceholder() {
  const verified = experiences
    .filter((item) => !item.isPlaceholder)
    .map((item) => `${item.company}（${item.role}）`)
    .join("、");
  return lines(
    "站内内容的真实性状态：",
    `· 三段实习——${verified}——都来自已核实的简历与答辩材料；`,
    "· 项目 01 Mini Codex 收录了七组产品设计截图（/projects/mini-codex）；",
    "· 项目 02 展示浓密脱水智能助手的操作视频（/projects/thickening）。",
    "· 项目 03 赛博淘客展示二手商品比价流程，使用原型内置模拟数据（/projects/cyber-taoke）。",
    "· 项目 04 Gym Partner 基于 openGym 1.4.2，包含本地训练流程和 AI 现场调整设计（/projects/gym-partner）。",
    "· 项目 05 财搭子展示对话记账、心愿储蓄、理财测评和风险提醒（/projects/finbuddy）。",
  );
}

function answerFallback() {
  return lines(
    "这个问题暂时不在本地知识库里。我是基于徐佳聪真实履历的确定性问答助手，没有接入在线大模型，所以不会临场编造答案。",
    "可以试试这些关键词：自我介绍、英文介绍、选型、RAG、腾讯 Trace、MigraQ、Skill 四步法、美团 Eval Agent、Pass^k、美的 SS-JFT、0.6B、Mini Codex、幻觉、三层指标、MVP、使用率低、知识库更新、多 Agent、Super-Agent。",
    `也可以直接联系他：邮箱 ${profile.email}，微信 ${profile.wechat}。`,
  );
}

type QaRule = {
  match: (question: string) => boolean;
  answer: (question: string) => string;
};

const rules: QaRule[] = [
  { match: (q) => /占位|待填充|槽位|placeholder|真实性|核实/i.test(q), answer: answerPlaceholder },
  { match: (q) => /英文|english/i.test(q), answer: answerSelfIntroEn },
  {
    match: (q) => /codex/i.test(q) && !/mini\s*codex/i.test(q) && /为什么|直接|各自|自己/.test(q),
    answer: answerCodexMigrate,
  },
  { match: (q) => /四步法/.test(q) || (/skill/i.test(q) && /构建|四步|怎么写|怎么做|设计|方法/.test(q)), answer: answerSkillFourSteps },
  { match: (q) => /migraq|六步法|升级图谱|fde/i.test(q), answer: answerMigraq },
  {
    match: (q) => /千问|豆包|通义|竞品/.test(q) || (/workbuddy/i.test(q) && /优势|相比|区别|对比/.test(q)),
    answer: answerWorkbuddyCompare,
  },
  { match: (q) => /mini\s*codex|单文件|iframe|越改越坏|生成即报错|50\s*题|5\s*类|自修复|防报错/i.test(q), answer: answerMiniCodex },
  { match: (q) => /腾讯|tencent|trace|批量测评|anknow|工单助手|workbuddy|迁移/i.test(q), answer: answerTencent },
  {
    match: (q) =>
      /美团|meituan|主\s*agent|eval\s*agent|一票否决|pass\s*\^?\s*k|混合判定|混合门禁|vibe|\bava\b|渐进式|n\s*\+\s*1|红线|rubric|沙箱/i.test(q),
    answer: answerMeituan,
  },
  {
    match: (q) => /美的|midea|ss-?jft|0\.6\s*b|\b4b\b|边缘|端侧|合成数据|benchmark|知识图谱|微调|recall|命中率|sci|论文/i.test(q),
    answer: answerMidea,
  },
  { match: (q) => /super[\s-]?agent|超级\s*agent/i.test(q), answer: answerSuperAgent },
  { match: (q) => /多\s*agent|单\s*agent|multi[\s-]?agent/i.test(q), answer: answerMultiAgent },
  { match: (q) => /好的?\s*ai\s*产品|ai\s*产品.*算好|什么样的.*产品/i.test(q), answer: answerGoodProduct },
  {
    match: (q) => /怎么评估|如何评估|评估.*(ai|功能|效果)|好不好|三层指标|指标体系|评测体系|怎么评测|如何评测|\beval\b/i.test(q),
    answer: answerEvaluate,
  },
  { match: (q) => /幻觉|胡说|一本正经/.test(q), answer: answerHallucination },
  { match: (q) => /两个研发|2\s*个研发|两周|mvp/i.test(q), answer: answerMvp },
  { match: (q) => /日常\s*app|主流\s*app|旅行|行程|出行/i.test(q), answer: answerTravel },
  { match: (q) => /使用率|没人用|上线后/.test(q), answer: answerLowUsage },
  { match: (q) => /需求调研|调研|访谈/.test(q), answer: answerResearch },
  { match: (q) => /知识库|新旧政策|政策冲突|知识更新/.test(q), answer: answerKnowledgeBase },
  {
    match: (q) => /选型|怎么选|rag|工作流|workflow|脚本|不用\s*ai|什么时候用\s*agent|agent.*(还是|vs)/i.test(q),
    answer: answerSelection,
  },
  {
    match: (q) => /自我介绍|介绍一下|介绍你|你是谁|是谁|背景|复合|优势|学历|教育|东北大学|履历|简历|经历/.test(q),
    answer: answerSelfIntroZh,
  },
  { match: (q) => !/[\u4e00-\u9fff]/.test(q), answer: answerSelfIntroEn },
];

export function resolveAiAnswer(question: string) {
  const text = question.trim();
  const rule = rules.find((item) => item.match(text));
  return rule ? rule.answer(text) : answerFallback();
}
