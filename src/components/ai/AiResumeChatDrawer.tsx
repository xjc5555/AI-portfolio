"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Send, Square, X } from "lucide-react";
import Image from "next/image";
import { Fragment, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AiFloatingLauncher } from "@/components/ai/AiFloatingLauncher";
import { aiPresets, resolveAiAnswer } from "@/data/ai-qa";
import { profile } from "@/data/profile";
import { useSiteUi } from "@/components/site/UiProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

let messageSeq = 0;

function nextMessageId(prefix: string) {
  messageSeq += 1;
  return `${prefix}-${messageSeq}`;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-black/[0.06] px-1 py-0.5 font-mono text-[12px] text-ink dark:bg-white/[0.1]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

function FormattedAssistantMessage({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, index) => {
        const line = rawLine.trimEnd();
        if (!line.trim()) {
          return <div key={index} className="h-1" aria-hidden="true" />;
        }

        const bulletMatch = line.match(/^\s*(?:[-*•·])\s+(.+)$/);
        if (bulletMatch) {
          return (
            <div key={index} className="flex items-start gap-2 pl-0.5">
              <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              <span className="min-w-0 flex-1">{renderInlineMarkdown(bulletMatch[1])}</span>
            </div>
          );
        }

        const orderedMatch = line.match(/^\s*(\d+[.)])\s+(.+)$/);
        if (orderedMatch) {
          return (
            <div key={index} className="flex items-start gap-1.5 pl-0.5">
              <span className="shrink-0 font-mono text-[12px] font-semibold text-accent">
                {orderedMatch[1]}
              </span>
              <span className="min-w-0 flex-1">{renderInlineMarkdown(orderedMatch[2])}</span>
            </div>
          );
        }

        return <p key={index}>{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

export function AiResumeChatDrawer() {
  const { aiOpen, setAiOpen, setAiKeyboardOpen, pendingAiPrompt, consumePendingAiPrompt } = useSiteUi();
  const reduce = useReducedMotion() === true;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [mobileViewport, setMobileViewport] = useState<{
    top: number;
    height: number;
    keyboardOpen: boolean;
    isMobile: boolean;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const askRef = useRef<(question: string) => Promise<void>>(async () => {});
  const listRef = useRef<HTMLDivElement>(null);
  const inputFocusedRef = useRef(false);
  const syncViewportRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!aiOpen) return;

    const syncViewport = () => {
      const isMobile = window.innerWidth < 640;
      const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
      if (!isMobile && !isCoarsePointer) {
        setMobileViewport(null);
        setAiKeyboardOpen(false);
        return;
      }
      const vv = window.visualViewport;
      const top = Math.max(0, Math.round(vv?.offsetTop ?? 0));
      const height = Math.max(240, Math.round(vv?.height ?? window.innerHeight));
      const keyboardOpen =
        window.innerHeight - height > 120 || (inputFocusedRef.current && height < 540);
      setAiKeyboardOpen(isMobile && keyboardOpen);
      setMobileViewport((prev) =>
        prev &&
        prev.top === top &&
        prev.height === height &&
        prev.keyboardOpen === keyboardOpen &&
        prev.isMobile === isMobile
          ? prev
          : { top, height, keyboardOpen, isMobile },
      );
    };

    syncViewportRef.current = syncViewport;
    const rafId = window.requestAnimationFrame(syncViewport);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", syncViewport);
    vv?.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);

    return () => {
      syncViewportRef.current = null;
      window.cancelAnimationFrame(rafId);
      vv?.removeEventListener("resize", syncViewport);
      vv?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
      setAiKeyboardOpen(false);
    };
  }, [aiOpen, setAiKeyboardOpen]);

  useEffect(() => {
    if (!aiOpen || !listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [aiOpen, messages, streamingId, mobileViewport?.height]);

  useEffect(() => {
    if (!aiOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAiOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [aiOpen, setAiOpen]);

  useEffect(() => {
    if (!aiOpen || !pendingAiPrompt) return;
    const prompt = pendingAiPrompt;
    const shouldDraft = streamingId !== null;
    consumePendingAiPrompt();
    if (shouldDraft) {
      queueMicrotask(() => setDraft(prompt));
      return;
    }
    void askRef.current(prompt);
  }, [aiOpen, pendingAiPrompt, streamingId, consumePendingAiPrompt]);

  function stopGeneration() {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreamingId(null);
  }

  function resetChat() {
    stopGeneration();
    setMessages([]);
    setDraft("");
  }

  async function ask(question: string) {
    const text = question.trim();
    if (!text || streamingId !== null) return;

    const userId = nextMessageId("user");
    const botId = nextMessageId("bot");
    const historyPayload = [
      ...messages
        .filter((msg) => msg.content.trim().length > 0)
        .map((msg) => ({ role: msg.role, content: msg.content })),
      { role: "user" as const, content: text },
    ];

    setDraft("");
    setMessages((current) => [
      ...current,
      { id: userId, role: "user", content: text },
      { id: botId, role: "assistant", content: "" },
    ]);
    setStreamingId(botId);

    const controller = new AbortController();
    abortRef.current = controller;
    let accumulated = "";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historyPayload }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (!chunk) continue;
        const nextContent = accumulated + chunk;
        accumulated = nextContent;
        setMessages((current) =>
          current.map((message) =>
            message.id === botId ? { ...message, content: nextContent } : message,
          ),
        );
      }

      const tail = decoder.decode();
      if (tail) {
        const finalContent = accumulated + tail;
        accumulated = finalContent;
        setMessages((current) =>
          current.map((message) =>
            message.id === botId ? { ...message, content: finalContent } : message,
          ),
        );
      }

      if (!accumulated.trim()) {
        throw new Error("Empty response");
      }
    } catch (error) {
      const isAbort = error instanceof DOMException && error.name === "AbortError";
      if (isAbort) {
        if (!accumulated.trim()) {
          setMessages((current) =>
            current.map((message) =>
              message.id === botId ? { ...message, content: "已停止生成。" } : message,
            ),
          );
        }
        return;
      }
      const fallback = `${resolveAiAnswer(text)}\n\n（在线模型暂时不可用，已切换本地知识库回答）`;
      setMessages((current) =>
        current.map((message) => (message.id === botId ? { ...message, content: fallback } : message)),
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setStreamingId(null);
    }
  }

  useLayoutEffect(() => {
    askRef.current = ask;
  });

  const isStreaming = streamingId !== null;
  const isTouchKeyboardOpen = mobileViewport?.keyboardOpen === true;
  const isMobileKeyboardOpen = isTouchKeyboardOpen && mobileViewport?.isMobile === true;
  const isTabletKeyboardOpen = isTouchKeyboardOpen && mobileViewport?.isMobile === false;

  return (
    <>
      <AiFloatingLauncher open={aiOpen} onOpen={() => setAiOpen(true)} />

      <AnimatePresence>
        {aiOpen ? (
          <motion.aside
            id="ai-resume-drawer"
            role="dialog"
            aria-modal="false"
            aria-label="AI 简历分身"
            className="liquid-glass no-print fixed inset-x-3 bottom-[calc(max(0.875rem,env(safe-area-inset-bottom))+4.25rem)] z-[70] flex max-h-[min(32rem,calc(100dvh-9rem))] flex-col overflow-hidden rounded-[20px] sm:inset-x-auto sm:top-auto sm:right-5 sm:bottom-6 sm:h-auto sm:max-h-[min(38rem,calc(100dvh-7rem))] sm:w-[26rem] sm:rounded-[18px]"
            style={
              isMobileKeyboardOpen && mobileViewport
                ? {
                    top: `calc(${mobileViewport.top}px + max(0.75rem, env(safe-area-inset-top)))`,
                    height: `calc(${mobileViewport.height}px - max(0.75rem, env(safe-area-inset-top)) - 0.5rem)`,
                    bottom: "auto",
                    maxHeight: "none",
                  }
                : isTabletKeyboardOpen && mobileViewport
                  ? {
                      top: `calc(${mobileViewport.top}px + 4.75rem)`,
                      maxHeight: `calc(${mobileViewport.height}px - 5.5rem)`,
                      bottom: "auto",
                    }
                  : undefined
            }
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
          >
            <header
              className={cn(
                "flex items-start justify-between gap-2 border-b border-line px-4 sm:py-3.5",
                isMobileKeyboardOpen ? "py-2.5" : "py-3.5",
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="relative size-10 shrink-0">
                  <Image
                    src={profile.comicAvatar}
                    alt={`${profile.name} AI 分身头像`}
                    width={40}
                    height={40}
                    className="size-10 rounded-full object-cover ring-1 ring-line dark:brightness-[0.95]"
                  />
                  <span
                    className="absolute right-0 bottom-0 size-2.5 rounded-full bg-live ring-2 ring-surface"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[14px] font-semibold text-ink">
                    {profile.name} · AI 简历分身
                  </h2>
                  <Badge
                    variant="accent"
                    className={cn(
                      "mt-1.5 max-w-full overflow-hidden px-2 text-[10.5px] sm:px-2.5 sm:text-[12px]",
                      isMobileKeyboardOpen && "hidden sm:inline-flex",
                    )}
                  >
                    <span className="min-w-0 truncate">DeepSeek 驱动 · 基于真实履历知识库</span>
                  </Badge>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {messages.length > 0 ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="size-8 px-0"
                    aria-label="重置对话"
                    title="重置对话"
                    onClick={resetChat}
                  >
                    <RotateCcw className="size-3.5" />
                  </Button>
                ) : null}
                <Button
                  variant="ghost"
                  size="sm"
                  className="size-8 px-0"
                  aria-label="关闭分身抽屉"
                  onClick={() => setAiOpen(false)}
                >
                  <X className="size-4" />
                </Button>
              </div>
            </header>

            <div ref={listRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-start gap-3 py-2 sm:my-auto">
                  <div className="flex items-start gap-2.5">
                    <Image
                      src={profile.comicAvatar}
                      alt=""
                      width={28}
                      height={28}
                      className="mt-0.5 size-7 shrink-0 rounded-full object-cover ring-1 ring-line dark:brightness-[0.95]"
                    />
                    <p className="rounded-[14px] border border-line bg-surface px-3.5 py-2.5 text-[13.5px] leading-6 text-ink-muted-80">
                      嗨，我是徐佳聪的 AI 分身。你可以问我实习项目细节、架构取舍，或直接贴一段岗位 JD 测匹配度。
                    </p>
                  </div>
                  <p className="px-1 text-[13px] text-muted">试着问我：</p>
                  <div className="flex flex-col items-start gap-2" role="group" aria-label="快捷面试问题">
                    {aiPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className="cursor-pointer rounded-full border border-line bg-surface px-3.5 py-2 text-left text-[13px] leading-5 text-ink transition-[border-color,color,transform] duration-150 hover:border-accent active:scale-[0.98] disabled:cursor-default disabled:opacity-50 motion-reduce:active:scale-100"
                        disabled={isStreaming}
                        onClick={() => void ask(preset)}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message) => {
                  const isThisStreaming = streamingId === message.id;
                  if (message.role === "user") {
                    return (
                      <div
                        key={message.id}
                        className="ml-auto max-w-[85%] break-words whitespace-pre-line rounded-[14px] bg-accent px-3.5 py-2.5 text-[14px] leading-6 text-white"
                      >
                        {message.content}
                      </div>
                    );
                  }
                  return (
                    <div key={message.id} className="flex items-start gap-2.5">
                      <Image
                        src={profile.comicAvatar}
                        alt=""
                        width={28}
                        height={28}
                        className={cn(
                          "mt-0.5 size-7 shrink-0 rounded-full object-cover dark:brightness-[0.95]",
                          isThisStreaming
                            ? "ring-2 ring-accent/60 animate-pulse motion-reduce:animate-none"
                            : "ring-1 ring-line",
                        )}
                      />
                      <div className="max-w-[calc(100%-2.5rem)] break-words rounded-[14px] border border-line bg-surface px-3.5 py-2.5 text-[14px] leading-6 text-ink">
                        {message.content ? (
                          <FormattedAssistantMessage content={message.content} />
                        ) : isThisStreaming ? (
                          <span className="text-[13px] text-muted">正在检索履历并组织回答…</span>
                        ) : null}
                        {isThisStreaming ? (
                          <span className="stream-caret ml-1 inline-block h-3.5 w-px translate-y-0.5 bg-current align-middle" />
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-line px-3 py-2.5 sm:py-3">
              <form
                className="flex items-end gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void ask(draft);
                }}
              >
                <label className="sr-only" htmlFor="ai-resume-question">
                  向简历分身提问
                </label>
                <textarea
                  id="ai-resume-question"
                  value={draft}
                  maxLength={1500}
                  rows={isMobileKeyboardOpen ? 1 : 2}
                  placeholder="输入面试问题，或直接贴入岗位 JD 测匹配度…"
                  className="max-h-28 min-h-11 min-w-0 flex-1 resize-none overflow-y-auto rounded-[11px] border border-line bg-surface px-3 py-2 text-[16px] leading-6 text-ink outline-none placeholder:text-muted sm:min-h-16 [@media(hover:hover)_and_(pointer:fine)]:text-[14px]"
                  onChange={(event) => setDraft(event.target.value)}
                  onFocus={() => {
                    inputFocusedRef.current = true;
                    syncViewportRef.current?.();
                  }}
                  onBlur={() => {
                    inputFocusedRef.current = false;
                    syncViewportRef.current?.();
                  }}
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      if (!isStreaming) {
                        void ask(draft);
                      }
                    }
                  }}
                />
                {isStreaming ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="size-10 shrink-0 px-0"
                    aria-label="停止生成"
                    title="停止生成"
                    onClick={stopGeneration}
                  >
                    <Square className="size-3.5 fill-current" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="accent"
                    size="sm"
                    className="size-10 shrink-0 px-0"
                    aria-label="发送"
                    disabled={!draft.trim()}
                  >
                    <Send className="size-4" />
                  </Button>
                )}
              </form>
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </>
  );
}
