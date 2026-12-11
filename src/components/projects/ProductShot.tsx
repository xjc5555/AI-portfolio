"use client";

import { CaseImage } from "./CaseImage";
import { Expand, X } from "lucide-react";
import { useRef } from "react";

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
  const isCyberTaoke = slug === "cyber-taoke";
  const src = isCyberTaoke ? `/images/cyber-taoke/themes/light/${name}.webp` : `/images/${slug}/${name}.webp`;
  const darkSrc = isCyberTaoke ? `/images/cyber-taoke/themes/dark/${name}.webp` : undefined;
  const finBuddyHeight = slug === "finbuddy" ? finBuddyShotHeights[name] : undefined;
  const gymPortrait = slug === "gym-partner" && name !== "cover";
  const portrait = gymPortrait || Boolean(finBuddyHeight);
  const width = finBuddyHeight ? 510 : gymPortrait ? 690 : 1920;
  const height = finBuddyHeight ?? (gymPortrait ? 1305 : isCyberTaoke ? 1500 : name === "start" ? 1620 : 1200);
  return (
    <>
      <button type="button" aria-label={`放大查看${alt}`} onClick={() => {
          const viewer = dialog.current;
          if (!viewer) return;
          viewer.showModal();
          viewer.scrollLeft = (viewer.scrollWidth - viewer.clientWidth) * focus / 100;
          viewer.scrollTop = 0;
        }}
        className={`case-preview group relative mx-auto block w-full cursor-zoom-in rounded-none! bg-[#111216] shadow-lg ring-1 ring-line ${portrait ? "max-w-[380px]" : ""}`}>
        <CaseImage src={src} darkSrc={darkSrc} alt={alt} width={width} height={height} loading={name === "cover" ? "eager" : "lazy"}
          sizes={portrait ? "(max-width: 420px) 90vw, 380px" : "(max-width: 1100px) 95vw, 1000px"}
          className="h-auto w-full rounded-none object-contain" />
        <span className="absolute right-3 bottom-3 rounded-full border border-white/20 bg-black/70 p-2 text-white group-hover:bg-blue-600"><Expand size={17}/></span>
      </button>
      <dialog ref={dialog} aria-label={alt} onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}
        className="fixed inset-0 m-auto w-fit max-w-[98vw] overflow-auto rounded-none bg-transparent backdrop:bg-black/85 overscroll-contain backdrop:cursor-zoom-out">
        <button aria-label="关闭大图" onClick={()=>dialog.current?.close()} className="fixed top-4 right-4 z-10 rounded-full bg-white! p-2 text-black! shadow-lg"><X/></button>
        <CaseImage unoptimized src={src} darkSrc={darkSrc} alt={alt} width={width} height={height} className={portrait ? "block h-auto w-[min(93vw,520px)] max-w-none" : "h-auto w-[min(96vw,145vh)] min-w-[1040px] max-w-none"} />
      </dialog>
    </>
  );
}
