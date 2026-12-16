"use client";

import { useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { buttonVariants } from "@/components/ui/button-variants";

export function BackToTopButton() {
  const reduce = useReducedMotion() === true;

  function handleClick() {
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={buttonVariants({ variant: "pearl", size: "sm" })}
      aria-label="回到顶部"
    >
      <ArrowUp className="size-3.5 shrink-0" />
      <span>顶部</span>
    </button>
  );
}
