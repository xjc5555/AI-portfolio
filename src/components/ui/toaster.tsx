"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

export function AppToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="top-center"
      offset={96}
      visibleToasts={2}
      toastOptions={{ duration: 2200 }}
    />
  );
}
