"use client";

import type { ButtonHTMLAttributes } from "react";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { buttonVariants, type ButtonVariantProps } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonVariantProps & {
    magnetic?: boolean;
    ripple?: "white" | "blue";
  };

function Button({
  className,
  variant,
  size,
  type = "button",
  magnetic = false,
  ripple = "white",
  children,
  ...props
}: ButtonProps) {
  if (magnetic) {
    return (
      <MagneticButton
        type={type}
        variant={variant}
        size={size}
        ripple={ripple}
        className={className}
        {...props}
      >
        {children}
      </MagneticButton>
    );
  }

  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {children}
    </button>
  );
}

export { Button, buttonVariants };
