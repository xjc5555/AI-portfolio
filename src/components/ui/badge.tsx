import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex max-w-full items-center rounded-full border px-3 py-0.5 text-[12px] font-normal leading-5 tracking-[-0.01em]",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[var(--badge-bg)] text-muted",
        accent: "border-transparent bg-accent/[0.09] text-accent",
        dashed: "border-dashed border-accent/35 bg-transparent text-accent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants> & {
    mono?: boolean;
  };

function Badge({ className, variant, mono = false, ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant }), mono && "font-mono", className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
