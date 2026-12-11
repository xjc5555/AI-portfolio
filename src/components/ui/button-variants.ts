import { cva, type VariantProps } from "class-variance-authority";

export const buttonVariants = cva(
  "glass-action inline-flex cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full font-normal transition-[background-color,border-color,color,transform,filter] duration-150 active:scale-95 disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default: "border border-line bg-surface text-ink hover:border-line-hover",
        accent: "bg-accent text-white hover:bg-[#0071e3] dark:hover:brightness-110",
        secondary: "border border-accent bg-transparent text-accent hover:bg-accent/[0.06]",
        pearl:
          "rounded-[11px] border-[3px] border-divider-soft bg-pearl text-ink-muted-80 hover:border-line dark:bg-[#1d1d1f] dark:text-[#f5f5f7]",
        glass: "liquid-glass text-ink",
        ghost: "text-muted hover:text-ink",
      },
      size: {
        sm: "min-h-8 px-3.5 py-1.5 text-[14px] leading-[1.29] tracking-[-0.016em]",
        md: "min-h-11 px-[22px] py-[11px] text-[17px] leading-[1.2] tracking-[-0.022em]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
