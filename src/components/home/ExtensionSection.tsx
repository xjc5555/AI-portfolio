"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BentoCard } from "@/components/bento/BentoCard";
import { ExtensionModal } from "@/components/home/ExtensionModal";
import { extensions } from "@/data/extensions";

const cardSpans = [
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-3",
  "md:col-span-2 lg:col-span-3",
] as const;

export function ExtensionSection() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const previousId = useRef<string | null>(null);
  const restoreFocusRef = useRef(true);

  useEffect(() => {
    const previous = previousId.current;
    previousId.current = activeId;
    if (previous && activeId === null && restoreFocusRef.current) {
      triggers.current[previous]?.focus({ preventScroll: true });
    }
    if (activeId !== null) {
      restoreFocusRef.current = true;
    }
  }, [activeId]);

  return (
    <section id="extensions" className="band-to-parchment scroll-mt-4 pt-10 pb-16 sm:scroll-mt-20 md:pt-12 md:pb-20">
      <div className="mx-auto w-full max-w-[1080px] px-4 sm:px-6">
        <h2 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[40px]">个人延伸</h2>
        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-6">
          {extensions.map((item, index) => (
            <button
              key={item.id}
              type="button"
              ref={(node) => {
                triggers.current[item.id] = node;
              }}
              className={`extension-card-btn group flex h-full w-full cursor-pointer flex-col rounded-[18px] text-left transition-transform duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${cardSpans[index] ?? ""}`}
              onClick={() => setActiveId(item.id)}
            >
              <BentoCard className="apple-showcase-card h-full w-full flex-1">
                <div className="flex h-full min-h-[196px] flex-1 flex-col p-5 sm:p-6">
                  <h3 className="text-[20px] font-semibold leading-snug tracking-[-0.02em] text-ink sm:text-[22px]">{item.title}</h3>
                  <p className="mt-2.5 mb-5 text-[15px] font-normal leading-[1.55] text-muted">{item.summary}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/70 pt-4">
                    <span className="text-[15px] font-normal tracking-[-0.016em] text-accent">阅读思考</span>
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-parchment text-ink transition-[background-color,border-color,color,transform] duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                      <ArrowUpRight
                        className="apple-showcase-arrow size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </BentoCard>
            </button>
          ))}
        </div>
      </div>
      <ExtensionModal
        items={extensions}
        activeId={activeId}
        onActiveId={setActiveId}
        onClose={(options) => {
          restoreFocusRef.current = options?.restoreFocus ?? true;
          setActiveId(null);
        }}
      />
    </section>
  );
}
