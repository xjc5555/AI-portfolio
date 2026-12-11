export interface EducationItem {
  period: string;
  school: string;
  badges: string[];
  major: string;
  degree: string;
}

export interface MethodologyStep {
  step: string;
  title: string;
  description: string;
}

export interface ToolGroup {
  category: string;
  items: string[];
}

export interface ProfileData {
  name: string;
  englishName: string;
  avatar: string;
  comicPortrait: string;
  comicAvatar: string;
  roles: string[];
  headline: string;
  availability: string;
  summary: string;
  email: string;
  wechat: string;
  location: string;
  education: EducationItem[];
  focusAreas: string[];
  methodologySteps: MethodologyStep[];
  tools: ToolGroup[];
}

export const profile: ProfileData = {
  name: "徐佳聪",
  englishName: "Jiacong Xu",
  avatar: "/images/portrait.jpg",
  comicPortrait: "/images/comic-portrait.jpg",
  comicAvatar: "/images/comic-avatar.jpg",
  roles: ["AI 产品经理", "技术产品经理"],
  headline: "AI 产品经理 / 技术产品经理",
  availability: "求职中 · 2027 届硕士",
  summary:
    "东北大学人工智能硕士在读，2027 届。有算法和 AI 产品实践，熟悉模型的能力边界，也了解 AI 产品从设计、验证到落地的过程。",
  email: "xujiacong0617@163.com",
  wechat: "xjc15561585533",
  location: "中国 · 沈阳 / 可全国实习与校招",
  education: [
    {
      period: "2024.9 – 2027.6",
      school: "东北大学",
      badges: ["985", "211", "双一流"],
      major: "人工智能",
      degree: "硕士",
    },
    {
      period: "2019.9 – 2023.6",
      school: "山东理工大学",
      badges: [],
      major: "地理信息科学",
      degree: "本科",
    },
  ],
  focusAreas: [
    "AI 平台与 Agent 底座",
    "跨平台资产迁移与 ToB 落地",
    "Trace 可观测与分层评测",
    "RAG 检索微调与成本权衡",
  ],
  methodologySteps: [
    {
      step: "01",
      title: "确定性代码与脚本优先",
      description: "规则明确、格式转换与红线校验直接交由程序执行，零幻觉且无额外推理时延",
    },
    {
      step: "02",
      title: "私域事实走 RAG 与微调",
      description: "高频更新知识建索引检索；遇相似术语混淆或端侧算力受限配合轻量模型微调",
    },
    {
      step: "03",
      title: "固定 SOP 走确定性工作流",
      description: "步骤与分支由业务锁死时用 Workflow 保障稳定与可定位，仅局部节点调模型",
    },
    {
      step: "04",
      title: "动态反馈决策才上 Agent",
      description: "需根据中间运行或检索反馈决定下一步时采用 Agent，内部子步骤仍收拢回脚本与工作流",
    },
  ],
  tools: [
    {
      category: "产品与商业交付",
      items: ["场景边界与 PRD", "HTML 画布交互原型", "ToB 迁移方案 / FDE 演示", "Figma"],
    },
    {
      category: "Agent 与平台架构",
      items: ["SKILL.md + Refs + Scripts", "MCP 协议与连接器", "四层 Trace (Agent/Session/Trace/Span)", "Claude Code / Codex"],
    },
    {
      category: "评测与算法底座",
      items: ["二元分级 Rubric", "规则 + LLM Judge + HITL", "Pass^k 稳定性门禁", "SS-JFT 微调 / Python"],
    },
  ],
};
