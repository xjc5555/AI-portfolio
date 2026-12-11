import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

type CaseImageProps = ImageProps & { darkSrc?: string };

export function CaseImage({ darkSrc, className, alt, ...props }: CaseImageProps) {
  if (!darkSrc) return <Image {...props} alt={alt} className={className} />;

  return (
    <>
      <Image {...props} alt={alt} className={cn(className, "dark:hidden")} />
      <Image {...props} alt={alt} src={darkSrc} className={cn(className, "hidden dark:block")} />
    </>
  );
}
