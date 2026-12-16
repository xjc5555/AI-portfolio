export const navItems = [
  { href: "/#overview", label: "概览", keywords: "概览 首页 hero overview" },
  { href: "/#experience", label: "实习", keywords: "实习 经历 experience" },
  { href: "/#projects", label: "项目", keywords: "项目 projects case" },
  { href: "/#extensions", label: "延伸", keywords: "个人延伸 延伸 思考 调研 方法论 extensions" },
  { href: "/cv", label: "简历", keywords: "在线简历 简历 cv 打印" },
] as const;

export function isNavActive(href: string, pathname: string, hash: string) {
  if (href === "/cv") return pathname === "/cv";
  if (href === "/#projects") {
    return pathname.startsWith("/projects") || (pathname === "/" && hash === "#projects");
  }
  if (href === "/#experience") return pathname === "/" && hash === "#experience";
  if (href === "/#extensions") return pathname === "/" && hash === "#extensions";
  return pathname === "/" && (hash === "" || hash === "#overview");
}
