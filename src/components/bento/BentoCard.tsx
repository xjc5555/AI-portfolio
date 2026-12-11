"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BentoCardProps = {
  children: ReactNode;
  className?: string;
  dashed?: boolean;
  beam?: boolean;
  variant?: "default" | "soft";
};

export function BentoCard({
  children,
  className,
  dashed = false,
  beam = true,
  variant = "default",
}: BentoCardProps) {
  return (
    <div
      className={cn(
        "bento-card relative isolate flex h-full min-h-full min-w-0 flex-col overflow-hidden rounded-[18px]",
        variant === "soft" && "bento-soft",
        dashed && "bento-dashed",
        className,
      )}
    >
      {beam ? (
        <span className="bento-beam" aria-hidden="true">
          <span className="bento-beam-spin" />
        </span>
      ) : null}
      <div className="relative z-10 flex h-full min-h-full flex-1 flex-col">{children}</div>
    </div>
  );
}
