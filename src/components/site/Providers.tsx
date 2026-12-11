"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { UiProvider } from "@/components/site/UiProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <UiProvider>{children}</UiProvider>
    </ThemeProvider>
  );
}
