"use client";

import { Command } from "cmdk";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bot,
  Briefcase,
  Compass,
  FileText,
  FolderKanban,
  LayoutGrid,
  Mail,
  MessageSquare,
  Moon,
  Search,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { profile } from "@/data/profile";
import { navItems } from "@/components/site/nav";
import { useSiteUi } from "@/components/site/UiProvider";
import { copyText } from "@/components/ui/copy-button";

const navIcons: Record<(typeof navItems)[number]["href"], LucideIcon> = {
  "/#overview": LayoutGrid,
  "/#experience": Briefcase,
  "/#projects": FolderKanban,
  "/#extensions": Compass,
  "/cv": FileText,
};

const itemClass =
  "flex cursor-pointer items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-[14px] font-normal text-ink data-[selected=true]:bg-accent/10 data-[selected=true]:text-accent";

export function CommandMenu() {
  const { commandOpen, setCommandOpen, openAi } = useSiteUi();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const reduce = useReducedMotion() === true;
  const isLight = resolvedTheme !== "dark";

  useEffect(() => {
    if (!commandOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCommandOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [commandOpen, setCommandOpen]);

  function closeAndGo(href: string) {
    setCommandOpen(false);
    if (href.startsWith("/#") && window.location.pathname === "/") {
      const id = href.slice(2);
      const behavior = reduce ? "instant" : "smooth";
      if (id === "overview") {
        window.scrollTo({ top: 0, behavior });
      } else {
        const element = document.getElementById(id);
        if (element) {
          const topOffset = window.innerWidth >= 640 ? 88 : 16;
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const targetY = Math.max(
            0,
            Math.min(
              maxScroll,
              Math.round(element.getBoundingClientRect().top + window.scrollY - topOffset),
            ),
          );
          window.scrollTo({ top: targetY, behavior });
        }
      }
      if (window.location.hash) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`,
        );
      }
      return;
    }
    router.push(href);
  }

  return (
    <AnimatePresence>
      {commandOpen ? (
        <motion.div
          className="no-print fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh] sm:pt-[18vh]"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.16 }}
        >
          <button
            type="button"
            aria-label="关闭快捷指令"
            className="modal-backdrop absolute inset-0 bg-[#1d1d1f]/25 backdrop-blur-sm dark:bg-black/60"
            onClick={() => setCommandOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="快捷指令"
            className="liquid-glass relative z-10 w-full max-w-xl overflow-hidden rounded-[18px]"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: 8 }}
            transition={{ duration: reduce ? 0 : 0.18, ease: "easeOut" }}
          >
            <Command label="快捷指令" loop>
              <div className="flex items-center gap-2 border-b border-line px-4">
                <Search className="size-4 shrink-0 text-muted" aria-hidden="true" />
                <Command.Input
                  autoFocus
                  placeholder="跳转分区、复制联系方式或打开分身"
                  className="h-12 w-full bg-transparent text-[17px] text-ink outline-none placeholder:text-muted"
                />
              </div>
              <Command.List className="max-h-80 overflow-y-auto p-2">
                <Command.Empty className="px-3 py-8 text-center text-[14px] text-muted">
                  没有匹配的指令
                </Command.Empty>
                <Command.Group heading="前往">
                  {navItems.map((item) => {
                    const Icon = navIcons[item.href];
                    return (
                      <Command.Item
                        key={item.href}
                        value={`${item.label} ${item.keywords}`}
                        className={itemClass}
                        onSelect={() => closeAndGo(item.href)}
                      >
                        <Icon className="size-4 text-muted" />
                        {item.label}
                      </Command.Item>
                    );
                  })}
                </Command.Group>
                <Command.Group heading="联系">
                  <Command.Item
                    value={`复制邮箱 ${profile.email}`}
                    className={itemClass}
                    onSelect={() => {
                      void copyText(profile.email, "邮箱已复制");
                      setCommandOpen(false);
                    }}
                  >
                    <Mail className="size-4 text-muted" />
                    复制邮箱
                  </Command.Item>
                  <Command.Item
                    value={`复制微信 ${profile.wechat}`}
                    className={itemClass}
                    onSelect={() => {
                      void copyText(profile.wechat, "微信已复制");
                      setCommandOpen(false);
                    }}
                  >
                    <MessageSquare className="size-4 text-muted" />
                    复制微信
                  </Command.Item>
                </Command.Group>
                <Command.Group heading="界面">
                  <Command.Item
                    value="切换主题 亮色 深色"
                    className={itemClass}
                    onSelect={() => {
                      setTheme(isLight ? "dark" : "light");
                      setCommandOpen(false);
                    }}
                  >
                    {isLight ? <Moon className="size-4 text-muted" /> : <Sun className="size-4 text-muted" />}
                    {isLight ? "切换为深色" : "切换为浅色"}
                  </Command.Item>
                  <Command.Item
                    value="打开 AI 简历分身 预览"
                    className={itemClass}
                    onSelect={() => openAi()}
                  >
                    <Bot className="size-4 text-muted" />
                    打开 AI 简历分身
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
            <div className="flex items-center justify-between border-t border-line px-4 py-2.5 font-mono text-[12px] text-ink-muted-48">
              <span>↑↓ 选择</span>
              <span>Enter 执行</span>
              <span>Esc 关闭</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
