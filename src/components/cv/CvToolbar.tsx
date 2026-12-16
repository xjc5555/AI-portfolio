"use client";

import { ArrowLeft, Download, Sparkles } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
import { warmResumePdf } from "@/lib/warm-resume";

type CvToolbarProps = {
  pdfUrl: string;
  downloadFilename: string;
  onOpenAi: () => void;
  onDownload: () => void;
};

export function CvToolbar({ pdfUrl, downloadFilename, onOpenAi, onDownload }: CvToolbarProps) {
  return (
    <div className="no-print mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex items-center justify-between gap-2 sm:contents">
        <Link href="/" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
          <ArrowLeft className="size-4" />
          返回首页
        </Link>

        <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] sm:gap-2 sm:px-3.5 sm:text-[13px]">
          <span className="whitespace-nowrap font-semibold text-ink">徐佳聪 · 在线简历</span>
          <span className="whitespace-nowrap font-mono text-[11px] text-muted">PDF · 1 页</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2">
        <button
          type="button"
          onClick={onOpenAi}
          className={cn(buttonVariants({ variant: "default", size: "sm" }))}
        >
          <Sparkles className="size-4" />
          问 AI 分身
        </button>
        <a
          href={pdfUrl}
          download={downloadFilename}
          onClick={onDownload}
          onPointerEnter={warmResumePdf}
          onTouchStart={warmResumePdf}
          className={cn(buttonVariants({ variant: "accent", size: "sm" }))}
        >
          <Download className="size-4" />
          下载 PDF
        </a>
      </div>
    </div>
  );
}
