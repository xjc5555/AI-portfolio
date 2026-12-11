"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { setTheme } = useTheme();

  return (
    <button
      type="button"
      className={cn(
        "nav-dock-btn inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-[background-color,color,transform] duration-150 hover:bg-black/[0.06] hover:text-ink active:scale-95 dark:hover:bg-white/[0.1]",
        className,
      )}
      aria-label="切换浅色或深色外观"
      onClick={() => {
        const dark = document.documentElement.classList.contains("dark");
        setTheme(dark ? "light" : "dark");
      }}
    >
      <Sun className="hidden size-4 dark:block" />
      <Moon className="size-4 dark:hidden" />
    </button>
  );
}
