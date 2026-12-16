# DESIGN.md — 徐佳聪 AI 产品经理个人网站（定稿 · 纯粹统一配色 + 悬浮毛玻璃胶囊 + 淡彩鼠标跟光）

> **设计定稿原则**：
> 1. **明暗模式各自完全统一**：浅色模式纯粹通透（`#FFFFFF` ↔ `#F5F5F7` / `#FAFAFC`），零黑色块混搭；深色模式纯粹深空曜石色阶（`#09090B` ↔ `#0E0F13` / `#14161C`），零突兀浅灰块混搭。
> 2. **顶部悬浮立体毛玻璃胶囊**：移除左侧姓名，改为居中有明显通透磨砂与立体边高光的宽幅胶囊（`max-w-[760px]`），左侧导航铺开，右侧保留快捷指令、主题切换与苹果蓝 `AI 分身`。
> 3. **鼠标跟随淡蓝/淡彩光晕**：Hero 舞台与全部 Bento 卡片均配备丝滑的鼠标跟随淡天蓝—淡彩径向聚光灯。

---

## 1. 全宽 6 段同色调呼吸节奏

| 段落 | 浅色模式（Light） | 深色模式（Dark） | 核心职责 |
| :--- | :--- | :--- | :--- |
| **顶部悬浮导航** | `rgba(255,255,255,0.54)` 通透毛玻璃胶囊 | `rgba(20,22,28,0.58)` 深曜石毛玻璃胶囊 | 五项：`概览 \| 实习 \| 项目 \| 延伸 \| 简历`，右侧 `⌘K`、主题切换与 `AI 分身`。桌面端顶部悬浮，窄屏贴底 |
| **Band 1 · Hero** | `#FFFFFF` 纯白 + 极光 + 鼠标淡彩跟光 | `#09090B` 深空曜石 + 极光 + 鼠标淡彩跟光 | `hero-stage-band` 在底部交给珠光浅灰，悬浮胶囊压在极光之上 |
| **Band 2 · 概览 Bento** | `#F5F5F7` 起、以 `band-to-canvas` 交回纯白 | `#0E0F13` 起、交回 `#09090B` | 7 列教育背景 + 5 列核心聚焦方向 |
| **Band 3 · 实习经历** | `#FFFFFF` 纯白（内含 `#FAFAFC` `variant="soft"` 实线卡），`band-to-parchment` | `#09090B` 深空曜石（内含 `#14161C` 实线卡） | 外层卡片默认收起。展开后是统一的 `TopicWorkbench`：左 4 列无边框叙事（`lead` + `context`），右 8 列无序号三步分段，没有底部翻页条 |
| **Band 4 · 项目经历** | `#F5F5F7` 珠光浅灰（`band-to-canvas`） | `#0E0F13` 深曜石 | 首页横向画廊已填满 5 个项目：`mini-codex`、`thickening`、`cyber-taoke`、`gym-partner`、`finbuddy`。详情页统一四行规格、章节跳转、画面内 `SceneMedia` 与 `CasePager` |
| **Band 5 · 个人延伸（`#extensions`）** | `band-to-parchment`，底部交到珠光浅灰 | 同结构的深色浅灰交接 | 5 篇真实主题。桌面 `3 + 2`、平板 `2 + 2 + 1` Bento，打开居中 `z-[80]` 的 `ExtensionModal` |
| **Band 6 · 页脚** | `band-to-canvas`：从延伸段底部的浅灰无缝接回 `#FFFFFF` | 从深色浅灰接回 `#09090B` | 个人摘要、站内导航、快捷复制与声明 |

---

## 2. 色彩与排版规范

* **单一交互强调色**：Light `#0066CC`（聚焦 `#0071E3`），Dark `#2997FF`。
* **字体栈**：`"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, var(--font-inter), "PingFang SC", "Noto Sans SC", sans-serif`，`font-feature-settings: "ss03"`，严格遵循 `300 / 400 / 600 / 700` 字重阶梯（不用 `500`），正文 `17px / 1.47`。
* **圆角与按钮**：卡片统一 `18px`，按钮支持 `active:scale-95` 与 Hero 主次按钮轻磁吸涟漪。

---

## 3. Apple 横向项目画廊与悬停规范

* **轨道对齐与探头（Peek）**：轨道左侧与 `max-w-[1080px]` 主轴对齐（`px-4 sm:px-6 lg:px-[max(1.5rem,calc((100vw-1080px)/2+1.5rem))]`，配合同值 `scroll-padding-inline-start`），右侧延伸至视口边缘；卡片采用统一紧凑宽度（`w-[84vw] max-w-[360px] sm:w-[390px] sm:max-w-none md:w-[430px] lg:w-[456px]`），在桌面端自然露出第 3 张卡片边缘。
* **五个已填充项目**：`mini-codex`、`thickening`、`cyber-taoke`、`gym-partner`、`finbuddy`，不再保留待填充槽位。详情页统一四行规格概览、章节跳转条、画面内 `SceneMedia` 标签，以及 `CasePager`（`← 返回项目经历` / `下一个项目 →`）。
* **导航与物理手感**：右上角配备 Apple 风格圆形磨砂 `<` / `>` 翻页按钮与可点击进度点；轨道使用原生 `snap-x snap-mandatory`，支持鼠标拖拽滚动（拖拽位移 `> 6px` 时屏蔽误触跳转，拖拽期间临时放开 `snap`），**严禁劫持页面纵向滚轮**。
* **投影防裁切**：滚动轨道内预留充足上下呼吸间距（`pt-4 pb-10 -mt-2`），确保卡片悬停上浮与弥散投影不被 `overflow-x-auto` 容器裁切。
* **四层克制悬停动效（仅 `@media (hover: hover)` 生效，遵循 `prefers-reduced-motion: reduce`）**：
  1. **本体微抬升与弥散投影**：卡片悬停上浮 `translateY(-6px)`（`cubic-bezier(0.22, 1, 0.36, 1)`），配合明暗各自调校的 Apple 多层弥散投影。
  2. **克制单色描边 + 跟光**：保留柔顺鼠标淡蓝聚光灯（`bento-spotlight`）与单色苹果蓝边框高亮（`var(--border-hover)`），**项目卡片关闭 `.bento-beam` 彩色旋转流光边框**。
  3. **封面微推进**：顶部 `aspect-[16/10]` 封面容器在父卡悬停时内部画面平滑放大 `scale(1.04)`（`duration-500`）。
  4. **同组聚焦与圆形行动钮**：桌面端悬停某卡时，同组未悬停卡片微降不透明度至 `0.84`；卡片右下角 `size-9` 圆形 `↗` 按钮在悬停时填充 `--accent`（Light `#0066CC` / Dark `#2997FF`）并反白图标。

---

## 4. 实习经历：默认收起的外层卡片与 AC 形态 1 工作台

* **三段实习**：`01 腾讯`（迁移 / MigraQ / AnKnow Trace 与批量测评）、`02 美团`（四路径编排 / Eval Agent / 沙箱门禁）、`03 美的集团`（合成数据 / SS-JFT / `0.6B` 边缘端）。外层卡片默认收起，点开课题后才展开 `TopicWorkbench`。
* **Logo 底座明暗规范**：横向品牌字标（`tencent.png`、`meituan.png`、`midea.png`、`tencent-cloud.svg`）与深色矢量图标（`codex.svg`、`claude.svg`、`trae.svg` 等）统一置于干净的圆角浅色微底座（`bg-white dark:bg-white/95` + `1px` 极细边框）内，保证在浅色与深色模式下均具备 100% 识别对比度。
* **`TopicWorkbench`（左静右动）**：九个课题共用同一骨架，不再重复外层副标题，也不再使用底部 `ExperienceDeepDive` 手风琴。
  1. **左 4 列叙事**：顶对齐、无边框、无标签。一句 `lead` 说明做了什么，一段 `context` 说明卡点，没有底部等宽口号。
  2. **右 8 列三步**：无序号的分段标签，只显示步骤标题。方向键、Home、End 移动焦点。步内仍可单选平台、路径、阶段或对照方案。字段标签用中文（如「输入 / 做法 / 产出」），不再用 `input · 输入` 这类双语标签。
  3. **没有底部翻页条**，也不再显示「第 n / 3 步」。第三步收纳原先深潜区里的取舍与复盘。

## 5. 个人延伸与页脚交接

* **Band 5 · `#extensions`**：5 篇真实主题，不用占位文案。网格在桌面端是 `3 + 2`（`lg:grid-cols-6`，前三张 `col-span-2`、后两张 `col-span-3`），平板端是 `2 + 2 + 1`。
* **`ExtensionModal`**：居中，`z-[80]`。底部是 `← 上一篇` / `下一篇 →`，以及 `就这个话题问 AI 分身 →`，把当前话题交给 AI 抽屉。
* **Band 6 · 页脚**：`band-to-canvas`。延伸段 `band-to-parchment` 在底部交到珠光浅灰，页脚从这块浅灰无缝接回画布。
