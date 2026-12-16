"use client";

import Image from "next/image";
import { Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import { useRef, useState } from "react";

type Shot = { src: string; caption: string; width: number; height: number };

export const migrationResult: Shot = {
  src: "/images/tencent-cases/codex-result.webp", caption: "Codex 资产迁入 WorkBuddy 后的结果报告（节选）", width: 1000, height: 403,
};

const evaluationSteps = [
  { step: "新建测评集", src: "/images/tencent-cases/anknow-dataset.webp", caption: "从反馈中选取样本，或导入已有的 Excel 测评集。", width: 550, height: 345 },
  { step: "发起测评", src: "/images/tencent-cases/anknow-launch.webp", caption: "选择模型和测评集，确认调用次数后提交。", width: 666, height: 331 },
  { step: "查看结果", src: "/images/tencent-cases/anknow-detail.webp", caption: "查看本次任务的执行概况，再进入逐条明细复核。", width: 1553, height: 466 },
];

export function CaseScreenshot({ shot, fixedFrame = false }: { shot: Shot; fixedFrame?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const { src } = shot;
  const isWide = shot.width / shot.height > 1.6;
  return (
    <figure className="mt-3 max-w-2xl">
      <button
        type="button"
        aria-label={`放大截图：${shot.caption}`}
        onClick={() => dialog.current?.showModal()}
        className={`case-preview group relative w-full cursor-zoom-in overflow-hidden rounded-lg border border-line bg-white ${fixedFrame ? "flex h-48 items-center justify-center sm:h-60" : "block"}`}
      >
        <Image
          src={src}
          alt={shot.caption}
          width={shot.width}
          height={shot.height}
          unoptimized
          className={fixedFrame ? "h-full w-full object-contain" : "mx-auto h-auto max-h-60 w-full object-contain"}
        />
        <span aria-hidden="true" className="absolute right-2 bottom-2 rounded-md bg-black/70 p-1.5 text-white"><Expand size={14} /></span>
      </button>
      <figcaption className={`mt-2 text-xs leading-5 text-muted ${fixedFrame ? "min-h-10" : ""}`}>{shot.caption}</figcaption>
      <dialog
        ref={dialog}
        aria-label={shot.caption}
        onClose={() => setZoomed(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,1120px)] flex-col overflow-hidden rounded-xl border border-line bg-canvas p-0 text-ink backdrop:bg-black/70 open:flex"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-canvas px-3.5 py-2.5 sm:px-4">
          <span className="min-w-0 truncate text-xs font-medium text-ink sm:text-sm">{shot.caption}</span>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-pressed={zoomed}
              aria-label={zoomed ? "适应屏幕" : "放大细节"}
              className="workbench-plain-btn inline-flex cursor-pointer items-center gap-1 rounded-full border border-line bg-parchment px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-line-hover"
              onClick={() => setZoomed((prev) => !prev)}
            >
              {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
              <span>{zoomed ? "适应" : "放大"}</span>
            </button>
            <button
              type="button"
              aria-label="关闭大图"
              className="workbench-plain-btn inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-parchment hover:text-ink"
              onClick={() => dialog.current?.close()}
            >
              <X size={18} />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-auto overscroll-contain bg-white p-2 sm:p-4">
          <Image
            src={src}
            alt={shot.caption}
            width={shot.width}
            height={shot.height}
            unoptimized
            onClick={() => setZoomed((prev) => !prev)}
            className={
              zoomed
                ? isWide
                  ? "h-[min(58dvh,520px)] w-auto max-w-none cursor-zoom-out"
                  : "h-auto w-[max(150%,680px)] max-w-none cursor-zoom-out"
                : "mx-auto h-auto max-h-[calc(90dvh-7.5rem)] w-auto max-w-full cursor-zoom-in object-contain"
            }
          />
        </div>
        <div className="shrink-0 border-t border-line bg-parchment px-3.5 py-1.5 text-center text-[11px] text-muted sm:px-4">
          {zoomed ? "可左右/上下拖动查看细节，点击图片或「适应」还原" : "点击图片或右上角「放大」可查看局部细节"}
        </div>
      </dialog>
    </figure>
  );
}

export function EvaluationScreenshots() {
  const [active, setActive] = useState(0);
  return (
    <div className="mt-4 border-t border-line pt-3 [overflow-anchor:none] [&>figure]:mx-auto [&>figure>figcaption]:text-center">
      <div role="group" aria-label="一期测评截图" className="grid grid-cols-3 gap-1 sm:gap-2">
        {evaluationSteps.map((shot, index) => (
          <button key={shot.src} type="button" aria-pressed={active === index} onClick={() => setActive(index)}
            className="cursor-pointer whitespace-nowrap rounded-md px-1 py-2 text-xs sm:text-sm text-muted aria-pressed:bg-accent/10 aria-pressed:font-semibold aria-pressed:text-accent">
            {shot.step}
          </button>
        ))}
      </div>
      <CaseScreenshot shot={evaluationSteps[active]} fixedFrame />
    </div>
  );
}
