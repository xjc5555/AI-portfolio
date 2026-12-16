"use client";

import { useReducedMotion } from "framer-motion";
import { useState } from "react";
import { FadeSwap } from "@/components/home/ExperienceParts";
import { cn } from "@/lib/utils";
import { ProductShot } from "./ProductShot";

type SceneImage = [name: string, alt: string, focus: number];

export function SceneMedia({ slug, images }: { slug: string; images: SceneImage[] }) {
  const reduce = useReducedMotion() === true;
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];
  if (!current) return null;

  if (images.length === 1) {
    return <ProductShot slug={slug} name={current[0]} alt={current[1]} focus={current[2]} />;
  }

  return (
    <div>
      <div role="tablist" aria-label="场景画面" className="mb-3 flex flex-wrap gap-2">
        {images.map((image, imageIndex) => {
          const active = imageIndex === (images[index] ? index : 0);
          return (
            <button
              key={image[0]}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              className={cn(
                "cursor-pointer rounded-full border px-3 py-1.5 text-left text-[13px] leading-5 transition-colors",
                active
                  ? "border-accent bg-accent/[0.07] font-semibold text-ink"
                  : "border-line font-normal text-muted hover:border-line-hover",
              )}
              onClick={() => setIndex(imageIndex)}
              onKeyDown={(event) => {
                const next =
                  event.key === "ArrowRight" || event.key === "ArrowDown"
                    ? (imageIndex + 1) % images.length
                    : event.key === "ArrowLeft" || event.key === "ArrowUp"
                      ? (imageIndex - 1 + images.length) % images.length
                      : event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? images.length - 1
                          : null;
                if (next === null) return;
                event.preventDefault();
                setIndex(next);
                const siblings = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(":scope > button");
                siblings?.[next]?.focus();
              }}
            >
              {image[1]}
            </button>
          );
        })}
      </div>
      <FadeSwap swapKey={current[0]} reduce={reduce}>
        <ProductShot slug={slug} name={current[0]} alt={current[1]} focus={current[2]} />
      </FadeSwap>
    </div>
  );
}
