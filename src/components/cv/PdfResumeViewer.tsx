"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import {
  Check,
  ExternalLink,
  Mail,
  Maximize2,
  Minimize2,
  Phone,
  Printer,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { toast } from "sonner";
import { CvToolbar } from "@/components/cv/CvToolbar";
import { useSiteUi } from "@/components/site/UiProvider";
import { copyText } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";
import { RESUME_PDF_URL, supportsPdfEmbed, warmResumePdf } from "@/lib/warm-resume";
import resumePreview from "../../../public/resume/xujiacong-ai-pm-resume-preview.jpg";

export { RESUME_PDF_URL };
export const RESUME_DOWNLOAD_FILENAME = "徐佳聪-AI产品-简历.pdf";
export const ZOOM_STEPS = [75, 90, 100, 115, 130, 150] as const;

const DEFAULT_ZOOM = 100;
const PHONE_NUMBER = "15561585533";
const EMAIL_ADDRESS = "xujiacong0617@163.com";
const COPY_RESET_MS = 1600;

type ContactField = "phone" | "email";

const dockIconClass =
  "nav-dock-btn inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-black/5 active:scale-95 disabled:pointer-events-none disabled:opacity-35 sm:size-8 dark:hover:bg-white/10";

function adjacentZoom(current: number, direction: -1 | 1) {
  const index = ZOOM_STEPS.findIndex((step) => step === current);
  const base = index === -1 ? ZOOM_STEPS.indexOf(DEFAULT_ZOOM) : index;
  const nextIndex = Math.min(ZOOM_STEPS.length - 1, Math.max(0, base + direction));
  return ZOOM_STEPS[nextIndex];
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    target.isContentEditable
  );
}

export function PdfResumeViewer() {
  const { openAi } = useSiteUi();
  const reduceMotion = useReducedMotion() === true;
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [zoom, setZoom] = useState<number>(DEFAULT_ZOOM);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [canEmbedPdf, setCanEmbedPdf] = useState<boolean | null>(null);
  const [copiedField, setCopiedField] = useState<ContactField | null>(null);

  useEffect(() => {
    const widthMq = window.matchMedia("(min-width: 1024px)");
    const pointerMq = window.matchMedia("(pointer: coarse)");
    const sync = () => setCanEmbedPdf(supportsPdfEmbed());
    const rafId = window.requestAnimationFrame(sync);
    widthMq.addEventListener("change", sync);
    pointerMq.addEventListener("change", sync);
    return () => {
      window.cancelAnimationFrame(rafId);
      widthMq.removeEventListener("change", sync);
      pointerMq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
      if (isTypingTarget(event.target)) return;

      const key = event.key;

      if (key === "+" || key === "=") {
        event.preventDefault();
        setZoom((current) => adjacentZoom(current, 1));
        return;
      }

      if (key === "-") {
        event.preventDefault();
        setZoom((current) => adjacentZoom(current, -1));
        return;
      }

      if (key === "0") {
        event.preventDefault();
        setZoom(DEFAULT_ZOOM);
        return;
      }

      if ((key === "f" || key === "F") && !event.repeat) {
        event.preventDefault();
        setIsFullscreen((current) => !current);
        return;
      }

      if (key === "Escape") {
        setIsFullscreen((current) => (current ? false : current));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isFullscreen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  function exitIfBackdrop(event: MouseEvent<HTMLElement>) {
    if (event.target === event.currentTarget) setIsFullscreen(false);
  }

  function handleDownload() {
    toast.success("正在下载 徐佳聪-AI产品-简历.pdf");
  }

  function handlePrint() {
    if (!canEmbedPdf) {
      window.open(RESUME_PDF_URL, "_blank", "noopener,noreferrer");
      toast.info("已在新窗口打开原版 PDF，可直接触发浏览器打印");
      return;
    }
    try {
      const frameWindow = iframeRef.current?.contentWindow;
      if (!frameWindow) throw new Error("print-unavailable");
      frameWindow.print();
    } catch {
      window.open(RESUME_PDF_URL, "_blank", "noopener,noreferrer");
      toast.info("已在新窗口打开 PDF，可直接触发浏览器打印");
    }
  }

  async function copyContact(field: ContactField, value: string, message: string) {
    const copied = await copyText(value, message);
    if (!copied) return;
    setCopiedField(field);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedField(null);
      copyTimerRef.current = null;
    }, COPY_RESET_MS);
  }

  const minZoom = ZOOM_STEPS[0];
  const maxZoom = ZOOM_STEPS[ZOOM_STEPS.length - 1];

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
      <h1 className="sr-only">徐佳聪 · 在线简历</h1>
      <CvToolbar
        pdfUrl={RESUME_PDF_URL}
        downloadFilename={RESUME_DOWNLOAD_FILENAME}
        onOpenAi={openAi}
        onDownload={handleDownload}
      />

      {/* Stays mounted in both modes so the PDF iframe does not reload. */}
      <div
        className={
          isFullscreen
            ? "fixed inset-0 z-[80] flex min-w-0 flex-col bg-black/75 p-4 backdrop-blur-md sm:p-6"
            : "flex min-w-0 flex-col"
        }
        onClick={isFullscreen ? exitIfBackdrop : undefined}
      >
        <div
          className={cn("mb-3 flex shrink-0 justify-end", !isFullscreen && "hidden")}
          onClick={isFullscreen ? exitIfBackdrop : undefined}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="inline-flex cursor-pointer items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[13px] text-white backdrop-blur-md transition-colors hover:bg-white/20"
          >
            <span className="hidden sm:inline">Esc · </span>退出全屏
          </button>
        </div>

        <div
          className={cn(
            "w-full min-w-0 [container-type:inline-size]",
            isFullscreen && "flex min-h-0 flex-1 flex-col",
          )}
        >
          <div
            className={cn(
              "w-full pb-4",
              isFullscreen
                ? "min-h-0 flex-1 overflow-auto"
                : zoom > DEFAULT_ZOOM
                  ? "overflow-x-auto"
                  : "overflow-x-hidden",
            )}
            onClick={isFullscreen ? exitIfBackdrop : undefined}
          >
            <div
              className="flex w-max min-w-full items-start justify-center"
              onClick={isFullscreen ? exitIfBackdrop : undefined}
            >
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
                }
                style={{ "--pdf-zoom": String(zoom / 100) } as CSSProperties}
                className={cn(
                  "relative mx-auto aspect-[210/297] shrink-0 overflow-hidden rounded-[18px] border border-line bg-white apple-product-frame transition-[width] duration-200 ease-out",
                  isFullscreen
                    ? "w-[calc(min(960px,100cqi)*var(--pdf-zoom,1))]"
                    : "w-[calc(min(860px,100cqi)*var(--pdf-zoom,1))]",
                )}
                aria-busy={canEmbedPdf ? !iframeLoaded : false}
              >
                <Image
                  src={resumePreview}
                  alt="徐佳聪 AI 产品经理在线简历"
                  fill
                  placeholder="blur"
                  preload
                  sizes="(max-width: 640px) 100vw, 860px"
                  className="block bg-white object-contain select-none"
                />
                {canEmbedPdf ? (
                  <iframe
                    ref={iframeRef}
                    title="徐佳聪 AI 产品经理在线简历 PDF"
                    src={`${RESUME_PDF_URL}#toolbar=0&navpanes=0&view=FitH`}
                    onLoad={() => setIframeLoaded(true)}
                    className={cn(
                      "relative z-10 hidden h-full w-full border-0 bg-white transition-opacity duration-200 lg:block",
                      iframeLoaded ? "opacity-100" : "opacity-0",
                    )}
                  />
                ) : null}
              </motion.div>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "glass-nav-pill no-scrollbar mx-auto flex w-fit min-w-0 max-w-full shrink-0 items-center gap-0.5 self-center overflow-x-auto rounded-full px-1.5 py-1.5 select-none sm:gap-1 sm:px-2.5",
            isFullscreen
              ? "sticky bottom-5 z-30 mt-6"
              : "mt-4 sm:sticky sm:bottom-5 sm:z-30 sm:mt-6",
          )}
        >
          <DockButton
            label="缩小"
            title="缩小 (-)"
            disabled={zoom <= minZoom}
            onClick={() => setZoom((current) => adjacentZoom(current, -1))}
          >
            <ZoomOut className="size-4" />
          </DockButton>
          <button
            type="button"
            onClick={() => setZoom(DEFAULT_ZOOM)}
            aria-label="重置缩放为 100%"
            title="点击重置为 100% (0)"
            className="nav-dock-btn inline-flex h-7 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-full px-1.5 font-mono text-[12px] text-ink tabular-nums transition-colors hover:bg-black/5 active:scale-95 sm:h-8 sm:min-w-12 sm:px-2 dark:hover:bg-white/10"
          >
            {zoom}%
          </button>
          <DockButton
            label="放大"
            title="放大 (+)"
            disabled={zoom >= maxZoom}
            onClick={() => setZoom((current) => adjacentZoom(current, 1))}
          >
            <ZoomIn className="size-4" />
          </DockButton>

          <DockDivider />

          <DockButton
            label={isFullscreen ? "退出全屏" : "沉浸全屏"}
            title={isFullscreen ? "退出全屏 (Esc)" : "沉浸全屏 (F)"}
            onClick={() => setIsFullscreen((current) => !current)}
          >
            {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </DockButton>
          <DockButton label="打印 PDF" title="打印 PDF" onClick={handlePrint}>
            <Printer className="size-4" />
          </DockButton>
          <a
            href={RESUME_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            onPointerEnter={warmResumePdf}
            onTouchStart={warmResumePdf}
            aria-label="新窗口打开原版 PDF"
            title="新窗口打开原版 PDF"
            className={dockIconClass}
          >
            <ExternalLink className="size-4" />
          </a>

          <DockDivider />

          <DockButton
            label={`复制电话 ${PHONE_NUMBER}`}
            title={`复制电话 ${PHONE_NUMBER}`}
            onClick={() => copyContact("phone", PHONE_NUMBER, "电话已复制")}
          >
            {copiedField === "phone" ? (
              <Check className="size-4 text-accent" />
            ) : (
              <Phone className="size-4" />
            )}
          </DockButton>
          <DockButton
            label={`复制邮箱 ${EMAIL_ADDRESS}`}
            title={`复制邮箱 ${EMAIL_ADDRESS}`}
            onClick={() => copyContact("email", EMAIL_ADDRESS, "邮箱已复制")}
          >
            {copiedField === "email" ? (
              <Check className="size-4 text-accent" />
            ) : (
              <Mail className="size-4" />
            )}
          </DockButton>
        </div>

        <div
          className={cn(
            "mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-line bg-surface p-3 text-[13px] text-muted",
            canEmbedPdf === null ? "lg:hidden" : canEmbedPdf ? "hidden" : "",
            isFullscreen && "hidden",
          )}
        >
          <p className="min-w-0 leading-5">当前为高清自适应预览；如需复制文字或打印，可打开原版 PDF。</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <a
              href={RESUME_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              onPointerEnter={warmResumePdf}
              onTouchStart={warmResumePdf}
              className="font-semibold text-accent"
            >
              新窗口打开原版 PDF
            </a>
            <a
              href={RESUME_PDF_URL}
              download={RESUME_DOWNLOAD_FILENAME}
              onPointerEnter={warmResumePdf}
              onTouchStart={warmResumePdf}
              className="font-semibold text-ink"
            >
              下载原版 PDF
            </a>
          </div>
        </div>

        <p
          className={cn(
            "mt-3 hidden shrink-0 text-center text-[12px] text-ink-muted-48 lg:block",
            isFullscreen && "lg:hidden",
          )}
        >
          快捷键：+ / - 缩放 · 0 重置 · F 沉浸全屏 · Esc 退出
        </p>
      </div>
    </div>
  );
}

function DockDivider() {
  return <span className="mx-0.5 h-4 w-px shrink-0 bg-line sm:mx-1" aria-hidden="true" />;
}

function DockButton({
  label,
  title,
  onClick,
  disabled,
  children,
}: {
  label: string;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={dockIconClass}
    >
      {children}
    </button>
  );
}
