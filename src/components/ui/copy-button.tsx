"use client";

import type { VariantProps } from "class-variance-authority";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

export async function copyText(value: string, message: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(message);
    return true;
  } catch {
    toast.error("复制失败，请手动选择文本复制");
    return false;
  }
}

type CopyButtonProps = {
  value: string;
  label: string;
  toastMessage: string;
  icon?: ReactNode;
  className?: string;
  breakAll?: boolean;
  magnetic?: boolean;
  ripple?: "white" | "blue";
} & VariantProps<typeof buttonVariants>;

export function CopyButton({
  value,
  label,
  toastMessage,
  icon,
  className,
  breakAll = false,
  magnetic = false,
  ripple = "white",
  variant = "default",
  size = "md",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <Button
      variant={variant}
      size={size}
      magnetic={magnetic}
      ripple={ripple}
      className={cn("justify-start text-left", className)}
      onClick={async () => {
        const ok = await copyText(value, toastMessage);
        if (!ok) return;
        setCopied(true);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => setCopied(false), 1600);
      }}
    >
      <span className="shrink-0">
        {copied ? <Check className="size-4" /> : (icon ?? <Copy className="size-4" />)}
      </span>
      <span className={cn("min-w-0", breakAll && "break-all")}>{label}</span>
    </Button>
  );
}
