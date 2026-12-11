import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoMarkProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  imageClassName?: string;
};

export function LogoMark({
  src,
  alt,
  width,
  height,
  className,
  imageClassName,
}: LogoMarkProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-black/[0.08] bg-white dark:border-transparent dark:bg-transparent",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        unoptimized
        className={cn("object-contain", imageClassName)}
      />
    </span>
  );
}
