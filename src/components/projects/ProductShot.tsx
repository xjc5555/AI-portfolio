"use client";

import { CaseImage } from "./CaseImage";
import { Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import { useRef, useState } from "react";

const finBuddyShotHeights: Record<string, number> = {
  entry: 740,
  accounting: 1221,
  wishlist: 770,
  literacy: 630,
  assessment: 1240,
  risk: 950,
  deposit: 845,
  budget: 845,
};

export function ProductShot({ slug, name, alt, focus = 50 }: { slug: string; name: string; alt: string; focus?: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const isCyberTaoke = slug === "cyber-taoke";
  const src = isCyberTaoke ? `/images/cyber-taoke/themes/light/${name}.webp` : `/images/${slug}/${name}.webp`;
  const darkSrc = isCyberTaoke ? `/images/cyber-taoke/themes/dark/${name}.webp` : undefined;
  const finBuddyHeight = slug === "finbuddy" ? finBuddyShotHeights[name] : undefined;
  const gymPortrait = slug === "gym-partner" && name !== "cover";
  const portrait = gymPortrait || Boolean(finBuddyHeight);
  const width = finBuddyHeight ? 510 : gymPortrait ? 690 : 1920;
  const height = finBuddyHeight ?? (gymPortrait ? 1305 : isCyberTaoke ? 1500 : name === "start" ? 1620 : 1200);

  function toggleZoom() {
    setZoomed((prev) => {
      const next = !prev;
      if (next && !portrait) {
        window.requestAnimationFrame(() => {
          const el = viewportRef.current;
          if (!el) return;
          el.scrollLeft = ((el.scrollWidth - el.clientWidth) * focus) / 100;
          el.scrollTop = 0;
        });
      }
      return next;
    });
  }

  return (
    <>
      <button
        type="button"
        aria-label={`放大查看${alt}`}
        onClick={() => dialog.current?.showModal()}
        className={`case-preview group relative mx-auto block w-full cursor-zoom-in rounded-none! bg-[#111216] shadow-lg ring-1 ring-line ${portrait ? "max-w-[380px]" : ""}`}
      >
        <CaseImage
          src={src}
          darkSrc={darkSrc}
          alt={alt}
          width={width}
          height={height}
          loading={name === "cover" ? "eager" : "lazy"}
          sizes={portrait ? "(max-width: 420px) 90vw, 380px" : "(max-width: 1100px) 95vw, 1000px"}
          className="h-auto w-full rounded-none object-contain"
        />
        <span className="absolute right-3 bottom-3 rounded-full border border-white/20 bg-black/70 p-2 text-white group-hover:bg-blue-600">
          <Expand size={17} />
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={alt}
        onClose={() => setZoomed(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,1160px)] flex-col overflow-hidden rounded-xl border border-line bg-canvas p-0 text-ink backdrop:bg-black/80 open:flex"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-canvas px-3.5 py-2.5 sm:px-4">
          <span className="min-w-0 truncate text-xs font-medium text-ink sm:text-sm">{alt}</span>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-pressed={zoomed}
              aria-label={zoomed ? "适应屏幕" : "放大细节"}
              className="workbench-plain-btn inline-flex cursor-pointer items-center gap-1 rounded-full border border-line bg-parchment px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-line-hover"
              onClick={toggleZoom}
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
        <div ref={viewportRef} className="min-h-0 flex-1 overflow-auto overscroll-contain bg-[#111216] p-2 sm:p-4">
          <CaseImage
            unoptimized
            src={src}
            darkSrc={darkSrc}
            alt={alt}
            width={width}
            height={height}
            onClick={toggleZoom}
            className={
              zoomed
                ? portrait
                  ? "mx-auto block h-auto w-[min(92vw,520px)] max-w-none cursor-zoom-out"
                  : "block h-auto w-[min(96vw,145vh)] min-w-[960px] max-w-none cursor-zoom-out"
                : "mx-auto block h-auto max-h-[calc(90dvh-7.5rem)] w-auto max-w-full cursor-zoom-in object-contain"
            }
          />
        </div>
        <div className="shrink-0 border-t border-line bg-parchment px-3.5 py-1.5 text-center text-[11px] text-muted sm:px-4">
          {zoomed ? "可拖动查看细节，点击图片或「适应」还原" : "点击图片或右上角「放大」可查看局部细节"}
        </div>
      </dialog>
    </>
  );
}
