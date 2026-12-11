# AI 产品经理个人网站技术方案与实施路线（方案 A · 高级科技风）

> **定位**：面向 AI 产品经理求职场景的个人作品集网站，集「个人基本信息、实习经历、深度项目 Case Study、打印友好型简历、交互式 AI 简历分身」于一体。  
> **视觉风格**：**高级工程科技风（Dark-First Tech Aesthetic）**——对标 Linear / Vercel / Raycast 级别的克制科技美学，拒绝廉价高饱和紫蓝渐变“AI 味”。  
> **技术路线**：Next.js (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + Magic UI + Aceternity UI / React Bits + MDX + Vercel AI SDK。  
> **研发协作模式**：**Antigravity（主架构师 / 规范制定 / 验收审核） × Grok Build（多文件编码执行 / 批量重构 / 对抗代码审查）**。

---

## 零、架构总览、科技风定调与分工机制

### 1. 方案 A 核心技术栈

| 层级 | 选型 | 选型理由 |
| :--- | :--- | :--- |
| **全栈框架** | **Next.js (App Router) + TypeScript** | 静态预渲染（SSG）保证首屏极速与 SEO，同时内置 Route Handlers 安全托管 LLM API Key 与流式接口，无需单独起后端服务。 |
| **样式与基础组件** | **Tailwind CSS v4 + shadcn/ui** | 源码级组件归属本地，无黑盒依赖，AI Agent 生成准确率最高、最易定制暗黑科技风 Design Tokens。 |
| **科技感动效与视觉组件** | **Magic UI** + **Aceternity UI / React Bits（按需）** + **Motion (`framer-motion`)** + **Lucide Icons** | 用于实现极浅网格/点阵背景、流光边框（Border Beam）、卡片聚光灯（Card Spotlight）、数据滚动（Number Ticker）与悬浮 Dock；坚持**精致克制、不干扰阅读**。 |
| **内容管理（项目/文章）** | **MDX + Content Collections**（或 **Velite** / **Fumadocs MDX**） | 替代已停止维护的 Contentlayer；通过 Zod 强类型校验 Frontmatter，写 `.mdx` 即可新增项目深度拆解，并可在文档内直接嵌入交互图表/Demo 组件。 |
| **AI 交互层** | **Vercel AI SDK (`ai`)** | 统一 `streamText`（后端）与 `useChat`（前端），支持 OpenAI 兼容协议，可无缝切换 **DeepSeek / 通义千问 Qwen / OpenRouter / Gemini**。 |
| **字体与排版** | 英文/数字 `Geist` + `Geist Mono`，中文 `Noto Sans SC` / `PingFang SC` 回退 | 等宽字体（Mono）呈现核心指标、时间轴、技术栈标签与状态指示，是科技感与工程专业度的核心细节。 |
| **部署与域名** | **自定义个人域名 + Vercel**（主力） / **腾讯云 EdgeOne Pages**（国内提速或 DNS 分流） | 严禁直接把 `*.vercel.app` 印在简历上（国内易被阻断）；确保 HR/面试官在微信内置浏览器和公司内网秒开。 |

### 2. 高级科技风（Tech-Forward）设计基调

* **色彩体系（Dark-First，支持亮色切换）**：
  * **主画布**：深空石墨黑 / 炭黑（如 `#09090B` 或 `#0A0D12`），避免纯 `#000000` 带来的死黑生硬感。
  * **表面与边框**：微抬升深灰卡片（`#111318` / 半透明磨砂玻璃 `backdrop-blur`）+ `1px` 极细高光边框（`border-white/10`，悬停微亮至 `border-white/20`）。
  * **单一克制强调色**：冷冽科技青 / 电光冰蓝（如 `#38BDF8` / `#22D3EE`）作为主交互光效与高亮色，搭配终端状态绿（`#10B981`）用于“求职状态 `Open to Work`”呼吸指示灯。
  * **反面红线**：禁止全屏霓虹紫粉渐变、禁止晃眼的 3D 旋转粒子遮挡文字。
* **科技感交互标志元素**：
  * **Hero 背景**：极低透明度网格/点阵（`Dot Pattern` / `Grid Pattern`）+ 顶部柔和单色径向聚光（`Spotlight`）。
  * **数据与状态语言**：核心实习与项目指标用 `Geist Mono` + `Number Ticker` 呈现；顶部或卡片角标采用类系统标签（如 `AI PM // 2026`、`RAG`、`Agent Eval`）。
  * **Bento Grid 聚光灯**：项目卡片采用 Bento 非对称网格 + 鼠标跟随微光（`Card Spotlight`），代表作卡片可加一条极细的 `Border Beam` 流光边框。
  * **终端式快捷交互（加分项）**：支持 `Cmd/Ctrl + K` 快捷指令面板（快速跳转项目、下载简历、复制邮箱或直接向 AI 分身提问）。
  * **打印友好例外规则**：`/cv` 在线简历页在 `@media print` 模式下自动切换为**纯白底黑字极简排版**，保证导出 PDF 清晰专业且不费墨。

### 3. GitHub 成熟开源参考标杆

| 仓库 | 参考价值 |
| :--- | :--- |
| `magicuidesign/portfolio`（~1.5k+ Stars） | 参考单配置文件数据驱动（`data/resume.tsx`）+ MDX 博客 + 悬浮 Dock + 项目卡片的整体骨架。 |
| `BartoszJarocki/cv`（~9.7k+ Stars） | 参考高信息密度排版与 `@media print` 导出干净 PDF 简历（`/cv`）的工程细节。 |
| `once-ui-system/magic-portfolio`（~1.4k+ Stars） | 参考暗黑科技感视觉层次、独立 About/CV 页与深度项目画廊。 |
| `finnbergquist/Portfolio-Github` | 参考 Next.js + Vercel AI SDK 实现流式履历问答的交互范式。 |

### 4. MCP Server 与 Agent Skills 工具箱

* **Agent Skills（定审美、去“廉价 AI 味”、做审计）**
  * `anthropics/skills@frontend-design`：确立高级科技感的设计系统与排版层级，避免俗套紫蓝渐变。
  * `pbakaus/impeccable`：提供 `/shape`、`/typeset`、`/critique`、`/polish`、`/harden` 等精细指令，系统化打磨暗黑对比度、动效与边界态。
  * `nextlevelbuilder/ui-ux-pro-max-skill`：提供科技感暗色配色、字体配对与 Next.js 落地规范库。
  * `vercel-labs/agent-skills`：内置 `web-design-guidelines`（100+ 无障碍与排版检查项）与 `react-best-practices`（Next.js 性能与 Bundle 优化）。
* **MCP Servers（接组件、查最新文档、浏览器实测、委派编码）**
  * `grok-delegate` MCP（`delegate` / `cancel` / `doctor`）：将多文件开发、重构、对抗审查委派给用户的 Grok Build 订阅。
  * `shadcn` MCP：直接拉取最新官方 shadcn/ui 组件与区块源码。
  * `21st.dev` MCP（`@21st-dev/magic`）：按需引入高质量科技风 React + Tailwind 动效区块。
  * `Context7` MCP：实时查询 Next.js、Tailwind v4、Vercel AI SDK 最新版本文档，杜绝过时 API 幻觉。
  * `Chrome DevTools` MCP / `Playwright` MCP：打开本地预览页面做桌面端/移动端截图、Console 报错、LCP 性能与无障碍实测。
  * `Vercel` MCP（按需）：查询部署构建日志与 Preview 预览环境。

### 5. Antigravity × Grok Build 双 Agent 协作红线

| 角色 | 核心职责 | 典型场景 |
| :--- | :--- | :--- |
| **Antigravity（架构师 & 审核官）** | 需求澄清、信息架构与 Schema 设计、科技风 `DESIGN.md` 制定、给 Grok 编写精准 `spec`、**代码 Diff 审查 + 构建验证 + 浏览器实测验收**、单文件微调 | 架构决策、Spec 拆解、视觉与安全把关、验收把控、1–2 行快速修复 |
| **Grok Build（执行工程师 & 对抗审查员）** | 通过 `grok-delegate` MCP 承接明确边界的多文件编码、脚手架搭建、批量组件开发、重构及 `mode: "ask"` 对抗安全/逻辑审查 | 脚手架初始化、多页面/多组件开发、科技风动效封装、AI 接口实现、上线前对抗审查 |

> **协作铁律**：
> 1. **必须通过 `grok-delegate` MCP 调用**（`delegate` / `cancel` / `doctor`），不直接用 shell 调 `grok` CLI。
> 2. **Spec 必须自包含、Workspace 必须收敛**：每次调用 `delegate` 必须写清目标、精确文件范围、不可违反的架构决策与验收命令，并用 `contextFiles` 挂载 `DESIGN.md` / Schema 文件，不传虚构目录。
> 3. **绝不盲信 Grok 回执**：每次 Grok Build (`mode: "agent"`) 完成后，Antigravity **必须亲自执行** `git status`、`git diff`、`pnpm build` / `tsc --noEmit` 与浏览器实测；不达标则用 `resumeSessionId` 要求定点返工。
> 4. **避免过度委派**：单文件小改、文案润色、环境变量说明等直接由 Antigravity 本地完成。

---

## 推荐项目目录结构（供后续步骤对齐）

```text
.
├── DESIGN.md                      # 科技风视觉与交互设计规范（Antigravity 产出，供 Grok 引用）
├── content/
│   └── projects/                  # 项目深度 Case Study（.mdx 文件）
│       ├── project-1.mdx
│       └── project-2.mdx
├── public/
│   ├── images/                    # 头像、项目架构图、封面、OG 分享图
│   ├── demos/                     # 60 秒项目录屏 / GIF 兜底素材
│   └── resume.pdf                 # 可直接下载的投递版 PDF 简历
├── src/
│   ├── app/
│   │   ├── layout.tsx             # 全局 Layout、字体、ThemeProvider（默认 dark）、Dock / 导航 & AI 入口
│   │   ├── page.tsx               # 首页（科技风 Hero + 实习时间线 + 项目 Bento Grid + 联系方式）
│   │   ├── projects/[slug]/page.tsx # MDX 项目深度拆解页
│   │   ├── cv/page.tsx            # 打印友好型在线简历页（Print-to-PDF 自动切白底）
│   │   └── api/chat/route.ts      # AI 简历分身流式接口（含限流、护栏与 Prompt Caching）
│   ├── components/
│   │   ├── ui/                    # shadcn/ui 基础组件
│   │   ├── magicui/               # 科技感动效组件（DotPattern、BorderBeam、NumberTicker、Dock 等）
│   │   ├── sections/              # Hero、ExperienceTimeline、ProjectBento、Contact、CommandMenu 等区块
│   │   └── ai/                    # AiResumeChat 浮窗/抽屉组件、预设问题按钮、流式气泡
│   ├── data/
│   │   ├── profile.ts             # 个人基本信息、求职意向、教育背景、社交链接
│   │   ├── experience.ts          # 结构化实习经历（STAR + 量化结果）
│   │   └── ai-context.ts          # 汇总给 AI 简历分身的知识上下文与 System Prompt 规则
│   └── lib/
│       ├── rate-limit.ts          # 单 IP 速率限制工具
│       └── utils.ts               # 通用工具函数
└── content-collections.ts         # Content Collections（或 velite.config.ts）Schema 定义
```

---

## 分步实施路线图

---

### 第一步：开发环境检查与 MCP / Agent Skills 就绪

* **责任分工**：**Antigravity 主导执行**（不委派 Grok Build，仅调用 `grok-delegate` 的 `doctor` 体检）
* **涉及工具**：`grok-delegate` (`doctor`)、`shadcn` MCP、`Context7` MCP、`Chrome DevTools` MCP、Skills CLI
* **执行清单**：
  1. 检查本地 Node.js（推荐 Node 20+）与 `pnpm` 环境。
  2. 调用 `grok-delegate` MCP 的 `doctor` 工具，确认 `grok` CLI 登录状态、订阅可用性与工作区就绪状态。
  3. 确认或安装前端核心 Agent Skills：
     * `npx skills add anthropics/skills@frontend-design`
     * `npx skills add vercel-labs/agent-skills`
     * `npx skills add nextlevelbuilder/ui-ux-pro-max-skill`
     * （可选）安装 `pbakaus/impeccable` 用于第七步打磨验收。
  4. 确认 `Context7`、`shadcn`、`21st.dev`、`Chrome DevTools` 等 MCP 可正常调用。
* **审核与验收标准**：
  * `grok-delegate` `doctor` 返回正常且无认证报错。
  * 本地 `node -v` ≥ 20，`pnpm -v` 可用。

---

### 第二步：内容资产沉淀与数据 Schema 设计（内容先行）

* **责任分工**：**用户提供原始履历素材 → Antigravity 负责结构化建模与 MDX 模板定型**（不委派 Grok Build，保证内容与产品叙事质量）
* **执行清单**：
  1. 梳理并固定个人基本信息字段（`src/data/profile.ts`）：姓名、一句话 AI PM 定位、求职目标岗位、学校/专业、核心能力标签（如 Agent / RAG / Eval / 数据分析 / 原型落地）、联系方式与 PDF 简历路径。
  2. 梳理实习经历数据结构（`src/data/experience.ts`）：按「公司、岗位、起止时间、一句话业务背景、3 条量化核心成果、可展开的 AI 策略与产品决策细节」组织。
  3. 设计 AI PM 专属的项目深度拆解 MDX Frontmatter 与正文模板（`content/projects/*.mdx`），每个核心项目强制覆盖五段式叙事：
     * **01 背景与约束**：用户/业务痛点、延迟/成本/准确率约束。
     * **02 架构与模型权衡**：为什么选模型 A / 方案 A（如 RAG vs Long Context、Workflow vs Agent）。
     * **03 失败案例与兜底设计（Show Your Rejection）**：真实遇到过的幻觉、超时、Bad Case 及产品层面的交互兜底。
     * **04 Eval 评测与量化结果**：评测集构建方式、核心指标前后对比、线上/用户反馈数据。
     * **05 在线 Demo 与录屏兜底**：可体验链接 + 60 秒操作录屏/GIF。
* **审核与验收标准**：
  * TypeScript 数据接口清晰、零冗余字段。
  * 至少完成 1 份完整个人信息 + 全部实习经历 + 2–3 个核心项目草稿（先保证内容扎实，再写 UI）。

---

### 第三步：高级科技风视觉规范定调（产出 `DESIGN.md`）

* **责任分工**：**Antigravity 主导设计并产出 `DESIGN.md` →（可选）Grok Build `mode: "ask"` 提供第二意见评审**
* **涉及 Skill**：`frontend-design`、`ui-ux-pro-max`
* **执行清单**：
  1. 锁定**深色优先高级科技风（Dark-First Tech Aesthetic）**方案，对标 Linear / Vercel / Raycast 视觉克制感，明确拒绝高饱和紫粉霓虹渐变。
  2. 产出项目根目录 `DESIGN.md`，冻结以下设计 Token：
     * **色彩 Token**：深空灰黑底色、半透明微磨砂卡片表面、`1px` 极细边框、冷青/冰蓝单强调色、终端状态绿，以及可选的亮色模式映射。
     * **字体层级**：英文与核心数据用 `Geist` / `Geist Mono`，中文用 `Noto Sans SC` / 系统回退，正文行高 `1.7`，明确 WCAG AA 以上文字对比度。
     * **科技动效清单**：明确哪些区块用哪些动效（Hero 点阵背景 + 顶部微光、代表作卡片 `Border Beam` + `Card Spotlight`、关键指标 `Number Ticker`、支持 `Cmd+K` 快捷命令面板），入场时长 ≤ 300ms，尊重 `prefers-reduced-motion`。
     * **响应式断点**：重点适配桌面端 `1280px+` 与手机/微信内置浏览器 `375px–430px`。
  3. 确定页面路由表：`/`（首页）、`/projects/[slug]`（项目详情）、`/cv`（打印友好简历）、`/api/chat`（AI 简历分身接口）。
* **审核与验收标准**：
  * `DESIGN.md` Token 完整、无歧义，可直接作为 `contextFiles` 传入后续所有 Grok Build 委派任务。
  * 用户确认科技风设计基调后再进入编码阶段。

---

### 第四步：Next.js 脚手架初始化与基础工程骨架

* **责任分工**：**Grok Build（`mode: "agent"`）执行多文件初始化与基础配置 → Antigravity 审核 Diff 与构建**
* **涉及 MCP / 框架**：`grok-delegate`、`Context7` MCP、`shadcn` MCP、Next.js App Router、Tailwind v4、Content Collections / Velite
* **执行清单（写入 Grok Build `spec`）**：
  1. 初始化 Next.js (App Router) + TypeScript + Tailwind CSS v4 项目结构，在 `globals.css` 注入 `DESIGN.md` 定义的科技风 CSS Variables。
  2. 初始化 `shadcn/ui` 与基础组件（`Button`、`Badge`、`Card`、`Dialog/Sheet`、`Command`、`Accordion`、`Separator` 等）。
  3. 配置 MDX 内容编译管道（Content Collections 或 Velite），打通 `content/projects/*.mdx` 的 Zod 校验与类型生成。
  4. 搭建全局 `src/app/layout.tsx`：默认启用 `dark` 科技主题（支持切换）、配置 `Geist` / `Geist Mono` + 中文回退字体、顶部极简毛玻璃导航或底部悬浮 Dock、`Cmd+K` 快捷指令入口与基础 SEO Metadata。
* **Antigravity 审核与验收标准**：
  * 亲自查看 `git status` 与 `git diff`，确认无多余依赖、无过时 Pages Router / Contentlayer 残留。
  * 本地运行 `pnpm tsc --noEmit` 与 `pnpm build` 全部通过，0 报错。

---

### 第五步：核心页面开发（个人信息、实习经历、项目 Bento Grid、MDX 详情、`/cv` 打印页）

* **责任分工**：**Antigravity 拆分页面 Spec → Grok Build（`mode: "agent"`）分批实现页面与组件 → Antigravity 逐批代码与视觉审核**
* **涉及 MCP / 组件库**：`grok-delegate`、`shadcn` MCP、`21st.dev` MCP、Magic UI、Aceternity UI / React Bits、Motion
* **执行清单（拆为 2 次聚焦的 Grok Build 委派，避免单次改动面过大）**：
  * **子任务 5A（科技风首页主体）**：
    1. **科技风 Hero 首屏**：极浅点阵背景 + 顶部单色微光、`Open to Work` 呼吸绿点状态徽章、个人定位与核心数字指标（`Number Ticker` + `Geist Mono`）、Shimmer 主 CTA（查看项目 / 唤起 AI 简历分身）、一键下载 PDF 简历与复制邮箱。
    2. **实习经历时间线（Experience）**：左侧带微光节点的时间轴，默认展示公司/岗位/等宽时间范围/3 条量化指标，点击平滑展开业务痛点与 AI 产品策略。
    3. **项目经历 Bento Grid**：非对称 Bento 卡片布局 + 鼠标跟随 `Card Spotlight`，核心代表作卡片配备极细 `Border Beam` 流光边框，卡片呈现量化结果标签与 AI 技术栈，点击跳转 `/projects/[slug]`。
    4. **能力矩阵 / 工具墙 + 页脚联系区**：平滑 `Marquee` 或分组网格展示 AI 工具链与产品方法论。
  * **子任务 5B（详情页与打印页）**：
    1. **`/projects/[slug]` 深度详情页**：暗色极客文档排版（粘性目录 TOC、自定义 Callout/权衡对比卡片、指标对比表、架构图点击放大、在线 Demo 入口与 60 秒录屏播放器占位）。
    2. **`/cv` 打印友好简历页**：参考 `BartoszJarocki/cv`，屏幕端延续精致科技排版，配置专属 `@media print` CSS 在打印/导出 PDF 时自动切为白底黑字 A4 极简版式，无断页错乱。
* **Antigravity 审核与验收标准**：
  * 审阅全部新增/修改组件的 Diff，确认完全读取 `src/data/*` 与 `content/projects/*`，无硬编码假数据残留。
  * 运行 `pnpm build` 验证所有动态路由静态预渲染成功。
  * 启动本地服务并用 `Chrome DevTools` MCP 检查桌面端与移动端科技风渲染质感、文字对比度与 Console 0 报错。

---

### 第六步：AI 产品经理杀手锏——「AI 简历分身」与交互 Demo

* **责任分工**：**Antigravity 定义安全与 Prompt 架构 → Grok Build（`mode: "agent"`）实现前后端代码 → Grok Build（`mode: "ask"`）执行对抗安全审查 → Antigravity 实测终审**
* **涉及技术**：Vercel AI SDK (`ai`)、OpenAI 兼容 Provider（DeepSeek / 通义千问 Qwen / OpenRouter）、System Prompt + Prompt Caching、IP 限流
* **核心产品与工程决策（面试高光谈资）**：
  * **拒绝过度工程化**：个人履历与项目详情总量在 5k–15k 字级别，直接结构化拼装进 System Prompt + 开启 Prompt Caching，无需重度搭建向量数据库，既消除检索漏召回，又能向面试官展示你对 Context Window、延迟与运维成本的产品权衡。
* **执行清单**：
  1. 编写 `src/data/ai-context.ts`：自动聚合 `profile.ts`、`experience.ts` 与项目摘要，定义严格 System Prompt（只回答与候选人履历、项目决策、AI 产品思考相关问题；遇到未知事实坦诚说明并引导联系本人，严禁编造经历）。
  2. 实现 `src/app/api/chat/route.ts`：
     * 使用 Vercel AI SDK `streamText` 实现低延迟流式输出。
     * 通过环境变量 `AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL` 解耦模型供应商，方便一键切换 DeepSeek / Qwen / OpenRouter。
     * 实现单 IP 速率限制（如每分钟 10 次请求）、单次输入字数限制与 `maxTokens` 上限（如 600 tokens），防止 API 额度被恶意刷爆。
  3. 实现科技感对话组件 `AiResumeChat`（右下角悬浮触发器 / `Cmd+K` 唤起的毛玻璃对话抽屉）：
     * 顶部显示模型状态与在线呼吸灯；预置 3–4 个面试官一键提问按钮（如「介绍你最有代表性的 AI 项目」「你在某段实习中如何做 Eval 评测」「你的技术背景与优势是什么」）。
     * 支持流式打字机渲染、Markdown 代码/表格高亮、重新生成、错误/限流友好降级提示。
  4. （可选）如有独立交互式 AI 小 Demo，支持内嵌或卡片跳转，并配 60 秒录屏/GIF 兜底。
* **对抗审查与验收标准**：
  * 调用 `grok-delegate`（`mode: "ask"`）对 `route.ts` 与 `rate-limit.ts` 做对抗审查：检查 Prompt 注入绕过、超大 payload 攻击、API Key 泄露风险、异常流中断处理。
  * Antigravity 亲自实测真实对话流、预设问题点击、触发限流后的降级 UI、以及断网/无 Key 时的优雅降级。

---

### 第七步：视觉打磨、无障碍与多端体验审计

* **责任分工**：**Antigravity 主导全维度审计 → 若存在批量样式/性能问题，委派 Grok Build（`mode: "agent"`）集中修复 → Antigravity 复审**
* **涉及 Skill / MCP**：`pbakaus/impeccable`、`vercel-labs/agent-skills`、`Chrome DevTools` MCP
* **执行清单**：
  1. 科技风视觉与细节打磨：参照 `impeccable`（`/critique`、`/polish`、`/harden`）逐屏检查暗色背景下的中文可读性、细边框与聚光灯层次、长标题换行与卡片溢出，避免“过度发光导致发糊”。
  2. 工程与性能审计：参照 `vercel-labs/agent-skills` 检查动效帧率（避免移动端掉帧）、图片懒加载与 `next/image` 优化、Bundle 体积、LCP 首屏渲染速度、键盘焦点态与无障碍（a11y）。
  3. 社交传播与分享体验：配置完整 SEO `title` / `description` 与科技风 Open Graph (`og:image`)，保证把链接发到微信/Boss直聘/脉脉时呈现专业预览卡片。
  4. `/cv` 打印实测：在浏览器实际执行打印预览，确认暗色页面切白底 A4 PDF 排版整齐。
* **审核与验收标准**：
  * `Chrome DevTools` MCP 实测桌面端（1440px）与移动端（390px）均无横向滚动条、无 Console 报错、无死链。
  * `pnpm build` 产物健康，无 TypeScript/ESLint 警告遗留。

---

### 第八步：域名绑定、生产部署与国内访问实测

* **责任分工**：**用户准备个人域名与模型 API Key → Antigravity 协助配置部署流程与验证脚本（按需使用 `Vercel` MCP）**
* **执行清单**：
  1. 购买简短个人域名（推荐 `.me` / `.ai` / `.dev` / `.cn`），配置 DNS 解析。
  2. 将代码推送至 GitHub 仓库，接入 **Vercel**（配置 `AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL` 等生产环境变量），绑定自定义域名并开启 HTTPS。
  3. **国内访问加速保障（二选一）**：
     * 方案 1：直接使用 Vercel + 自定义域名，在国内多运营商实测延迟满足秒开。
     * 方案 2：若部分运营商偏慢，接入 **腾讯云 EdgeOne Pages**（或 DNS 智能分流：国内走 EdgeOne，海外走 Vercel）。
  4. **真实求职场景验收**：
     * 使用手机 4G/5G 网络在**微信内置浏览器**中打开个人域名。
     * 完整走查：首页加载速度 → 点击项目详情 → 体验「AI 简历分身」问答 → 下载 PDF 简历。
* **验收标准**：
  * 国内免代理 2 秒内首屏可见，微信内暗色渲染正常、无白屏，AI 对话流式响应稳定，PDF 简历可正常打开下载。

---

## 常见避坑清单（执行期自查）

1. **科技风 ≠ 廉价赛博霓虹**：切忌大面积紫蓝高饱和渐变和晃眼粒子背景；高级科技感的核心是**深色留白、极细边框、等宽数据排版与克制的局部微光**。
2. **简历印 `.vercel.app` 域名**：国内网络环境下默认域名极易打不开，务必绑定自定义域名并做国内实测。
3. **中文字体拖垮首屏**：切忌全量引入几 MB 的本地中文字体文件，优先使用子集化或系统字体回退。
4. **暗色网页直接打印变“黑纸”**：`/cv` 页务必配置 `@media print` 强制切回白底黑字，否则 HR 导出/打印体验极差。
5. **AI 接口不设防被刷爆**：`/api/chat` 必须有速率限制、`maxTokens` 上限与 System Prompt 边界约束，并在模型供应商后台设置月度消费硬上限。
6. **交互 Demo 无兜底**：所有外部或 API 驱动的 Demo 旁务必附带 60 秒录屏/GIF，防止面试官查看时因网络或额度问题看到空白页。
7. **盲信子 Agent 改动**：每次 Grok Build 完成后必须由 Antigravity 查 `git diff` + 跑 `pnpm build` + 实测页面，禁止未验证直接进入下一步。
