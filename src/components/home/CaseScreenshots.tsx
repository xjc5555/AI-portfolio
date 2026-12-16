"use client";

import Image from "next/image";
import { Expand, X } from "lucide-react";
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
  const { src } = shot;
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
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-max max-w-[94vw] overflow-auto overscroll-contain rounded-xl border border-line bg-canvas text-ink backdrop:bg-black/70"
      >
        <div className="sticky top-0 flex items-center justify-between gap-4 border-b border-line bg-canvas px-4 py-2">
          <span className="text-sm">{shot.caption}</span>
          <button type="button" aria-label="关闭大图" className="shrink-0 cursor-pointer p-2" onClick={() => dialog.current?.close()}><X size={18} /></button>
        </div>
        <div className="overflow-x-auto">
          <Image src={src} alt={shot.caption} width={shot.width} height={shot.height} unoptimized className="h-auto max-w-none" />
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
            className="cursor-pointer rounded-md px-1 py-2 text-xs sm:text-sm text-muted aria-pressed:bg-accent/10 aria-pressed:font-semibold aria-pressed:text-accent">
            {shot.step}
          </button>
        ))}
      </div>
      <CaseScreenshot shot={evaluationSteps[active]} fixedFrame />
    </div>
  );
}
