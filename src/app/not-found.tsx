import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-lg flex-col items-center justify-center px-4 pt-24 text-center">
      <p className="text-[14px] font-semibold text-accent">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em]">页面不存在</h1>
      <p className="mt-3 text-base leading-7 text-muted">这个地址没有对应内容。可以回到首页继续浏览。</p>
      <Link href="/" className={cn(buttonVariants({ variant: "accent" }), "mt-8")}>
        返回首页
      </Link>
    </div>
  );
}
